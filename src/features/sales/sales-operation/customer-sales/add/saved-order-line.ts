import { createOrderLineDraft } from "./order-line-draft";
import type { SavedSalesOrderLine } from "./types/saved-sales-order.types";
import type { OrderLineDraft, SalesOrderLine } from "./types/customer-sales-add.types";

function savedCalculationInputs(line: SavedSalesOrderLine) {
  const entries = Object.entries(line);
  const read = (names: string[]) => {
    for (const name of names) {
      const entry = entries.find(([key]) => key.toLowerCase() === name.toLowerCase());
      if (entry && entry[1] !== undefined) return { present: true, value: entry[1] };
    }
    return { present: false, value: undefined };
  };
  const inputs: NonNullable<SalesOrderLine["calculationInputs"]> = {};
  const legacy: Record<string, string> = {};
  for (const [key, sourceNames, operand] of [
    ["pwdDiscountAmount", ["SCPWDDiscountAmt", "pwdDiscountAmount"], "SCPWDDiscountAmt"],
    ["withholdingTaxRate", ["DWTGST", "withholdingTaxRate"], "withholdingTaxRate"],
  ] as const) {
    const source = read([...sourceNames]);
    if (!source.present) continue;
    // MVC Get_Detail uses SCPWDDiscountAmt ?? 0 and Convert.ToDecimal(nullable
    // price * DWTGST); its JSON footer operands likewise coerce explicit null to 0.
    // Preserve that explicit null separately; an omitted key is never supplied.
    if (source.value === null) {
      inputs[key] = null;
      legacy[operand] = "0";
    } else {
      legacy[operand] = String(source.value);
      if (
        (typeof source.value === "number" ||
          (typeof source.value === "string" && source.value.trim() !== "")) &&
        Number.isFinite(Number(source.value))
      ) {
        inputs[key] = Number(source.value);
      }
    }
  }
  const type = read(["DWTGSTType", "withholdingTaxType"]);
  if (type.present && (typeof type.value === "string" || type.value === null)) {
    inputs.withholdingTaxType = type.value;
    legacy.DWTGSTType = type.value ?? "";
  }
  // DWTGST is already fractional (0.01 = 1%); never divide it by 100 again.
  return { inputs, legacy };
}

export function refreshSavedOrderLine(
  stored: SavedSalesOrderLine,
  local: SalesOrderLine,
): OrderLineDraft {
  const knownReferences = local.details && local.quotationReferencesKnown !== false;
  const refreshed = savedOrderLine(
    {
      ...stored,
      detailSerialNumber: stored.detailSerialNumber ?? local.serverDetailSerialNumber,
      // Detail updates leave these noneditable calculation fields unchanged.
      // Omission in a projection is not an instruction to erase a known value.
      ...(stored.gst === undefined &&
      (stored.gstType === undefined || stored.gstType === local.details?.gstType)
        ? { gst: local.gstRate }
        : {}),
      ...(stored.isFoc === undefined ? { isFoc: local.isFoc } : {}),
      ...Object.fromEntries(
        (["lineDiscount1", "lineDiscount2", "lineDiscount3"] as const).flatMap((key, index) => {
          const value = local.details?.[(["discount1", "discount2", "discount3"] as const)[index]];
          return stored[key] === undefined &&
            value !== undefined &&
            value.trim() !== "" &&
            Number.isFinite(Number(value))
            ? [[key, Number(value) / 100]]
            : [];
        }),
      ),
      ...(knownReferences
        ? {
            quotationNumber:
              stored.quotationNumber === undefined
                ? local.details!.quotationNumber
                  ? Number(local.details!.quotationNumber)
                  : null
                : stored.quotationNumber,
            quotationLineNumber:
              stored.quotationLineNumber === undefined
                ? local.details!.quotationLineNumber
                  ? Number(local.details!.quotationLineNumber)
                  : null
                : stored.quotationLineNumber,
          }
        : {}),
    },
    local.id,
  );
  for (const [operand, raw] of [
    ["SCPWDDiscountAmt", "pwdDiscountAmount"],
    ["withholdingTaxRate", "withholdingTaxRate"],
    ["DWTGSTType", "withholdingTaxType"],
  ] as const) {
    if (Object.hasOwn(refreshed.details.legacy, operand)) continue;
    if (local.details && Object.hasOwn(local.details.legacy, operand))
      refreshed.details.legacy[operand] = local.details.legacy[operand];
    if (local.calculationInputs && Object.hasOwn(local.calculationInputs, raw)) {
      Object.assign(refreshed.calculationInputs!, { [raw]: local.calculationInputs[raw] });
      if (!Object.hasOwn(refreshed.details.legacy, operand))
        refreshed.details.legacy[operand] =
          local.calculationInputs[raw] == null
            ? raw === "withholdingTaxType"
              ? ""
              : "0"
            : String(local.calculationInputs[raw]);
    }
  }
  return refreshed;
}

// Local IDs are UI keys only. Every server operation uses serverSerialNumber.
export function savedOrderLine(line: SavedSalesOrderLine, id: number): OrderLineDraft {
  const calculation = savedCalculationInputs(line);
  const draft = createOrderLineDraft(id, {
    date: "",
    deliveryDate: line.itemDeliveryDate?.slice(0, 10) ?? "",
    warehouse: line.warehouse ?? "",
    gstType: line.gstType ?? "",
  });
  const referencesKnown =
    Object.hasOwn(line, "quotationNumber") &&
    line.quotationNumber !== undefined &&
    Object.hasOwn(line, "quotationLineNumber") &&
    line.quotationLineNumber !== undefined;
  return {
    ...draft,
    serverSerialNumber: line.serialNumber,
    serverDetailSerialNumber: line.detailSerialNumber,
    serverIdentityMissing: !Number.isInteger(line.serialNumber) || line.serialNumber <= 0,
    quotationReferencesKnown: referencesKnown,
    referenceLocked:
      !referencesKnown ||
      line.isReferenced === true ||
      !!line.quotationNumber ||
      !!line.quotationLineNumber ||
      (line.deliveredQuantity ?? 0) > 0,
    gstRate: line.gst ?? undefined,
    isFoc: line.isFoc,
    calculationInputs: calculation.inputs,
    discount1: line.lineDiscount1 === null ? 0 : line.lineDiscount1,
    discount2: line.lineDiscount2 === null ? 0 : line.lineDiscount2,
    discount3: line.lineDiscount3 === null ? 0 : line.lineDiscount3,
    product: line.product ?? "",
    description: line.productDescription ?? "",
    quantity: line.orderQuantity == null ? "" : String(line.orderQuantity),
    uom: line.uom ?? "",
    price: line.unitPrice == null ? "" : String(line.unitPrice),
    cs: line.clearFlag ?? "",
    listPrice: "",
    details: {
      ...draft.details,
      legacy: calculation.legacy,
      deliveryDate: line.itemDeliveryDate?.slice(0, 10) ?? "",
      lineRemarks: line.lineRemarks ?? "",
      itemMemo: line.detailMemo ?? "",
      quotationNumber: line.quotationNumber == null ? "" : String(line.quotationNumber),
      quotationLineNumber: line.quotationLineNumber == null ? "" : String(line.quotationLineNumber),
      discount1: line.lineDiscount1 === undefined ? "" : String((line.lineDiscount1 ?? 0) * 100),
      discount2: line.lineDiscount2 === undefined ? "" : String((line.lineDiscount2 ?? 0) * 100),
      discount3: line.lineDiscount3 === undefined ? "" : String((line.lineDiscount3 ?? 0) * 100),
    },
  };
}
