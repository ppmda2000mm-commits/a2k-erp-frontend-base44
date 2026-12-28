import { useRef, useState } from "react";
import {
  useGetSalesOrderAdditionalDetailQuery,
  type AdditionalIdentity,
  type AdditionalDetail,
  type AdditionalBody,
} from "../customer-sales-additional-api";
const empty: AdditionalDetail = {
  incoTerms: "",
  warrantyTerm: "",
  warrantyTermDesc: "",
  sellingCondition: "",
  sellingConditionDesc: "",
  billingAddress1: "",
  billingAddress2: "",
  billingAddress3: "",
  billingAddress4: "",
  specInstruction: "",
};
export type AdditionalSnapshot = { body: AdditionalBody; dirty: boolean; blocked?: string };
export function useCoAdditional(identity: AdditionalIdentity | null) {
  const query = useGetSalesOrderAdditionalDetailQuery(identity!, {
    skip: !identity,
    refetchOnMountOrArgChange: true,
  });
  const baseline = useRef({ ...empty });
  const hydrated = useRef(false);
  const [edits, setEdits] = useState<Partial<AdditionalDetail>>({});
  // Accept only the initial read; merge edits made before it completes.
  if (!hydrated.current && !query.isFetching && query.currentData) {
    baseline.current = Object.fromEntries(
      Object.keys(empty).map((key) => [
        key,
        query.currentData![key as keyof AdditionalDetail] ?? "",
      ]),
    ) as AdditionalDetail;
    hydrated.current = true;
  }
  const values = { ...baseline.current, ...edits };
  const dirty = Object.keys(empty).some(
    (key) =>
      values[key as keyof AdditionalDetail] !== baseline.current[key as keyof AdditionalDetail],
  );
  const { specInstruction, ...header } = values;
  const body: AdditionalBody = {
    ...header,
    ...(specInstruction !== baseline.current.specInstruction ? { specInstruction } : {}),
  };
  return {
    values,
    snapshot: {
      body,
      dirty,
      blocked:
        identity && !hydrated.current
          ? "Additional Detail is loading or unavailable. Retry loading before saving."
          : undefined,
    } as AdditionalSnapshot,
    loading: !!identity && !hydrated.current && query.isFetching,
    error: query.isError && !hydrated.current,
    retry: query.refetch,
    change: (patch: Partial<AdditionalDetail>) =>
      setEdits((previous) => ({ ...previous, ...patch })),
    accept: (saved: AdditionalBody) => {
      baseline.current = { ...baseline.current, ...saved };
      setEdits((previous) =>
        Object.fromEntries(
          Object.entries(previous).filter(
            ([key, value]) => value !== baseline.current[key as keyof AdditionalDetail],
          ),
        ),
      );
    },
    discard: () => setEdits({}),
    reset: () => {
      baseline.current = { ...empty };
      setEdits({});
    },
  };
}
