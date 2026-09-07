import { ChevronRight } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"

import { CreditInvoiceCreateHeader } from "@/features/credit-invoice/components/credit-invoice-create-header"
import { CreditInvoiceForm } from "@/features/credit-invoice/components/credit-invoice-form"
import { Theme3Page } from "@/layouts/theme-3/theme-3-page"

export function CreditInvoiceCreatePage() {
  const navigate = useNavigate()

  return (
    <Theme3Page>
      <nav className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link className="theme-3-focus rounded-sm font-medium text-primary hover:text-primary-hover hover:underline" to="/feature/credit-invoice">Sales Invoice Credit</Link>
        <ChevronRight className="size-3.5" aria-hidden="true" />
        <span className="font-medium text-foreground" aria-current="page">Add</span>
      </nav>
      <CreditInvoiceCreateHeader />
      <CreditInvoiceForm onExit={() => navigate("/feature/credit-invoice")} />
    </Theme3Page>
  )
}
