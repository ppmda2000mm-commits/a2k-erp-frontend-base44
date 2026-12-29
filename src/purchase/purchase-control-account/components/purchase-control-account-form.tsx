import { Save } from "lucide-react";
import { useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ClearableSelect } from "@/purchase/purchase-control-account/components/clearable-select";
import {
  FIXED_ACCOUNT_CODE_OPTIONS,
  FIXED_ACCOUNT_NAME_OPTIONS,
  POSTING_TYPE_OPTIONS,
  createInitialPurchaseControlAccountConfig,
} from "@/purchase/purchase-control-account/data/purchase-control-account-options";
import type { PurchaseControlAccountConfig } from "@/purchase/purchase-control-account/types/purchase-control-account.types";

const GRID_COLUMNS_CLASS =
  "grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)]";
const HEADING_CLASS =
  "text-table-header-text px-4 py-2.5 text-[11px] font-semibold tracking-[0.06em] uppercase";

export function PurchaseControlAccountForm() {
  const message = useAppMessage();
  const [values, setValues] = useState<PurchaseControlAccountConfig>(
    createInitialPurchaseControlAccountConfig,
  );

  const changeField = <Key extends keyof PurchaseControlAccountConfig>(
    key: Key,
    value: PurchaseControlAccountConfig[Key],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        message.info("This standalone preview does not save changes to a database.");
      }}
    >
      <section
        className="border-border bg-card shadow-panel overflow-hidden rounded-[6px] border"
        aria-label="Payable control account configuration"
      >
        <div className={`grid ${GRID_COLUMNS_CLASS} gap-3 bg-table-header border-border border-b`}>
          <div className={HEADING_CLASS}>Account Name</div>
          <div className={HEADING_CLASS}>Posting Type</div>
          <div className={`${HEADING_CLASS} sm:col-span-2 lg:col-span-1`}>Fixed Account</div>
        </div>
        <div className={`grid ${GRID_COLUMNS_CLASS} gap-3 px-4 py-4`}>
          <Input
            id="purchase-control-account-name"
            aria-label="Account Name"
            value={values.accountName}
            onChange={(event) => changeField("accountName", event.target.value)}
            placeholder="Account name"
            autoComplete="off"
            className="min-w-0"
          />
          <ClearableSelect
            id="purchase-control-account-posting-type"
            ariaLabel="Posting Type"
            value={values.postingType}
            options={POSTING_TYPE_OPTIONS}
            onValueChange={(value) => changeField("postingType", value)}
            placeholder="Select posting type"
          />
          <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2 lg:col-span-1">
            <ClearableSelect
              id="purchase-control-account-fixed-code"
              ariaLabel="Fixed Account code"
              value={values.fixedAccountCode}
              options={FIXED_ACCOUNT_CODE_OPTIONS}
              onValueChange={(value) => changeField("fixedAccountCode", value)}
              placeholder="Select account code"
              codeBadge
            />
            <ClearableSelect
              id="purchase-control-account-fixed-name"
              ariaLabel="Fixed Account name"
              value={values.fixedAccountName}
              options={FIXED_ACCOUNT_NAME_OPTIONS}
              onValueChange={(value) => changeField("fixedAccountName", value)}
              placeholder="Select account name"
            />
          </div>
        </div>
      </section>
      <div className="mt-3 flex justify-end">
        <Button type="submit" size="sm" aria-label="Save">
          <Save />
          Save
        </Button>
      </div>
    </form>
  );
}
