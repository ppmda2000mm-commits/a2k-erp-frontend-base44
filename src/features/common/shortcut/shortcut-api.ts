import { api, type ApiResponse } from "@/services/common/base-api";

import type { AddShortcutRequest, Shortcut, ShortcutCount } from "./shortcut.types";

export const shortcutApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getShortcuts: builder.query<ApiResponse<Shortcut[]>, void>({
      query: () => ({
        url: "/api/Shortcuts/GetShortcuts",
        method: "GET",
      }),

      providesTags: ["Shortcuts"],
    }),

    getShortcutCount: builder.query<ApiResponse<ShortcutCount>, void>({
      query: () => ({
        url: "/api/Shortcuts/GetShortcutCount",
        method: "GET",
      }),

      providesTags: ["Shortcuts"],
    }),

    addShortcut: builder.mutation<ApiResponse<Shortcut>, AddShortcutRequest>({
      query: (body) => ({
        url: "/api/Shortcuts/AddShortcut",
        method: "POST",
        body,
      }),

      invalidatesTags: ["Shortcuts"],
    }),

    deleteShortcut: builder.mutation<ApiResponse<boolean>, number>({
      query: (addToShortCutId) => ({
        url: `/api/Shortcuts/DeleteShortcut/${addToShortCutId}`,
        method: "DELETE",
      }),

      invalidatesTags: ["Shortcuts"],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetShortcutsQuery,
  useGetShortcutCountQuery,
  useAddShortcutMutation,
  useDeleteShortcutMutation,
} = shortcutApi;
