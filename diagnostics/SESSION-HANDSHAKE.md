# Deployment session-handshake investigation

## Start here: capture without deploying diagnostics

The user-provided Index.cshtml is the deployed-view reference. Its hash route is already correct; do not replace it from Git history. The matching session bridge and probe implementation are recoverable read-only from saved-work revision `b8e031d97074c8955efa23e80a1fd99714f6b804` (also present in the index snapshot `665005db`). This identifies an implementation reference, not the deployed commit. Keep the current MVC checkout/settings intact.

The latest public fetch still serves `index-CdiFfw5z.js` with the correct testing parent origin. It does not include the new `session-v1` diagnostics. The newly built diagnostic asset must be deployed before expecting its logs.

1. In the logged-in MVC page, open DevTools Network, enable Preserve log and Disable cache, filter by `SessionProbe`, then reload the MVC parent. Do not pause JavaScript during this first timing capture.
2. Report **whether a POST to SessionProbe/Status appears**. If it does, report the exact URL (omit any secret query values), HTTP status, total duration, response content type, and only the JSON `authenticated`/`code` fields. Record whether it redirects or stays pending past 10 seconds. Do not copy the Form Data containing the probe.
3. If no POST appears, capture the first Console error with file/line/column. In the supplied view, permission and font/height IIFEs run in the **same script tag before** the authentication IIFE. A synchronous exception there (for example at ResizeObserver construction or document.fonts access) prevents the session listener from registering. This is a code-supported possibility, not an observed cause. An async error inside a later load callback does not by itself prevent the earlier script from registering its listener.
4. Also record the loaded React script filename from Network, the top-page origin, and `new URL(document.getElementById('customer-sales-order-new').src).origin` in the MVC console. Expected origins: MVC `https://testing.a2000clouderp.com`, iframe `https://webservices.a2000clouderp.com`. Check whether the browser loaded a different/cached bundle from the publicly fetched one.
5. If the POST completes promptly but React still times out, repeat with Sources breakpoints at the MVC `A2000_MVC_SESSION_REQUEST` branch and `send(Object.assign(...))`, then React's `A2000_MVC_SESSION_RESULT` receiver. Inspect only requestId, event.origin, event.source identity comparisons, result type and status. Do not inspect/copy token/probe payloads. Pausing can itself cause timeouts, so use this repeat only for validation/flow, not elapsed-time conclusions.

Those facts determine the next change. A prompt 200/401/502 POST result followed by a React timeout points to a missing/rejected postMessage response. An absent POST points earlier, toward delivery, validation, or listener registration. No runtime authentication change is justified until this evidence is captured.

## Verified evidence

- The public React page currently serves `assets/index-CdiFfw5z.js`. The fetched bytes matched the pre-diagnostics local bundle. SHA-256: `c5c2538e70572c9efed4942984e5869ddea547b44d6c14431a307f62c9f9722b`.
- Its session-check function embeds `https://testing.a2000clouderp.com` as the parent origin. A missing production origin is therefore **not a confirmed cause of the current deployment failure**. Browser/service-worker caches and an authenticated user's actual loaded asset remain to be checked.
- An unauthenticated POST to `https://testing.a2000clouderp.com/SessionProbe/Status` returned HTTP 401, JSON content type, `{ "authenticated": false, "code": "MVC_SESSION_EXPIRED" }`, with no redirect. No real probe was submitted. This proves the route exists, not that a logged-in probe is valid.
- An unauthenticated GET to `/Sales/A21OPOrderNew/0` returned 302 to `/MSLogin`. No authenticated browser session is available here, so the rendered host page and its running scripts have not been verified.
- Only `.env.development` and `.env.production` exist locally. No `VITE_*` process environment overrides were present during inspection. `.env.production` has the correct testing origin; the new diagnostic build also embeds it. CI environment variables and `.env.production.local` on another build machine can override this.

## Exact timeout contract

`authenticatedBaseQuery` calls `checkMvcSession()` before requesting a token or calling the API. The startup monitor also calls it; concurrent calls share one pending promise. In `src/services/common/mvc-session.ts`, the request creates a UUID, registers the response listener, sends `A2000_MVC_SESSION_REQUEST` to the configured parent origin, and starts a 15-second deadline. The literal `MVC session check timed out.` means **no response passed every origin, source, type, and requestId check before that deadline**. It does not prove the server probe timed out.

The MVC bridge expects the iframe URL's origin, requires `event.source === frame.contentWindow`, and accepts a string requestId up to 100 characters. It calls `Url.Action("Status", "SessionProbe", new { area = "" })`, retaining the MVC application's virtual path. It POSTs the probe in the body with `credentials: 'omit'`, `cache: 'no-store'`, `redirect: 'error'`, and a 10-second AbortController deadline. Its normal HTTP, JSON, and network error paths return status 502, then post `A2000_MVC_SESSION_RESULT` with the original requestId to the iframe origin. A valid 401 expiry response is also returned. React accepts only the configured origin, `window.parent`, the result type, and its pending UUID; a 502 produces a verification error, not the literal timeout.

The inspected listener is inline in the iframe host view, following the iframe and earlier bridge scripts; it is not registered from an iframe load callback. Earlier runtime exceptions in the same script, script parse errors, CSP blocking, a missing bridge, or a request arriving before registration can leave no authentication listener. Whether any occurs in deployment requires the logged-in page evidence below. No duplicate session/token handler was found in the initially inspected layout or sales script. Routing is unchanged by these diagnostics.

## InProc deployment constraints — hypotheses, not the timeout diagnosis

`MvcSessionProbe.Register` requires `InProc` session mode and stores probe capabilities in static dictionaries/sets within one application domain. `Status` disables ASP.NET session acquisition and checks that in-memory set; it does not use cookies or renew the idle timeout. Global session observation and Session_End invalidate capabilities.

Multiple app-pool workers, multiple servers without appropriate affinity, or a recycle between page render and POST can put the probe check in a different/empty process. Because the POST omits cookies, cookie-based load-balancer affinity may also be omitted. The diagnostic patch exposes a non-secret, random per-application-domain instance ID in the rendered host's console configuration and, only for opted-in probe requests, the response header `X-A2000-Probe-Instance`. Different IDs confirm different application-domain lifetimes/instances. Record these before changing infrastructure.

An unknown probe normally produces a prompt **401 result**, not a React message timeout. Do not attribute the literal timeout to InProc storage alone without also explaining the missing/rejected result. Do not change session validation, credentials, or affinity speculatively.

## Files and application instructions

React changes applied:

- `src/services/common/mvc-session.ts`: metadata-only stage/rejection diagnostics.
- `src/services/common/session-diagnostics.ts`: opt-in logging helper.

The rebuilt `dist` is ready. Deploy its complete contents to `/A2000Frontend/`, including index.html, assets, public files, and web.config. The diagnostic JS is `assets/index-L_jStIsM.js`, SHA-256 `1019cafc19cf348ca60b865add783f68ae860c3855622cf00d48e2b4a68e1278`. Deploy index.html and its matching assets together. Do not use the pre-existing `dist.zip`; it was not regenerated.

MVC changes are prepared in `diagnostics/mvc-session-diagnostics.patch`, **not applied to the current MVC checkout**. During inspection that checkout switched to `dev` (`5152ce4b`), whose Index view has no iframe/bridge and whose session-probe classes are absent. Overwriting it with recovered files would introduce unrelated behavior. The patch was prepared and apply-checked against saved-work revision `b8e031d9` containing the bridge. Apply/adapt only these diagnostic hunks in the checkout that matches the deployed iframe host; keep its already-fixed hash URL:

```powershell
# Run at the matching MVC repository root (A2000-ERP_Web_BD).
git apply --check D:/ReactPrj/A2000ERP.Frontend/diagnostics/mvc-session-diagnostics.patch
# Only if the check succeeds against the correct source:
git apply D:/ReactPrj/A2000ERP.Frontend/diagnostics/mvc-session-diagnostics.patch
```

MVC files affected by the patch:

- `A2000ERP/A2000ERP/Views/Shared/_Layout_new.cshtml`: early, opt-in metadata logger, error location listener, and independent session-request observer.
- `A2000ERP/A2000ERP/Areas/Sales/Views/A21OPOrderNew/Index.cshtml`: listener registration, rejection reason, probe stage, response-send stage, and elapsed-time logs.
- `A2000ERP/A2000ERP/Utils/MvcSessionProbe.cs`: non-secret application-domain diagnostic identity.
- `A2000ERP/A2000ERP/Controllers/SessionProbeController.cs`: opt-in identity response header.

Build/publish the matching MVC project so the utility/controller changes reach its application assembly, and publish both modified views. No project-file additions or routing changes are needed. A publish/recycle changes the diagnostic instance ID; capture fresh evidence after logging in again. C# compilation and authenticated IIS execution were not available here.

## Exact browser capture

1. Log into `https://testing.a2000clouderp.com` and open Customer Sales Orders. Open DevTools. Preserve console/network logs and show messages from all frames. Record the iframe's resolved URL and the React script filename actually loaded **before** clearing caches. Compare to the hashes above. Check whether a service worker or cache supplied it. Do not export a full HAR containing credentials.
2. In the Console's MVC/top-frame execution context, run `localStorage.setItem('a2000.sessionDiagnostics', '1')`.
3. Select the React iframe execution context (`webservices.a2000clouderp.com`) and run the same command. Storage is origin-specific; enabling only one side is insufficient. If the context is unavailable, use DevTools Application/Storage for each origin. Do not enable by sending a postMessage from an untrusted frame.
4. Disable the browser HTTP cache while DevTools is open and reload the **MVC parent page**. Keep breakpoints disabled for the timing capture. Confirm `head-listener-registered` and `bridge-listener-registered` on MVC, and `request-created`/`listener-registered`/`request-sent` on React. The React record shows its effective expectedParentOrigin. The MVC bridge-config record shows expectedReactOrigin, resolved statusEndpoint, and the render-time probeInstance.
5. Follow one UUID through the console. Expected MVC stages: `request-observed-in-head`, `request-accepted`, `probe-start`, `probe-http-response`, `probe-body-parsed`, `response-send-attempt`, `response-sent`. Expected React completion: `response-accepted`. A shared probe logs `sharedRequest: true`; its HTTP stages use the original caller's UUID and its results fan out to the pending request IDs.
6. In Network, inspect only the resolved SessionProbe/Status request: URL/path, method, start/duration, HTTP status, redirect chain or browser failure, JSON content type, `authenticated`/`code`, and `X-A2000-Probe-Instance`. **Do not copy its POST body**, cookies, or request-verification values. `redirect: 'error'` means a redirect fails fetch rather than being accepted as a login response; use Network to identify any 302 and destination.
7. If the head logger reports `javascript-error`, record only its script path/line/column. If necessary repeat with Pause on exceptions to locate the failing expression, then turn pausing off before measuring timeouts. If no head log appears, check rendered page source for `session-v1` and browser CSP/script errors; the deployed view may be stale, a different layout may be in use, or script execution may be blocked.
8. Share the metadata console entries for one UUID and the selected Network facts above. Do not share token endpoint responses, full message objects, full HTML, or a HAR. Diagnostics never print token/cookie/antiforgery/probe values or raw error bodies.
9. Disable on **both origins** with `localStorage.removeItem('a2000.sessionDiagnostics')` and reload. Remove the temporary diagnostic changes after resolving the confirmed cause.

## Interpreting the five failure classes

| Class | Evidence | Next action |
| --- | --- | --- |
| 1. Request never reaches MVC | React request-sent but no MVC request-observed-in-head; head logger is registered | Compare effective target origin to the top frame; inspect nesting, navigation and loaded bundle. If head observer sees it but bridge has not registered, investigate script execution/timing. |
| 2. MVC rejects request | MVC message-rejected with origin/source/requestId reason | Compare expectedReactOrigin with receivedOrigin, frame identity and actual iframe redirects. Fix only the mismatching contract; retain strict checks. message-ignored/type identifies unexpected types. |
| 3. Probe hangs/fails | request-accepted followed by probe-abort/probe-failed, bad HTTP status/body, redirect, or different worker identity | Inspect the resolved URL, network/IIS logs and process topology. A normal failure should still yield response-sent status 502 or 401. |
| 4. MVC response not sent | accepted request, then handler-exception/unhandled-rejection; or response-send-attempt without response-sent | Locate the exception or frame navigation between probe completion and sending. Earlier script errors can instead prevent bridge registration entirely. |
| 5. React rejects/misses result | MVC response-sent, then React message-rejected with reason or React timeout | Compare origin/source/type/UUID flags. Check iframe reload/unmount or navigation to a different document; postMessage returning is not an acknowledgement of delivery. |

## Validation completed

Production TypeScript/Vite build passed. A VM harness executed the extracted MVC diagnostic scripts with the actual transpiled React session module. Valid session, explicit expiry, network failure, invalid JSON, probe abort, strict message rejection, listener cleanup, and diagnostics-disabled silence passed. The MVC patch apply-check passed against its saved-work baseline. No authentication bypass, timeout increase, or unconfirmed runtime fix was applied.
