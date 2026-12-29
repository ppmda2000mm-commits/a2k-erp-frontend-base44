import { Plus } from "lucide-react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { ItemAccountGroupState } from "@/purchase/item-account-group/hooks/use-item-account-group";
import type { ItemAccountGroupStatusFilter } from "@/purchase/item-account-group/types/item-account-group.types";

const TYPE_CHECKBOX_CLASS =
  "border-input bg-muted accent-primary theme-3-focus size-4 cursor-pointer rounded-[3px] border";

export function ItemAccountGroupToolbar({ state }: { state: ItemAccountGroupState }) {
  return (
    <section
      className="border-border shadow-panel mb-3 overflow-hidden rounded-[6px] border"
      aria-label="Product account group toolbar"
    >
      <div className="border-border bg-card flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
        <Button type="button" size="sm" className="shadow-sm" onClick={state.addNew}>
          <Plus />
          New
        </Button>
        <span className="border-border hidden h-5 border-l sm:block" aria-hidden="true" />
        <RadioGroup
          className="flex-nowrap gap-x-4 gap-y-0"
          value={state.filters.status}
          onValueChange={(value) =>
            state.changeFilter("status", value as ItemAccountGroupStatusFilter)
          }
          aria-label="Item status"
        >
          <label className="text-foreground flex cursor-pointer items-center gap-1.5 text-xs whitespace-nowrap">
            <RadioGroupItem value="active" />
            <span>Active Items</span>
          </label>
          <label className="text-foreground flex cursor-pointer items-center gap-1.5 text-xs whitespace-nowrap">
            <RadioGroupItem value="all" />
            <span>All Items</span>
          </label>
        </RadioGroup>
      </div>

      <div className="border-border bg-section-surface flex flex-wrap items-end gap-x-4 gap-y-3 border-t px-4 py-3">
        <div>
          <FieldLabel htmlFor="item-account-group-name">Name</FieldLabel>
          <Input
            id="item-account-group-name"
            className="h-9 w-[200px] max-w-full"
            autoComplete="off"
            value={state.filters.name}
            onChange={(event) => state.changeFilter("name", event.target.value)}
          />
        </div>
        <div>
          <FieldLabel htmlFor="item-account-group-description">Description</FieldLabel>
          <Input
            id="item-account-group-description"
            className="h-9 w-[320px] max-w-full"
            autoComplete="off"
            value={state.filters.description}
            onChange={(event) => state.changeFilter("description", event.target.value)}
          />
        </div>
        <div>
          <FieldLabel>Type</FieldLabel>
          <div className="flex h-9 items-center gap-4">
            <label className="text-foreground flex cursor-pointer items-center gap-1.5 text-xs whitespace-nowrap">
              <input
                type="checkbox"
                className={TYPE_CHECKBOX_CLASS}
                checked={state.filters.stock}
                onChange={(event) => state.changeFilter("stock", event.target.checked)}
                aria-label="Stock"
              />
              <span>Stock</span>
            </label>
            <label className="text-foreground flex cursor-pointer items-center gap-1.5 text-xs whitespace-nowrap">
              <input
                type="checkbox"
                className={TYPE_CHECKBOX_CLASS}
                checked={state.filters.service}
                onChange={(event) => state.changeFilter("service", event.target.checked)}
                aria-label="Service"
              />
              <span>Service</span>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}
