import { api, type ApiResponse } from "@/services/common/base-api";
import type { FetchBaseQueryMeta } from "@reduxjs/toolkit/query";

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
    exportCoReport: builder.mutation<{ url: string; filename: string }, SalesOrderReportRequest & { printFormat: string }>({
      async queryFn(request, context, _options, baseQuery) {
        if (!validCoReportOrder(request) || !request.printFormat.trim()) {
          return { error: { status: "CUSTOM_ERROR", error: "A saved CO order and report format are required." } };
        }
        const result = await baseQuery({
          url: `/api/SalesOrderReports/${encodeURIComponent(request.company)}/CO/${request.transactionNumber}/Export`,
          method: "GET",
          params: { printFormat: request.printFormat },
          responseHandler: readReportResponse,
          validateStatus: (response, body) => response.ok && body instanceof Blob,
        });
        if (result.error) return { error: result.error };
        if (context.signal.aborted) return { error: { status: "CUSTOM_ERROR", error: "Request cancelled." } };
        return { data: {
          url: URL.createObjectURL(result.data as Blob),
          filename: reportFilename((result.meta as FetchBaseQueryMeta | undefined)?.response?.headers.get("Content-Disposition"), request.transactionNumber),
        } };
      },
    }),
    loadCoReport: builder.mutation<string, SalesOrderReportRequest & { printFormat: string }>({
      async queryFn(request, context, _options, baseQuery) {
        if (!validCoReportOrder(request) || !request.printFormat.trim()) {
          return { error: { status: "CUSTOM_ERROR", error: "A saved CO order and report format are required." } };
        }
        const result = await baseQuery({
          url: `/api/SalesOrderReports/${encodeURIComponent(request.company)}/CO/${request.transactionNumber}/${request.mode}`,
          method: "GET",
          params: { printFormat: request.printFormat },
          responseHandler: readReportResponse,
          validateStatus: (response, body) => response.ok && body instanceof Blob,
        });
        if (result.error) return { error: result.error };
        if (context.signal.aborted) return { error: { status: "CUSTOM_ERROR", error: "Request cancelled." } };
        return { data: URL.createObjectURL(result.data as Blob) };
      },
    }),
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
export const { useLoadCoReportMutation } = salesOrderReportsApi;
export const { useExportCoReportMutation } = salesOrderReportsApi;

export function reportFilename(disposition: string | null | undefined, transactionNumber: number): string {
  const extended = disposition?.match(/filename\*\s*=\s*UTF-8'[^']*'([^;]+)/i);
  const plain = disposition?.match(/filename\s*=\s*(?:"((?:\\.|[^"])*)"|([^;]+))/i);
  let name = plain?.[1]?.replace(/\\(.)/g, "$1") ?? plain?.[2]?.trim() ?? "";
  if (extended) {
    try { name = decodeURIComponent(extended[1].trim()); } catch { /* Use the plain filename if malformed. */ }
  }
  // A response filename must never supply a directory or control characters.
  name = name.split(/[\\/]/).pop()?.replace(/[<>:"|?*]/g, "_").trim() ?? "";
  name = Array.from(name, char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127 ? "_" : char).join("");
  return name && name !== "." && name !== ".." ? name : `CO-${transactionNumber}.pdf`;
}

// Read error envelopes even for a non-2xx response; never hand JSON/HTML to the viewer.
export async function readReportResponse(response: Response): Promise<Blob | { message: string }> {
  const type = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (response.ok && type === "application/pdf") {
    const blob = await response.blob();
    if (blob.size) return blob;
    return { message: "The report PDF is empty." };
  }
  if (type === "application/json" || type?.endsWith("+json")) {
    try {
      const body = await response.json();
      return { message: typeof body?.message === "string" && body.message.trim()
        ? body.message : "The report could not be loaded." };
    } catch { /* A malformed error response still must not become a PDF. */ }
  }
  return { message: `The report could not be loaded (HTTP ${response.status}; expected PDF).` };
}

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
