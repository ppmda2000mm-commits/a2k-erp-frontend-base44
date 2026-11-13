/** Display labels only: option values and API payloads remain IDs. */
export function formatOptionLabel(id: string, text?: string | null): string {
  const label = text?.trim();
  return !label || label === id.trim() ? id : `${id} — ${label}`;
}

export function matchesOption(
  option: { id: string; text?: string | null },
  search: string,
): boolean {
  const term = search.trim().toLocaleLowerCase();
  return (
    option.id.toLocaleLowerCase().includes(term) ||
    (option.text ?? "").toLocaleLowerCase().includes(term)
  );
}
