import type {
  OrderLineDetails,
  OrderLineDraft,
  SalesOrderLine,
} from "./types/customer-sales-add.types";

export type OrderLineChanges = Partial<Omit<OrderLineDraft, "details">> & {
  details?: Partial<OrderLineDetails>;
};
const defined = <T extends object>(value: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined),
  ) as Partial<T>;

// Forms own editable fields, not the complete saved calculation record.
export function overlayOrderLine(
  original: SalesOrderLine,
  changes: OrderLineChanges,
): SalesOrderLine {
  const { details, calculationInputs, ...fields } = changes;
  const result: SalesOrderLine = { ...original, ...defined(fields), id: original.id };
  if (original.details)
    result.details = {
      ...original.details,
      ...defined(details ?? {}),
      legacy: {
        ...original.details.legacy,
        ...Object.fromEntries(
          Object.entries(details?.legacy ?? {}).filter(([, value]) => value !== undefined),
        ),
      },
    };
  if (original.calculationInputs || calculationInputs)
    result.calculationInputs = {
      ...original.calculationInputs,
      ...defined(calculationInputs ?? {}),
    };
  if (original.serverSerialNumber != null) result.serverSerialNumber = original.serverSerialNumber;
  if (original.serverDetailSerialNumber != null)
    result.serverDetailSerialNumber = original.serverDetailSerialNumber;
  if (
    details?.gstType !== undefined &&
    details.gstType !== original.details?.gstType &&
    changes.gstRate === undefined
  ) {
    // A changed GST code needs its own confirmed rate, not the original rate.
    result.gstRate = undefined;
  }
  return result;
}

// Replace an edited row by local identity; a new Add Item draft is appended once.
export function orderCalculationLines(
  lines: SalesOrderLine[],
  draft?: OrderLineDraft | null,
): SalesOrderLine[] {
  if (!draft) return lines;
  return lines.some((line) => line.id === draft.id)
    ? lines.map((line) => (line.id === draft.id ? overlayOrderLine(line, draft) : line))
    : [...lines, draft];
}
