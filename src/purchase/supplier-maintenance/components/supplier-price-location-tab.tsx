import { SupplierGroupPricingSection } from "@/purchase/supplier-maintenance/components/supplier-group-pricing-section";
import { SupplierLocationsSection } from "@/purchase/supplier-maintenance/components/supplier-locations-section";
import { SupplierProductPricingSection } from "@/purchase/supplier-maintenance/components/supplier-product-pricing-section";
import type { SupplierPriceLocationState } from "@/purchase/supplier-maintenance/hooks/use-supplier-price-location";

type SupplierPriceLocationTabProps = {
  state: SupplierPriceLocationState;
};

/** Redesigned Price & Location tab for the shared Supplier Maintenance Add/Edit form. */
export function SupplierPriceLocationTab({ state }: SupplierPriceLocationTabProps) {
  return (
    <div className="space-y-3">
      <SupplierLocationsSection
        locations={state.locations}
        locationDraft={state.locationDraft}
        editingLocationId={state.editingLocationId}
        locationError={state.locationError}
        onChangeDraft={state.changeLocationDraft}
        onNewLocation={state.startNewLocation}
        onEditLocation={state.editLocation}
        onSaveLocation={state.saveLocation}
        onRemoveLocation={state.removeLocation}
      />
      <SupplierProductPricingSection
        products={state.products}
        onAddProduct={state.addProduct}
        onRemoveProduct={state.removeProduct}
        onUpdateProduct={state.updateProduct}
        onChangeProductSubCode={state.changeProductSubCode}
      />
      <SupplierGroupPricingSection
        rows={state.groupPricing}
        onAddGroupPrice={state.addGroupPrice}
        onUpdateGroupPrice={state.updateGroupPrice}
        onRemoveGroupPrice={state.removeGroupPrice}
      />
    </div>
  );
}
