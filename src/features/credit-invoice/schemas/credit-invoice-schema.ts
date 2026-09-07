import { z } from "zod"

import type { CreditInvoiceFormValues } from "@/features/credit-invoice/types/credit-invoice-create.types"

export const creditInvoiceSchema = z.object({
  header: z.object({
    type: z.string().min(1, "Type is required."),
    customer: z.string().min(1, "Customer is required."),
    salesPerson: z.string(),
    currency: z.string().min(1, "Currency is required."),
    narration: z.string(),
    docNo: z.string(),
    customerName: z.string(),
    product: z.string(),
    customerPO: z.string(),
    exchangeRate: z.string(),
    refRate: z.string(),
    selfCollect: z.string(),
    docStatus: z.string(),
    date: z.string().min(1, "Date is required."),
    taxInclusive: z.boolean(),
    consolidatedEInvoice: z.boolean(),
  }),
  delivery: z.object({
    deliveryTo: z.string(),
    address1: z.string(),
    address2: z.string(),
    address3: z.string(),
    address4: z.string(),
    address5: z.string(),
  }),
  terms: z.object({
    deliveryMode: z.string(),
    paymentTerm: z.string(),
    paymentMode: z.string(),
    invoiceType: z.string(),
    buyerReference: z.string(),
    vendorId: z.string(),
  }),
  totals: z.object({
    subTotal: z.number(),
    discount: z.number(),
    taxable: z.number(),
    tax: z.number(),
    withholdingTax: z.number(),
    roundingDifference: z.number(),
    scPwdDiscount: z.number(),
    billAmount: z.number(),
  }),
}) satisfies z.ZodType<CreditInvoiceFormValues>

export const creditInvoiceDefaultValues: CreditInvoiceFormValues = {
  header: {
    type: "CR",
    customer: "",
    salesPerson: "",
    currency: "SGD",
    narration: "",
    docNo: "",
    customerName: "",
    product: "",
    customerPO: "",
    exchangeRate: "1",
    refRate: "",
    selfCollect: "",
    docStatus: "",
    date: "",
    taxInclusive: false,
    consolidatedEInvoice: false,
  },
  delivery: { deliveryTo: "", address1: "", address2: "", address3: "", address4: "", address5: "" },
  terms: { deliveryMode: "", paymentTerm: "", paymentMode: "", invoiceType: "", buyerReference: "", vendorId: "" },
  totals: { subTotal: 0, discount: 0, taxable: 0, tax: 0, withholdingTax: 0, roundingDifference: 0, scPwdDiscount: 0, billAmount: 0 },
}
