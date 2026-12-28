import {
  productTextFields,
  productNumberFields,
  productBooleanFields,
  type ProductUpdateRequest,
} from "./types/product-maintenance.types";
export function newProductValues(): ProductUpdateRequest {
  return Object.fromEntries([
    ...productTextFields.map((key) => [key, ""]),
    ...productNumberFields.map((key) => [key, 0]),
    ...productBooleanFields.map((key) => [key, false]),
  ]) as ProductUpdateRequest;
}
export function productContractIssues(detail: Record<string, unknown>): string[] {
  return [
    ...productTextFields.filter((key) => typeof detail[key] !== "string"),
    ...productNumberFields.filter(
      (key) => typeof detail[key] !== "number" || !Number.isFinite(detail[key]),
    ),
    ...productBooleanFields.filter((key) => typeof detail[key] !== "boolean"),
  ];
}
export function buildProductUpdate(
  detail: Record<string, unknown>,
  edits: Record<string, string | boolean>,
): ProductUpdateRequest {
  const missing = productContractIssues(detail);
  if (missing.length)
    throw new Error(
      `Product GET contract is missing or has unsupported values for: ${missing.join(", ")}. Supply the full detail/nullable API contract before updating.`,
    );
  const result: Record<string, string | number | boolean> = {};
  for (const key of productTextFields)
    result[key] = key in edits ? String(edits[key]) : (detail[key] as string);
  for (const key of productNumberFields) {
    const value = key in edits ? String(edits[key]) : null;
    if (value !== null && (!value.trim() || !Number.isFinite(Number(value))))
      throw new Error(`Enter a valid number for ${key}.`);
    result[key] = value !== null ? Number(value) : (detail[key] as number);
  }
  for (const key of productBooleanFields)
    result[key] = key in edits ? edits[key] === true : (detail[key] as boolean);
  if (!String(result.productName).trim()) throw new Error("Description is required.");
  return result as ProductUpdateRequest;
}
