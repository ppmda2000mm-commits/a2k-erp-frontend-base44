import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState, type RefObject } from "react";

type ScrollMetrics = {
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
};

type ProductGroupHorizontalScrollProps = {
  scrollContainerRef: RefObject<HTMLDivElement | null>;
};

/** Full-width horizontal scroll track with arrow controls for the Product Group table. */
export function ProductGroupHorizontalScroll({
  scrollContainerRef,
}: ProductGroupHorizontalScrollProps) {
  const [metrics, setMetrics] = useState<ScrollMetrics>({
    scrollLeft: 0,
    scrollWidth: 0,
    clientWidth: 0,
  });

  const update = useCallback(() => {
    const element = scrollContainerRef.current;
    if (!element) return;
    setMetrics({
      scrollLeft: element.scrollLeft,
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    });
  }, [scrollContainerRef]);

  useEffect(() => {
    const element = scrollContainerRef.current;
    if (!element) return;
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("resize", update);
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [scrollContainerRef, update]);

  const maxScroll = Math.max(0, metrics.scrollWidth - metrics.clientWidth);
  const canScroll = maxScroll > 1;
  const thumbWidth = canScroll
    ? Math.max(12, (metrics.clientWidth / metrics.scrollWidth) * 100)
    : 100;
  const thumbLeft = canScroll ? (metrics.scrollLeft / maxScroll) * (100 - thumbWidth) : 0;

  const scrollByDirection = (direction: -1 | 1) => {
    const element = scrollContainerRef.current;
    if (!element) return;
    element.scrollBy({
      left: direction * Math.max(160, element.clientWidth * 0.5),
      behavior: "smooth",
    });
  };

  return (
    <div
      className="bg-card flex items-center gap-1.5 px-2 py-1.5"
      role="group"
      aria-label="Horizontal table scroll"
    >
      <button
        type="button"
        onClick={() => scrollByDirection(-1)}
        disabled={!canScroll || metrics.scrollLeft <= 0}
        aria-label="Scroll table left"
        title="Scroll left"
        className="theme-3-focus border-border text-muted-foreground hover:bg-accent hover:text-foreground grid size-6 shrink-0 place-items-center rounded-[4px] border transition-colors disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronLeft className="size-3.5" aria-hidden="true" />
      </button>
      <div className="relative h-3 min-w-0 flex-1 rounded-full bg-slate-200" aria-hidden="true">
        <div
          className="absolute top-0 h-full rounded-full bg-slate-500/80 transition-[left] duration-150"
          style={{ width: `${thumbWidth}%`, left: `${thumbLeft}%` }}
        />
      </div>
      <button
        type="button"
        onClick={() => scrollByDirection(1)}
        disabled={!canScroll || metrics.scrollLeft >= maxScroll - 1}
        aria-label="Scroll table right"
        title="Scroll right"
        className="theme-3-focus border-border text-muted-foreground hover:bg-accent hover:text-foreground grid size-6 shrink-0 place-items-center rounded-[4px] border transition-colors disabled:pointer-events-none disabled:opacity-40"
      >
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
