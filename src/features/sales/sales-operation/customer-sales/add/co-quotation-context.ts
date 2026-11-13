import type { CoHeaderDraft, CoSnapshot } from "./co-save-coordinator";

// Import depends on these settings. Other header, shipping and additional drafts
// remain local; saving them is a separate user action.
export function quotationContextSnapshot(snapshot: CoSnapshot, saved: CoHeaderDraft): CoSnapshot {
  return {
    ...snapshot,
    header: {
      ...saved,
      company: snapshot.header.company,
      type: snapshot.header.type,
      customer: snapshot.header.customer,
      fields: {
        ...saved.fields,
        currency: snapshot.header.fields.currency,
        exchangeRate: snapshot.header.fields.exchangeRate,
      },
      flags: { ...saved.flags, taxInclusive: snapshot.header.flags.taxInclusive },
    },
    shipping: undefined,
    additional: undefined,
    unsupportedTabs: [],
  };
}
