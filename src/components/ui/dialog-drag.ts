export const dialogDragStartEvent = "erp-dialog-drag-start";
export type DragBounds = { left: number; top: number; width: number; height: number };
const interactive =
  'button, input, textarea, select, a, label, [role="button"], [role="combobox"], [contenteditable]:not([contenteditable="false"]), [data-no-dialog-drag]';

export function clampDialog(rect: DragBounds, bounds: DragBounds, titleHeight: number) {
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
  // Oversized dialogs stay aligned with the visible left edge; their title bar
  // must remain reachable even when the body cannot fit in the viewport.
  return {
    x:
      clamp(rect.left, bounds.left, bounds.left + Math.max(0, bounds.width - rect.width)) -
      rect.left,
    y:
      clamp(
        rect.top,
        bounds.top,
        bounds.top +
          Math.max(0, bounds.height - (rect.height <= bounds.height ? rect.height : titleHeight)),
      ) - rect.top,
  };
}

export function installDialogDrag(
  node: HTMLElement,
  options: {
    topmost: () => boolean;
    bounds: () => DragBounds | null;
  },
) {
  let offset = { x: 0, y: 0 };
  let gesture: { id: number; x: number; y: number; offset: typeof offset } | null = null;
  const originalTransform = node.style.transform;
  let baseTransform = getComputedStyle(node).transform;
  const apply = () => {
    node.style.transform = `translate(${offset.x}px, ${offset.y}px) ${baseTransform === "none" ? "" : baseTransform}`;
  };
  const constrain = () => {
    const bounds = options.bounds();
    if (!bounds || bounds.width <= 0 || bounds.height <= 0) return;
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const title = node.querySelector<HTMLElement>("[data-dialog-drag-handle]");
    const titleRect = title?.getBoundingClientRect();
    const titleBottom =
      titleRect && Number.isFinite(titleRect.top)
        ? titleRect.top - rect.top + titleRect.height
        : titleRect?.height || 40;
    const correction = clampDialog(rect, bounds, titleBottom);
    offset = { x: offset.x + correction.x, y: offset.y + correction.y };
    apply();
  };
  const stop = () => {
    if (!gesture) return;
    const id = gesture.id;
    gesture = null;
    if (node.hasPointerCapture(id)) node.releasePointerCapture(id);
    node.removeAttribute("data-dialog-dragging");
  };
  const down = (event: PointerEvent) => {
    const target = event.target instanceof Element ? event.target : null;
    if (
      !options.topmost() ||
      !event.isPrimary ||
      event.button !== 0 ||
      !target ||
      target.closest("[data-draggable-dialog]") !== node ||
      target.closest(interactive)
    )
      return;
    const handle = target.closest<HTMLElement>("[data-dialog-drag-handle]");
    if (!handle || handle.closest("[data-draggable-dialog]") !== node) return;
    const bounds = options.bounds();
    if (!bounds || bounds.width <= 0 || bounds.height <= 0) return;
    node.dispatchEvent(new Event(dialogDragStartEvent));
    event.preventDefault();
    node.setPointerCapture(event.pointerId);
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, offset: { ...offset } };
    node.setAttribute("data-dialog-dragging", "");
  };
  const move = (event: PointerEvent) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    if (!options.topmost()) {
      stop();
      return;
    }
    offset = {
      x: gesture.offset.x + event.clientX - gesture.x,
      y: gesture.offset.y + event.clientY - gesture.y,
    };
    apply();
    constrain();
  };
  const end = (event: PointerEvent) => {
    if (gesture?.id === event.pointerId) stop();
  };
  let frame = 0;
  const recheck = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      // Recompute CSS centering transforms after size changes (percentage
      // transforms must follow the new dialog dimensions).
      node.style.transform = originalTransform;
      baseTransform = getComputedStyle(node).transform;
      apply();
      constrain();
      // A scroll/resize can move the base position during capture. End that
      // gesture so the next move cannot jump back to its former coordinates.
      stop();
    });
  };
  node.addEventListener("pointerdown", down);
  node.addEventListener("pointermove", move);
  node.addEventListener("pointerup", end);
  node.addEventListener("pointercancel", end);
  node.addEventListener("lostpointercapture", end);
  window.addEventListener("resize", recheck);
  window.addEventListener("scroll", recheck, true);
  window.visualViewport?.addEventListener("resize", recheck);
  window.visualViewport?.addEventListener("scroll", recheck);
  const observer = new ResizeObserver(recheck);
  observer.observe(node);
  recheck();
  return {
    recheck,
    dispose: () => {
      stop();
      cancelAnimationFrame(frame);
      observer.disconnect();
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", end);
      node.removeEventListener("pointercancel", end);
      node.removeEventListener("lostpointercapture", end);
      window.removeEventListener("resize", recheck);
      window.removeEventListener("scroll", recheck, true);
      window.visualViewport?.removeEventListener("resize", recheck);
      window.visualViewport?.removeEventListener("scroll", recheck);
      node.style.transform = originalTransform;
    },
  };
}
