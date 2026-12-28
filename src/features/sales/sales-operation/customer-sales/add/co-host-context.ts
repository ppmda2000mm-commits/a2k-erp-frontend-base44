import { coGstRate } from "./co-gst";
import { mvcParentOrigin } from "@/services/common/mvc-session";
import type { CoHeaderDraft } from "./co-save-coordinator";
import { calculateCoFooterAmounts, calculateCoTotals, coTotalsMissingInputs, type CoCalculationSettings } from "./co-totals";
import type { SalesOrderLine } from "./types/customer-sales-add.types";

export type CoHostContext = {
  company: string;
  transactionType: string;
  transactionDate: string;
  permissions: { create: boolean; edit: boolean; view: boolean };
  settings: CoCalculationSettings;
  taxRates: Record<string, number>;
  defaultGstType: string;
  taxRateUnit?: "fraction";
  errors: Record<string, string>;
};
// The installed MVC CoEditorContext serializes SMGSTType.GST / 100.
// Legacy Sale GSTType formats that same stored fractional GST * 100 for display.
// Undo that bridge-only conversion once here; selectors and saved GET rates stay fractional.
export function normalizeCoHostContext(value: unknown): unknown {
  if (!value || typeof value !== "object") return value;
  const c = value as CoHostContext & { taxRateUnit?: string };
  if (c.taxRateUnit && c.taxRateUnit !== "fraction") return value;
  if (!c.taxRates || typeof c.taxRates !== "object" || Array.isArray(c.taxRates)) return value;
  return {
    ...c,
    taxRateUnit: "fraction",
    taxRates: Object.fromEntries(
      Object.entries(c.taxRates).map(([code, rate]) => [
        code.trim(),
        typeof rate === "number" && Number.isFinite(rate)
          ? c.taxRateUnit === "fraction"
            ? rate
            : Number((rate * 100).toPrecision(15))
          : rate,
      ]),
    ),
  };
}
export function gstRateLabel(code: string, fractionalRate: number) {
  return `${code} (${Number((fractionalRate * 100).toPrecision(15))}%)`;
}
export function coContextMissingMessage(missing: string[]) {
  const labels: Record<string, string> = {
    "settings.roundingFormat": "company rounding precision",
    "settings.countryCode": "company calculation country",
    "settings.seniorCitizenPwdEnabled": "senior citizen/PWD feature setting",
    "settings.withholdingTaxTypeEnabled": "withholding-tax feature setting",
    "lines.gstRate": "the GST rate for one or more items (select an active GST type)",
    "lines.SCPWDDiscountAmt": "stored PWD discount amounts for saved items",
    "lines.withholdingTaxRate": "stored withholding-tax rates for saved items",
  };
  return missing.length
    ? "Missing calculation data: " +
        missing.map((key) => labels[key] ?? key).join("; ") +
        ". Retry settings; if it remains unavailable, ask your administrator to supply these values."
    : "";
}
export function isCoHostContext(value: unknown): value is CoHostContext {
  if (!value || typeof value !== "object") return false;
  const c = value as CoHostContext;
  return (
    typeof c.company === "string" &&
    ["CO", "CW"].includes(c.transactionType) &&
    typeof c.transactionDate === "string" &&
    !!c.permissions &&
    [c.permissions.create, c.permissions.edit, c.permissions.view].every(
      (v) => typeof v === "boolean",
    ) &&
    !!c.settings &&
    Number.isInteger(c.settings.roundingFormat) &&
    c.settings.roundingFormat >= 0 &&
    c.settings.roundingFormat <= 8 &&
    typeof c.settings.countryCode === "string" &&
    !!c.settings.countryCode &&
    (c.settings.countryCode !== "PH" ||
      [c.settings.seniorCitizenPwdEnabled, c.settings.withholdingTaxTypeEnabled].every(
        (v) => typeof v === "boolean",
      )) &&
    !!c.taxRates &&
    typeof c.taxRates === "object" &&
    !Array.isArray(c.taxRates) &&
    (c.taxRateUnit == null || c.taxRateUnit === "fraction") &&
    Object.values(c.taxRates).every(
      (rate) => typeof rate === "number" && Number.isFinite(rate) && rate >= 0,
    ) &&
    typeof c.defaultGstType === "string" &&
    !!c.errors &&
    Object.values(c.errors).every((e) => typeof e === "string")
  );
}
export function requestCoHostContext(
  company: string,
  transactionType: string,
  transactionDate: string,
): Promise<CoHostContext> {
  const origin = mvcParentOrigin(),
    requestId = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
    };
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== origin ||
        event.source !== window.parent ||
        event.data?.type !== "A2000_CO_CONTEXT_RESULT" ||
        event.data.requestId !== requestId
      )
        return;
      cleanup();
      const c = normalizeCoHostContext(event.data.context);
      if (
        !isCoHostContext(c) ||
        c.company !== company ||
        c.transactionType !== transactionType ||
        c.transactionDate !== transactionDate
      ) {
        // Contract keys only; never log the context, user, company, or line data.
        const missing = coTotalsMissingInputs([], (c as CoHostContext | null)?.settings);
        console.warn("[CO context] ERP_CONTEXT_INVALID", missing);
        reject(
          new Error(
            "ERP order validation context is unavailable or mismatched. " +
              (c
                ? coContextMissingMessage(missing) ||
                  "Check the active company, date, permissions and GST rate response; reload the ERP session and retry settings."
                : "The ERP session returned no calculation settings. Reload the ERP session and retry settings."),
          ),
        );
        return;
      }
      resolve(c);
    };
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("ERP order validation timed out."));
    }, 15000);
    window.addEventListener("message", receive);
    window.parent.postMessage(
      { type: "A2000_CO_CONTEXT_REQUEST", requestId, transactionType, transactionDate },
      origin,
    );
  });
}
export function coContextErrors(c: CoHostContext, existing: boolean) {
  const errors = { ...c.errors };
  if (!c.permissions.view || !(existing ? c.permissions.edit : c.permissions.create))
    errors.rules = "You do not have permission to save this order.";
  return errors;
}
export function contextLines(lines: SalesOrderLine[], c?: CoHostContext) {
  return lines.map((line) =>
    line.serverSerialNumber != null && line.gstRate != null
      ? line
      : {
          ...line,
          gstRate: coGstRate(c?.taxRates, line.details?.gstType ?? ""),
        },
  );
}
export function coContextMissingInputs(
  lines: SalesOrderLine[],
  c?: CoHostContext,
  header?: CoHeaderDraft,
) {
  return coTotalsMissingInputs(contextLines(lines, c), c?.settings, header);
}
export function coContextCalculation(h: CoHeaderDraft, lines: SalesOrderLine[], c?: CoHostContext) {
  const inputs = contextLines(lines, c);
  return {
    totals: calculateCoTotals(h, inputs, c?.settings),
    footerAmounts: calculateCoFooterAmounts(h, inputs, c?.settings),
    missingInputs: coTotalsMissingInputs(inputs, c?.settings, h),
  };
}
export function coContextTotals(h: CoHeaderDraft, lines: SalesOrderLine[], c?: CoHostContext) {
  return coContextCalculation(h, lines, c).totals;
}
