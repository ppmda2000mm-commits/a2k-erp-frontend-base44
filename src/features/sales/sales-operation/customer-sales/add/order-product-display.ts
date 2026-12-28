import type { ProductDetail } from "../product-maintenance/types/product-maintenance.types";
import type { SalesOrderLine } from "./types/customer-sales-add.types";

export function refreshOrderProductDisplay(
  lines: SalesOrderLine[],
  product: ProductDetail,
  selectedLineId: number | null,
) {
  return lines.map((line) => {
    const attachCreatedProduct = line.id === selectedLineId && !line.product.trim();
    if (!attachCreatedProduct && line.product.trim() !== product.product) return line;
    return {
      ...line,
      product: product.product,
      description: typeof product.productName === "string" ? product.productName : line.description,
      // Existing order quantities, negotiated prices and UOM belong to the order.
      uom:
        attachCreatedProduct && !line.uom
          ? typeof product.salesUnit === "string"
            ? product.salesUnit
            : typeof product.stockUnit === "string"
              ? product.stockUnit
              : line.uom
          : line.uom,
    };
  });
}
