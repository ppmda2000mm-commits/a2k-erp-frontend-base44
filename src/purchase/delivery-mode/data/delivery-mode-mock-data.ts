import type { DeliveryModeDraft, DeliveryModeRow } from "@/purchase/delivery-mode/types/delivery-mode.types";

const SUPPLIED_RECORDS: readonly Omit<DeliveryModeRow, "id">[] = [
  { mode: "AF", description: "Air Feight" },
  { mode: "DHL", description: "DHL A/c 2234563V" },
  { mode: "FEDX", description: "FED EXP A/c 251581011" },
  { mode: "SD", description: "SPEED" },
  { mode: "SH", description: "SPEED" },
  { mode: "SHIP", description: "Shipment" },
  { mode: "SPD", description: "SPEED POST" },
  { mode: "UPS", description: "UPS A/c 734A22" },
  { mode: "Van0", description: "Q1234J" },
];

export function createEmptyDeliveryModeDraft(): DeliveryModeDraft {
  return { mode: "", description: "" };
}

export function createInitialDeliveryModes(): DeliveryModeRow[] {
  return SUPPLIED_RECORDS.map((row, index) => ({
    ...row,
    id: `dm-${index + 1}`,
  }));
}
