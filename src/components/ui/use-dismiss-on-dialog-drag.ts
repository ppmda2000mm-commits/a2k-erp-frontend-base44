import { useLayoutEffect, useRef, type RefObject } from "react";
import { dialogDragStartEvent } from "./dialog-drag";

// Listen on the trigger's closest dialog, not the portalled menu's DOM ancestry.
// Nested dialogs and unrelated popups must not dismiss one another.
export function useDismissOnDialogDrag(
  anchorRef: RefObject<HTMLElement | null>,
  dismiss: () => void,
) {
  const latest = useRef(dismiss);
  useLayoutEffect(() => {
    latest.current = dismiss;
  });
  useLayoutEffect(() => {
    const owner = anchorRef.current?.closest("[data-draggable-dialog]");
    if (!owner) return;
    const close = () => latest.current();
    owner.addEventListener(dialogDragStartEvent, close);
    return () => owner.removeEventListener(dialogDragStartEvent, close);
  }, [anchorRef]);
}
