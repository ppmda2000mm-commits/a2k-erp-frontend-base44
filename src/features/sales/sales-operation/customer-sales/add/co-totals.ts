import { CalFooters, PH_CalFooters, RD } from "./co-footer";
import type { CoHeaderDraft } from "./co-save-coordinator";
import type { SalesOrderLine } from "./types/customer-sales-add.types";

export type CoTotals = {
  subtotal: number;
  gstAmount: number;
  billAmount: number;
  displayedBillAmount: number;
  totalLessTax: number;
  withholdingTax: number;
  totalDiscount: number;
  pwdDiscount: number;
};
export type CoCalculationSettings = {
  roundingFormat: number;
  countryCode: string;
  seniorCitizenPwdEnabled?: boolean;
  withholdingTaxTypeEnabled?: boolean;
};
function discountOrZero<T>(value: T, zero: T): T {
  return value == null || (typeof value === "string" && value.trim() === "") ? zero : value;
}

// Normalize calculation copies, never editable order state. Saved row operands
// remain fractions; editable details remain percentages. Supplied invalid values
// are retained so validation, rather than defaulting, rejects them.
export function normalizeCoCalculationLines(lines: SalesOrderLine[]): SalesOrderLine[] {
  return lines.map((line) => ({
    ...line,
    discount1: discountOrZero(line.discount1, 0),
    discount2: discountOrZero(line.discount2, 0),
    discount3: discountOrZero(line.discount3, 0),
    ...(line.details
      ? {
          details: {
            ...line.details,
            discount1: discountOrZero(line.details.discount1, "0"),
            discount2: discountOrZero(line.details.discount2, "0"),
            discount3: discountOrZero(line.details.discount3, "0"),
          },
        }
      : {}),
  }));
}

export function coTotalsMissingInputs(
  lines: SalesOrderLine[],
  settings?: CoCalculationSettings,
  header?: CoHeaderDraft,
): string[] {
  return missingNormalizedInputs(normalizeCoCalculationLines(lines), settings, header);
}
function missingNormalizedInputs(
  lines: SalesOrderLine[],
  settings?: CoCalculationSettings,
  header?: CoHeaderDraft,
): string[] {
  const missing: string[] = [];
  if (
    !settings ||
    !Number.isInteger(settings.roundingFormat) ||
    settings.roundingFormat < 0 ||
    settings.roundingFormat > 8
  )
    missing.push("settings.roundingFormat");
  if (typeof settings?.countryCode !== "string" || !settings.countryCode.trim())
    missing.push("settings.countryCode");
  if (lines.some((l) => l.gstRate == null || !Number.isFinite(l.gstRate)))
    missing.push("lines.gstRate");
  for (const line of lines) {
    const label = line.product ? `Item ${line.product}` : "New item";
    if (!finiteOperand(line.quantity)) missing.push(`${label}: quantity`);
    if (!finiteOperand(line.price)) missing.push(`${label}: unit price`);
    for (const key of ["discount1", "discount2", "discount3"] as const) {
      const value = lineDiscount(line, key);
      if (!Number.isFinite(value) || value < 0 || value > 1)
        missing.push(`${label}: ${key} (0–100%)`);
    }
  }
  if (header)
    for (const key of ["gstFixed", "roundingDifference"] as const) {
      if (!Number.isFinite(optionalZeroOperand(header.fields[key])))
        missing.push(key === "gstFixed" ? "GST Fixed" : "Rounding Diff / header discount");
    }
  if (settings?.countryCode === "PH") {
    if (typeof settings.seniorCitizenPwdEnabled !== "boolean")
      missing.push("settings.seniorCitizenPwdEnabled");
    if (typeof settings.withholdingTaxTypeEnabled !== "boolean")
      missing.push("settings.withholdingTaxTypeEnabled");
    // Existing rows must retain their stored amounts even if the current user's controls are hidden.
    if (
      lines.some(
        (line) =>
          !Number.isFinite(phOperand(line, "SCPWDDiscountAmt", settings.seniorCitizenPwdEnabled)),
      )
    )
      missing.push("lines.SCPWDDiscountAmt");
    if (
      lines.some(
        (line) =>
          !Number.isFinite(
            phOperand(line, "withholdingTaxRate", settings.withholdingTaxTypeEnabled),
          ),
      )
    )
      missing.push("lines.withholdingTaxRate");
  }
  return missing;
}
function finiteOperand(value: string | undefined) {
  return value != null && value.trim() !== "" && Number.isFinite(Number(value));
}
// Only optional zero-neutral inputs use this default; malformed values stay invalid.
function optionalZeroOperand(value: unknown): number {
  if (value == null || (typeof value === "string" && value.trim() === "")) return 0;
  return typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
}
function lineDiscount(line: SalesOrderLine, key: "discount1" | "discount2" | "discount3") {
  // Editable details are percentages; saved row operands without details are fractions.
  return line.details
    ? optionalZeroOperand(line.details[key]) / 100
    : optionalZeroOperand(line[key]);
}
function phOperand(line: SalesOrderLine, key: string, enabled?: boolean) {
  const legacy = line.details?.legacy;
  if (legacy && Object.hasOwn(legacy, key))
    return finiteOperand(legacy[key]) ? Number(legacy[key]) : NaN;
  // Only an unpersisted local draft with the feature explicitly disabled has a
  // contract-defined absent operand of zero. Saved rows must supply their data.
  return line.serverSerialNumber == null &&
    !line.serverIdentityMissing &&
    line.details &&
    enabled === false
    ? 0
    : NaN;
}
// Get_Detail uses C# Math.Round(gross, 6), whose midpoint rule is ToEven.
function legacyGross(value: number) {
  if (Math.abs(value) >= 1e16) return value;
  const scaled = Math.abs(value * 1e6),
    floor = Math.floor(scaled),
    fraction = scaled - floor;
  return (
    (Math.sign(value) *
      (floor + (fraction > 0.5 || (fraction === 0.5 && floor % 2 !== 0) ? 1 : 0))) /
    1e6
  );
}
function calculateAmounts(
  h: CoHeaderDraft,
  lines: SalesOrderLine[],
  settings?: CoCalculationSettings,
  allowMissingGst = false,
): CoTotals | null {
  // These are company settings, not the delivery country or guessed tax defaults.
  const inputs = normalizeCoCalculationLines(lines);
  const missing = missingNormalizedInputs(inputs, settings, h);
  if (missing.some((key) => !allowMissingGst || key !== "lines.gstRate") || !settings) return null;
  const rows = inputs.map((line) => {
    const row = Array<number>(68).fill(0);
    row[3] = Number(line.quantity);
    row[5] = Number(line.price);
    row[18] = line.gstRate == null ? NaN : line.gstRate;
    row[24] = lineDiscount(line, "discount1");
    row[25] = lineDiscount(line, "discount2");
    row[26] = lineDiscount(line, "discount3");
    // MVC Get_Detail column 65 derives this amount, it is not a persisted setting.
    const discount = Math.abs((1 - row[24]) * (1 - row[25]) * (1 - row[26]));
    row[65] = (1 - discount) * legacyGross(row[3] * row[5]);
    // getDetailFormData initializes these to zero only when the trusted feature is disabled.
    row[66] = phOperand(line, "withholdingTaxRate", settings.withholdingTaxTypeEnabled);
    row[7] = phOperand(line, "SCPWDDiscountAmt", settings.seniorCitizenPwdEnabled);
    return row;
  });
  const ph = settings?.countryCode === "PH";
  if (ph && rows.some((row) => ![row[65], row[66], row[7]].every(Number.isFinite))) return null;
  const fixed = optionalZeroOperand(h.fields.gstFixed),
    discount = optionalZeroOperand(h.fields.roundingDifference);
  const result = ph
    ? PH_CalFooters(
        rows,
        12,
        18,
        h.flags.taxInclusive,
        fixed,
        discount,
        3,
        5,
        24,
        25,
        26,
        0,
        true,
        11,
        65,
        17,
        66,
        7,
        settings!.roundingFormat,
        settings!.countryCode,
      )
    : CalFooters(
        rows,
        12,
        18,
        h.flags.taxInclusive,
        fixed,
        discount,
        3,
        5,
        24,
        25,
        26,
        0,
        false,
        0,
        0,
        0,
        0,
        settings.roundingFormat,
        settings.countryCode,
      );
  // MVC callCalFooter displays these with RD(..., 2). Update_BillAmt persists
  // subtotal when inclusive, bill amount when exclusive (not the displayed inclusive net).
  const totals = {
    ...result,
    displayedBillAmount: RD(result.billAmount, 2),
    billAmount: RD(h.flags.taxInclusive ? result.subtotal : result.billAmount, 2),
    gstAmount: RD(result.gstAmount, 2),
  };
  return allowMissingGst || Object.values(totals).every(Number.isFinite) ? totals : null;
}

// Save/preflight still require the complete calculation, including confirmed GST rates.
export function calculateCoTotals(h: CoHeaderDraft, lines: SalesOrderLine[], settings?: CoCalculationSettings): CoTotals | null {
  return calculateAmounts(h, lines, settings);
}
export type CoFooterAmounts = {
  subtotal: number | null;
  gstAmount: number | null;
  totalLessTax: number | null;
  displayedBillAmount: number | null;
};
// These partial amounts are for rendering only; never use them in a save payload.
export function calculateCoFooterAmounts(h: CoHeaderDraft, lines: SalesOrderLine[], settings?: CoCalculationSettings): CoFooterAmounts {
  const amounts = lines.length ? calculateAmounts(h, lines, settings, true) : null;
  const available = (value: number | undefined) => value != null && Number.isFinite(value) ? value : null;
  return {
    subtotal: available(amounts?.subtotal),
    gstAmount: available(amounts?.gstAmount),
    totalLessTax: available(amounts?.totalLessTax),
    displayedBillAmount: available(amounts?.displayedBillAmount),
  };
}
