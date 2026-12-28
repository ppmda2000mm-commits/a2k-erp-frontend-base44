/** Tax Info tab state for a supplier (frontend prototype only). */

export type SupplierTaxInfo = {
  taxIdentificationNo: string;
  taxType: string;
  tax: string;
  companyRegNo: string;
  peppolId: string;
  sstNo: string;
  taxExemptionCertificateNo: string;
  industryClassificationCode: string;
};

/** Illustrative defaults used when adding a new supplier. */
export function createDefaultTaxInfo(): SupplierTaxInfo {
  return {
    taxIdentificationNo: "sgtst199602373d1",
    taxType: "Supply GST 9% Deemed Supplies",
    tax: "Add GST",
    companyRegNo: "",
    peppolId: "",
    sstNo: "",
    taxExemptionCertificateNo: "TEC-1234",
    industryClassificationCode: "Activities of call centres",
  };
}
