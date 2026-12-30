export type SortDirection = "asc" | "desc";

export type TableSort<Key extends string = string> = {
  key: Key;
  direction: SortDirection;
};

/** Flip the direction when sorting the active column, otherwise start ascending. */
export function toggleTableSort<Key extends string>(
  current: TableSort<Key>,
  key: Key,
): TableSort<Key> {
  return current.key === key
    ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
    : { key, direction: "asc" };
}

/** Locale-aware comparison that keeps empty values last regardless of direction. */
export function compareTableRows<Row, Key extends Extract<keyof Row, string>>(
  first: Row,
  second: Row,
  sort: TableSort<Key>,
): number {
  const firstValue = String(first[sort.key] ?? "");
  const secondValue = String(second[sort.key] ?? "");
  if (firstValue === secondValue) return 0;
  if (firstValue === "") return 1;
  if (secondValue === "") return -1;
  const comparison = firstValue.localeCompare(secondValue, undefined, {
    numeric: true,
    sensitivity: "base",
  });
  return sort.direction === "asc" ? comparison : -comparison;
}

/** Stable sort: rows with equal values keep their original order. */
export function sortTableRows<Row, Key extends Extract<keyof Row, string>>(
  rows: readonly Row[],
  sort: TableSort<Key>,
): Row[] {
  return rows
    .map((row, index) => ({ row, index }))
    .sort((first, second) => {
      const comparison = compareTableRows(first.row, second.row, sort);
      return comparison === 0 ? first.index - second.index : comparison;
    })
    .map(({ row }) => row);
}

export function getTotalPages(totalRows: number, pageSize: number): number {
  return Math.max(1, Math.ceil(totalRows / pageSize));
}

export function paginateRows<Row>(
  rows: readonly Row[],
  page: number,
  pageSize: number,
): Row[] {
  return rows.slice((page - 1) * pageSize, page * pageSize);
}
