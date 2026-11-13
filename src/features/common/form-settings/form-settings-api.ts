import { api, type ApiResponse } from "@/services/common/base-api";
import type { FormSetting, FormSettingSaveRequest } from "./form-settings.types";

export const formSettingsApi = api
  .enhanceEndpoints({
    addTagTypes: ["FormSettings"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getFormSettings: builder.query<ApiResponse<FormSetting[]>, string>({
        query: (controllerName) => ({
          url: "/api/FormSettings/GetFormSettings",
          method: "GET",
          params: { controllerName },
        }),
        providesTags: (_result, _error, controllerName) => [
          { type: "FormSettings", id: controllerName },
        ],
      }),
      saveFormSettings: builder.mutation<ApiResponse<unknown>, FormSettingSaveRequest>({
        query: (body) => ({
          url: "/api/FormSettings/SaveFormSettings",
          method: "POST",
          body,
        }),
        invalidatesTags: (result, _error, { controllerName }) =>
          result?.success ? [{ type: "FormSettings", id: controllerName }] : [],
      }),
    }),
    overrideExisting: false,
  });

export const { useGetFormSettingsQuery, useSaveFormSettingsMutation } = formSettingsApi;
