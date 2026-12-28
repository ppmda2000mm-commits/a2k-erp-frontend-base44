import {
  api,
  type ApiResponse,
  type PagedQuery,
  type PagedResponse,
} from "@/services/common/base-api";

export type CommonSelect = {
  id: string;
  text: string;
};

/*
 * ============================================================
 * Common API
 * ============================================================
 *
 * IMPORTANT:
 *
 * Only APIs genuinely shared across multiple features should
 * be added here.
 *
 * Feature-specific APIs should be placed in that feature's
 * API file instead.
 *
 * Example:
 *
 * features/
 *   sales/
 *     sales-operation/
 *       customer-sales-create/
 *         customer-sales-create-api.ts
 */

export const commonApi = api.injectEndpoints({
  endpoints: () => ({}),

  overrideExisting: false,
});

/*
 * ============================================================
 * Re-export Common API Infrastructure Types
 * ============================================================
 *
 * This allows existing code to continue importing common
 * response types from "@/services/api" if needed.
 */

export { api };

export type { ApiResponse, PagedQuery, PagedResponse };
