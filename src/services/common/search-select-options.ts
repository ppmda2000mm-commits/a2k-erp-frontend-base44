import type { FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { matchesOption } from "@/components/ui/option-label";
import type { ApiResponse, AuthError, CommonSelect, PagedResponse } from "./base-api";

type QueryResult = { data?: unknown; error?: FetchBaseQueryError | AuthError };

/** Match both fields across API pages, then retain the caller's result pagination. */
export async function searchSelectOptions(
  baseQuery: (args: FetchArgs) => QueryResult | PromiseLike<QueryResult>,
  request: FetchArgs,
  search: string,
  pageNumber = 1,
  pageSize = 100,
) {
  const options = new Map<string, CommonSelect>();
  for (let sourcePage = 1; ; sourcePage += 1) {
    const result = await baseQuery({
      ...request,
      params: { ...request.params, search: undefined, pageNumber: sourcePage, pageSize: 100 },
    });
    if (result.error) return { error: result.error };
    const response = result.data as ApiResponse<PagedResponse<CommonSelect>>;
    const page = response?.data;
    if (!response?.success || !page || !Array.isArray(page.data)) {
      return { error: { status: "CUSTOM_ERROR" as const, error: "Unable to search options." } };
    }
    const previousCount = options.size;
    for (const option of page.data) if (option.id) options.set(option.id, option);
    if (!page.hasNextPage) {
      const matches = [...options.values()].filter((option) => matchesOption(option, search));
      const totalPages = Math.ceil(matches.length / pageSize);
      return {
        data: {
          ...response,
          data: {
            ...page,
            pageNumber,
            pageSize,
            totalCount: matches.length,
            totalPages,
            hasPreviousPage: pageNumber > 1,
            hasNextPage: pageNumber < totalPages,
            data: matches.slice((pageNumber - 1) * pageSize, pageNumber * pageSize),
          },
        },
      };
    }
    if (options.size === previousCount) {
      return {
        error: { status: "CUSTOM_ERROR" as const, error: "Unable to load all options for search." },
      };
    }
  }
}
