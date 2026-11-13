import {
  api,
  type ApiResponse,
  type PagedQuery,
  type PagedResponse,
} from "@/services/common/base-api";
import type { SalesOrderRow, SalesOrdersQuery } from "./types/customer-sales-list.types";

export type Customer = {
  code: string;
  customerName: string;
  shortName: string;
  salesPerson: string;
  currency: string;
  address1?: string | null;
  address2?: string | null;
  address3?: string | null;
  address4?: string | null;
  postalCode?: string | null;
  city?: string | null;
  country?: string | null;
  deliveryMode?: string | null;
  paymentTerm?: string | null;
  paymentMode?: string | null;
  gstInclusive: boolean;
  gstType: string;
};

export type TransactionTypeOption = {
  id: string;
  text: string;
};

export type CustomersQuery = PagedQuery;

export const customerSalesListApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getSalesOrders: builder.query<ApiResponse<PagedResponse<SalesOrderRow>>, SalesOrdersQuery>({
      providesTags: [{ type: "SalesOrders", id: "LIST" }],
      query: (params) => ({
        url: "/api/SalesOrders/GetSalesOrders",
        method: "GET",
        params,
        validateStatus: (response, body) =>
          response.status >= 200 && response.status < 300 && body?.success === true,
      }),
    }),
    getCustomers: builder.query<ApiResponse<PagedResponse<Customer>>, CustomersQuery | void>({
      providesTags: ["Customers"],
      query: (query) => {
        const params = query ?? {};

        return {
          url: "/api/Customers/GetCustomers",
          params: {
            pageNumber: params.pageNumber ?? 1,
            pageSize: params.pageSize ?? 25,
            search: params.search || undefined,
            sortBy: params.sortBy || undefined,
            sortDirection: params.sortDirection ?? "asc",
          },
        };
      },
    }),

    getTransactionTypes: builder.query<ApiResponse<TransactionTypeOption[]>, string>({
      query: (pageName) => ({
        url: "/api/TransactionType/GetTransactionTypes",
        params: {
          pageName,
        },
      }),
    }),
  }),

  overrideExisting: false,
});

export const { useGetSalesOrdersQuery, useGetCustomersQuery, useGetTransactionTypesQuery } =
  customerSalesListApi;
