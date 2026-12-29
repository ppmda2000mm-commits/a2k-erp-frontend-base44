import type {
  UnitOfMeasureDraft,
  UnitOfMeasureRow,
} from "../types/unit-of-measure.types";

/** Frontend-only illustrative records. Supplied values are preserved exactly. */
const SUPPLIED_RECORDS: UnitOfMeasureDraft[] = [
  { code: "CTN", description: "CARTON", remarks: "", peppolCode: "XCT" },
  { code: "DOZE", description: "DOZEN", remarks: "", peppolCode: "DZN" },
  { code: "EA", description: "Each", remarks: "", peppolCode: "EA" },
  { code: "G", description: "Gram", remarks: "", peppolCode: "GRM" },
  { code: "GAL", description: "gallons", remarks: "", peppolCode: "GLL" },
  { code: "KG", description: "KILOGRAM", remarks: "", peppolCode: "KGM" },
  { code: "LOT", description: "LOT", remarks: "", peppolCode: "XLT" },
  { code: "LT", description: "Litre", remarks: "", peppolCode: "undefined" },
];

/** Additional frontend-only illustrative records so the default page size supports three pages. */
const ILLUSTRATIVE_RECORDS: UnitOfMeasureDraft[] = [
  { code: "M", description: "METRE", remarks: "", peppolCode: "MTR" },
  { code: "M2", description: "SQUARE METRE", remarks: "", peppolCode: "MTK" },
  { code: "M3", description: "CUBIC METRE", remarks: "", peppolCode: "MTQ" },
  { code: "ML", description: "MILLILITRE", remarks: "", peppolCode: "MLT" },
  { code: "MM", description: "MILLIMETRE", remarks: "", peppolCode: "MMT" },
  { code: "NOS", description: "NUMBER", remarks: "", peppolCode: "EA" },
  { code: "OZ", description: "OUNCE", remarks: "", peppolCode: "ONZ" },
  { code: "PA", description: "PACKET", remarks: "", peppolCode: "PA" },
  { code: "PCS", description: "PIECES", remarks: "", peppolCode: "C62" },
  { code: "PK", description: "PACK", remarks: "", peppolCode: "PK" },
  { code: "PL", description: "PALLET", remarks: "", peppolCode: "PL" },
  { code: "PR", description: "PAIR", remarks: "", peppolCode: "PR" },
  { code: "QTR", description: "QUARTER", remarks: "", peppolCode: "QT" },
  { code: "RL", description: "ROLL", remarks: "", peppolCode: "RO" },
  { code: "SET", description: "SET", remarks: "", peppolCode: "SET" },
  { code: "SHT", description: "SHEET", remarks: "", peppolCode: "ST" },
  { code: "SQM", description: "SQUARE METRE", remarks: "", peppolCode: "MTK" },
  { code: "TIN", description: "TIN", remarks: "", peppolCode: "TN" },
  { code: "TON", description: "TONNE", remarks: "", peppolCode: "TNE" },
  { code: "TUB", description: "TUBE", remarks: "", peppolCode: "TU" },
  { code: "YD", description: "YARD", remarks: "", peppolCode: "YRD" },
  { code: "YDS", description: "YARDS", remarks: "", peppolCode: "YRD" },
];

export const PEPPOL_CODE_OPTIONS: readonly string[] = Array.from(
  new Set(
    [...SUPPLIED_RECORDS, ...ILLUSTRATIVE_RECORDS]
      .map((row) => row.peppolCode)
      .filter((code) => code !== "undefined" && code !== ""),
  ),
).sort((first, second) => first.localeCompare(second, undefined, { numeric: true }));

export function createEmptyUnitOfMeasureDraft(): UnitOfMeasureDraft {
  return { code: "", description: "", remarks: "", peppolCode: "" };
}

export function createInitialUnitOfMeasures(): UnitOfMeasureRow[] {
  return [...SUPPLIED_RECORDS, ...ILLUSTRATIVE_RECORDS].map((row, index) => ({
    ...row,
    id: `uom-${index + 1}`,
  }));
}
