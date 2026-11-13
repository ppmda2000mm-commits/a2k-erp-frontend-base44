import { api, type ApiResponse, type CommonSelect } from "@/services/common/base-api";

export type AdditionalIdentity = {
  company: string;
  transactionType: string;
  transactionNumber: number;
};
export type AdditionalDetail = {
  incoTerms: string;
  warrantyTerm: string;
  warrantyTermDesc: string;
  sellingCondition: string;
  sellingConditionDesc: string;
  billingAddress1: string;
  billingAddress2: string;
  billingAddress3: string;
  billingAddress4: string;
  specInstruction: string;
};
export type AdditionalBody = Omit<AdditionalDetail, "specInstruction"> & {
  specInstruction?: string;
};
const detailUrl = (id: AdditionalIdentity) =>
  [
    "/api/SalesOrderAdditional",
    encodeURIComponent(id.company),
    encodeURIComponent(id.transactionType),
    id.transactionNumber,
    "additional-detail",
  ].join("/");
const detailTag = (id: AdditionalIdentity) => ({
  type: "SalesOrderAdditional" as const,
  id: JSON.stringify([id.company, id.transactionType, id.transactionNumber]),
});
const validLookup = (response: Response, body: ApiResponse<CommonSelect[]>) =>
  response.ok &&
  body?.success === true &&
  Array.isArray(body.data) &&
  body.data.every(
    (option) => option && typeof option.id === "string" && typeof option.text === "string",
  );
const unwrapLookup = (response: ApiResponse<CommonSelect[]>): CommonSelect[] => [
  ...new Map(
    response.data!.filter((option) => option.id.trim()).map((option) => [option.id, option]),
  ).values(),
];

// These endpoints extend the existing authenticated slice, not a new createApi.
export const customerSalesAdditionalApi = api
  .enhanceEndpoints({ addTagTypes: ["SalesOrderAdditional"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getSalesOrderAdditionalDetail: builder.query<AdditionalDetail, AdditionalIdentity>({
        query: (id) => ({ url: detailUrl(id), method: "GET" }),
        providesTags: (_r, _e, id) => [detailTag(id)],
      }),
      saveSalesOrderAdditionalDetail: builder.mutation<
        ApiResponse<unknown>,
        AdditionalIdentity & { body: AdditionalBody }
      >({
        query: ({ body, ...id }) => ({
          url: detailUrl(id),
          method: "PUT",
          body,
          validateStatus: (response, result) => response.ok && result?.success === true,
        }),
        invalidatesTags: (_r, error, id) => (error ? [] : [detailTag(id)]),
      }),
      getSalesOrderIncoTerms: builder.query<CommonSelect[], void>({
        query: () => ({
          url: "/api/SalesOrderLookups/GetIncoTerms",
          method: "GET",
          validateStatus: validLookup,
        }),
        transformResponse: unwrapLookup,
      }),
      getSalesOrderWarrantyTerms: builder.query<CommonSelect[], string | void>({
        query: (search) => ({
          url: "/api/SalesOrderLookups/GetWarrantyTerms",
          method: "GET",
          ...(search?.trim() ? { params: { search } } : {}),
          validateStatus: validLookup,
        }),
        transformResponse: unwrapLookup,
      }),
      getSalesOrderSellingConditions: builder.query<CommonSelect[], string | void>({
        query: (search) => ({
          url: "/api/SalesOrderLookups/GetSellingConditions",
          method: "GET",
          ...(search?.trim() ? { params: { search } } : {}),
          validateStatus: validLookup,
        }),
        transformResponse: unwrapLookup,
      }),
    }),
  });
export const {
  useGetSalesOrderAdditionalDetailQuery,
  useSaveSalesOrderAdditionalDetailMutation,
  useGetSalesOrderIncoTermsQuery,
  useGetSalesOrderWarrantyTermsQuery,
  useGetSalesOrderSellingConditionsQuery,
} = customerSalesAdditionalApi;
