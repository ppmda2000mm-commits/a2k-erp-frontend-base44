/** Bank Information tab state for a supplier (frontend prototype only). */

export type SupplierBankInformation = {
  bankName: string;
  bankCode: string;
  bankBranch: string;
  bankAccountNo: string;
  swiftCode: string;
  bankAddress1: string;
  bankAddress2: string;
  bankAddress3: string;
  bankAddress4: string;
};

export function createEmptyBankInformation(): SupplierBankInformation {
  return {
    bankName: "",
    bankCode: "",
    bankBranch: "",
    bankAccountNo: "",
    swiftCode: "",
    bankAddress1: "",
    bankAddress2: "",
    bankAddress3: "",
    bankAddress4: "",
  };
}
