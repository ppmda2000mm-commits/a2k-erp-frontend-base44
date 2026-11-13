import type { SalesOrderLine } from "./types/customer-sales-add.types";
export const defaultCoGstType = (...codes: (string | null | undefined)[]) =>
  codes.find((code) => code?.trim())?.trim() ?? "";
export function coGstRate(rates: Record<string, number> | undefined, code: string): number | undefined {
  const key = code.trim();
  const rate = rates && Object.hasOwn(rates, key) ? rates[key] : undefined;
  return typeof rate === "number" && Number.isFinite(rate) && rate >= 0 ? rate : undefined;
}
export function coLineGstErrors(lines: SalesOrderLine[], rates?: Record<string, number>) {
  const errors: Record<string, string> = {};
  for (const line of lines) {
    // Unchanged saved lines may retain their historical stored rate.
    if (line.serverSerialNumber != null && line.gstRate != null && Number.isFinite(line.gstRate)) continue;
    const code = line.details?.gstType ?? "";
    if (coGstRate(rates, code) === undefined)
      errors[`line:${line.id}.gstType`] = `Item ${line.product || line.id}: ${code.trim() ? 'GST code "' + code + '" has no active sales rate.' : 'GST type is missing.'} Open this item and select an active sales GST type.`;
  }
  return errors;
}
