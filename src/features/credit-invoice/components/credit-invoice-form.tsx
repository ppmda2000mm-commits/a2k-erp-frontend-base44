import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";

import { CreditInvoiceActions } from "@/features/credit-invoice/components/credit-invoice-actions";
import { CreditInvoiceMainFields } from "@/features/credit-invoice/components/credit-invoice-main-fields";
import { CreditInvoiceTabs } from "@/features/credit-invoice/components/credit-invoice-tabs";
import {
  creditInvoiceDefaultValues,
  creditInvoiceSchema,
} from "@/features/credit-invoice/schemas/credit-invoice-schema";
import type { CreditInvoiceFormValues } from "@/features/credit-invoice/types/credit-invoice-create.types";

export function CreditInvoiceForm({ onExit }: { onExit: () => void }) {
  const methods = useForm<CreditInvoiceFormValues>({
    resolver: zodResolver(creditInvoiceSchema),
    defaultValues: creditInvoiceDefaultValues,
  });

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(() => {
          // TODO(API): submit the validated credit invoice when an endpoint is available.
        })}
        noValidate
      >
        <CreditInvoiceMainFields />
        <CreditInvoiceTabs />
        <CreditInvoiceActions onExit={onExit} />
      </form>
    </FormProvider>
  );
}
