import {
  api,
  type ApiResponse,
  type CommonSelect,
  type PagedQuery,
  type PagedResponse,
} from "@/services/common/base-api";
import type { SavedSalesOrder } from "./types/saved-sales-order.types";

export type SalesPersonOption = {
  id: string;
  text: string;
};

export type DeliveryAddressDetail = {
  location: string;
  description: string | null;
  address1: string | null;
  address2: string | null;
  address3: string | null;
  address4: string | null;
  address5: string | null;
  postalCode: string | null;
  country: string | null;
  salesPerson: string | null;
  deliveryMode: string | null;
  defaultLocation: boolean;
};

export type CurrencyOption = {
  id: string;
  text: string;
  exchangeRate: number;
  referenceRate: number;
};

export type CurrencyExchangeRate = {
  currencyCode: string;
  defaultRate: number | null;
  latestRate: number | null;
  latestRateDate: string | null;
  hasLatestRate: boolean;
};

export type SalesPersonsQuery = PagedQuery;

const pdsuEndpoints = {
  pdsu1: "/api/Projects/GetProjects",
  pdsu2: "/api/Departments/GetDepartments",
  pdsu3: "/api/Sections/GetSections",
  pdsu4: "/api/Units/GetUnits",
} as const;

export const customerSalesAddApi = api.injectEndpoints({
  endpoints: (builder) => ({
    updateSalesOrderDeliveryDate: builder.mutation<
      ApiResponse<unknown>,
      {
        transactionType: string;
        transactionNumber: number;
        deliveryDate: string;
      }
    >({
      query: ({ transactionType, transactionNumber, deliveryDate }) => ({
        url: `/api/SalesOrderAdditional/UpdateDeliveryDate/${encodeURIComponent(transactionType)}/${encodeURIComponent(transactionNumber)}`,
        method: "PUT",
        body: { deliveryDate },
        validateStatus: (response, body) =>
          response.ok && body?.success === true && body.data !== false,
      }),
    }),
    getSavedSalesOrder: builder.query<
      ApiResponse<SavedSalesOrder>,
      {
        company: string;
        transactionType: string;
        transactionNumber: string;
      }
    >({
      query: ({ company, transactionType, transactionNumber }) => ({
        url: `/api/SalesOrders/GetSalesOrder/${encodeURIComponent(company)}/${encodeURIComponent(transactionType)}/${encodeURIComponent(transactionNumber)}`,
        validateStatus: (response, body) => response.ok && body?.success === true,
      }),
    }),
    getSalesOrderPdsuOptions: builder.query<
      ApiResponse<Pick<PagedResponse<CommonSelect>, "data" | "hasNextPage">>,
      { field: keyof typeof pdsuEndpoints; search?: string }
    >({
      async queryFn({ field, search }, _api, _extraOptions, baseQuery) {
        const options = new Map<string, CommonSelect>();
        for (let pageNumber = 1; ; pageNumber += 1) {
          const result = await baseQuery({
            url: pdsuEndpoints[field],
            params: {
              PageNumber: pageNumber,
              PageSize: 100,
              Search: search || undefined,
            },
          });
          if (result.error) return { error: result.error };
          const response = result.data as ApiResponse<
            Pick<PagedResponse<CommonSelect>, "data" | "hasNextPage">
          >;
          const page = response.data;
          if (!response.success || !page || !Array.isArray(page.data)) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "Unable to load PDSU options.",
              },
            };
          }
          const previousCount = options.size;
          for (const option of page.data) {
            if (option.id) options.set(option.id, option);
          }
          if (!page.hasNextPage) {
            return {
              data: {
                ...response,
                data: { ...page, data: [...options.values()] },
              },
            };
          }
          if (options.size === previousCount) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "Unable to load all PDSU options.",
              },
            };
          }
        }
      },
    }),
    getCustomerDeliveryAddresses: builder.query<
      ApiResponse<PagedResponse<CommonSelect>>,
      { company: string; code: string; search?: string }
    >({
      async queryFn({ company, code, search }, _api, _extraOptions, baseQuery) {
        const options = new Map<string, CommonSelect>();
        for (let pageNumber = 1; ; pageNumber += 1) {
          // TEMP: log delivery request/result metadata only, never credentials.

          const result = await baseQuery({
            url: "/api/CustomerDeliveryAddresses/GetDeliveryAddresses",
            params: {
              company,
              code,
              pageNumber,
              pageSize: 100,
              search: search || undefined,
            },
          });
          if (result.error) {
            return { error: result.error };
          }
          const response = result.data as ApiResponse<PagedResponse<CommonSelect>>;
          const page = response.data;

          if (!response.success || !page || !Array.isArray(page.data)) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "Unable to load delivery addresses.",
              },
            };
          }
          const previousCount = options.size;
          for (const option of page.data) {
            const id = (option.id ?? "").trim();
            if (id) options.set(id, { ...option, id });
          }
          if (!page.hasNextPage && options.size >= page.totalCount) {
            return {
              data: {
                ...response,
                data: { ...page, data: [...options.values()] },
              },
            };
          }
          if (options.size === previousCount) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "Unable to load all delivery addresses.",
              },
            };
          }
        }
      },
    }),
    getCustomerDeliveryAddressDetail: builder.query<
      ApiResponse<DeliveryAddressDetail>,
      { company: string; code: string } & (
        { location: string; takeDefault?: never } | { takeDefault: true; location?: never }
      )
    >({
      query: (params) => ({
        url: "/api/CustomerDeliveryAddresses/GetDeliveryAddressDetail",
        params,
        validateStatus: (response, body) => response.ok && body?.success === true && !!body.data,
      }),
    }),
    getSalesOrderPaymentOptions: builder.query<
      ApiResponse<PagedResponse<CommonSelect>>,
      Pick<PagedQuery, "pageSize" | "search"> & {
        field: "paymentTerm" | "paymentMode";
      }
    >({
      async queryFn(query, _api, _extraOptions, baseQuery) {
        const options = new Map<string, CommonSelect>();
        let pageNumber = 1;

        while (true) {
          const result = await baseQuery({
            url:
              query.field === "paymentTerm"
                ? "/api/PaymentTerms/GetPaymentTerms"
                : "/api/PaymentModes/GetPaymentMade",
            params: {
              PageNumber: pageNumber,
              PageSize: query.pageSize ?? 100,
              Search: query.search || undefined,
            },
          });
          if (result.error) return { error: result.error };

          const response = result.data as ApiResponse<PagedResponse<CommonSelect>>;
          const page = response.data;
          if (!response.success || !page || !Array.isArray(page.data)) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "Unable to load payment options.",
              },
            };
          }
          const previousCount = options.size;
          for (const option of page.data) {
            if (option.id) options.set(option.id, option);
          }
          if (!page.hasNextPage && options.size >= page.totalCount) {
            return {
              data: {
                ...response,
                data: { ...page, data: [...options.values()] },
              },
            };
          }
          // Detect an empty/repeated page instead of silently truncating the list.
          if (options.size === previousCount) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "Unable to load all payment options.",
              },
            };
          }
          pageNumber += 1;
        }
      },
    }),
    getSalesOrderModesOfDelivery: builder.query<
      ApiResponse<PagedResponse<CommonSelect>>,
      Pick<PagedQuery, "pageSize" | "search"> | void
    >({
      async queryFn(query, _api, _extraOptions, baseQuery) {
        const options = new Map<string, CommonSelect>();
        let pageNumber = 1;

        while (true) {
          const result = await baseQuery({
            url: "/api/ModesOfDelivery/GetModesOfDeliveries",
            params: {
              PageNumber: pageNumber,
              PageSize: query?.pageSize ?? 100,
              Search: query?.search || undefined,
            },
          });
          if (result.error) return { error: result.error };

          const response = result.data as ApiResponse<PagedResponse<CommonSelect>>;
          const page = response.data;
          if (!response.success || !page || !Array.isArray(page.data)) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "Unable to load modes of delivery.",
              },
            };
          }
          const previousCount = options.size;
          for (const option of page.data) {
            if (option.id) options.set(option.id, option);
          }
          if (!page.hasNextPage && options.size >= page.totalCount) {
            return {
              data: {
                ...response,
                data: { ...page, data: [...options.values()] },
              },
            };
          }
          // Detect an empty/repeated page instead of silently truncating the list.
          if (options.size === previousCount) {
            return {
              error: {
                status: "CUSTOM_ERROR",
                error: "Unable to load all modes of delivery.",
              },
            };
          }
          pageNumber += 1;
        }
      },
    }),
    getAdditionalHeaderWarehouses: builder.query<ApiResponse<PagedResponse<CommonSelect>>, void>({
      query: () => ({
        url: "/api/IndicativeWarehouses/GetIndicativeWarehouses",
        params: { pageNumber: 1, pageSize: 100 },
      }),
    }),
    getSalesOrderExchangeRate: builder.query<ApiResponse<CurrencyExchangeRate>, string>({
      query: (currencyCode) => ({
        url: "/api/Currencies/GetExchangeRate",
        params: { currencyCode },
      }),
    }),
    getSalesPersons: builder.query<
      ApiResponse<PagedResponse<SalesPersonOption>>,
      SalesPersonsQuery | void
    >({
      query: (query) => ({
        url: "/api/SalesPerson/GetSalesPersons",
        params: {
          pageNumber: query?.pageNumber ?? 1,
          pageSize: query?.pageSize ?? 25,
          search: query?.search?.trim() || undefined,
          sortBy: query?.sortBy || undefined,
          sortDirection: query?.sortDirection ?? "asc",
        },
      }),
    }),

    getSalesOrderCurrencies: builder.query<
      ApiResponse<PagedResponse<CurrencyOption>>,
      { search?: string } | void
    >({
      query: (query) => ({
        url: "/api/Currencies/GetCurrencies",
        params: {
          pageNumber: 1,
          pageSize: 100,
          search: query?.search?.trim() || undefined,
        },
      }),
    }),
  }),

  overrideExisting: false,
});

export const {
  useUpdateSalesOrderDeliveryDateMutation,
  useGetSavedSalesOrderQuery,
  useLazyGetSavedSalesOrderQuery,
  useGetSalesOrderPdsuOptionsQuery,
  useGetCustomerDeliveryAddressesQuery,
  useLazyGetCustomerDeliveryAddressDetailQuery,
  useGetSalesOrderPaymentOptionsQuery,
  useGetSalesOrderModesOfDeliveryQuery,
  useGetAdditionalHeaderWarehousesQuery,
  useLazyGetSalesOrderExchangeRateQuery,
  useGetSalesPersonsQuery,
  useGetSalesOrderCurrenciesQuery,
} = customerSalesAddApi;

export const orderLineApi = api.injectEndpoints({
  endpoints: (builder) => ({
    createOrderItem: builder.mutation<
      ApiResponse<import("./co-save-coordinator").DetailReceipt>,
      {
        company: string;
        transactionType: string;
        transactionNumber: number;
        body: {
          product: string;
          uom: string;
          orderQuantity: number;
          unitPrice: number;
          productDescription: string;
          lineDiscount1: number;
          lineDiscount2: number;
          lineDiscount3: number;
          itemDeliveryDate: string | null;
          warehouse: string;
          gstType: string;
          lineRemarks: string;
          detailMemo: string;
          quotationNumber: number | null;
          quotationLineNumber: number | null;
        };
      }
    >({
      query: ({ company, transactionType, transactionNumber, body }) => ({
        url:
          "/api/SalesOrders/CreateSalesOrderDetail/" +
          encodeURIComponent(company) +
          "/" +
          encodeURIComponent(transactionType) +
          "/" +
          transactionNumber,
        method: "POST",
        body,
        validateStatus: (response, body) => response.ok && body?.success === true,
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["SalesOrders"]),
    }),
  }),
});
export const { useCreateOrderItemMutation } = orderLineApi;

type DetailIdentity = {
  company: string;
  transactionType: string;
  transactionNumber: number;
  serialNumber: number;
};
const detailUrl = (action: string, id: DetailIdentity) =>
  `/api/SalesOrders/${action}/${encodeURIComponent(id.company)}/${encodeURIComponent(id.transactionType)}/${id.transactionNumber}/${id.serialNumber}`;
export const inlineOrderLineApi = api.injectEndpoints({
  endpoints: (builder) => ({
    updateSalesOrderDetail: builder.mutation<
      ApiResponse<unknown>,
      DetailIdentity & { body: import("./co-save-coordinator").DetailBody }
    >({
      query: ({ body, ...id }) => ({
        url: detailUrl("UpdateSalesOrderDetail", id),
        method: "PUT",
        body,
        validateStatus: (response, body) =>
          response.ok && body?.success === true && body.data !== false,
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["SalesOrders"]),
    }),
    deleteSalesOrderDetail: builder.mutation<ApiResponse<unknown>, DetailIdentity>({
      query: (id) => ({
        url: detailUrl("DeleteSalesOrderDetail", id),
        method: "DELETE",
        validateStatus: (response, body) =>
          response.ok && body?.success === true && body.data !== false,
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["SalesOrders"]),
    }),
  }),
});
export const { useUpdateSalesOrderDetailMutation, useDeleteSalesOrderDetailMutation } =
  inlineOrderLineApi;

// Shared CO header save contract, inspected against SaveSalesOrderHeaderRequest.
export const coHeaderApi = api.injectEndpoints({
  endpoints: (builder) => ({
    saveCoHeader: builder.mutation<
      ApiResponse<import("./co-save-coordinator").HeaderReceipt>,
      {
        company: string;
        transactionType: string;
        transactionNumber?: number;
        body: import("./co-save-coordinator").HeaderBody;
      }
    >({
      query: ({ company, transactionType, transactionNumber, body }) => ({
        url: `/api/SalesOrders/${transactionNumber == null ? "CreateSalesOrderHeader" : "UpdateSalesOrderHeader"}/${encodeURIComponent(company)}/${encodeURIComponent(transactionType)}${transactionNumber == null ? "" : "/" + transactionNumber}`,
        method: transactionNumber == null ? "POST" : "PUT",
        body,
        validateStatus: (response, body) => response.ok && body?.success === true,
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["SalesOrders"]),
    }),
  }),
});
export const { useSaveCoHeaderMutation } = coHeaderApi;

type ShippingIdentity = import("./co-shipping").ShippingIdentity;
type ShippingBody = import("./co-shipping").ShippingBody;
type ShippingResponse = import("./co-shipping").ShippingResponse;
const shippingUrl = (action: string, id: ShippingIdentity) =>
  `/api/SalesOrderShipping/${action}/${encodeURIComponent(id.company)}/${encodeURIComponent(id.transactionType)}/${id.transactionNumber}`;
export const salesOrderShippingApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getSalesOrderShipping: builder.query<ApiResponse<ShippingResponse>, ShippingIdentity>({
      query: (id) => ({
        url: shippingUrl("GetShipping", id),
        validateStatus: (response, body) => response.ok && body?.success === true,
      }),
    }),
    saveSalesOrderShipping: builder.mutation<
      ApiResponse<ShippingResponse>,
      ShippingIdentity & { body: ShippingBody }
    >({
      query: ({ body, ...id }) => ({
        url: shippingUrl("SaveShipping", id),
        method: "PUT",
        body,
        validateStatus: (response, body) =>
          response.ok && body?.success === true && body.data !== false,
      }),
      invalidatesTags: (_result, error) => (error ? [] : ["SalesOrders"]),
    }),
  }),
});
export const { useLazyGetSalesOrderShippingQuery, useSaveSalesOrderShippingMutation } =
  salesOrderShippingApi;
