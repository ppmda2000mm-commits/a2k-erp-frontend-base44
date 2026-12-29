import type {
  Supplier,
  SupplierBase,
  SupplierDetail,
  SupplierStatus,
} from "../types/supplier-maintenance.types";
import {
  ACCOUNT_GROUP_OPTIONS,
  BUYER_OPTIONS,
  CATEGORY_OPTIONS,
  CITY_BY_COUNTRY,
  COUNTRY_OPTIONS,
  CREDIT_PERIOD_UNIT_OPTIONS,
  CURRENCY_OPTIONS,
  DELIVERY_MODE_OPTIONS,
  DELIVERY_TERM_OPTIONS,
  DISCOUNT_GROUP_OPTIONS,
  PAYMENT_MODE_OPTIONS,
  PAYMENT_TERM_OPTIONS,
  PDSU_OPTIONS,
  PRICE_TYPE_OPTIONS,
  SUPPLIER_GROUPS,
  TERRITORY_OPTIONS,
  TYPE_OPTIONS,
  type CodeNameOption,
} from "./supplier-form-options";

export { SUPPLIER_GROUPS, SUPPLIER_GROUP_CODES } from "./supplier-form-options";

/**
 * Frontend prototype data only: the listing is populated locally so the redesign
 * can be reviewed without the A2000 ERP host or the NewAPI supplier endpoint.
 */
const REFERENCE_SUPPLIERS: SupplierBase[] = [
  {
    code: "SUP000001",
    name: "SUP-SUPPLIER NAME",
    group: "Africa",
    accountGroup: "Trade Creditor",
    buyer: "Feddy Ding",
    shortName: "1",
  },
  {
    code: "018",
    name: "A2000 Solution Pte. Ltd (TEST)",
    group: "Africa",
    accountGroup: "Other Creditors",
    buyer: "Feddy Ding",
    shortName: "",
  },
  {
    code: "123 ez",
    name: "Supplier1 苹果",
    group: "Africa",
    accountGroup: "Other Creditors",
    buyer: "Feddy Ding",
    shortName: "12345678901234567890",
  },
  {
    code: "1234567890",
    name: "Supplier B Pte Ltd",
    group: "",
    accountGroup: "Trade Creditor",
    buyer: "Feddy Ding",
    shortName: "",
  },
  {
    code: "4000/0E8",
    name: "Eleon Furniture & Renovation",
    group: "",
    accountGroup: "Trade Creditor",
    buyer: "Feddy Ding",
    shortName: "",
  },
  {
    code: "4000/301",
    name: "3T Lighting",
    group: "Singapore",
    accountGroup: "Trade Creditor",
    buyer: "Herry Hong",
    shortName: "",
  },
  {
    code: "4000/302",
    name: "3S Solid Surface Pte Ltd",
    group: "",
    accountGroup: "Trade Creditor",
    buyer: "",
    shortName: "",
  },
  {
    code: "4000/801",
    name: "8M Alarm System P/L",
    group: "Singapore",
    accountGroup: "Trade Creditor",
    buyer: "",
    shortName: "",
  },
  {
    code: "A002",
    name: "ACE PILLAR (S) PTE LTD",
    group: "",
    accountGroup: "Trade Creditor",
    buyer: "",
    shortName: "",
  },
  {
    code: "A1005_ez",
    name: "Akbribiz (S) Ltd",
    group: "",
    accountGroup: "Trade Creditor",
    buyer: "",
    shortName: "",
  },
  {
    code: "A2000",
    name: "A2000 Solutions Pte Ltd (Peppol)",
    group: "Singapore",
    accountGroup: "Trade Creditor",
    buyer: "",
    shortName: "a2000",
  },
  {
    code: "a2000NP",
    name: "A2000 Solutions Pte Ltd (GST reg Non_Peppol)",
    group: "",
    accountGroup: "Trade Creditor",
    buyer: "",
    shortName: "",
  },
  {
    code: "A5005",
    name: "Applegate Pte Ltd",
    group: "",
    accountGroup: "Trade Creditor",
    buyer: "",
    shortName: "",
  },
];

const NAME_PREFIXES = [
  "Ace",
  "Alpha",
  "Anchor",
  "Apex",
  "Asia",
  "Bright",
  "Chuan",
  "Diamond",
  "East",
  "Ever",
  "First",
  "Global",
  "Golden",
  "Hock",
  "Hua",
  "Ideal",
  "Jin",
  "Kian",
  "Lee",
  "Lian",
  "Mega",
  "Nam",
  "Ocean",
  "Pacific",
  "Prime",
  "Quality",
  "Rich",
  "Seng",
  "Sin",
  "Sun",
  "Tai",
  "Union",
  "Vantage",
  "Wing",
  "Yong",
  "Zen",
];

const NAME_CORES = [
  "Lighting",
  "Furniture",
  "Hardware",
  "Electrical",
  "Engineering",
  "Trading",
  "Supplies",
  "Construction",
  "Marine",
  "Alarm System",
  "Glass",
  "Steel Works",
  "Paint",
  "Plumbing",
  "Interior",
  "Woodworks",
  "Air-Con",
  "Sanitary",
  "Tools",
  "Renovation",
];

const NAME_SUFFIXES = ["Pte Ltd", "Pte. Ltd.", "(S) Pte Ltd", "P/L", "Sdn Bhd", "Enterprise", "& Sons"];

const BUYERS = BUYER_OPTIONS.map((option) => option.name);

const STREET_NAMES = ["Market Street", "Harbour Road", "Industrial Avenue", "Orchard Lane", "Riverside Drive"];

/** Reference totals from the current listing: 10 rows a page over 9,113 active suppliers. */
const ACTIVE_SUPPLIER_TOTAL = 9113;
const INACTIVE_SUPPLIER_TOTAL = 47;

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function supplierName(index: number) {
  const nameSlots = NAME_PREFIXES.length * NAME_CORES.length;
  const branch = Math.floor(index / (nameSlots * NAME_SUFFIXES.length));
  const prefix = NAME_PREFIXES[index % NAME_PREFIXES.length];
  const core = NAME_CORES[Math.floor(index / NAME_PREFIXES.length) % NAME_CORES.length];
  const suffix =
    NAME_SUFFIXES[Math.floor(index / nameSlots) % NAME_SUFFIXES.length];
  return `${prefix} ${core}${branch ? ` ${branch + 1}` : ""} ${suffix}`;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function pickOption(options: readonly CodeNameOption[], random: () => number) {
  return options[Math.floor(random() * options.length)];
}

function createDetailFields(
  index: number,
  status: SupplierStatus,
  random: () => number,
): SupplierDetail {
  const country = pickOption(COUNTRY_OPTIONS, random);
  const createdYear = 2018 + (index % 8);
  const createdMonth = 1 + (index % 12);
  const createdDay = 1 + (index % 28);
  const expiryYear = 2027 + (index % 3);

  return {
    type: pickOption(TYPE_OPTIONS, random).name,
    inactive: status === "Inactive",
    nonPo: random() < 0.15,
    address: `${100 + (index % 800)} ${STREET_NAMES[index % STREET_NAMES.length]}, #${pad(1 + (index % 30))}-${pad(10 + (index % 80))}`,
    postalCode: String(100000 + ((index * 37) % 899999)),
    city: CITY_BY_COUNTRY[country.name] ?? country.name,
    country: country.name,
    territory: pickOption(TERRITORY_OPTIONS, random).name,
    telephoneOffice: `+65 ${6000 + (index % 3000)} ${1000 + (index % 9000)}`,
    telephoneResidence: index % 3 === 0 ? `+65 ${6000 + (index % 3000)} ${2000 + (index % 9000)}` : "",
    mobile: `+65 9${100 + (index % 900)} ${1000 + (index % 9000)}`,
    fax: index % 4 === 0 ? `+65 ${6000 + (index % 3000)} ${3000 + (index % 9000)}` : "",
    email: `supplier${index + 1}@example.test`,
    contact: pickOption(BUYER_OPTIONS, random).name,
    whatsAppReceiptNumber: index % 2 === 0 ? `+65 8${100 + (index % 900)} ${1000 + (index % 9000)}` : "",
    expiryDate: `${expiryYear}-12-31`,
    category: pickOption(CATEGORY_OPTIONS, random).name,
    deliveryTerm: pickOption(DELIVERY_TERM_OPTIONS, random).name,
    deliveryMode: pickOption(DELIVERY_MODE_OPTIONS, random).name,
    defaultPdsu: pickOption(PDSU_OPTIONS, random).name,
    remarks: index % 3 === 0 ? "Preferred supplier for standard orders." : "",
    createdDate: `${createdYear}-${pad(createdMonth)}-${pad(createdDay)}`,
    commercialPercentage: String(5 + (index % 20)),
    password: "supplier-demo",
    defaultCurrency: pickOption(CURRENCY_OPTIONS, random).name,
    paymentMode: pickOption(PAYMENT_MODE_OPTIONS, random).name,
    paymentTerm: pickOption(PAYMENT_TERM_OPTIONS, random).name,
    priceType: pickOption(PRICE_TYPE_OPTIONS, random).name,
    discountGroup: pickOption(DISCOUNT_GROUP_OPTIONS, random).name,
    defaultLineDiscount: String(index % 6),
    defaultRebate: String(index % 3),
    creditPeriod: String(15 + (index % 4) * 15),
    creditPeriodUnit: pickOption(CREDIT_PERIOD_UNIT_OPTIONS, random).code as SupplierDetail["creditPeriodUnit"],
    checkCreditLimit: random() < 0.5,
    creditUsedInv: String((index * 137) % 50000),
    creditUsedGrn: String((index * 89) % 30000),
  };
}

function createSupplierRecord(
  index: number,
  status: SupplierStatus,
  random: () => number,
): Supplier {
  return {
    id: index + 1,
    code: `SUP${200000 + index}`,
    name: supplierName(index),
    group: random() < 0.35 ? "" : SUPPLIER_GROUPS[Math.floor(random() * SUPPLIER_GROUPS.length)],
    accountGroup: random() < 0.18 ? ACCOUNT_GROUP_OPTIONS[1].name : ACCOUNT_GROUP_OPTIONS[0].name,
    buyer: random() < 0.3 ? "" : BUYERS[Math.floor(random() * BUYERS.length)],
    shortName: random() < 0.15 ? `${supplierName(index).slice(0, 6).trim().toLowerCase()}${index % 90}` : "",
    status,
    ...createDetailFields(index, status, random),
  };
}

function buildSuppliers(): Supplier[] {
  const suppliers: Supplier[] = REFERENCE_SUPPLIERS.map((supplier, index) => ({
    ...supplier,
    ...createDetailFields(index, "Active", createRandom(7000 + index)),
    id: index + 1,
    status: "Active",
  }));
  const random = createRandom(20261228);

  while (suppliers.length < ACTIVE_SUPPLIER_TOTAL) {
    suppliers.push(createSupplierRecord(suppliers.length, "Active", random));
  }
  for (let index = 0; index < INACTIVE_SUPPLIER_TOTAL; index += 1) {
    suppliers.push(createSupplierRecord(suppliers.length, "Inactive", random));
  }
  return suppliers;
}

export const SUPPLIER_RECORDS: Supplier[] = buildSuppliers();
