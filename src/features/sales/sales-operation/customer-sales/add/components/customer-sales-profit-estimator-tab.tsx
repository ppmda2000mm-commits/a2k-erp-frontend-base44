import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { useMemo } from "react";
import "../css/customer-sales-profit-estimator.css";

export type ProfitEstimatorRow = {
  id: string | number;
  product: string;
  productDescription: string;
  qty: number;
  sales: number;
  salesBases: number;
  cost: number;
  profit: number;
  margin: number;
};

type Props = {
  rows?: ProfitEstimatorRow[];
};

const formatAmount = (value: number, digits = 2) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export function CustomerSalesProfitEstimatorTab({ rows = [] }: Props) {
  const totals = useMemo(
    () =>
      rows.reduce(
        (result, row) => ({
          sales: result.sales + row.sales,
          salesBases: result.salesBases + row.salesBases,
          cost: result.cost + row.cost,
          profit: result.profit + row.profit,
        }),
        {
          sales: 0,
          salesBases: 0,
          cost: 0,
          profit: 0,
        },
      ),
    [rows],
  );

  // Provisional margin calculation.
  // Confirm denominator against the old MVC logic.
  const totalMargin = totals.salesBases !== 0 ? (totals.profit / totals.salesBases) * 100 : 0;

  return (
    <div className="so-profit-estimator">
      <div className="so-profit-scroll">
        <ResizableTable className="so-profit-table">
          <colgroup>
            <col className="so-profit-col-product" />
            <col className="so-profit-col-description" />
            <col className="so-profit-col-qty" />
            <col className="so-profit-col-number" />
            <col className="so-profit-col-number" />
            <col className="so-profit-col-number" />
            <col className="so-profit-col-number" />
            <col className="so-profit-col-margin" />
          </colgroup>

          <thead>
            <tr>
              <ResizableTableHead>Product</ResizableTableHead>
              <ResizableTableHead>Product Description</ResizableTableHead>
              <ResizableTableHead>Qty</ResizableTableHead>
              <ResizableTableHead>Sales</ResizableTableHead>
              <ResizableTableHead>Sales Bases</ResizableTableHead>
              <ResizableTableHead>Cost</ResizableTableHead>
              <ResizableTableHead>Profit</ResizableTableHead>
              <ResizableTableHead>Margin (%)</ResizableTableHead>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="so-profit-empty">
                  No data available in table
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.product}</td>
                  <td>{row.productDescription}</td>
                  <td className="so-profit-numeric">{formatAmount(row.qty, 8)}</td>
                  <td className="so-profit-numeric">{formatAmount(row.sales)}</td>
                  <td className="so-profit-numeric">{formatAmount(row.salesBases)}</td>
                  <td className="so-profit-numeric">{formatAmount(row.cost)}</td>
                  <td className="so-profit-numeric">{formatAmount(row.profit)}</td>
                  <td className="so-profit-numeric">{formatAmount(row.margin)}</td>
                </tr>
              ))
            )}
          </tbody>

          <tfoot>
            <tr>
              <td colSpan={3} className="so-profit-total-label">
                Total
              </td>
              <td className="so-profit-numeric">{formatAmount(totals.sales, 8)}</td>
              <td className="so-profit-numeric">{formatAmount(totals.salesBases)}</td>
              <td className="so-profit-numeric">{formatAmount(totals.cost)}</td>
              <td className="so-profit-numeric">{formatAmount(totals.profit)}</td>
              <td className="so-profit-numeric">{formatAmount(totalMargin)}</td>
            </tr>
          </tfoot>
        </ResizableTable>
      </div>
    </div>
  );
}
