import type { Supplier } from "../types/supplier-maintenance.types";
import type {
  SupplierGroupPrice,
  SupplierLocationEntry,
  SupplierPriceLocation,
  SupplierProductPrice,
} from "../types/price-location.types";
import {
  LOCATION_OPTIONS,
  MOCK_PRODUCTS,
  PRICE_LOCATION_CURRENCY_OPTIONS,
  PRICE_LOCATION_DELIVERY_MODE_OPTIONS,
  PRODUCT_GROUP_OPTIONS,
  SALES_PERSON_OPTIONS,
} from "./price-location-options";

export function createEmptyLocationEntry(): SupplierLocationEntry {
  return {
    id: "",
    location: "",
    description: "",
    postalCode: "",
    address1: "",
    address2: "",
    address3: "",
    address4: "",
    address5: "",
    salesPerson: "",
    deliveryMode: "",
    isDefault: false,
  };
}

export function createEmptyPriceLocation(): SupplierPriceLocation {
  return { locations: [], products: [], groupPricing: [] };
}

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

/** Frontend-only mock Price & Location records for an existing supplier. */
export function getSupplierPriceLocation(supplier: Supplier): SupplierPriceLocation {
  const random = createRandom(supplier.id * 7919 + 17);
  const locationCount = supplier.id % 3 === 0 ? 2 : 1;
  const locations: SupplierLocationEntry[] = [];

  for (let index = 0; index < locationCount; index += 1) {
    const location = LOCATION_OPTIONS[index % LOCATION_OPTIONS.length];
    const salesPerson = pick(SALES_PERSON_OPTIONS, random);
    const deliveryMode = pick(PRICE_LOCATION_DELIVERY_MODE_OPTIONS, random);

    locations.push({
      id: `loc-${supplier.id}-${index}`,
      location: location.name,
      description:
        index === 0
          ? `${supplier.name} primary receiving location`
          : `${supplier.name} secondary branch location`,
      postalCode:
        index === 0
          ? supplier.postalCode
          : String(100000 + ((supplier.id * 53 + index * 17) % 899999)),
      address1:
        index === 0
          ? supplier.address
          : `${100 + (supplier.id % 800)} Harbour Road, #${String(1 + (supplier.id % 20)).padStart(2, "0")}-${String(10 + (supplier.id % 70)).padStart(2, "0")}`,
      address2: supplier.city || supplier.country,
      address3: index === 0 ? supplier.country : "",
      address4: "",
      address5: "",
      salesPerson: salesPerson.name,
      deliveryMode: deliveryMode.name,
      isDefault: index === 0,
    });
  }

  const productCount = 2 + (supplier.id % 3);
  const start = (supplier.id * 5) % MOCK_PRODUCTS.length;
  const products: SupplierProductPrice[] = [];

  for (let index = 0; index < productCount; index += 1) {
    const product = MOCK_PRODUCTS[(start + index * 3) % MOCK_PRODUCTS.length];
    if (products.some((row) => row.productCode === product.code)) continue;

    const base = product.basePrice * (1 + ((supplier.id + index) % 5) * 0.02);
    products.push({
      id: `prod-${supplier.id}-${index}`,
      productCode: product.code,
      actionCode: product.actionCode,
      subCode: product.subCode,
      aliasCode: product.aliasCode,
      productName: product.name,
      currency: product.defaultCurrency,
      uom: product.defaultUom,
      purchasePrice: base.toFixed(2),
      lastPurchasePrice: (base * 1.04).toFixed(2),
      dealerPrice: (base * 1.25).toFixed(2),
      retailPrice: (base * 1.6).toFixed(2),
      listPrice: (base * 1.75).toFixed(2),
      promoPrice: (base * 1.45).toFixed(2),
    });
  }

  const groupCount = supplier.id % 2 === 0 ? 2 : 1;
  const groupPricing: SupplierGroupPrice[] = [];

  for (let index = 0; index < groupCount; index += 1) {
    const group = PRODUCT_GROUP_OPTIONS[(supplier.id + index) % PRODUCT_GROUP_OPTIONS.length];
    const currency =
      PRICE_LOCATION_CURRENCY_OPTIONS[(supplier.id + index) % PRICE_LOCATION_CURRENCY_OPTIONS.length];
    const base = 50 + ((supplier.id * 7 + index * 31) % 400);

    groupPricing.push({
      id: `grp-${supplier.id}-${index}`,
      groupCode: group.name,
      currency: currency.name,
      purchasePrice: base.toFixed(2),
      lastPurchasePrice: (base * 1.03).toFixed(2),
    });
  }

  return { locations, products, groupPricing };
}
