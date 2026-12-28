import { cn } from "@/components/ui/utils";
import { SupplierDiscountGroupTable } from "@/purchase/supplier-maintenance/components/supplier-discount-group-table";
import { SupplierFormSection } from "@/purchase/supplier-maintenance/components/supplier-form-section";
import type { SupplierDiscountGroupState } from "@/purchase/supplier-maintenance/hooks/use-supplier-discount-group";

type SupplierDiscountGroupTabProps = {
  state: SupplierDiscountGroupState;
};

/** Redesigned Discount Group tab for the shared Supplier Maintenance Add/Edit form. */
export function SupplierDiscountGroupTab({ state }: SupplierDiscountGroupTabProps) {
  return (
    <SupplierFormSection title="Discount Group">
      <label
        htmlFor="supplier-discount-group-enabled"
        className={cn(
          "flex cursor-pointer items-center gap-2.5 rounded-[6px] border px-3 py-2.5 text-sm transition-colors select-none",
          state.enabled
            ? "border-primary/30 bg-active-tab"
            : "border-border bg-section-surface hover:bg-section-header",
        )}
      >
        <input
          id="supplier-discount-group-enabled"
          type="checkbox"
          checked={state.enabled}
          onChange={(event) => state.toggleEnabled(event.target.checked)}
          className="border-input accent-primary theme-3-focus size-4 cursor-pointer rounded-[3px]"
        />
        <span className="text-foreground font-medium">Enable Discount Group By Supplier</span>
      </label>
      {!state.enabled ? (
        <p className="text-muted-foreground mt-2 text-xs">
          Enable Discount Group By Supplier to add discount rows.
        </p>
      ) : null}
      <SupplierDiscountGroupTable state={state} />
    </SupplierFormSection>
  );
}
