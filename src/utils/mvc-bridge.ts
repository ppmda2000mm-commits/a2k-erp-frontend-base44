const mvcOrigin = import.meta.env.VITE_MVC_ORIGIN;

export function toggleMvcSidebar(): void {
  if (window.parent === window) {
    console.warn("React is not running inside an iframe.");
    return;
  }

  if (!mvcOrigin) {
    console.warn("VITE_MVC_ORIGIN is not configured.");
    return;
  }

  window.parent.postMessage(
    {
      source: "a2000-react",
      type: "TOGGLE_MVC_SIDEBAR",
    },
    mvcOrigin,
  );
}
