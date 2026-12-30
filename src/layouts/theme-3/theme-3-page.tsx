import type { ReactNode } from "react";

export function Theme3Page({ children }: { children: ReactNode }) {
  return (
    <main
      className="bg-background mx-auto w-full max-w-[1680px] px-4 py-5 sm:px-6 lg:px-8"
      aria-label="Page content"
    >
      {children}
    </main>
  );
}
