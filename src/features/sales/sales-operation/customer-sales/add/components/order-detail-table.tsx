import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { useLayoutEffect, useRef } from "react";

import { Plus, Trash2 } from "lucide-react";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { InlineOrderLineRow } from "./inline-order-line-row";

import { Button } from "@/components/ui/button";

import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";
import { AddOrderItemDialog } from "./add-order-item-dialog";
import { calculateOrderLineDraft } from "../order-line-draft";
import type { OrderLineDraft } from "../types/customer-sales-add.types";

type OrderDetailTableProps = {
  salesOrder: CustomerSalesAddState;
};

export function OrderDetailTable({ salesOrder }: OrderDetailTableProps) {
  const tableGroup = useRef<HTMLDivElement>(null);
  const activeItemId = salesOrder.inlineLine.draft?.id;
  useLayoutEffect(() => {
    const group = tableGroup.current;
    if (!group || activeItemId == null) return;
    const fields = group.querySelector<HTMLElement>(".so-inline-edit-details");
    const actions = group.querySelector<HTMLElement>(".so-item-action-bar");
    const table = group.querySelector("table");
    if (!fields || !actions || !table) return;
    // Reserve space beneath the fields; actions live outside the scroller.
    const position = () => {
      group.style.setProperty(
        "--so-item-actions-top",
        `${fields.getBoundingClientRect().bottom - group.getBoundingClientRect().top}px`,
      );
      group.style.setProperty(
        "--so-item-actions-height",
        `${actions.getBoundingClientRect().height}px`,
      );
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(table);
    observer.observe(fields);
    observer.observe(actions);
    return () => observer.disconnect();
  }, [activeItemId]);
  return (
    <>
      <div className="so-detail-toolbar">
        <Button
          type="button"
          size="sm"
          disabled={
            !salesOrder.customer ||
            salesOrder.saving ||
            !!salesOrder.inlineLine.draft ||
            salesOrder.inlineLine.refreshPending
          }
          title={!salesOrder.customer ? "Select a customer first." : undefined}
          onClick={salesOrder.addLine}
        >
          <Plus />
          Add Item (F3)
        </Button>

        {!salesOrder.customer && <span className="so-hint">Select a customer first.</span>}
        <span className="so-hint">
          {salesOrder.lines.length} lines ·{" "}
          {salesOrder.hasUnsavedChanges
            ? "Unsaved changes"
            : salesOrder.transactionNumber
              ? "Saved order"
              : "Local draft"}
        </span>
      </div>

      <div className="so-item-table-group" ref={tableGroup}>
        <div className="so-table-scroll" tabIndex={0} role="region" aria-label="Order detail table">
          <ResizableTable preserveColumnWidths>
            <thead>
              <tr>
                {[
                  "Select",
                  "SrNo",
                  "Product",
                  "Product Description",
                  "Quantity",
                  "UOM",
                  "Unit Price",
                  "Value",
                  "CS",
                  "List Price",
                  "Actions",
                ].map((label, index) => (
                  <ResizableTableHead
                    key={index}
                    scope="col"
                    minColumnWidth={index === 0 ? 44 : index === 1 ? 56 : index === 2 ? 160 : 80}
                    className={index === 0 ? "so-row-select-cell" : undefined}
                  >
                    {label}
                  </ResizableTableHead>
                ))}
              </tr>
            </thead>

            <tbody>
              {!salesOrder.lines.length && !salesOrder.lineDraft && (
                <tr>
                  <td colSpan={11} className="so-empty">
                    No order lines. Add a line to start entering products.
                  </td>
                </tr>
              )}

              {salesOrder.lines.map((line, index) =>
                salesOrder.inlineLine.draft?.id === line.id ? (
                  <InlineOrderLineRow
                    key={line.id}
                    salesOrder={salesOrder}
                    draft={salesOrder.inlineLine.draft}
                    sequence={index + 1}
                  />
                ) : (
                  <tr
                    key={line.id}
                    data-active={
                      !salesOrder.inlineLine.draft && salesOrder.selectedRowId === line.id
                    }
                    data-pending={salesOrder.lineIsPending(line.id)}
                    onClickCapture={(event) => {
                      if (!(event.target as HTMLElement).closest("[data-row-selection]")) {
                        if (salesOrder.inlineLine.draft) salesOrder.inlineLine.start(line);
                        else salesOrder.setSelectedRowId(line.id);
                      }
                    }}
                    onFocusCapture={(event) => {
                      if (
                        !salesOrder.inlineLine.draft &&
                        !(event.target as HTMLElement).closest("[data-row-selection]")
                      )
                        salesOrder.setSelectedRowId(line.id);
                    }}
                  >
                    <td className="so-row-select-cell">
                      <input
                        type="checkbox"
                        aria-invalid={Object.keys(salesOrder.saveErrors).some(
                          (key) => key === `line:${line.id}` || key.startsWith(`line:${line.id}.`),
                        )}
                        data-row-selection
                        checked={
                          !salesOrder.inlineLine.draft && salesOrder.selectedRowId === line.id
                        }
                        aria-label={`Select order line ${index + 1}`}
                        disabled={salesOrder.saving}
                        onChange={(event) =>
                          salesOrder.inlineLine.draft
                            ? salesOrder.inlineLine.start(line)
                            : salesOrder.setSelectedRowId(event.target.checked ? line.id : null)
                        }
                      />
                    </td>
                    <td>
                      {salesOrder.lineSerialNumber(line.id) ?? line.serverSerialNumber ?? index + 1}
                    </td>

                    {(["product", "description", "quantity", "uom", "price"] as const).map(
                      (key) => (
                        <td key={key}>
                          {key === "product" ? (
                            <div className="so-line-product-actions">
                              <button
                                type="button"
                                className="so-line-product"
                                disabled={
                                  salesOrder.saving ||
                                  !!salesOrder.lineDraft ||
                                  salesOrder.inlineLine.refreshPending
                                }
                                onClick={() => salesOrder.inlineLine.start(line)}
                              >
                                {line.product || "Edit line"}
                              </button>
                            </div>
                          ) : (
                            line[key]
                          )}
                          {salesOrder.saveErrors[`line:${line.id}.${key}`] && (
                            <p className="so-inline-error">
                              {salesOrder.saveErrors[`line:${line.id}.${key}`]}
                            </p>
                          )}
                          {key === "product" && salesOrder.saveErrors[`line:${line.id}`] && (
                            <p className="so-inline-error" tabIndex={-1} data-co-general-error>
                              {salesOrder.saveErrors[`line:${line.id}`]}
                            </p>
                          )}
                        </td>
                      ),
                    )}

                    <td className="so-money">
                      {line.details
                        ? (calculateOrderLineDraft(
                            line as OrderLineDraft,
                            salesOrder.calculationSettings,
                          )?.value.toFixed(2) ?? "Not supplied")
                        : salesOrder.savedOrder
                          ? "Not supplied"
                          : ((Number(line.quantity) || 0) * (Number(line.price) || 0)).toFixed(2)}
                    </td>

                    <td>{line.cs}</td>
                    <td>{line.listPrice}</td>
                    <td>
                      <Button
                        type="button"
                        variant="ghost"
                        className="so-line-delete"
                        title="Delete or remove item"
                        aria-label={"Delete or remove item " + (index + 1)}
                        disabled={
                          salesOrder.saving ||
                          !!salesOrder.inlineLine.draft ||
                          !!salesOrder.lineDraft ||
                          salesOrder.inlineLine.refreshPending
                        }
                        onClick={() => salesOrder.inlineLine.requestDelete(line)}
                      >
                        <Trash2 />
                        {line.serverSerialNumber != null || line.serverIdentityMissing
                          ? "Delete item"
                          : "Remove item"}
                      </Button>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </ResizableTable>
        </div>
        {salesOrder.inlineLine.draft && (
          <div className="so-item-action-bar" aria-label="Item editor actions">
            <Button
              type="button"
              variant="outline"
              className="so-item-remove"
              disabled={salesOrder.saving || salesOrder.inlineLine.refreshPending}
              onClick={() => salesOrder.inlineLine.requestDelete(salesOrder.inlineLine.draft!)}
            >
              <Trash2 />
              {salesOrder.inlineLine.operation === "deleting"
                ? "Deleting\u2026"
                : salesOrder.inlineLine.draft.serverSerialNumber != null ||
                    salesOrder.inlineLine.draft.serverIdentityMissing
                  ? "Delete item"
                  : "Remove item"}
            </Button>
            <div>
              <Button
                type="button"
                variant="secondary"
                disabled={salesOrder.saving || salesOrder.inlineLine.refreshPending}
                onClick={salesOrder.inlineLine.cancel}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="so-item-save"
                disabled={salesOrder.saving || salesOrder.inlineLine.refreshPending}
                onClick={() => void salesOrder.inlineLine.save()}
              >
                {salesOrder.inlineLine.operation === "saving" ? "Saving\u2026" : "Save item"}
              </Button>
            </div>
          </div>
        )}
      </div>
      {salesOrder.inlineLine.operation === "deleting" && !salesOrder.inlineLine.draft && (
        <p role="status">{"Deleting\u2026"}</p>
      )}
      <Dialog
        open={!!salesOrder.inlineLine.switchTarget}
        onOpenChange={(open) => {
          if (!open && !salesOrder.saving) salesOrder.inlineLine.cancelSwitch();
        }}
      >
        <DialogContent className="so-item-switch-dialog max-w-sm p-4">
          <DialogTitle>Unsaved item changes</DialogTitle>
          <DialogDescription>
            Save or discard your changes before editing another item.
          </DialogDescription>
          {salesOrder.inlineLine.error && (
            <p role="alert" className="so-inline-error">
              {salesOrder.inlineLine.error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={salesOrder.saving}
              onClick={salesOrder.inlineLine.cancelSwitch}
            >
              Keep editing
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={salesOrder.saving}
              onClick={salesOrder.inlineLine.discardAndSwitch}
            >
              Discard
            </Button>
            <Button
              type="button"
              disabled={salesOrder.saving}
              onClick={() => void salesOrder.inlineLine.saveAndSwitch()}
            >
              {salesOrder.saving ? "Saving\u2026" : "Save item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {salesOrder.lineDraft && (
        <AddOrderItemDialog draft={salesOrder.lineDraft} salesOrder={salesOrder} />
      )}
      {salesOrder.inlineLine.error && !salesOrder.inlineLine.draft && (
        <p className="so-inline-error" role="alert">
          {salesOrder.inlineLine.error}
        </p>
      )}
      {salesOrder.inlineLine.refreshPending && (
        <Button
          type="button"
          variant="outline"
          disabled={salesOrder.saving}
          onClick={() => void salesOrder.inlineLine.retryRefresh()}
        >
          Refresh saved line
        </Button>
      )}
      <ConfirmationDialog
        open={!!salesOrder.inlineLine.deleteTarget && !salesOrder.inlineLine.busy}
        message="Delete this sales order line?"
        onCancel={salesOrder.inlineLine.cancelDelete}
        onConfirm={() => void salesOrder.inlineLine.confirmDelete()}
      />
    </>
  );
}
