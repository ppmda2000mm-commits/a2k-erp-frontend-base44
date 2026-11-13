import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

import {
  ApiTokenRequiredError,
  getAccessToken,
  renewAccessToken,
} from "@/services/common/auth-token";

import {
  assertMvcSessionActive,
  checkMvcSession,
  MvcSessionExpiredError,
} from "@/services/common/mvc-session";

/*
 * Common API response models
 */

export type ApiResponse<T> = {
  success: boolean;
  statusCode: number;
  message: string;
  errors: unknown | null;
  data: T | null;
};

export type PagedResponse<T> = {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  data: T[];
};

export type PagedQuery = {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
};

export type CommonSelect = {
  id: string;
  text: string;
};

/*
 * Authentication error returned through RTK Query
 */

export type AuthError = {
  status: "MVC_SESSION_EXPIRED" | "API_TOKEN_REQUIRED" | "AUTH_BRIDGE_ERROR";

  data: {
    message: string;
  };
};

/*
 * API base URL
 */

const apiBaseUrl = (import.meta.env.VITE_NEW_API_BASE_URL ?? "/new-api").replace(/\/+$/, "");

/*
 * Raw RTK Query base request
 */

const rawBaseQuery = fetchBaseQuery({
  baseUrl: apiBaseUrl,
  credentials: "omit",
});

/*
 * Authenticated base query
 *
 * Flow:
 *
 * 1. Verify MVC session
 * 2. Get API access token
 * 3. Add Bearer token
 * 4. Execute API request
 * 5. If API returns 401:
 *      - verify MVC session
 *      - request replacement API token
 *      - retry once
 * 6. Convert authentication failures into RTK Query errors
 */

const authenticatedBaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError | AuthError,
  { renewBeforeSubmit?: boolean; noReplay?: boolean }
> = async (args, apiContext, extraOptions) => {
  /*
   * Make sure MVC session is still active and
   * the RTK Query request has not been cancelled.
   */
  const ensureActive = () => {
    assertMvcSessionActive();

    if (apiContext.signal.aborted) {
      throw new Error("Request cancelled.");
    }
  };

  /*
   * Execute one API request using the supplied token.
   */
  const execute = async (token: string) => {
    ensureActive();

    const request = typeof args === "string" ? { url: args } : args;

    const headers = new Headers(request.headers as HeadersInit | undefined);

    headers.set("Authorization", `Bearer ${token}`);

    return rawBaseQuery(
      {
        ...request,
        headers,
      },
      apiContext,
      extraOptions,
    );
  };

  try {
    /*
     * Verify MVC session before requesting API token.
     */
    await checkMvcSession();

    ensureActive();

    /*
     * Get current API token.
     *
     * getAccessToken() handles cached/expired tokens.
     */
    const currentToken = await getAccessToken();
    const token = extraOptions?.renewBeforeSubmit
      ? await renewAccessToken(currentToken)
      : currentToken;

    /*
     * First API request.
     */
    let result = await execute(token);

    ensureActive();

    /*
     * API rejected the token.
     *
     * Reauthenticate through the active MVC session
     * and retry exactly once.
     */
    if (result.error?.status === 401 && !extraOptions?.noReplay) {
      const replacementToken = await renewAccessToken(token);

      ensureActive();

      result = await execute(replacementToken);

      ensureActive();

      /*
       * The replacement token was also rejected.
       *
       * Do not retry again because that could
       * create an authentication loop.
       */
      if (result.error?.status === 401) {
        throw new ApiTokenRequiredError();
      }
    }

    return result;
  } catch (error) {
    /*
     * Known authentication/session errors.
     */
    if (error instanceof MvcSessionExpiredError || error instanceof ApiTokenRequiredError) {
      return {
        error: {
          status:
            error instanceof MvcSessionExpiredError ? "MVC_SESSION_EXPIRED" : "API_TOKEN_REQUIRED",

          data: {
            message: error.message,
          },
        },
      };
    }

    /*
     * Unexpected authentication bridge error.
     */
    return {
      error: {
        status: "AUTH_BRIDGE_ERROR",

        data: {
          message: error instanceof Error ? error.message : "Authentication failed.",
        },
      },
    };
  }
};

/*
 * Single RTK Query API instance.
 *
 * IMPORTANT:
 * Feature APIs should use api.injectEndpoints().
 * Do not call createApi() again inside features.
 */

export const api = createApi({
  reducerPath: "api",
  baseQuery: authenticatedBaseQuery,
  tagTypes: ["Shortcuts", "Customers", "SalesOrders"],
  endpoints: () => ({}),
});
