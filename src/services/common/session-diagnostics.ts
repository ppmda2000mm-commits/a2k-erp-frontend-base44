// Temporary, opt-in diagnostics. Enable separately in each origin's localStorage.
export function sessionDiagnosticsEnabled(): boolean {
  try {
    return localStorage.getItem("a2000.sessionDiagnostics") === "1";
  } catch {
    return false;
  }
}

export function sessionDiagnostic(
  stage: string,
  requestId: string,
  started: number,
  details: Record<string, string | number | boolean | undefined> = {},
): void {
  if (!sessionDiagnosticsEnabled()) return;
  console.info("[A2000 session React]", {
    stage,
    requestId: /^[\da-f-]{36}$/i.test(requestId) ? requestId : "invalid-or-missing",
    origin: window.location.origin,
    elapsedMs: Math.round(performance.now() - started),
    ...details,
  });
}
