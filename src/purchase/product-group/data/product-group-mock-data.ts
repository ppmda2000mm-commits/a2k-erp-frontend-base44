import type {
  ProductGroupDraft,
  ProductGroupRow,
} from "@/purchase/product-group/types/product-group.types";

// The first eight records are the supplied Product Group records and must remain unchanged.
const SUPPLIED_RECORDS: readonly Omit<ProductGroupRow, "id">[] = [
  { group: "bolt", description: "Bottle 500ml", productManager: "", pictureLocation: "" },
  { group: "CD", description: "Chardonnay", productManager: "MODEL", pictureLocation: "SIZE" },
  { group: "CFF1", description: "Furniture And Fixture", productManager: "", pictureLocation: "" },
  { group: "CFOS", description: "Office Supplies", productManager: "", pictureLocation: "" },
  {
    group: "CFPS",
    description: "Product Supplies Materials (Services)",
    productManager: "",
    pictureLocation: "",
  },
  { group: "ClrWrk", description: "Clearing Work", productManager: "", pictureLocation: "" },
  { group: "COMMISSI", description: "COMMISSIONING", productManager: "", pictureLocation: "" },
  { group: "DRYER", description: "DRYER", productManager: "", pictureLocation: "" },
];

// Additional illustrative local mock records for pagination only (not production data).
const ILLUSTRATIVE_RECORDS: readonly Omit<ProductGroupRow, "id">[] = [
  { group: "ELEC", description: "Electrical Supplies", productManager: "MODEL", pictureLocation: "SIZE" },
  { group: "FABR", description: "Fabrication Parts", productManager: "", pictureLocation: "" },
  { group: "FAST", description: "Fasteners", productManager: "", pictureLocation: "SIZE" },
  { group: "FILT", description: "Filters", productManager: "MODEL", pictureLocation: "" },
  { group: "FLOO", description: "Flooring Materials", productManager: "", pictureLocation: "" },
  { group: "FURN", description: "Furniture", productManager: "MODEL", pictureLocation: "SIZE" },
  { group: "GARD", description: "Garden Tools", productManager: "", pictureLocation: "" },
  { group: "GLAS", description: "Glass Panels", productManager: "", pictureLocation: "SIZE" },
  { group: "HAND", description: "Hand Tools", productManager: "", pictureLocation: "" },
  { group: "HEAT", description: "Heating Elements", productManager: "MODEL", pictureLocation: "" },
  { group: "HYDR", description: "Hydraulic Hoses", productManager: "", pictureLocation: "" },
  { group: "INSU", description: "Insulation Materials", productManager: "", pictureLocation: "" },
  { group: "JANIT", description: "Janitorial Supplies", productManager: "MODEL", pictureLocation: "" },
  { group: "KITCH", description: "Kitchen Equipment", productManager: "", pictureLocation: "SIZE" },
  { group: "LABEL", description: "Labels And Tags", productManager: "", pictureLocation: "" },
  { group: "LIGHT", description: "Lighting Fixtures", productManager: "MODEL", pictureLocation: "" },
  { group: "LUBE", description: "Lubricants", productManager: "", pictureLocation: "" },
  { group: "MACH", description: "Machine Parts", productManager: "", pictureLocation: "SIZE" },
  { group: "MEDI", description: "Medical Supplies", productManager: "", pictureLocation: "" },
  { group: "NAIL", description: "Nails And Staples", productManager: "", pictureLocation: "" },
  { group: "OFFIC", description: "Office Stationery", productManager: "MODEL", pictureLocation: "" },
  { group: "PACK", description: "Packaging Materials", productManager: "", pictureLocation: "" },
  { group: "PAINT", description: "Paint Supplies", productManager: "", pictureLocation: "SIZE" },
  { group: "PIPE", description: "Pipe Fittings", productManager: "", pictureLocation: "" },
  { group: "PLUMB", description: "Plumbing Supplies", productManager: "", pictureLocation: "" },
  { group: "PUMP", description: "Pump Spares", productManager: "MODEL", pictureLocation: "" },
  { group: "ROPE", description: "Rope And Cordage", productManager: "", pictureLocation: "" },
  { group: "SAFE", description: "Safety Equipment", productManager: "", pictureLocation: "SIZE" },
  { group: "SEAL", description: "Seals And Gaskets", productManager: "", pictureLocation: "" },
  { group: "STEEL", description: "Steel Stock", productManager: "MODEL", pictureLocation: "" },
  { group: "TOOL", description: "Power Tools", productManager: "", pictureLocation: "" },
  { group: "WELD", description: "Welding Consumables", productManager: "", pictureLocation: "" },
];

export function createEmptyProductGroupDraft(): ProductGroupDraft {
  return { group: "", description: "", productManager: "", pictureLocation: "" };
}

export function createInitialProductGroups(): ProductGroupRow[] {
  return [...SUPPLIED_RECORDS, ...ILLUSTRATIVE_RECORDS].map((row, index) => ({
    ...row,
    id: `pg-${index + 1}`,
  }));
}
