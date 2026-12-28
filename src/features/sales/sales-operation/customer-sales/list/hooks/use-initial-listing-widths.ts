import { useLayoutEffect, useRef, useState } from "react";

// Type, number, reference, date, customer, PO, currency, delivery date,
// amount, invoice, document, salesperson, delivery status, CK, actions.
export const listingMinimumWidths = [40, 56, 60, 78, 120, 64, 42, 78, 78, 60, 60, 62, 46, 38, 108];
const weights = [0, 1, 2, 1, 8, 2, 0, 1, 2, 2, 2, 1, 0, 0, 0];
export function initialListingWidths(containerWidth: number) {
  const extra = Math.max(
    0,
    containerWidth - listingMinimumWidths.reduce((sum, width) => sum + width, 0),
  );
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  return listingMinimumWidths.map((width, index) => width + (extra * weights[index]) / totalWeight);
}
export function useInitialListingWidths() {
  const container = useRef<HTMLDivElement>(null);
  const [widths, setWidths] = useState<number[] | null>(null);
  useLayoutEffect(() => {
    const node = container.current;
    if (!node) return;
    const measure = () => {
      if (node.clientWidth > 0) {
        setWidths(initialListingWidths(node.clientWidth));
        return true;
      }
      return false;
    };
    if (measure()) return;
    // Hidden iframe: defer the first fit until its actual container is visible.
    const observer = new ResizeObserver(() => {
      if (measure()) observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return { container, widths };
}
