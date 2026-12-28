import type { Supplier, SupplierStatus } from "../types/supplier-maintenance.types";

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

/**
 * Frontend prototype data only: the listing is populated locally so the redesign
 * can be reviewed without the A2000 ERP host or the NewAPI supplier endpoint.
 */
const REFERENCE_SUPPLIERS: Array<Omit<Supplier, "id" | "status">> = [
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

const BUYERS = ["Feddy Ding", "Herry Hong", "Aye Chan", "Kyaw Zin", "Nilar Win", "Sokha Lim"];

/** Reference totals from the current listing: 25 rows a page over 9,113 active suppliers. */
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
    accountGroup: random() < 0.18 ? "Other Creditors" : "Trade Creditor",
    buyer: random() < 0.3 ? "" : BUYERS[Math.floor(random() * BUYERS.length)],
    shortName: random() < 0.15 ? `${supplierName(index).slice(0, 6).trim().toLowerCase()}${index % 90}` : "",
    status,
  };
}

function buildSuppliers(): Supplier[] {
  const suppliers: Supplier[] = REFERENCE_SUPPLIERS.map((supplier, index) => ({
    ...supplier,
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
