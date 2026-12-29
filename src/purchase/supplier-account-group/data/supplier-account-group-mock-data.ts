import type {
  SupplierAccountGroupDraft,
  SupplierAccountGroupRow,
} from "../types/supplier-account-group.types";

/** Frontend-only sample records. Page one preserves the supplied values exactly. */
const SUPPLIED_PAGE_ONE: SupplierAccountGroupDraft[] = [
  {
    group: "mm",
    description: "mm",
    purchase: "A00003",
    creditor: "A00003",
    purchaseReturn: "A00003",
    discount: "A00003",
  },
  {
    group: "OTD",
    description: "Other Trade creditor",
    purchase: "A00003",
    creditor: "A00003",
    purchaseReturn: "L30200",
    discount: "A00202",
  },
  {
    group: "OTH",
    description: "Other Creditors",
    purchase: "L35500",
    creditor: "L30200",
    purchaseReturn: "L35500",
    discount: "E31050",
  },
  {
    group: "RM",
    description: "RM",
    purchase: "L35500",
    creditor: "L30100",
    purchaseReturn: "L35500",
    discount: "",
  },
  {
    group: "RR",
    description: "RR",
    purchase: "L35500",
    creditor: "L30100",
    purchaseReturn: "L35500",
    discount: "",
  },
  {
    group: "SAG",
    description: "Trade Creditor",
    purchase: "L35500",
    creditor: "L30200",
    purchaseReturn: "L35500",
    discount: "E31050",
  },
  {
    group: "sand",
    description: "Sandar ma",
    purchase: "A00220",
    creditor: "A00215",
    purchaseReturn: "A00230",
    discount: "A00209",
  },
  {
    group: "SG",
    description: "GRN",
    purchase: "L13000",
    creditor: "A00210",
    purchaseReturn: "E39000",
    discount: "E40000",
  },
  {
    group: "SO",
    description: "SO",
    purchase: "E31300",
    creditor: "E31300",
    purchaseReturn: "E31085",
    discount: "E39070",
  },
  {
    group: "Sup",
    description: "Other Supplier",
    purchase: "A00201",
    creditor: "A00200",
    purchaseReturn: "A00202",
    discount: "E31050",
  },
];

/** Additional illustrative page-two records; frontend-only sample data, not production values. */
const ILLUSTRATIVE_PAGE_TWO: SupplierAccountGroupDraft[] = [
  {
    group: "TA",
    description: "Sample account group TA",
    purchase: "A00003",
    creditor: "A00202",
    purchaseReturn: "L30200",
    discount: "E31050",
  },
  {
    group: "TB",
    description: "Sample account group TB",
    purchase: "L35500",
    creditor: "A00003",
    purchaseReturn: "L30100",
    discount: "A00202",
  },
  {
    group: "TC",
    description: "Sample account group TC",
    purchase: "A00220",
    creditor: "A00215",
    purchaseReturn: "A00230",
    discount: "A00209",
  },
  {
    group: "TD",
    description: "Sample account group TD",
    purchase: "L13000",
    creditor: "A00210",
    purchaseReturn: "E39000",
    discount: "E40000",
  },
  {
    group: "TE",
    description: "Sample account group TE",
    purchase: "E31300",
    creditor: "E31300",
    purchaseReturn: "E31085",
    discount: "E39070",
  },
  {
    group: "TF",
    description: "Sample account group TF",
    purchase: "A00201",
    creditor: "A00200",
    purchaseReturn: "A00202",
    discount: "E31050",
  },
  {
    group: "TG",
    description: "Sample account group TG",
    purchase: "L30200",
    creditor: "L35500",
    purchaseReturn: "A00003",
    discount: "A00202",
  },
  {
    group: "TH",
    description: "Sample account group TH",
    purchase: "L30100",
    creditor: "L35500",
    purchaseReturn: "L30200",
    discount: "E31050",
  },
  {
    group: "TI",
    description: "Sample account group TI",
    purchase: "A00209",
    creditor: "A00230",
    purchaseReturn: "A00220",
    discount: "A00215",
  },
  {
    group: "TJ",
    description: "Sample account group TJ",
    purchase: "E39000",
    creditor: "E40000",
    purchaseReturn: "L13000",
    discount: "A00210",
  },
];

export function createEmptySupplierAccountGroupDraft(): SupplierAccountGroupDraft {
  return {
    group: "",
    description: "",
    purchase: "",
    creditor: "",
    purchaseReturn: "",
    discount: "",
  };
}

export function createInitialSupplierAccountGroups(): SupplierAccountGroupRow[] {
  return [...SUPPLIED_PAGE_ONE, ...ILLUSTRATIVE_PAGE_TWO].map((row, index) => ({
    ...row,
    id: `sag-${index + 1}`,
  }));
}

/** Illustrative account codes used by the mock records; account names are not available. */
export const SUPPLIER_ACCOUNT_CODES = Array.from(
  new Set(
    [...SUPPLIED_PAGE_ONE, ...ILLUSTRATIVE_PAGE_TWO]
      .flatMap((row) => [row.purchase, row.creditor, row.purchaseReturn, row.discount])
      .filter(Boolean),
  ),
).sort((first, second) => first.localeCompare(second, undefined, { numeric: true }));
