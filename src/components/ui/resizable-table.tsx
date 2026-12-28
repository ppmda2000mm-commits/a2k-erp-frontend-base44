import {
  Children,
  isValidElement,
  useCallback,
  useId,
  useRef,
  useState,
  type TableHTMLAttributes,
  type ThHTMLAttributes,
} from "react";
import { cn } from "./utils";
import "./resizable-table.css";
import { fitColumnWidths } from "./table-column-widths";

const minimumWidth = 80;

export type ResizableTableProps = TableHTMLAttributes<HTMLTableElement> & {
  minimumColumnWidth?: number;
  preserveColumnWidths?: boolean;
  fillColumnIndex?: number;
};
export type ResizableTableHeadProps = ThHTMLAttributes<HTMLTableCellElement> & {
  minColumnWidth?: number;
  initialColumnWidth?: number;
};

export function ResizableTable({
  children,
  className,
  style,
  minimumColumnWidth = minimumWidth,
  preserveColumnWidths = false,
  fillColumnIndex,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onKeyDown,
  onClickCapture,
  ...props
}: ResizableTableProps) {
  const table = useRef<HTMLTableElement>(null);
  const drag = useRef<{ index: number; x: number; widths: number[] } | null>(null);
  const [widths, setWidths] = useState<number[] | null>(null);
  const currentWidths = useRef<number[] | null>(null);
  const suppressResizeClick = useRef(false);
  const cells = () => Array.from(table.current?.tHead?.rows[0]?.cells ?? []);
  const finishResize = () => {
    if (drag.current) {
      const cell = cells()[drag.current.index];
      if (cell) delete cell.dataset.columnResizing;
    }
    drag.current = null;
  };
  const minimums = () =>
    cells().map((cell) => Math.max(32, Number(cell.dataset.minColumnWidth) || minimumColumnWidth));
  const measure = () => cells().map((cell) => cell.getBoundingClientRect().width);
  const availableWidth = () => {
    const parent = table.current?.parentElement;
    if (!parent) return 0;
    const computed = getComputedStyle(parent);
    return Math.max(
      0,
      parent.clientWidth -
        (parseFloat(computed.paddingLeft) || 0) -
        (parseFloat(computed.paddingRight) || 0),
    );
  };
  const commit = (next: number[]) => {
    currentWidths.current = next;
    setWidths(next);
  };
  const mount = useCallback(
    (node: HTMLTableElement | null) => {
      table.current = node;
      if (!node) return;
      let previousContainer = -1;
      let previousCount = -1;
      const sync = () => {
        const count = cells().length;
        const container = availableWidth();
        if (!count || (container === previousContainer && count === previousCount)) return;
        const existing = currentWidths.current?.length === count ? currentWidths.current : null;
        // Preserve established widths; an opted-in filler alone takes extra container space.
        if (!preserveColumnWidths || !existing || fillColumnIndex != null)
          commit(
            fitColumnWidths(
              existing ??
                cells().map(
                  (cell) =>
                    Number(cell.dataset.initialColumnWidth) || cell.getBoundingClientRect().width,
                ),
              minimums(),
              container,
              -1,
              fillColumnIndex,
            ),
          );
        previousContainer = container;
        previousCount = count;
      };
      sync();
      const observer = new ResizeObserver(sync);
      if (node.parentElement) observer.observe(node.parentElement);
      const headers = new MutationObserver(sync);
      if (node.tHead) headers.observe(node.tHead, { childList: true, subtree: true });
      return () => {
        observer.disconnect();
        headers.disconnect();
        finishResize();
      };
    },
    // These helpers read refs/DOM only; changing rows must not reset widths or observers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [minimumColumnWidth, preserveColumnWidths, fillColumnIndex],
  );
  const handleIndex = (target: EventTarget) => {
    const handle = (target as HTMLElement).closest<HTMLElement>("[data-column-resize]");
    if (!handle || handle.closest("table") !== table.current) return -1;
    return cells().indexOf(handle.closest("th") as HTMLTableCellElement);
  };
  const resize = (initial: number[], index: number, width: number) => {
    commit(
      fitColumnWidths(
        initial.map((value, i) => (i === index ? width : value)),
        minimums(),
        preserveColumnWidths && fillColumnIndex == null ? 0 : availableWidth(),
        index,
        fillColumnIndex,
      ),
    );
  };
  // Keep original row keys stable while adding column widths, so editing cells
  // retain focus and local form state during a resize.
  const parts = Children.toArray(children);
  const captions = parts.filter((child) => isValidElement(child) && child.type === "caption");
  const body = parts.filter(
    (child) =>
      !isValidElement(child) ||
      (child.type !== "caption" && (!widths || child.type !== "colgroup")),
  );
  const total = widths?.reduce((sum, width) => sum + width, 0);
  return (
    <table
      {...props}
      ref={mount}
      className={cn("resizable-table", className)}
      data-columns-resized={widths ? "true" : undefined}
      style={{
        ...style,
        minWidth: preserveColumnWidths && total && fillColumnIndex == null ? total : "100%",
        ...(total ? { width: total, maxWidth: "none", tableLayout: "fixed" } : {}),
      }}
      onClickCapture={(event) => {
        const resizeClick =
          suppressResizeClick.current &&
          (event.target === table.current || handleIndex(event.target) >= 0);
        suppressResizeClick.current = false;
        if (resizeClick) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClickCapture?.(event);
      }}
      onPointerDown={(event) => {
        const index = handleIndex(event.target);
        if (index < 0) {
          onPointerDown?.(event);
          return;
        }
        if (event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        drag.current = { index, x: event.clientX, widths: measure() };
        cells()[index].dataset.columnResizing = "true";
        table.current?.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!drag.current) {
          onPointerMove?.(event);
          return;
        }
        const { index, x, widths: initial } = drag.current;
        event.preventDefault();
        resize(initial, index, initial[index] + event.clientX - x);
      }}
      onPointerUp={(event) => {
        if (!drag.current) {
          onPointerUp?.(event);
          return;
        }
        event.stopPropagation();
        suppressResizeClick.current = true;
        finishResize();
        if (table.current?.hasPointerCapture(event.pointerId))
          table.current.releasePointerCapture(event.pointerId);
      }}
      onPointerCancel={(event) => {
        suppressResizeClick.current = false;
        finishResize();
        onPointerCancel?.(event);
      }}
      onLostPointerCapture={(event) => {
        finishResize();
        onLostPointerCapture?.(event);
      }}
      onKeyDown={(event) => {
        const index = handleIndex(event.target);
        if (index < 0 || !["ArrowLeft", "ArrowRight"].includes(event.key)) {
          onKeyDown?.(event);
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        const initial = measure();
        resize(initial, index, initial[index] + (event.key === "ArrowRight" ? 10 : -10));
      }}
    >
      {captions}
      {widths && (
        <colgroup>
          {widths.map((width, index) => (
            <col key={index} style={{ width }} />
          ))}
        </colgroup>
      )}
      {body}
    </table>
  );
}

export function ResizableTableHead({
  children,
  className,
  minColumnWidth,
  initialColumnWidth,
  ...props
}: ResizableTableHeadProps) {
  const id = useId();
  return (
    <th
      {...props}
      data-min-column-width={minColumnWidth}
      data-initial-column-width={initialColumnWidth}
      className={cn("resizable-table-head", className)}
    >
      <span id={id}>{children}</span>
      <button
        type="button"
        data-column-resize
        aria-label="Resize column"
        aria-describedby={id}
        className="table-column-resize"
        title="Drag to resize column; use left/right arrow keys when focused"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      />
    </th>
  );
}
