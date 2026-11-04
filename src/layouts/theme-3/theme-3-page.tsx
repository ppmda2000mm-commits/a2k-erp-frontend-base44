import type { ReactNode } from "react";

export function Theme3Page({ children }: { children: ReactNode }) {
  return (
    <main className="bg-background w-full px-3 py-4 sm:px-5 lg:px-6" aria-label="Page content">
      {children}
    </main>
  );
}
