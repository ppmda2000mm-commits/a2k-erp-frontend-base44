export type DeliveryModeRow = {
  id: string;
  mode: string;
  description: string;
};

export type DeliveryModeDraft = Omit<DeliveryModeRow, "id">;

export type DeliveryModeSortKey = "mode" | "description";

export type DeliveryModeSort = {
  key: DeliveryModeSortKey;
  direction: "asc" | "desc";
};
