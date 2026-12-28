import { useNavigate } from "react-router-dom";

import { SupplierMaintenanceFilters } from "@/purchase/supplier-maintenance/components/supplier-maintenance-filters";
import { SupplierMaintenanceHeader } from "@/purchase/supplier-maintenance/components/supplier-maintenance-header";
import { SupplierMaintenanceTable } from "@/purchase/supplier-maintenance/components/supplier-maintenance-table";
import { SupplierMaintenanceToolbar } from "@/purchase/supplier-maintenance/components/supplier-maintenance-toolbar";
import { useSupplierListing } from "@/purchase/supplier-maintenance/hooks/use-supplier-listing";
import { supplierDetailPath } from "@/purchase/supplier-maintenance/routes";
import { Theme3Page } from "@/layouts/theme-3/theme-3-page";

export function SupplierMaintenancePage() {
  const listing = useSupplierListing();
  const navigate = useNavigate();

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
        onSelect={(supplier) => navigate(supplierDetailPath(supplier.id))}
        onPageChange={listing.setPage}
        onPageSizeChange={listing.changePageSize}
        onResetFilters={listing.resetFilters}
      />
    </Theme3Page>
  );
}
