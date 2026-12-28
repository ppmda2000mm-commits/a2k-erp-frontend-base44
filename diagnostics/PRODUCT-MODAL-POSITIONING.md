# Product & Service Maintenance production clipping

## Confirmed cause and release comparison

The publicly served release at `https://webservices.a2000clouderp.com/A2000Frontend/` used these files during inspection:

| Asset | SHA-256 | Comparison |
| --- | --- | --- |
| `index-COCKAkCw.js` | `373a2d5e797f43f2871c669379597c060cb6b67e24cfa6c880b06674af300edd` | Byte-identical to the intended local pre-fix production bundle |
| `index-Bvcnn7pe.css` | `37b794efc349c8dd30d7404728b761afdefb7b78b1f91da31c90030858e01878` | Byte-identical to local pre-fix production CSS |

The served viewport hook embeds `https://reacttesting.a2000clouderp.com`, not the earlier `testing` host. Both messages' origin/source checks are retained. A browser retaining another cached release still needs its loaded asset filenames compared to this evidence.

Shared `DialogContent` supplies Tailwind `-translate-x-1/2 -translate-y-1/2`. These utilities use the individual CSS `translate` property. The product modal additionally declared `translate: none; transform: translate(-50%, -50%)`. In development the reset prevents double translation. The production CSS optimizer removes the reset but keeps `transform`. The Tailwind individual translate and product transform then both apply, shifting the dialog up/left by one additional half of its dimensions. This was reproduced directly with the installed Lightning CSS optimizer and confirmed in the served CSS. It explains why local development centers while the identical production source clips.

The fix removes the redundant reset/transform from product-maintenance.css, leaving the shared dialog as the single centering mechanism. Other modal types were not changed.

## Viewport and first-open behavior

The deployed Index.cshtml supplied by the user is the host-view reference; the current MVC checkout was not changed. React's useProductModalViewport registers a message listener, then posts `A2000_MVC_VISIBLE_VIEWPORT_REQUEST` to the configured MVC origin. MVC accepts the request only from its configured iframe origin and `frame.contentWindow`; its bridge schedules a viewport reply. It intersects the iframe with the parent visual viewport, clipping ancestors, and fixed/sticky headers, converts coordinates into iframe units, and posts `A2000_MVC_VISIBLE_VIEWPORT` to the iframe origin. React accepts it only from the configured MVC origin and `window.parent`, with finite validated rectangle values. MVC repeats the calculation on parent scrolling, resize, visual-viewport changes, iframe load, and iframe ResizeObserver updates.

React sets left/top to the returned rectangle's center. Normal width is 92% of its width (capped at 1540px), and height is 90% of its height; expanded size is 98% in both dimensions. A single half-size translation puts all edges within that rectangle. The fixed-size header/close control and footer surround a flexible scrolling body.

Before viewport data arrives the old fallback uses `50%` of the iframe's viewport and `92vw`/`90dvh`, which can be very different from the iframe portion visible in MVC. The fix keeps an embedded modal hidden until a valid nonempty rectangle arrives, avoiding a wrongly positioned first paint. Standalone fallback remains available. Zero-size replies also hide the dialog until it is visible again. No origin checks, authentication, MVC layout, or routing were changed.

## Verification and deployment

`npm run build`, targeted ESLint and diff checks passed. Scripted checks executed the recovered MVC viewport bridge and actual transpiled React hook with the fixed modal's style expression, verifying request/reply validation, first paint, normal/expanded bounds, fixed-header clipping, scrolling updates, and zero-size viewport handling. The production stylesheet was checked for exactly one centering mechanism. These are simulated geometry checks; no connected browser was available for authenticated visual verification.

Deploy the complete new `dist` contents together, including `index.html` pointing to:

- `assets/index-v_YDw5MQ.js`
- `assets/index-DUSb31n7.css`

Keep accompanying public files and web.config. Do not deploy the pre-existing dist.zip; it was not regenerated. No MVC view or assembly redeployment is needed for this fix. The production build must retain `VITE_MVC_ORIGIN=https://reacttesting.a2000clouderp.com`; it was already correct in the inspected release and local production settings.

After deployment, disable browser cache and reload the MVC parent, open the modal before scrolling, then scroll the MVC page and reopen it. Confirm title/header, close button, and footer remain visible. In the React iframe's DevTools context, inspect `.pm-dialog`: computed `transform` should be `none`, individual `translate` should supply the single `-50% -50%` shift, and inline left/top should match the received viewport center. Compare the loaded asset names above. Do not mistake a retained old CSS file for a failed viewport handshake.
