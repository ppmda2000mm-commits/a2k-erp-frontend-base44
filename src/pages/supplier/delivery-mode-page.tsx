import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { DeliveryModeFilters } from "@/purchase/delivery-mode/components/delivery-mode-filters";
import { DeliveryModeHeader } from "@/purchase/delivery-mode/components/delivery-mode-header";
import { DeliveryModeTable } from "@/purchase/delivery-mode/components/delivery-mode-table";
import { useDeliveryMode } from "@/purchase/delivery-mode/hooks/use-delivery-mode";

export function DeliveryModePage() {
  const state = useDeliveryMode();

  return (
    <Theme3Page>
      <DeliveryModeHeader />
      <DeliveryModeFilters
        value={state.filterText}
        onChange={state.setFilterText}
        onReset={() => state.setFilterText("")}
      />
      <DeliveryModeTable state={state} />
    </Theme3Page>
  );
}
