/** Discount Group tab state for a supplier (frontend prototype only). */

export type SupplierDiscountGroupRow = {
  id: string;
  imGroupCode: string;
  level1: string;
  level2: string;
  level3: string;
  exchangeRate: string;
  roundCode: string;
};

export type SupplierDiscountGroupDraft = Omit<SupplierDiscountGroupRow, "id">;
