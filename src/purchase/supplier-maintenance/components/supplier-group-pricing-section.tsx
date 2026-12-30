import { Check, Plus, Trash2 } from "lucide-react";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CodeNameSelect } from "@/purchase/supplier-maintenance/components/code-name-select";
import { SupplierFormSection } from "@/purchase/supplier-maintenance/components/supplier-form-section";
import {
  PRICE_LOCATION_CURRENCY_OPTIONS,
  PRODUCT_GROUP_OPTIONS,
} from "@/purchase/supplier-maintenance/data/price-location-options";
import type { SupplierGroupPrice } from "@/purchase/supplier-maintenance/types/price-location.types";

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b px-3 py-2.5 text-left text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap uppercase";

type SupplierGroupPricingSectionProps = {
  rows: SupplierGroupPrice[];
  onAddGroupPrice: () => void;
  onUpdateGroupPrice: (id: string, key: keyof SupplierGroupPrice, value: string) => void;
  onRemoveGroupPrice: (id: string) => void;
};

function PriceInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      type="number"
      inputMode="decimal"
      min="0"
      step="0.01"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      placeholder="0.00"
      className="h-8 w-[140px] px-2 text-right tabular-nums"
    />
  );
}

export function SupplierGroupPricingSection({
  rows,
  onAddGroupPrice,
  onUpdateGroupPrice,
  onRemoveGroupPrice,
}: SupplierGroupPricingSectionProps) {
  const message = useAppMessage();

  return (
    <SupplierFormSection
      title="Group Pricing"
      description="Maintain group-level purchase pricing records for this supplier."
      actions={
        <Button type="button" variant="outline" size="sm" onClick={onAddGroupPrice}>
          <Plus />
          Add Group Pricing
        </Button>
      }
    >
      <div className="border-border overflow-x-auto rounded-[6px] border">
        <table className="w-full min-w-[820px] border-collapse text-sm">
          <thead>
            <tr>
              <th className={`${TABLE_HEAD_CLASS} min-w-[230px]`}>Group Code</th>
              <th className={`${TABLE_HEAD_CLASS} min-w-[190px]`}>Currency</th>
              <th className={`${TABLE_HEAD_CLASS} min-w-[160px] text-right`}>Purchase Price</th>
              <th className={`${TABLE_HEAD_CLASS} min-w-[170px] text-right`}>
                Last Purchase Price
              </th>
              <th className={`${TABLE_HEAD_CLASS} w-[140px] min-w-[140px] text-center`}>Action</th>
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-table-row-hover transition-colors">
                <td className="px-3 py-2 align-middle">
                  <CodeNameSelect
                    id={`group-code-${row.id}`}
                    value={row.groupCode}
                    options={PRODUCT_GROUP_OPTIONS}
                    onValueChange={(value) => onUpdateGroupPrice(row.id, "groupCode", value)}
                    placeholder="Select group code"
                    searchable
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <CodeNameSelect
                    id={`group-currency-${row.id}`}
                    value={row.currency}
                    options={PRICE_LOCATION_CURRENCY_OPTIONS}
                    onValueChange={(value) => onUpdateGroupPrice(row.id, "currency", value)}
                    placeholder="Select currency"
                    searchable
                  />
                </td>
                <td className="px-3 py-2 text-right align-middle">
                  <PriceInput
                    label={`${row.groupCode || "Group"} Purchase Price`}
                    value={row.purchasePrice}
                    onChange={(value) => onUpdateGroupPrice(row.id, "purchasePrice", value)}
                  />
                </td>
                <td className="px-3 py-2 text-right align-middle">
                  <PriceInput
                    label={`${row.groupCode || "Group"} Last Purchase Price`}
                    value={row.lastPurchasePrice}
                    onChange={(value) => onUpdateGroupPrice(row.id, "lastPurchasePrice", value)}
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <div className="flex items-center justify-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        message.info(
                          "Group pricing saved for this preview only. No server data was changed.",
                        )
                      }
                    >
                      <Check />
                      Save
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      onClick={() => onRemoveGroupPrice(row.id)}
                      aria-label={`Remove ${row.groupCode || "group pricing"} row`}
                      title="Remove group pricing"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 ? (
              <tr className="hover:bg-transparent">
                <td colSpan={5} className="px-4 py-10 text-center whitespace-normal">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <span className="border-border bg-muted grid size-10 place-items-center rounded-full border">
                      <Plus className="text-muted-foreground size-5" aria-hidden="true" />
                    </span>
                    <p className="text-foreground text-sm font-semibold">No group pricing yet</p>
                    <p className="text-muted-foreground text-xs">
                      Use Add Group Pricing to create a group-level price record.
                    </p>
                  </div>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </SupplierFormSection>
  );
}
