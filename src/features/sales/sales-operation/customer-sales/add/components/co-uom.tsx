import type { ReactNode } from "react";
import { useGetMaintenanceProductQuery } from "../../product-maintenance/product-maintenance-api";

export function CoUom({
  company,
  product,
  uom,
  stockUom,
  children,
}: {
  company: string;
  product: string;
  uom: string;
  stockUom?: string;
  children: ReactNode;
}) {
  const query = useGetMaintenanceProductQuery(
    { company, product },
    {
      skip: !company || !product || !!stockUom,
    },
  );
  const fetched = query.currentData?.data?.stockUnit;
  const stock = stockUom || (typeof fetched === "string" ? fetched : undefined);
  const mismatch = !!stock && !!uom && stock !== uom;
  return (
    <div data-co-uom-mismatch={mismatch} title={mismatch ? `Stock UOM: ${stock}` : undefined}>
      {children}
    </div>
  );
}
