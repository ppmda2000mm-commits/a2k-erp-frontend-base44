import type { ReactNode } from "react"

export function Theme3Toolbar({ left, right }: { left: ReactNode; right?: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-between gap-2 border-x border-t border-border bg-card px-3 py-2.5"><div className="flex flex-wrap items-center gap-2">{left}</div>{right ? <div className="flex items-center gap-2">{right}</div> : null}</div>
}
