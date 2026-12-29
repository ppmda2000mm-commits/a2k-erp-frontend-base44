/** Frontend-only mock options for the Supplier Maintenance Detail form. */

export type CodeNameOption = {
  code: string;
  name: string;
};

export const SUPPLIER_GROUPS = [
  "Africa",
  "Indonesia",
  "Malaysia",
  "Singapore",
  "SUPPLIER Code",
  "Thailand",
  "United States of America",
] as const;

export const SUPPLIER_GROUP_CODES: Record<(typeof SUPPLIER_GROUPS)[number], string> = {
  Africa: "AF",
  Indonesia: "Ind",
  Malaysia: "ML",
  Singapore: "SG",
  "SUPPLIER Code": "SUP-",
  Thailand: "THL",
  "United States of America": "USA",
};

export const GROUP_OPTIONS: CodeNameOption[] = SUPPLIER_GROUPS.map((name) => ({
  code: SUPPLIER_GROUP_CODES[name],
  name,
}));

export const TYPE_OPTIONS: CodeNameOption[] = [
  { code: "LOC", name: "Local Supplier" },
  { code: "IMP", name: "Import Supplier" },
  { code: "SVC", name: "Service Provider" },
];

export const COUNTRY_OPTIONS: CodeNameOption[] = [
  { code: "SG", name: "Singapore" },
  { code: "MY", name: "Malaysia" },
  { code: "TH", name: "Thailand" },
  { code: "ID", name: "Indonesia" },
  { code: "VN", name: "Vietnam" },
  { code: "US", name: "United States" },
];

export const TERRITORY_OPTIONS: CodeNameOption[] = [
  { code: "SG-C", name: "Central" },
  { code: "SG-E", name: "East" },
  { code: "SG-W", name: "West" },
  { code: "MY-KL", name: "Kuala Lumpur" },
  { code: "TH-BK", name: "Bangkok" },
];

export const BUYER_OPTIONS: CodeNameOption[] = [
  { code: "BY001", name: "Feddy Ding" },
  { code: "BY002", name: "Herry Hong" },
  { code: "BY003", name: "Aye Chan" },
  { code: "BY004", name: "Kyaw Zin" },
  { code: "BY005", name: "Nilar Win" },
  { code: "BY006", name: "Sokha Lim" },
];

export const CATEGORY_OPTIONS: CodeNameOption[] = [
  { code: "CAT01", name: "Electrical" },
  { code: "CAT02", name: "Hardware" },
  { code: "CAT03", name: "Furniture" },
  { code: "CAT04", name: "Office Supplies" },
  { code: "CAT05", name: "Services" },
];

export const DELIVERY_TERM_OPTIONS: CodeNameOption[] = [
  { code: "DT01", name: "EXW - Ex Works" },
  { code: "DT02", name: "FOB - Free On Board" },
  { code: "DT03", name: "CIF - Cost Insurance Freight" },
  { code: "DT04", name: "DDP - Delivered Duty Paid" },
];

export const DELIVERY_MODE_OPTIONS: CodeNameOption[] = [
  { code: "DM01", name: "Sea Freight" },
  { code: "DM02", name: "Air Freight" },
  { code: "DM03", name: "Land Transport" },
  { code: "DM04", name: "Self Pickup" },
];

export const PDSU_OPTIONS: CodeNameOption[] = [
  { code: "PCS", name: "Pieces" },
  { code: "BOX", name: "Box" },
  { code: "CTN", name: "Carton" },
  { code: "SET", name: "Set" },
  { code: "KG", name: "Kilogram" },
];

export const CURRENCY_OPTIONS: CodeNameOption[] = [
  { code: "SGD", name: "Singapore Dollar" },
  { code: "USD", name: "US Dollar" },
  { code: "THB", name: "Thai Baht" },
  { code: "MYR", name: "Malaysian Ringgit" },
  { code: "MMK", name: "Myanmar Kyat" },
];

export const ACCOUNT_GROUP_OPTIONS: CodeNameOption[] = [
  { code: "TC", name: "Trade Creditor" },
  { code: "OC", name: "Other Creditors" },
];

export const PAYMENT_MODE_OPTIONS: CodeNameOption[] = [
  { code: "PM001", name: "CASH on Delivery" },
  { code: "PM002", name: "Bank Transfer" },
  { code: "PM003", name: "Cheque" },
  { code: "PM004", name: "Credit Card" },
];

export const PAYMENT_TERM_OPTIONS: CodeNameOption[] = [
  { code: "PT01", name: "Cash on Delivery" },
  { code: "PT02", name: "Net 30 Days" },
  { code: "PT03", name: "Net 60 Days" },
  { code: "PT04", name: "Advance Payment" },
];

export const PRICE_TYPE_OPTIONS: CodeNameOption[] = [
  { code: "PR01", name: "Standard" },
  { code: "PR02", name: "Contract" },
  { code: "PR03", name: "Promotional" },
];

export const DISCOUNT_GROUP_OPTIONS: CodeNameOption[] = [
  { code: "DG01", name: "Group A" },
  { code: "DG02", name: "Group B" },
  { code: "DG03", name: "Group C" },
];

/** Credit Period units: Days, Weeks and Months only (no Years option). */
export const CREDIT_PERIOD_UNIT_OPTIONS: CodeNameOption[] = [
  { code: "D", name: "Days" },
  { code: "W", name: "Weeks" },
  { code: "M", name: "Months" },
];

export const CITY_BY_COUNTRY: Record<string, string> = {
  Singapore: "Singapore",
  Malaysia: "Kuala Lumpur",
  Thailand: "Bangkok",
  Indonesia: "Jakarta",
  Vietnam: "Ho Chi Minh City",
  "United States": "New York",
};
