export type UnitOfMeasureRow = {
  id: string;
  code: string;
  description: string;
  remarks: string;
  peppolCode: string;
};

export type UnitOfMeasureDraft = Omit<UnitOfMeasureRow, "id">;

export type UnitOfMeasureSortKey = "code" | "description" | "remarks" | "peppolCode";

export type UnitOfMeasureSort = {
  key: UnitOfMeasureSortKey;
  direction: "asc" | "desc";
};
