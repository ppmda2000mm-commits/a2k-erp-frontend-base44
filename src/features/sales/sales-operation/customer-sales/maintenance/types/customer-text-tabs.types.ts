export type CustomerRemarks = { company: string; code: string; remarks: string | null };
export type CustomerBankFields = {
  bankCode: string | null;
  bankBranchNo: string | null;
  bankAccountNo: string | null;
  swiftCode: string | null;
};
export type CustomerBankInformation = CustomerBankFields & { company: string; code: string };
