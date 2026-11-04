export function setMvcModalOpen(open: boolean) {
  if (window.parent === window) {
    return;
  }

  window.parent.postMessage(
    {
      type: "A2000_REACT_MODAL",
      open,
    },
    "*",
  );
}

export function openMvcModalBackdrop() {
  setMvcModalOpen(true);
}

export function closeMvcModalBackdrop() {
  setMvcModalOpen(false);
}
