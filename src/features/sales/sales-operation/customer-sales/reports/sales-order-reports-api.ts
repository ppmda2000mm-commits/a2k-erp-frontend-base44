import { api, type ApiResponse } from "@/services/common/base-api";

export type SalesOrderReportFormat = {
  id: string;
  displayName: string;
  isDefaultForPrint: boolean;
  hasTemplate: boolean;
};
export type SalesOrderReportFormats = {
  transactionType: string;
  defaultPrintFormatId: string | null;
  formats: SalesOrderReportFormat[];
};
export type SalesOrderReportRequest = {
  company: string;
  transactionType: string;
  transactionNumber: number;
  mode: "Preview" | "Print";
};

export const salesOrderReportsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCoReportFormats: builder.query<ApiResponse<SalesOrderReportFormats>, void>({
      query: () => ({
        url: "/api/SalesOrderReports/GetReportFormats/CO",
        method: "GET",
        validateStatus: (response, body) => response.ok && body?.success === true,
      }),
    }),
  }),
});
export const { useGetCoReportFormatsQuery } = salesOrderReportsApi;

export function validCoReportOrder(
  order: Omit<SalesOrderReportRequest, "mode"> | null | undefined,
) {
  return (
    !!order?.company.trim() &&
    order.transactionType === "CO" &&
    Number.isInteger(order.transactionNumber) &&
    order.transactionNumber > 0
  );
}
export function validCoReportFormats(data: unknown): data is SalesOrderReportFormats {
  if (!data || typeof data !== "object") return false;
  const value = data as SalesOrderReportFormats;
  return (
    value.transactionType === "CO" &&
    (value.defaultPrintFormatId == null || typeof value.defaultPrintFormatId === "string") &&
    Array.isArray(value.formats) &&
    value.formats.every(
      (format) =>
        format &&
        typeof format.id === "string" &&
        !!format.id.trim() &&
        typeof format.displayName === "string" &&
        typeof format.hasTemplate === "boolean" &&
        typeof format.isDefaultForPrint === "boolean",
    ) &&
    new Set(value.formats.map((format) => format.id)).size === value.formats.length
  );
}
export function initialReportFormat(data: SalesOrderReportFormats): string {
  const usable = data.formats.filter((format) => format.hasTemplate);
  const declared = usable.find((format) => format.id === data.defaultPrintFormatId);
  if (declared) return declared.id;
  const defaults = usable.filter((format) => format.isDefaultForPrint);
  return defaults.length === 1 ? defaults[0].id : usable.length === 1 ? usable[0].id : "";
}
