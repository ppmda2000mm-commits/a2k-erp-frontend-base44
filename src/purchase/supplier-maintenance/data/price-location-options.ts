import type { CodeNameOption } from "./supplier-form-options";

/** Frontend-only mock options for the Supplier Maintenance Price & Location tab. */

export const LOCATION_OPTIONS: CodeNameOption[] = [
  { code: "LOC001", name: "Main Warehouse" },
  { code: "LOC002", name: "Central Distribution" },
  { code: "LOC003", name: "East Branch" },
];

export const SALES_PERSON_OPTIONS: CodeNameOption[] = [
  { code: "SP001", name: "Alex Tan" },
  { code: "SP002", name: "Michael Lee" },
  { code: "SP003", name: "Daniel Wong" },
];

export const PRICE_LOCATION_DELIVERY_MODE_OPTIONS: CodeNameOption[] = [
  { code: "DM001", name: "DHL Express" },
  { code: "DM002", name: "Sea Freight" },
  { code: "DM003", name: "Land Transport" },
  { code: "DM004", name: "Supplier Delivery" },
];

export const PRICE_LOCATION_CURRENCY_OPTIONS: CodeNameOption[] = [
  { code: "USD", name: "US Dollar" },
  { code: "SGD", name: "Singapore Dollar" },
  { code: "MMK", name: "Myanmar Kyat" },
  { code: "THB", name: "Thai Baht" },
];

export const PRICE_LOCATION_UOM_OPTIONS: CodeNameOption[] = [
  { code: "PCS", name: "Pieces" },
  { code: "BOX", name: "Box" },
  { code: "SET", name: "Set" },
  { code: "KG", name: "Kilogram" },
  { code: "MTR", name: "Meter" },
];

export const PRODUCT_GROUP_OPTIONS: CodeNameOption[] = [
  { code: "GRP001", name: "General Products" },
  { code: "GRP002", name: "Electronics" },
  { code: "GRP003", name: "Furniture" },
];

export const ACTION_CODE_OPTIONS: CodeNameOption[] = [
  { code: "ACT01", name: "Standard Purchase" },
  { code: "ACT02", name: "Contract Price" },
  { code: "ACT03", name: "Promotional" },
];

export type MockProduct = {
  code: string;
  subCode: string;
  aliasCode: string;
  name: string;
  defaultUom: string;
  defaultCurrency: string;
  actionCode: string;
  basePrice: number;
};

/** Fictional product catalog used by the mock product search and pricing table. */
export const MOCK_PRODUCTS: MockProduct[] = [
  {
    code: "PRD001",
    subCode: "PRD001-01",
    aliasCode: "LED-PNL-40",
    name: "LED Panel Light 40W",
    defaultUom: "Pieces",
    defaultCurrency: "US Dollar",
    actionCode: "Standard Purchase",
    basePrice: 42.5,
  },
  {
    code: "PRD002",
    subCode: "PRD002-01",
    aliasCode: "LED-TUBE-18",
    name: "LED Tube Light 18W",
    defaultUom: "Pieces",
    defaultCurrency: "US Dollar",
    actionCode: "Standard Purchase",
    basePrice: 8.9,
  },
  {
    code: "PRD003",
    subCode: "PRD003-01",
    aliasCode: "CB-25MM",
    name: "PVC Conduit Pipe 25mm",
    defaultUom: "Meter",
    defaultCurrency: "US Dollar",
    actionCode: "Standard Purchase",
    basePrice: 2.4,
  },
  {
    code: "PRD004",
    subCode: "PRD004-01",
    aliasCode: "SW-1G",
    name: "Single Gang Switch",
    defaultUom: "Pieces",
    defaultCurrency: "US Dollar",
    actionCode: "Standard Purchase",
    basePrice: 6.2,
  },
  {
    code: "PRD005",
    subCode: "PRD005-01",
    aliasCode: "SKT-13A",
    name: "13A Twin Socket",
    defaultUom: "Pieces",
    defaultCurrency: "US Dollar",
    actionCode: "Standard Purchase",
    basePrice: 9.8,
  },
  {
    code: "PRD006",
    subCode: "PRD006-01",
    aliasCode: "CHR-100M",
    name: "Copper Cable 1.5mm 100m",
    defaultUom: "Box",
    defaultCurrency: "US Dollar",
    actionCode: "Contract Price",
    basePrice: 118,
  },
  {
    code: "PRD007",
    subCode: "PRD007-01",
    aliasCode: "DB-12W",
    name: "Distribution Board 12 Way",
    defaultUom: "Set",
    defaultCurrency: "US Dollar",
    actionCode: "Standard Purchase",
    basePrice: 76,
  },
  {
    code: "PRD008",
    subCode: "PRD008-01",
    aliasCode: "AC-9000",
    name: "Split Air Conditioner 9000 BTU",
    defaultUom: "Set",
    defaultCurrency: "US Dollar",
    actionCode: "Contract Price",
    basePrice: 520,
  },
  {
    code: "PRD009",
    subCode: "PRD009-01",
    aliasCode: "AC-12000",
    name: "Split Air Conditioner 12000 BTU",
    defaultUom: "Set",
    defaultCurrency: "US Dollar",
    actionCode: "Contract Price",
    basePrice: 680,
  },
  {
    code: "PRD010",
    subCode: "PRD010-01",
    aliasCode: "CHR-OFF",
    name: "Office Chair Mesh Back",
    defaultUom: "Pieces",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Standard Purchase",
    basePrice: 95,
  },
  {
    code: "PRD011",
    subCode: "PRD011-01",
    aliasCode: "DESK-120",
    name: "Work Desk 1200mm",
    defaultUom: "Pieces",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Standard Purchase",
    basePrice: 210,
  },
  {
    code: "PRD012",
    subCode: "PRD012-01",
    aliasCode: "CAB-4D",
    name: "4 Door Storage Cabinet",
    defaultUom: "Pieces",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Standard Purchase",
    basePrice: 285,
  },
  {
    code: "PRD013",
    subCode: "PRD013-01",
    aliasCode: "TABLE-MT",
    name: "Meeting Table 2400mm",
    defaultUom: "Set",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Contract Price",
    basePrice: 540,
  },
  {
    code: "PRD014",
    subCode: "PRD014-01",
    aliasCode: "PRN-A4",
    name: "A4 Printer Paper 80gsm",
    defaultUom: "Box",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Standard Purchase",
    basePrice: 32,
  },
  {
    code: "PRD015",
    subCode: "PRD015-01",
    aliasCode: "TNR-BLK",
    name: "Toner Cartridge Black",
    defaultUom: "Pieces",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Standard Purchase",
    basePrice: 68,
  },
  {
    code: "PRD016",
    subCode: "PRD016-01",
    aliasCode: "PEN-BLU",
    name: "Ballpoint Pen Blue",
    defaultUom: "Box",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Standard Purchase",
    basePrice: 12,
  },
  {
    code: "PRD017",
    subCode: "PRD017-01",
    aliasCode: "FLDR-A4",
    name: "A4 Document Folder",
    defaultUom: "Pieces",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Standard Purchase",
    basePrice: 1.8,
  },
  {
    code: "PRD018",
    subCode: "PRD018-01",
    aliasCode: "CLN-5L",
    name: "Floor Cleaner 5L",
    defaultUom: "Box",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Promotional",
    basePrice: 14.5,
  },
  {
    code: "PRD019",
    subCode: "PRD019-01",
    aliasCode: "SAFE-HL",
    name: "Safety Helmet",
    defaultUom: "Pieces",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Standard Purchase",
    basePrice: 18,
  },
  {
    code: "PRD020",
    subCode: "PRD020-01",
    aliasCode: "GLV-NIT",
    name: "Nitrile Gloves",
    defaultUom: "Box",
    defaultCurrency: "Singapore Dollar",
    actionCode: "Standard Purchase",
    basePrice: 22,
  },
  {
    code: "PRD021",
    subCode: "PRD021-01",
    aliasCode: "PIPE-PVC",
    name: "PVC Pipe 50mm",
    defaultUom: "Meter",
    defaultCurrency: "Myanmar Kyat",
    actionCode: "Standard Purchase",
    basePrice: 3600,
  },
  {
    code: "PRD022",
    subCode: "PRD022-01",
    aliasCode: "NAIL-2",
    name: "Steel Nail 2 inch",
    defaultUom: "Kilogram",
    defaultCurrency: "Myanmar Kyat",
    actionCode: "Standard Purchase",
    basePrice: 4500,
  },
  {
    code: "PRD023",
    subCode: "PRD023-01",
    aliasCode: "PAINT-W",
    name: "Interior Wall Paint White",
    defaultUom: "Box",
    defaultCurrency: "Thai Baht",
    actionCode: "Promotional",
    basePrice: 890,
  },
  {
    code: "PRD024",
    subCode: "PRD024-01",
    aliasCode: "TILE-60",
    name: "Ceramic Floor Tile 600mm",
    defaultUom: "Box",
    defaultCurrency: "Thai Baht",
    actionCode: "Standard Purchase",
    basePrice: 420,
  },
];

export const PRODUCT_SUBCODE_OPTIONS: CodeNameOption[] = MOCK_PRODUCTS.map((product) => ({
  code: product.subCode,
  name: product.name,
}));
