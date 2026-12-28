import { useDismissOnDialogDrag } from "./use-dismiss-on-dialog-drag";
import {
  useLayoutEffect,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { useDialogLayer } from "./dialog-layer";

type Props = HTMLAttributes<HTMLDivElement> & {
  anchorRef: RefObject<HTMLElement | null>;
  menuRef: RefObject<HTMLDivElement | null>;
  onDismiss: () => void;
};

// Keep options outside transformed/scrolling dialog content. Input focus stays
// in the dialog while options are clicked, including in nested dialogs.
export function FloatingSelectMenu({ anchorRef, menuRef, onDismiss, children, ...props }: Props) {
  useDismissOnDialogDrag(anchorRef, onDismiss);
  const layer = useDialogLayer();
  const [position, setPosition] = useState<CSSProperties>({ visibility: "hidden" });

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const menu = menuRef.current;
    if (!anchor || !menu) return;
    let host: { left: number; top: number; width: number; height: number } | undefined;
    let viewportFrame = 0;
    const update = () => {
      const rect = anchor.getBoundingClientRect();
      const viewport = window.visualViewport;
      const left = Math.max(viewport?.offsetLeft ?? 0, host?.left ?? 0) + 8;
      const top = Math.max(viewport?.offsetTop ?? 0, host?.top ?? 0) + 8;
      const right =
        Math.min(
          (viewport?.offsetLeft ?? 0) + (viewport?.width ?? window.innerWidth),
          host ? host.left + host.width : Infinity,
        ) - 8;
      const bottom =
        Math.min(
          (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight),
          host ? host.top + host.height : Infinity,
        ) - 8;
      const below = Math.max(0, bottom - rect.bottom - 4);
      const above = Math.max(0, rect.top - top - 4);
      const desired = Math.min(240, menu.scrollHeight + 2);
      const upwards = below < desired && above > below;
      const height = Math.min(desired, upwards ? above : below);
      const computed = getComputedStyle(anchor);
      const theme: Record<string, string> = {};
      for (const token of [
        "border",
        "popover",
        "popover-foreground",
        "card",
        "foreground",
        "accent",
        "muted-foreground",
        "global-font-size",
      ]) {
        theme[`--${token}`] = computed.getPropertyValue(`--${token}`);
      }
      setPosition({
        ...theme,
        position: "fixed",
        left: Math.max(left, Math.min(rect.left, right - Math.min(rect.width, right - left))),
        top: upwards ? rect.top - 4 - height : rect.bottom + 4,
        width: Math.max(0, Math.min(rect.width, right - left)),
        maxHeight: height,
        margin: 0,
        overflowY: "auto",
        overscrollBehavior: "contain",
        boxSizing: "border-box",
        pointerEvents: "auto",
        fontFamily: computed.fontFamily,
        fontSize: "var(--global-font-size, 14px)",
        visibility: height > 0 && rect.bottom >= top && rect.top <= bottom ? "visible" : "hidden",
      });
    };
    const origin = import.meta.env.VITE_MVC_ORIGIN;
    const receive = (event: MessageEvent) => {
      if (
        !origin ||
        event.origin !== origin ||
        event.source !== window.parent ||
        event.data?.type !== "A2000_MVC_VISIBLE_VIEWPORT"
      )
        return;
      const rect = event.data.rect;
      if (
        !rect ||
        ![rect.left, rect.top, rect.width, rect.height].every(
          (value) => typeof value === "number" && Number.isFinite(value),
        ) ||
        rect.width < 0 ||
        rect.height < 0
      )
        return;
      host = rect;
      update();
      // The dialog consumes this same message through React. Measure again
      // after its new viewport-centered position has been committed.
      cancelAnimationFrame(viewportFrame);
      viewportFrame = requestAnimationFrame(update);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(anchor);
    observer.observe(menu);
    // Observe content changes too: a capped menu keeps the same outer size.
    if (menu.firstElementChild) observer.observe(menu.firstElementChild);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);
    window.addEventListener("message", receive);
    if (origin && window.parent !== window)
      window.parent.postMessage({ type: "A2000_MVC_VISIBLE_VIEWPORT_REQUEST" }, origin);
    return () => {
      cancelAnimationFrame(viewportFrame);
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
      window.removeEventListener("message", receive);
    };
  }, [anchorRef, menuRef]);

  return createPortal(
    <div
      {...props}
      ref={menuRef}
      // Radix's document scroll lock treats body portals as outside the modal.
      // Keep native menu scrolling without forwarding it to that lock.
      onWheel={(event) => {
        event.stopPropagation();
        props.onWheel?.(event);
      }}
      onTouchMove={(event) => {
        event.stopPropagation();
        props.onTouchMove?.(event);
      }}
      style={{ ...position, zIndex: layer.zIndex + 2 }}
    >
      {children}
    </div>,
    document.body,
  );
}
