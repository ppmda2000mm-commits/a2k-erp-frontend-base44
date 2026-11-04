import type {
  ProductCreateRequest,
  ProductUpdateRequest,
  ProductDetail,
  ProductListItem,
} from "./types/product-maintenance.types";
import {
  api,
  type ApiResponse,
  type CommonSelect,
  type PagedResponse,
} from "@/services/common/base-api";

const lookups = {
  type: ["ProductTypes/GetProductTypes", false],
  accountGroup: ["AccountGroups/GetAccountGroups", false],
  group: ["ProductGroups/GetProductGroups", true],
  usage: ["ProductUsages/GetProductUsages", false],
  brand: ["ProductBrands/GetProductBrands", true],
  model: ["ProductModels/GetProductModels", false],
  made: ["ProductMades/GetProductMades", true],
  size: ["ProductSizes/GetProductSizes", true],
  abc: ["ProductABCs/GetProductABCs", true],
  unit: ["Units/GetUnits", true],
  costType: ["CostTypes/GetCostTypes", false],
} as const;

export type ProductLookup = keyof typeof lookups;

function normalizeOptions(items: CommonSelect[]): CommonSelect[] {
  return [
    ...new Map(
      items
        .map((item) => ({
          id: (item.id ?? "").trim(),
          text: (item.text ?? "").trim(),
        }))
        .filter((item) => item.id)
        .map((item) => [item.id, item] as const),
    ).values(),
  ];
}

export const productMaintenanceApi = api
  .enhanceEndpoints({ addTagTypes: ["ProductMaintenance", "ProductLists"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getMaintenanceProduct: builder.query<
        ApiResponse<ProductDetail>,
        { company: string; product: string }
      >({
        query: ({ company, product }) => ({
          url: `/api/Products/GetProduct/${encodeURIComponent(company)}/${encodeURIComponent(product)}`,
          validateStatus: (response, body) => response.ok && body?.success === true,
        }),
        providesTags: (_result, _error, key) => [
          { type: "ProductMaintenance", id: JSON.stringify(key) },
        ],
      }),
      getMaintenanceProducts: builder.query<
        ApiResponse<PagedResponse<ProductListItem>>,
        { pageNumber: number; search: string }
      >({
        query: ({ pageNumber, search }) => ({
          url: "/api/Products/GetProducts",
          params: { PageNumber: pageNumber, PageSize: 20, Search: search },
          validateStatus: (response, body) => response.ok && body?.success === true,
        }),
        providesTags: ["ProductLists"],
      }),
      updateMaintenanceProduct: builder.mutation<
        ApiResponse<unknown>,
        { company: string; product: string; body: ProductUpdateRequest }
      >({
        query: ({ company, product, body }) => ({
          url: `/api/Products/UpdateProduct/${encodeURIComponent(company)}/${encodeURIComponent(product)}`,
          method: "PUT",
          body,
          validateStatus: (response, result) =>
            response.ok && result?.success === true && result.data !== false,
        }),
        invalidatesTags: (result) =>
          result?.success && result.data !== false ? ["ProductLists"] : [],
      }),
      createMaintenanceProduct: builder.mutation<ApiResponse<unknown>, ProductCreateRequest>({
        query: (body) => ({
          url: "/api/Products/CreateProduct",
          method: "POST",
          body,
          validateStatus: (response, result) =>
            response.ok && result?.success === true && result.data !== false,
        }),
        invalidatesTags: (result) => (result?.success ? ["ProductLists"] : []),
      }),

      getProductMaintenanceLookup: builder.query<CommonSelect[], ProductLookup>({
        async queryFn(field, queryApi, _options, baseQuery) {
          const [route, paged] = lookups[field];
          const items: CommonSelect[] = [];
          let pageNumber = 1;

          while (true) {
            if (queryApi.signal.aborted) {
              return {
                error: {
                  status: "CUSTOM_ERROR",
                  error: "Lookup request cancelled.",
                },
              };
            }

            const result = await baseQuery({
              url: "/api/" + route,
              params: paged ? { PageNumber: pageNumber, PageSize: 100 } : undefined,
            });

            if (result.error) return { error: result.error };

            const response = result.data as ApiResponse<
              CommonSelect[] | PagedResponse<CommonSelect>
            >;

            if (!response?.success || response.data == null) {
              return {
                error: {
                  status: "CUSTOM_ERROR",
                  error: response?.message || `Unable to load ${field} options.`,
                },
              };
            }

            if (!paged) {
              if (!Array.isArray(response.data)) {
                return {
                  error: {
                    status: "CUSTOM_ERROR",
                    error: `Invalid ${field} response.`,
                  },
                };
              }

              return { data: normalizeOptions(response.data) };
            }

            const page = response.data as PagedResponse<CommonSelect> & {
              hasNextPage?: boolean;
            };

            if (!Array.isArray(page.data)) {
              return {
                error: {
                  status: "CUSTOM_ERROR",
                  error: `Invalid paged ${field} response.`,
                },
              };
            }

            items.push(...page.data);

            if (
              !page.data.length ||
              page.hasNextPage === false ||
              (page.hasNextPage !== true && items.length >= page.totalCount)
            ) {
              return { data: normalizeOptions(items) };
            }

            pageNumber += 1;
          }
        },
      }),
    }),
  });

export const {
  useGetMaintenanceProductQuery,
  useLazyGetMaintenanceProductQuery,
  useGetMaintenanceProductsQuery,
  useUpdateMaintenanceProductMutation,
  useGetProductMaintenanceLookupQuery,
  useCreateMaintenanceProductMutation,
} = productMaintenanceApi;
