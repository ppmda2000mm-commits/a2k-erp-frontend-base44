import { useEffect, useState } from "react";
import { useLazyGetSalesOrderShippingQuery } from "../customer-sales-add-api";
import {
  ShippingDraft,
  type ShippingIdentity,
  type ShippingBody,
  type ShippingField,
} from "../co-shipping";

export function useCoShipping(identity: ShippingIdentity | null, scope: string, opened: boolean) {
  const [getShipping] = useLazyGetSalesOrderShippingQuery();
  const [, render] = useState(0);
  const [current, setCurrent] = useState(() => ({ scope, store: new ShippingDraft(identity) }));
  let store = current.store;
  if (current.scope !== scope) {
    store = new ShippingDraft(identity);
    setCurrent({ scope, store });
  }
  const notify = () => render((value) => value + 1);
  useEffect(() => {
    if (opened && store.status === "unopened")
      void store.load((id) => getShipping(id, false).unwrap(), notify);
  }, [opened, store, getShipping]);
  return {
    values: store.values,
    status: store.status,
    error: store.error,
    fieldErrors: store.fieldErrors,
    snapshot: store.snapshot,
    retry: () => store.load((id) => getShipping(id, false).unwrap(), notify),
    change: (key: ShippingField, value: string | null) => {
      store.change(key, value);
      notify();
    },
    accept: (body: ShippingBody) => {
      store.accept(body);
      notify();
    },
    discard: () => {
      store.discard();
      notify();
    },
    reset: () => {
      store.reset();
      notify();
    },
  };
}
