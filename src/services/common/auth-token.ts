import { assertMvcSessionActive, checkMvcSession } from "@/services/common/mvc-session";

export class ApiTokenRequiredError extends Error {
  constructor() {
    super("API authentication was rejected. Please request access again.");
    this.name = "ApiTokenRequiredError";
  }
}

let accessToken: string | null = null;
let expiresAtMs = 0;
let tokenRequest: Promise<string> | null = null;
let generation = 0;
let reissue = false;

function requestToken(): Promise<string> {
  const origin = import.meta.env.VITE_MVC_ORIGIN || window.location.origin;

  if (window.parent === window || new URL(origin).origin !== origin) {
    return Promise.reject(new Error("Open this page inside A2000 ERP."));
  }

  const requestId = crypto.randomUUID();
  const startedGeneration = generation;
  const shouldReissue = reissue;

  return new Promise((resolve, reject) => {
    const cleanup = () => {
      window.clearTimeout(timeout);
      window.removeEventListener("message", receive);
    };

    const receive = async (event: MessageEvent) => {
      if (
        event.origin !== origin ||
        event.source !== window.parent ||
        event.data?.type !== "A2000_API_TOKEN_RESULT" ||
        event.data?.requestId !== requestId
      ) {
        return;
      }

      cleanup();

      try {
        assertMvcSessionActive();

        // Never let an old response restore an invalidated token.
        if (startedGeneration !== generation) {
          throw new Error("Authentication changed. Please retry.");
        }

        const result = event.data;

        if (result.status === 401) {
          // An API credential rejection is not proof of MVC expiry.
          await checkMvcSession(true);
          throw new ApiTokenRequiredError();
        }

        if (result.status !== 200) {
          throw new Error(
            typeof result.message === "string"
              ? result.message
              : "Unable to obtain API access. Please try again.",
          );
        }

        const expiry = Date.parse(result.expiresAtUtc);

        if (
          typeof result.accessToken !== "string" ||
          !result.accessToken ||
          !Number.isFinite(expiry) ||
          expiry <= Date.now()
        ) {
          throw new Error("MVC returned an invalid or expired access token.");
        }

        assertMvcSessionActive();

        if (startedGeneration !== generation) {
          throw new Error("Authentication changed. Please retry.");
        }

        accessToken = result.accessToken;
        expiresAtMs = expiry;
        reissue = false;

        resolve(result.accessToken);
      } catch (error) {
        reject(error);
      }
    };

    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("API authentication timed out. Please try again."));
    }, 45_000);

    window.addEventListener("message", receive);

    window.parent.postMessage(
      {
        type: "A2000_API_TOKEN_REQUEST",
        requestId,
        reissue: shouldReissue,
      },
      origin,
    );
  });
}

export async function getAccessToken(): Promise<string> {
  assertMvcSessionActive();

  // Concurrent callers share the same authentication request.
  if (tokenRequest) return tokenRequest;

  await checkMvcSession();
  assertMvcSessionActive();

  if (tokenRequest) return tokenRequest;

  if (accessToken && Date.now() < expiresAtMs) {
    return accessToken;
  }

  // Expired API token: authenticate again through the active MVC session.
  if (accessToken) {
    clearAccessToken();
  }

  const pending = requestToken();
  tokenRequest = pending;

  try {
    return await pending;
  } finally {
    if (tokenRequest === pending) {
      tokenRequest = null;
    }
  }
}

/**
 * Reauthenticate after an API 401.
 * A delayed 401 for an older token must not invalidate a newer token.
 */
export async function renewAccessToken(rejectedToken: string): Promise<string> {
  await checkMvcSession(true);
  assertMvcSessionActive();

  if (accessToken === rejectedToken) {
    clearAccessToken();
  }

  return getAccessToken();
}

export function clearAccessToken(): void {
  accessToken = null;
  expiresAtMs = 0;
  reissue = true;
  generation++;
}

// Keep compatibility with the existing retry button.
export function allowTokenIssuance(): void {
  assertMvcSessionActive();

  // Do not invalidate an authentication request already in progress.
  if (!tokenRequest) {
    clearAccessToken();
  }
}
