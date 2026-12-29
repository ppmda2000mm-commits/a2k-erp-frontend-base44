import type { Supplier } from "../types/supplier-maintenance.types";
import { createDefaultTaxInfo, type SupplierTaxInfo } from "../types/tax-info.types";
import {
  INDUSTRY_CLASSIFICATION_OPTIONS,
  TAX_OPTIONS,
  TAX_TYPE_OPTIONS,
} from "./tax-info-options";

export { createDefaultTaxInfo } from "../types/tax-info.types";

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

/** Frontend-only mock Tax Info values for an existing supplier. */
export function getSupplierTaxInfo(supplier: Supplier): SupplierTaxInfo {
  const random = createRandom(supplier.id * 3571 + 91);
  const defaults = createDefaultTaxInfo();

  return {
    taxIdentificationNo: `sgtst${1996023700000 + supplier.id * 11}d1`,
    taxType: pick(TAX_TYPE_OPTIONS, random).name,
    tax: pick(TAX_OPTIONS, random).name,
    companyRegNo:
      supplier.id % 3 === 0
        ? ""
        : `20${18 + (supplier.id % 8)}${String(100000 + ((supplier.id * 7919) % 899999))}${String.fromCharCode(65 + (supplier.id % 26))}`,
    peppolId:
      supplier.id % 4 === 0
        ? `0195:SGUEN${String(100000000 + ((supplier.id * 157) % 899999999))}`
        : "",
    sstNo:
      supplier.id % 5 === 0
        ? `W10-${String(1000 + (supplier.id % 9000))}-${String(10000000 + ((supplier.id * 31) % 89999999))}`
        : "",
    taxExemptionCertificateNo:
      supplier.id % 2 === 0 ? `TEC-${1000 + (supplier.id % 9000)}` : defaults.taxExemptionCertificateNo,
    industryClassificationCode: pick(INDUSTRY_CLASSIFICATION_OPTIONS, random).name,
  };
}
