import { SupplierMaintenanceFilters } from "@/features/supplier-maintenance/components/supplier-maintenance-filters";
import { SupplierMaintenanceHeader } from "@/features/supplier-maintenance/components/supplier-maintenance-header";
import { SupplierMaintenanceTable } from "@/features/supplier-maintenance/components/supplier-maintenance-table";
import { SupplierMaintenanceToolbar } from "@/features/supplier-maintenance/components/supplier-maintenance-toolbar";
import { useSupplierListing } from "@/features/supplier-maintenance/hooks/use-supplier-listing";
import { Theme3Page } from "@/layouts/theme-3/theme-3-page";

export function SupplierMaintenancePage() {
  const listing = useSupplierListing();

  return (
    <Theme3Page>
      <SupplierMaintenanceHeader />
      <SupplierMaintenanceFilters
        filters={listing.filters}
        isFiltered={listing.isFiltered}
        onFilterChange={listing.setFilter}
        onReset={listing.resetFilters}
      />
      <SupplierMaintenanceToolbar
        selectedSupplier={listing.selectedSupplier}
        onClearSelection={listing.clearSelection}
      />
      <SupplierMaintenanceTable
        rows={listing.rows}
        totalRows={listing.totalRows}
        page={listing.page}
        pageSize={listing.pageSize}
        isLoading={listing.isLoading}
        isFiltered={listing.isFiltered}
        selectedId={listing.selectedSupplier?.id ?? null}
        onSelect={listing.toggleSupplierSelection}
        onPageChange={listing.setPage}
        onPageSizeChange={listing.changePageSize}
        onResetFilters={listing.resetFilters}
      />
    </Theme3Page>
  );
}
