import type { ReactNode } from "react";

export function Theme3Toolbar({ left, right }: { left: ReactNode; right?: ReactNode }) {
  return (
    <div className="border-border bg-card flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 rounded-t-[6px] border border-b-0 px-4 py-2.5">
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">{left}</div>
      {right ? <div className="flex flex-wrap items-center gap-2">{right}</div> : null}
    </div>
  );
}
