export function focusLineField(container: HTMLElement | null, key: string) {
  const control = container?.querySelector<HTMLElement>(`[data-validation-key="${key}"]`);
  if (!control) return false;
  // A field can move into a collapsible section without losing error navigation.
  let parent = control.parentElement;
  while (parent && parent !== container) {
    if (parent instanceof HTMLDetailsElement) parent.open = true;
    parent = parent.parentElement;
  }
  const input = control.matches("input, select, textarea, button")
    ? control
    : control.querySelector<HTMLElement>("input, select, textarea, button");
  input?.focus({ preventScroll: true });
  control.scrollIntoView({ block: "center", behavior: "smooth" });
  return !!input;
}
