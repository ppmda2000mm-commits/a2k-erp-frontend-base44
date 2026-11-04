import { api, type ApiResponse, type PagedResponse } from "@/services/common/base-api";
import type {
  CustomerPriceKey,
  CustomerProductPriceRequest,
  CustomerProductPrice,
  CustomerGroupPrice,
  CustomerPriceProductOption,
} from "./types/customer-price.types";
const successful = (response: Response, body: ApiResponse<unknown>) =>
  response.ok && body?.success === true;
const priceApi = api
  .enhanceEndpoints({ addTagTypes: ["CustomerPrices", "ProductLists"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getCustomerPriceProducts: builder.query<
        ApiResponse<PagedResponse<CustomerPriceProductOption>>,
        { pageNumber: number; search: string }
      >({
        query: ({ pageNumber, search }) => ({
          url: "/api/Products/GetProducts",
          params: { PageNumber: pageNumber, PageSize: 20, Search: search },
          validateStatus: successful,
        }),
        providesTags: ["ProductLists"],
      }),
      getCustomerProductPrices: builder.query<
        ApiResponse<CustomerProductPrice[]>,
        { company: string; code: string; search: string }
      >({
        query: ({ company, code, search }) => ({
          url: `/api/Customers/GetCustomerProductPrices/${encodeURIComponent(company)}/${encodeURIComponent(code)}`,
          params: { search },
          validateStatus: successful,
        }),
        providesTags: (_result, _error, { company, code }) => [
          { type: "CustomerPrices", id: JSON.stringify([company, code]) },
        ],
      }),
      getCustomerGroupPrices: builder.query<
        ApiResponse<CustomerGroupPrice[]>,
        { company: string; code: string }
      >({
        query: ({ company, code }) => ({
          url: `/api/Customers/GetCustomerGroupPrices/${encodeURIComponent(company)}/${encodeURIComponent(code)}`,
          validateStatus: successful,
        }),
        providesTags: (_result, _error, { company, code }) => [
          { type: "CustomerPrices", id: JSON.stringify([company, code]) },
        ],
      }),
      createCustomerProductPrice: builder.mutation<
        ApiResponse<boolean>,
        CustomerProductPriceRequest
      >({
        query: (body) => ({
          url: "/api/Customers/CreateCustomerProductPrice",
          method: "POST",
          body,
          validateStatus: successful,
        }),
        invalidatesTags: (result, _error, { company, code }) =>
          result?.success && result.data === true
            ? [{ type: "CustomerPrices", id: JSON.stringify([company, code]) }]
            : [],
      }),
      updateCustomerProductPrice: builder.mutation<
        ApiResponse<boolean>,
        CustomerProductPriceRequest
      >({
        query: (body) => ({
          url: "/api/Customers/UpdateCustomerProductPrice",
          method: "PUT",
          body,
          validateStatus: successful,
        }),
        invalidatesTags: (result, _error, { company, code }) =>
          result?.success && result.data === true
            ? [{ type: "CustomerPrices", id: JSON.stringify([company, code]) }]
            : [],
      }),
      deleteCustomerProductPrice: builder.mutation<ApiResponse<boolean>, CustomerPriceKey>({
        query: (body) => ({
          url: "/api/Customers/DeleteCustomerProductPrice",
          method: "POST",
          body,
          validateStatus: successful,
        }),
        invalidatesTags: (result, _error, { company, code }) =>
          result?.success && result.data === true
            ? [{ type: "CustomerPrices", id: JSON.stringify([company, code]) }]
            : [],
      }),
    }),
  });
export const {
  useGetCustomerPriceProductsQuery,
  useGetCustomerProductPricesQuery,
  useGetCustomerGroupPricesQuery,
  useCreateCustomerProductPriceMutation,
  useUpdateCustomerProductPriceMutation,
  useDeleteCustomerProductPriceMutation,
} = priceApi;
