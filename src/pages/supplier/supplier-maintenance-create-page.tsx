import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  SUPPLIER_MANAGEMENT_BREADCRUMB,
  SUPPLIER_ROUTES,
} from "@/features/supplier-maintenance/routes";
import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";

/**
 * Page 2 of Supplier Maintenance. It keeps the route the listing's Add action
 * targets; the form itself is redesigned in the next, separate task.
 */
export function SupplierMaintenanceCreatePage() {
  const navigate = useNavigate();

  return (
    <Theme3Page>
      <Theme3PageHeader
        title="Add Supplier"
        breadcrumb={[
          SUPPLIER_MANAGEMENT_BREADCRUMB,
          { label: "Supplier Maintenance", to: SUPPLIER_ROUTES.listing },
          { label: "Add Supplier" },
        ]}
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate(SUPPLIER_ROUTES.listing)}
          >
            <ArrowLeft />
            Back to listing
          </Button>
        }
      />
      <section
        className="border-border bg-card shadow-panel rounded-[6px] border px-4 py-12 text-center"
        aria-label="Add supplier"
      >
        <p className="text-foreground text-sm font-semibold">Add Supplier</p>
        <p className="text-muted-foreground mx-auto mt-1 max-w-md text-xs leading-relaxed">
          This route is kept for the existing Add workflow. The Add Supplier form is redesigned in the
          next step of this task, so its layout is intentionally not shown yet.
        </p>
      </section>
    </Theme3Page>
  );
}
