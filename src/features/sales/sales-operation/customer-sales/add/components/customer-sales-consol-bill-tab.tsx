import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { useState } from "react";
import "../css/customer-sales-consol-bill.css";

type ConsolidateItem = {
  id: number;
  item: string;
  qty: number;
  uom: string;
  total: number;
  selected: boolean;
};

type BundleItem = {
  id: number;
  description: string;
  total: number;
};

const formatMoney = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function CustomerSalesConsolBillTab() {
  const [bundle, setBundle] = useState("");
  const [quantity, setQuantity] = useState("");
  const [items, setItems] = useState<ConsolidateItem[]>([]);
  const [bundleItems, setBundleItems] = useState<BundleItem[]>([]);

  const currentTotal = items.reduce((sum, item) => sum + item.total, 0);

  const subTotal = bundleItems.reduce((sum, item) => sum + item.total, 0);

  const toggleItem = (id: number) => {
    setItems((previous) =>
      previous.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item)),
    );
  };

  return (
    <div className="so-consol-bill">
      {/* Bundle Selection */}
      <div className="so-consol-header">
        <label htmlFor="so-bundle-select">Choose Bundle</label>

        <select
          id="so-bundle-select"
          value={bundle}
          onChange={(event) => setBundle(event.target.value)}
        >
          <option value="">Select bundle</option>
        </select>

        <label htmlFor="so-bundle-quantity">Quantity</label>

        <input
          id="so-bundle-quantity"
          type="number"
          min="1"
          step="1"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
        />

        <button
          type="button"
          className="so-consol-dark-btn"
          disabled
          title="Bundle creation API is not connected"
        >
          Create New Bundle
        </button>
      </div>

      {/* Two Tables */}
      <div className="so-consol-grid">
        {/* Left Table */}
        <section className="so-consol-section">
          <div className="so-consol-toolbar">
            <button
              type="button"
              className="so-consol-green-btn"
              disabled
              title="Consolidate item lookup is not connected"
            >
              + Add
            </button>

            <button
              type="button"
              className="so-consol-dark-btn"
              disabled
              title="Bundle API is not connected"
            >
              Add Bundle
            </button>
          </div>

          <div className="so-consol-table-scroll">
            <ResizableTable className="so-consol-table">
              <thead>
                <tr>
                  <ResizableTableHead>SrNo</ResizableTableHead>
                  <ResizableTableHead>Consolidate Item</ResizableTableHead>
                  <ResizableTableHead>Qty</ResizableTableHead>
                  <ResizableTableHead>UOM</ResizableTableHead>
                  <ResizableTableHead>Total</ResizableTableHead>
                  <ResizableTableHead>Select</ResizableTableHead>
                </tr>
              </thead>

              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="so-consol-empty">
                      No data available in table
                    </td>
                  </tr>
                ) : (
                  items.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td>{item.item}</td>
                      <td className="so-consol-number">{item.qty}</td>
                      <td>{item.uom}</td>
                      <td className="so-consol-number">{formatMoney(item.total)}</td>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={`Select ${item.item}`}
                          checked={item.selected}
                          onChange={() => toggleItem(item.id)}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

              <tfoot>
                <tr>
                  <td colSpan={4}>Current Total</td>
                  <td className="so-consol-number">{formatMoney(currentTotal)}</td>
                  <td />
                </tr>
              </tfoot>
            </ResizableTable>
          </div>
        </section>

        {/* Right Table */}
        <section className="so-consol-section so-consol-right">
          <div className="so-consol-toolbar so-consol-toolbar-spacer" />

          <div className="so-consol-table-scroll">
            <ResizableTable className="so-consol-table">
              <thead>
                <tr>
                  <ResizableTableHead>Action</ResizableTableHead>
                  <ResizableTableHead>Product SKU - Description</ResizableTableHead>
                  <ResizableTableHead>Total</ResizableTableHead>
                </tr>
              </thead>

              <tbody>
                {bundleItems.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="so-consol-empty">
                      No data available in table
                    </td>
                  </tr>
                ) : (
                  bundleItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <button
                          type="button"
                          className="so-consol-remove-btn"
                          onClick={() =>
                            setBundleItems((previous) =>
                              previous.filter((entry) => entry.id !== item.id),
                            )
                          }
                        >
                          Remove
                        </button>
                      </td>
                      <td>{item.description}</td>
                      <td className="so-consol-number">{formatMoney(item.total)}</td>
                    </tr>
                  ))
                )}
              </tbody>

              <tfoot>
                <tr>
                  <td colSpan={2}>Sub Total</td>
                  <td className="so-consol-number">{formatMoney(subTotal)}</td>
                </tr>
              </tfoot>
            </ResizableTable>
          </div>
        </section>
      </div>
    </div>
  );
}
