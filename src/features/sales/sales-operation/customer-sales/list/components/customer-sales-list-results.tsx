import { useInitialListingWidths, listingMinimumWidths } from "../hooks/use-initial-listing-widths";
import { deliveryStatus, ckStatus, salesOrderStatuses } from "../sales-order-status";
import { CustomerSalesRowActions } from "./customer-sales-row-actions";
import { salesOrderEditUrl, type SalesOrderActionHandler } from "../customer-sales-list-actions";
import { Link } from "react-router-dom";
import {
  formatSalesOrderAmount,
  formatSalesOrderDate,
  formatSalesOrderValue,
} from "../sales-order-format";
import { ChevronLeft, ChevronRight, CircleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { salesOrderColumns } from "../types/customer-sales-list.types";

import type { CustomerSalesListState } from "../hooks/use-customer-sales-list";
import { allowTokenIssuance } from "@/services/common/auth-token";

type CustomerSalesListResultsProps = Pick<
  CustomerSalesListState,
  | "salesOrders"
  | "pagination"
  | "query"
  | "salesOrdersError"
  | "isSalesOrdersLoading"
  | "refetchSalesOrders"
  | "setPage"
  | "setPageSize"
  | "setSort"
> & {
  company: string;
  onEdit: SalesOrderActionHandler;
  onPreviewReport?: SalesOrderActionHandler;
  onPrint?: SalesOrderActionHandler;
  reportUnavailableReason?: string;
};

function errorMessage(error: unknown): string {
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data;
    if (data && typeof data === "object" && "message" in data && typeof data.message === "string")
      return data.message;
  }
  return "Unable to load sales orders. Please retry.";
}

function FullValue({ value }: { value?: string | number | null }) {
  return (
    <span className="block" title={value == null ? undefined : String(value)}>
      {formatSalesOrderValue(value)}
    </span>
  );
}

function EmptySalesOrders() {
  return (
    <div className="order-empty-results">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />

      <span>No sales orders match the applied filters.</span>
    </div>
  );
}

function StatusTick({ color }: { color: keyof typeof salesOrderStatuses | null }) {
  return color ? (
    <span
      role="img"
      aria-label={salesOrderStatuses[color]}
      title={salesOrderStatuses[color]}
      className={`legend-check legend-${color}`}
    >
      {"\u2713"}
    </span>
  ) : null;
}
function StatusLegend() {
  return (
    <div className="order-status-legend" aria-label="Status legend">
      {(
        [
          ["green", "red"],
          ["blue", "cyan"],
        ] as const
      ).map((colors, index) => (
        <div key={index} className="order-legend-column">
          {colors.map((color) => (
            <span key={color} className="order-legend-item">
              <span aria-hidden="true">
                <StatusTick color={color} />
              </span>
              {salesOrderStatuses[color]}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function CustomerSalesListResults({
  salesOrders,
  pagination,
  query,
  salesOrdersError,
  isSalesOrdersLoading,
  refetchSalesOrders,
  setPage,
  setPageSize,
  setSort,
  onEdit,
  company,
  onPreviewReport,
  onPrint,
  reportUnavailableReason,
}: CustomerSalesListResultsProps) {
  const { container, widths } = useInitialListingWidths();
  const totalCount = pagination?.totalCount ?? 0;
  const pageNumber = pagination?.pageNumber ?? query.pageNumber;
  const pageSize = pagination?.pageSize ?? query.pageSize;
  const first = salesOrders.length ? (pageNumber - 1) * pageSize + 1 : 0;
  const last = salesOrders.length ? first + salesOrders.length - 1 : 0;
  return (
    <section
      className="order-results"
      aria-labelledby="results-heading"
      aria-busy={isSalesOrdersLoading}
    >
      {/* Header */}
      <div className="order-results-header">
        <div className="order-results-title">
          <h2 id="results-heading">Sales orders</h2>

          <span className="order-record-badge">{totalCount} records</span>
        </div>
      </div>

      {/* Table */}
      <div className="order-table-scroll" ref={container}>
        {widths && (
          <Table className="order-table" preserveColumnWidths minimumColumnWidth={32}>
            <TableHeader>
              <TableRow>
                {salesOrderColumns.map((column, index) => (
                  <TableHead
                    key={column}
                    minColumnWidth={listingMinimumWidths[index]}
                    initialColumnWidth={widths[index]}
                    aria-label={column}
                    title={column}
                    aria-sort={
                      column === "Trn No"
                        ? query.sortDirection === "desc"
                          ? "descending"
                          : "ascending"
                        : undefined
                    }
                    className={column === "Amount" ? "text-right" : ""}
                  >
                    {column === "Trn No" ? (
                      <button
                        type="button"
                        onClick={() => setSort("TrnNo")}
                        className="cursor-pointer text-inherit"
                        aria-label="Sort by transaction number"
                      >
                        {column} {query.sortDirection === "desc" ? "\u2193" : "\u2191"}
                      </button>
                    ) : column === "Delivery / Invoice" ? (
                      "D/I"
                    ) : column === "CK Status" ? (
                      "CK"
                    ) : column === "Type" ? (
                      "Ty"
                    ) : column === "Curr" ? (
                      "CCY"
                    ) : (
                      column
                    )}
                  </TableHead>
                ))}

                <TableHead
                  className="text-center"
                  minColumnWidth={listingMinimumWidths[14]}
                  initialColumnWidth={widths[14]}
                >
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {!isSalesOrdersLoading &&
                !salesOrdersError &&
                salesOrders.map((order) => (
                  <TableRow key={`${order.trnType}-${order.trnNo}`}>
                    <TableCell>
                      <FullValue value={order.trnType} />
                    </TableCell>

                    <TableCell>
                      <Link
                        className="order-transaction-link"
                        to={salesOrderEditUrl(company, order.trnType, order.trnNo)}
                        aria-disabled={!company}
                        title={
                          !company
                            ? "Waiting for the active company from your ERP session"
                            : undefined
                        }
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!company) {
                            event.preventDefault();
                            return;
                          }
                          if (
                            event.button === 0 &&
                            !event.ctrlKey &&
                            !event.metaKey &&
                            !event.shiftKey &&
                            !event.altKey
                          ) {
                            event.preventDefault();
                            onEdit(order.trnType, order.trnNo);
                          }
                        }}
                        onDoubleClick={(event) => event.stopPropagation()}
                        aria-label={`Edit ${order.trnType} ${order.trnNo}`}
                      >
                        {formatSalesOrderValue(order.trnNo)}
                      </Link>
                    </TableCell>

                    <TableCell>
                      <FullValue value={order.refNo} />
                    </TableCell>

                    <TableCell>
                      <FullValue value={formatSalesOrderDate(order.trnDate)} />
                    </TableCell>

                    <TableCell>
                      <FullValue value={order.customerName} />
                    </TableCell>

                    <TableCell>
                      <FullValue value={order.custPONumber} />
                    </TableCell>

                    <TableCell>
                      <FullValue value={order.currency} />
                    </TableCell>

                    <TableCell>
                      <FullValue value={formatSalesOrderDate(order.deliveredDate)} />
                    </TableCell>

                    <TableCell className="text-right tabular-nums">
                      <FullValue value={formatSalesOrderAmount(order.amount)} />
                    </TableCell>

                    <TableCell>
                      <FullValue value={order.refInvNo} />
                    </TableCell>

                    <TableCell>
                      <FullValue value={order.refDocNo} />
                    </TableCell>

                    <TableCell>
                      <FullValue value={order.salesPerson} />
                    </TableCell>

                    <TableCell className="text-center">
                      <StatusTick color={deliveryStatus(order)} />
                    </TableCell>
                    <TableCell className="text-center">
                      <StatusTick color={ckStatus(order)} />
                    </TableCell>

                    <TableCell className="text-center">
                      <CustomerSalesRowActions
                        row={order}
                        onEdit={company ? onEdit : undefined}
                        onPreviewReport={order.trnType === "CO" ? onPreviewReport : undefined}
                        onPrint={order.trnType === "CO" ? onPrint : undefined}
                        reportUnavailableReason={
                          order.trnType === "CO"
                            ? reportUnavailableReason
                            : "Report formats are only available for CO orders"
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))}

              {(isSalesOrdersLoading || salesOrdersError || salesOrders.length === 0) && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={salesOrderColumns.length + 1} className="p-0">
                    {isSalesOrdersLoading ? (
                      <div className="order-empty-results" role="status">
                        Loading sales orders...
                      </div>
                    ) : salesOrdersError ? (
                      <div className="erp-api-error" role="alert">
                        <span>{errorMessage(salesOrdersError)}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            allowTokenIssuance();
                            void refetchSalesOrders();
                          }}
                        >
                          Retry
                        </Button>
                      </div>
                    ) : (
                      <EmptySalesOrders />
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Footer */}
      <footer className="order-table-footer">
        <div className="order-table-count">
          <Select
            value={String(query.pageSize)}
            onValueChange={(value) => setPageSize(Number(value))}
          >
            <SelectTrigger className="bg-card h-8 w-[72px]" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>

            <SelectContent className="customer-orders-select">
              {[10, 25, 50, 100].map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <span>records</span>

          <span className="order-record-count">
            Showing {first} to {last} of {totalCount} entries
          </span>
        </div>

        <nav className="order-pagination" aria-label="Sales-order pagination">
          <span>Page</span>

          <Button
            variant="outline"
            size="icon"
            className="size-8"
            disabled={isSalesOrdersLoading || !pagination?.hasPreviousPage}
            onClick={() => setPage(pageNumber - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </Button>

          <Button variant="outline" size="sm" className="h-8 min-w-10" disabled>
            {pageNumber}
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="size-8"
            disabled={isSalesOrdersLoading || !pagination?.hasNextPage}
            onClick={() => setPage(pageNumber + 1)}
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </Button>

          <span>of {pagination?.totalPages ?? 0}</span>
        </nav>
      </footer>

      <StatusLegend />
    </section>
  );
}
