import type { AdditionalDetail } from "../customer-sales-additional-api";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Button } from "@/components/ui/button";
import type { CommonSelect } from "@/services/common/base-api";
import { useCoFormSettings } from "../co-form-settings";
import {
  useGetSalesOrderIncoTermsQuery,
  useGetSalesOrderWarrantyTermsQuery,
  useGetSalesOrderSellingConditionsQuery,
} from "../customer-sales-additional-api";

import "../css/customer-sales-additional.css";

type LookupResult = {
  data?: CommonSelect[];
  isFetching: boolean;
  isError: boolean;
  refetch: () => unknown;
};
export function CustomerSalesAdditionalTab({
  active,
  readOnly = false,
  values: fields,
  onChange,
}: {
  active: boolean;
  readOnly?: boolean;
  values: AdditionalDetail;
  onChange: (patch: Partial<AdditionalDetail>) => void;
}) {
  const { visible } = useCoFormSettings();
  const incoTerms = useGetSalesOrderIncoTermsQuery(undefined, { skip: !active });
  const warrantyTerms = useGetSalesOrderWarrantyTermsQuery(undefined, { skip: !active });
  const sellingConditions = useGetSalesOrderSellingConditionsQuery(undefined, { skip: !active });

  function updateField(field: keyof AdditionalDetail, value: string) {
    if (readOnly || fields[field] === value) return;
    onChange({ [field]: value });
  }

  const lookup = (
    field: "incoTerms" | "warrantyTerm" | "sellingCondition",
    label: string,
    query: LookupResult,
    description?: "warrantyTermDesc" | "sellingConditionDesc",
  ) => {
    const options = query.data ?? [];
    const statusId = `so-${field}-lookup-status`;
    return (
      <div className="so-additional-lookup">
        <SearchableSelect
          id={`so-${field}`}
          label={label}
          value={fields[field]}
          options={options}
          loading={query.isFetching}
          disabled={readOnly || query.isFetching || query.isError}
          invalid={query.isError}
          describedBy={query.isFetching || query.isError || !options.length ? statusId : undefined}
          placeholder={`Select ${label}`}
          clearable
          onValueChange={(id) => {
            if (readOnly || id === fields[field]) return;
            const selected = options.find((option) => option.id === id);
            if (id && !selected) return;
            onChange({
              [field]: id,
              ...(description ? { [description]: id ? selected!.text : "" } : {}),
            });
          }}
        />
        {query.isFetching ? (
          <p id={statusId} role="status">
            Loading {label}...
          </p>
        ) : query.isError ? (
          <div id={statusId} role="alert">
            Unable to load {label}.{" "}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={readOnly}
              onClick={() => void query.refetch()}
            >
              Retry {label}
            </Button>
          </div>
        ) : !options.length ? (
          <p id={statusId} role="status">
            No {label.toLowerCase()} available.
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <div className="so-additional">
      <fieldset
        className="so-additional-grid"
        disabled={readOnly}
        aria-label="Additional order details"
      >
        {/* Left Column */}
        <div className="so-additional-left">
          <div className="so-additional-field" hidden={!visible("incoTerms")}>
            <label htmlFor="so-incoTerms">Inco Terms</label>

            {lookup("incoTerms", "Inco Terms", incoTerms)}
          </div>

          <div className="so-additional-field so-additional-address-field">
            <label htmlFor="so-billing-address-1">Billing Address</label>

            <div className="so-additional-address">
              {([1, 2, 3, 4] as const).map((number) => {
                const key = `billingAddress${number}` as keyof AdditionalDetail;

                return (
                  <input
                    key={key}
                    id={`so-billing-address-${number}`}
                    type="text"
                    aria-label={`Billing Address ${number}`}
                    value={fields[key]}
                    onChange={(event) => updateField(key, event.target.value)}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Middle Column */}
        <div className="so-additional-middle">
          <div className="so-additional-heading-field">
            <label htmlFor="so-warrantyTerm">Warranty Terms</label>

            {lookup("warrantyTerm", "Warranty Terms", warrantyTerms, "warrantyTermDesc")}
          </div>

          <textarea
            className="so-additional-description"
            aria-label="Warranty Term Description"
            placeholder="Warranty Term Desc"
            value={fields.warrantyTermDesc}
            onChange={(event) => updateField("warrantyTermDesc", event.target.value)}
          />

          <div className="so-additional-field so-additional-special">
            <label htmlFor="so-special-instructions">Special Instructions</label>

            <textarea
              id="so-special-instructions"
              placeholder=""
              value={fields.specInstruction}
              onChange={(event) => updateField("specInstruction", event.target.value)}
            />
          </div>
        </div>

        {/* Right Column */}
        <div className="so-additional-right">
          <div className="so-additional-heading-field">
            <label htmlFor="so-sellingCondition">Selling Conditions</label>

            {lookup(
              "sellingCondition",
              "Selling Conditions",
              sellingConditions,
              "sellingConditionDesc",
            )}
          </div>

          <textarea
            className="so-additional-description"
            aria-label="Selling Condition Description"
            placeholder="Selling Condition Desc"
            value={fields.sellingConditionDesc}
            onChange={(event) => updateField("sellingConditionDesc", event.target.value)}
          />
        </div>
      </fieldset>
    </div>
  );
}
