import type {
  CustomerRemarks,
  CustomerBankFields,
  CustomerBankInformation,
} from "./types/customer-text-tabs.types";
import type { CustomerDiscountGroups } from "./types/customer-discount-groups.types";
import {
  api,
  type ApiResponse,
  type CommonSelect,
  type PagedResponse,
} from "@/services/common/base-api";
import type {
  CustomerCreateRequest,
  CustomerDetail,
  CustomerUpdateRequest,
  CustomerLocationCreateRequest,
  CustomerLocationUpdateRequest,
  CustomerLocationIdentity,
  CustomerLocationResponse,
} from "./types/customer-maintenance.types";

export const customerLookups = {
  country: ["Countries/GetCountries", true],
  territory: ["Territories/GetTerritories", false],
  creditClass: ["CreditClasses/GetCreditClasses", false],
  gstType: ["TaxTypes/GetTaxTypes", false],
  customerAccountGroup: ["AccountGroups/GetAccountGroups", false],
  customerClass1: ["CustomerGroups/GetCustomerGroups", false],
  customerClass2: ["CustomerCategories/GetCustomerCategories", false],
  deliveryTerm: ["DeliveryTerms/GetDeliveryTerms", true],
  deliveryMode: ["ModesOfDelivery/GetModesOfDeliveries", true],
  paymentTerm: ["PaymentTerms/GetPaymentTerms", true],
  paymentMode: ["PaymentModes/GetPaymentMade", true],
  project: ["Projects/GetProjects", true],
  department: ["Departments/GetDepartments", true],
  section: ["Sections/GetSections", true],
  jobCode: ["JobCodes/GetJobCodes", true],

  // Existing form field used for Price Type.
  customerType: ["PriceTypes/GetPriceTypes", false],

  priceGroupName: ["DiscountGroups/GetDiscountGroups", false],
  commissionType: ["CommissionTypes/GetCommissionTypes", false],
  creditUnit: ["CreditUnits/GetCreditUnits", false],
  defaultValidityPeriod: ["ValidityPeriods/GetValidityPeriods", false],
} as const;

export type CustomerLookup = keyof typeof customerLookups;

const successful = (response: Response, body: ApiResponse<unknown>) =>
  response.ok && body?.success === true;

export const customerMaintenanceApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCustomerRemarks: builder.query<
      ApiResponse<CustomerRemarks>,
      { company: string; code: string }
    >({
      query: ({ company, code }) => ({
        url: `/api/Customers/GetCustomerRemarks/${encodeURIComponent(company)}/${encodeURIComponent(code)}`,
        validateStatus: successful,
      }),
    }),
    saveCustomerRemarks: builder.mutation<
      ApiResponse<boolean>,
      { code: string; body: { company: string; remarks: string | null } }
    >({
      query: ({ code, body }) => ({
        url: `/api/Customers/SaveCustomerRemarks/${encodeURIComponent(code)}`,
        method: "PUT",
        body,
        validateStatus: successful,
      }),
    }),
    getCustomerBankInformation: builder.query<
      ApiResponse<CustomerBankInformation>,
      { company: string; code: string }
    >({
      query: ({ company, code }) => ({
        url: `/api/Customers/GetCustomerBankInformation/${encodeURIComponent(company)}/${encodeURIComponent(code)}`,
        validateStatus: successful,
      }),
    }),
    saveCustomerBankInformation: builder.mutation<
      ApiResponse<boolean>,
      { code: string; body: CustomerBankFields & { company: string } }
    >({
      query: ({ code, body }) => ({
        url: `/api/Customers/SaveCustomerBankInformation/${encodeURIComponent(code)}`,
        method: "PUT",
        body,
        validateStatus: successful,
      }),
    }),
    getCustomerDiscountGroups: builder.query<
      ApiResponse<CustomerDiscountGroups>,
      { company: string; code: string }
    >({
      query: ({ company, code }) => ({
        url: `/api/Customers/GetCustomerDiscountGroups/${encodeURIComponent(company)}/${encodeURIComponent(code)}`,
        validateStatus: successful,
      }),
    }),
    getCustomerLocations: builder.query<
      ApiResponse<CustomerLocationResponse[]>,
      { company: string; code: string }
    >({
      query: ({ company, code }) => ({
        url: `/api/Customers/GetCustomerLocations/${encodeURIComponent(company)}/${encodeURIComponent(code)}`,
        validateStatus: successful,
      }),
    }),
    saveCustomerLocation: builder.mutation<ApiResponse<boolean>, CustomerLocationCreateRequest>({
      query: (body) => ({
        url: "/api/Customers/SaveCustomerLocation",
        method: "POST",
        body,
        validateStatus: successful,
      }),
    }),

    updateCustomerLocation: builder.mutation<
      ApiResponse<boolean>,
      { code: string; location: string; body: CustomerLocationUpdateRequest }
    >({
      query: ({ code, location, body }) => ({
        url: `/api/Customers/UpdateCustomerLocation/${encodeURIComponent(code)}/${encodeURIComponent(location)}`,
        method: "PUT",
        body,
        validateStatus: successful,
      }),
    }),

    deleteCustomerLocation: builder.mutation<ApiResponse<boolean>, CustomerLocationIdentity>({
      query: (body) => ({
        url: "/api/Customers/DeleteCustomerLocation",
        method: "POST",
        body,
        validateStatus: successful,
      }),
    }),

    // Customer/Supplier Type: B = Both, C = Customer.
    getCustomerTypes: builder.query<CommonSelect[], void>({
      query: () => ({
        url: "/api/CustomerTypes/GetCustomerTypes",
        method: "GET",
        validateStatus: successful,
      }),
      transformResponse: (response: ApiResponse<CommonSelect[]>): CommonSelect[] =>
        response.data ?? [],
    }),

    getCustomerMaintenanceDetail: builder.query<
      ApiResponse<CustomerDetail>,
      { company: string; code: string }
    >({
      query: ({ company, code }) => ({
        url:
          `/api/Customers/GetCustomer/` +
          `${encodeURIComponent(company)}/${encodeURIComponent(code)}`,
        validateStatus: successful,
      }),
      providesTags: ["Customers"],
    }),

    createCustomer: builder.mutation<ApiResponse<CustomerDetail>, CustomerCreateRequest>({
      query: (body) => ({
        url: "/api/Customers/CreateCustomer",
        method: "POST",
        body,
        validateStatus: successful,
      }),
      invalidatesTags: (result) => (result?.success ? ["Customers"] : []),
    }),

    // Keep updates disabled in the UI until customer details
    // include every field that this PUT would overwrite.
    updateCustomer: builder.mutation<
      ApiResponse<CustomerDetail>,
      { code: string; body: CustomerUpdateRequest }
    >({
      query: ({ code, body }) => ({
        url: `/api/Customers/UpdateCustomer/${encodeURIComponent(code)}`,
        method: "PUT",
        body,
        validateStatus: successful,
      }),
      invalidatesTags: (result) => (result?.success ? ["Customers"] : []),
    }),

    getCustomerMaintenanceLookup: builder.query<
      CommonSelect[],
      { field: CustomerLookup; search?: string }
    >({
      async queryFn({ field, search }, _api, _extraOptions, baseQuery) {
        const [route, paged] = customerLookups[field];

        const result = await baseQuery({
          url: `/api/${route}`,
          validateStatus: successful,
          params: {
            ...(paged ? { pageNumber: 1, pageSize: 100 } : {}),
            search: search?.trim() || undefined,
          },
        });

        if (result.error) {
          return { error: result.error };
        }

        const response = result.data as ApiResponse<CommonSelect[] | PagedResponse<CommonSelect>>;

        const options = paged
          ? ((response.data as PagedResponse<CommonSelect>)?.data ?? [])
          : ((response.data as CommonSelect[]) ?? []);

        // Non-paged lookup endpoints may return the complete list.
        const term = search?.trim().toLocaleLowerCase();

        return {
          data:
            !paged && term
              ? options.filter(
                  (option) =>
                    option.id.toLocaleLowerCase().includes(term) ||
                    (option.text ?? "").toLocaleLowerCase().includes(term),
                )
              : options,
        };
      },
    }),
  }),
});

export const {
  useGetCustomerRemarksQuery,
  useSaveCustomerRemarksMutation,
  useGetCustomerBankInformationQuery,
  useSaveCustomerBankInformationMutation,
  useGetCustomerDiscountGroupsQuery,
  useGetCustomerLocationsQuery,
  useSaveCustomerLocationMutation,
  useUpdateCustomerLocationMutation,
  useDeleteCustomerLocationMutation,
  useGetCustomerTypesQuery,
  useGetCustomerMaintenanceDetailQuery,
  useLazyGetCustomerMaintenanceDetailQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useGetCustomerMaintenanceLookupQuery,
} = customerMaintenanceApi;
