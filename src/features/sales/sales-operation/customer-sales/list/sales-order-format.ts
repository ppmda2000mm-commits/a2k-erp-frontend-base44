export function formatSalesOrderValue(value: string | number | null | undefined): string {
  return value == null ? "" : String(value);
}

export function formatSalesOrderAmount(value: number | null | undefined): string {
  return value == null ? "" : value.toFixed(2);
}

export function formatSalesOrderDate(value: string | null | undefined): string {
  if (value == null || value === "") return "";
  // These are calendar dates: read the ISO date portion without timezone conversion.
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(value);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : value;
}
