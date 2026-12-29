import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { UnitOfMeasureHeader } from "@/purchase/unit-of-measure/components/unit-of-measure-header";
import { UnitOfMeasureTable } from "@/purchase/unit-of-measure/components/unit-of-measure-table";
import { useUnitOfMeasure } from "@/purchase/unit-of-measure/hooks/use-unit-of-measure";

export function UnitOfMeasurePage() {
  const state = useUnitOfMeasure();

  return (
    <Theme3Page>
      <UnitOfMeasureHeader />
      <UnitOfMeasureTable state={state} />
    </Theme3Page>
  );
}
