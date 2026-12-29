import { Pencil, Plus, Save, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import {
  CODE_BADGE_CLASS,
  CodeNameSelect,
} from "@/purchase/supplier-maintenance/components/code-name-select";
import { SupplierFormSection } from "@/purchase/supplier-maintenance/components/supplier-form-section";
import {
  LOCATION_OPTIONS,
  PRICE_LOCATION_DELIVERY_MODE_OPTIONS,
  SALES_PERSON_OPTIONS,
} from "@/purchase/supplier-maintenance/data/price-location-options";
import type { SupplierLocationEntry } from "@/purchase/supplier-maintenance/types/price-location.types";

type SupplierLocationsSectionProps = {
  locations: SupplierLocationEntry[];
  locationDraft: SupplierLocationEntry;
  editingLocationId: string | null;
  locationError: string | null;
  onChangeDraft: <Key extends keyof SupplierLocationEntry>(
    key: Key,
    value: SupplierLocationEntry[Key],
  ) => void;
  onNewLocation: () => void;
  onEditLocation: (location: SupplierLocationEntry) => void;
  onSaveLocation: () => void;
  onRemoveLocation: (id: string) => void;
};

function Field({
  label,
  htmlFor,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
      {children}
    </div>
  );
}

function SubHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-foreground text-[11px] font-semibold tracking-[0.08em] uppercase">
      {children}
    </h3>
  );
}

function LocationCard({
  location,
  onEdit,
  onRemove,
}: {
  location: SupplierLocationEntry;
  onEdit: (location: SupplierLocationEntry) => void;
  onRemove: (id: string) => void;
}) {
  const locationOption = LOCATION_OPTIONS.find((option) => option.name === location.location);
  const addressLines = [
    location.address1,
    location.address2,
    location.address3,
    location.address4,
    location.address5,
  ].filter(Boolean);

  return (
    <div
      className={cn(
        "border-border bg-card rounded-[6px] border p-3",
        location.isDefault && "border-primary/40 bg-primary/[0.03]",
      )}
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {locationOption ? (
              <span className={CODE_BADGE_CLASS}>{locationOption.code}</span>
            ) : null}
            <span className="text-foreground text-sm font-semibold">
              {location.location || "Unnamed location"}
            </span>
            {location.isDefault ? (
              <span className="border-primary/20 bg-primary/8 text-primary inline-flex rounded-[3px] border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                Default
              </span>
            ) : null}
          </div>
          {location.description ? (
            <p className="text-muted-foreground mt-1 text-xs">{location.description}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => onEdit(location)}
            aria-label={`Edit ${location.location || "location"}`}
            title="Edit location"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => onRemove(location.id)}
            aria-label={`Remove ${location.location || "location"}`}
            title="Remove location"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
      <dl className="mt-2 grid grid-cols-1 gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
        {addressLines.length > 0 ? (
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground font-semibold">Address</dt>
            <dd className="text-foreground/80 mt-0.5 space-y-0.5">
              {addressLines.map((line, index) => (
                <span key={`${location.id}-address-${index}`} className="block">
                  {line}
                </span>
              ))}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="text-muted-foreground font-semibold">Postal Code</dt>
          <dd className="text-foreground/80 mt-0.5 tabular-nums">{location.postalCode || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground font-semibold">Sales Person</dt>
          <dd className="text-foreground/80 mt-0.5">{location.salesPerson || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground font-semibold">Mode of Delivery</dt>
          <dd className="text-foreground/80 mt-0.5">{location.deliveryMode || "—"}</dd>
        </div>
      </dl>
    </div>
  );
}

export function SupplierLocationsSection({
  locations,
  locationDraft,
  editingLocationId,
  locationError,
  onChangeDraft,
  onNewLocation,
  onEditLocation,
  onSaveLocation,
  onRemoveLocation,
}: SupplierLocationsSectionProps) {
  const isEditing = editingLocationId !== null;

  return (
    <SupplierFormSection
      title="Supplier Locations"
      description="Maintain delivery locations, address details and default receiving point for this supplier."
      actions={
        <Button type="button" variant="outline" size="sm" onClick={onNewLocation}>
          <Plus />
          New Location
        </Button>
      }
    >
      {locations.length > 0 ? (
        <div className="mb-4 grid grid-cols-1 gap-3 xl:grid-cols-2">
          {locations.map((location) => (
            <LocationCard
              key={location.id}
              location={location}
              onEdit={onEditLocation}
              onRemove={onRemoveLocation}
            />
          ))}
        </div>
      ) : null}

      <div className="border-border bg-section-surface rounded-[6px] border p-4">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-foreground text-sm font-semibold">
              {isEditing ? "Edit Location" : "Add Location"}
            </h3>
            <p className="text-muted-foreground mt-0.5 text-xs">
              {isEditing
                ? "Update the selected location and save your changes."
                : "Complete the location details below and save to add it to this supplier."}
            </p>
          </div>
          {isEditing ? (
            <Button type="button" variant="ghost" size="sm" onClick={onNewLocation}>
              Cancel Edit
            </Button>
          ) : null}
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <SubHeading>Location Information</SubHeading>
            <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 xl:grid-cols-4">
              <Field label="Location" htmlFor="supplier-location-code">
                <CodeNameSelect
                  id="supplier-location-code"
                  value={locationDraft.location}
                  options={LOCATION_OPTIONS}
                  onValueChange={(value) => onChangeDraft("location", value)}
                  placeholder="Select location"
                  searchable
                />
              </Field>
              <Field
                label="Description"
                htmlFor="supplier-location-description"
                className="sm:col-span-1 xl:col-span-2"
              >
                <Input
                  id="supplier-location-description"
                  value={locationDraft.description}
                  onChange={(event) => onChangeDraft("description", event.target.value)}
                  placeholder="Location description"
                />
              </Field>
              <Field label="Postal Code" htmlFor="supplier-location-postal-code">
                <Input
                  id="supplier-location-postal-code"
                  value={locationDraft.postalCode}
                  onChange={(event) => onChangeDraft("postalCode", event.target.value)}
                  placeholder="Postal code"
                />
              </Field>
              <div className="sm:col-span-2 xl:col-span-4">
                <FieldLabel htmlFor="supplier-location-default">Default Location</FieldLabel>
                <label
                  htmlFor="supplier-location-default"
                  className="border-border bg-card text-foreground inline-flex h-9 cursor-pointer items-center gap-2 rounded-[4px] border px-3 text-sm shadow-sm"
                >
                  <input
                    id="supplier-location-default"
                    type="checkbox"
                    checked={locationDraft.isDefault}
                    onChange={(event) => onChangeDraft("isDefault", event.target.checked)}
                    className="border-input accent-primary theme-3-focus size-4 rounded-[3px]"
                  />
                  Set as the default location for this supplier
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <SubHeading>Address Information</SubHeading>
            <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
              <Field label="Address 1" htmlFor="supplier-location-address-1">
                <Input
                  id="supplier-location-address-1"
                  value={locationDraft.address1}
                  onChange={(event) => onChangeDraft("address1", event.target.value)}
                  placeholder="Address line 1"
                />
              </Field>
              <Field label="Address 2" htmlFor="supplier-location-address-2">
                <Input
                  id="supplier-location-address-2"
                  value={locationDraft.address2}
                  onChange={(event) => onChangeDraft("address2", event.target.value)}
                  placeholder="Address line 2"
                />
              </Field>
              <Field label="Address 3" htmlFor="supplier-location-address-3">
                <Input
                  id="supplier-location-address-3"
                  value={locationDraft.address3}
                  onChange={(event) => onChangeDraft("address3", event.target.value)}
                  placeholder="Address line 3"
                />
              </Field>
              <Field label="Address 4" htmlFor="supplier-location-address-4">
                <Input
                  id="supplier-location-address-4"
                  value={locationDraft.address4}
                  onChange={(event) => onChangeDraft("address4", event.target.value)}
                  placeholder="Address line 4"
                />
              </Field>
              <Field label="Address 5" htmlFor="supplier-location-address-5">
                <Input
                  id="supplier-location-address-5"
                  value={locationDraft.address5}
                  onChange={(event) => onChangeDraft("address5", event.target.value)}
                  placeholder="Address line 5"
                />
              </Field>
            </div>
          </div>

          <div className="space-y-2">
            <SubHeading>Delivery Information</SubHeading>
            <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
              <Field label="Sales Person" htmlFor="supplier-location-sales-person">
                <CodeNameSelect
                  id="supplier-location-sales-person"
                  value={locationDraft.salesPerson}
                  options={SALES_PERSON_OPTIONS}
                  onValueChange={(value) => onChangeDraft("salesPerson", value)}
                  placeholder="Select sales person"
                  searchable
                />
              </Field>
              <Field label="Mode of Delivery" htmlFor="supplier-location-delivery-mode">
                <CodeNameSelect
                  id="supplier-location-delivery-mode"
                  value={locationDraft.deliveryMode}
                  options={PRICE_LOCATION_DELIVERY_MODE_OPTIONS}
                  onValueChange={(value) => onChangeDraft("deliveryMode", value)}
                  placeholder="Select delivery mode"
                  searchable
                />
              </Field>
            </div>
          </div>

          {locationError ? (
            <p className="text-xs font-medium text-red-600" role="alert">
              {locationError}
            </p>
          ) : null}

          <div className="border-border flex flex-wrap items-center justify-end gap-2 border-t pt-3">
            <Button type="button" size="sm" onClick={onSaveLocation}>
              <Save />
              Save Location
            </Button>
          </div>
        </div>
      </div>
    </SupplierFormSection>
  );
}
