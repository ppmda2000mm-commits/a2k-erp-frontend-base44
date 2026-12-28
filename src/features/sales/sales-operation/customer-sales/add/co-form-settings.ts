import { useGetFormSettingsQuery } from "@/features/common/form-settings/form-settings-api";
import type { FormSetting } from "@/features/common/form-settings/form-settings.types";

// Exact keys from MVC Views/Shared/_ScriptFormSettingExt.cshtml.
export const coFieldSettingKeys: Record<string, string> = {
  date: "TrnDate",
  deliveryDate: "DelDate",
  currency: "Currency",
  exchangeRate: "ExchangeRate",
  narration: "Narration",
  pdsu1: "Project",
  pdsu2: "Department",
  pdsu3: "Section",
  pdsu4: "JobCode",
  paymentTerm: "PaymentTerm",
  paymentMode: "PaymentMode",
  mod: "DeliveryMode",
  deliveryTerm: "DeliveryTerm",
  leadTime: "LeadTime",
  taxInclusive: "GSTIncludedSetting",
  b2b: "BackToBackOrder",
  notify: "Notification",
  additionalButton: "AdditionalButton",
  loadQuotationButton: "LoadRQButton",
  incoTerms: "IncoTerms",
};

export function coFieldVisible(field: string, settings: FormSetting[] | null | undefined) {
  const key = coFieldSettingKeys[field];
  // Missing rows leave MVC fields visible. Loading/failure must not clear draft values.
  return !key || (settings?.find((row) => row.fieldName === key)?.display ?? true);
}

export function useCoFormSettings() {
  const query = useGetFormSettingsQuery("A21OPOrder");
  const settings = query.currentData?.success ? query.currentData.data : null;
  return { query, visible: (field: string) => coFieldVisible(field, settings) };
}
