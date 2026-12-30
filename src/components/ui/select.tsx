import { useDismissOnDialogDrag } from "./use-dismiss-on-dialog-drag";
import { useDialogLayer } from "./dialog-layer";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from "react";

import { cn } from "@/components/ui/utils";
import { formatOptionLabel } from "./option-label";

type SearchOption = { id: string; text: string; disabled?: boolean };
const SelectSearchContext = createContext<{
  registerTrigger: (node: HTMLButtonElement | null) => void;
  options: Map<string, SearchOption>;
  typeahead: (event: KeyboardEvent<HTMLElement>, menu: boolean) => void;
} | null>(null);

function Select({
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: ComponentProps<typeof SelectPrimitive.Root>) {
  const trigger = useRef<HTMLButtonElement>(null);
  const registerTrigger = useCallback((node: HTMLButtonElement | null) => {
    trigger.current = node;
  }, []);
  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false);
  const changeOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };
  useDismissOnDialogDrag(trigger, () => changeOpen(false));
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [options] = useState(() => new Map<string, SearchOption>());
  const search = useRef({ text: "", time: 0 });
  const selectedValue = value ?? internalValue;
  const changeValue = (next: string) => {
    setInternalValue(next);
    onValueChange?.(next);
  };
  const typeahead = (event: KeyboardEvent<HTMLElement>, menu: boolean) => {
    const target = event.target as HTMLElement | null;
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.nativeEvent.isComposing ||
      event.key.length !== 1 ||
      target?.closest("input, textarea, [contenteditable='true']")
    )
      return;
    const now = Date.now();
    const previous = now - search.current.time < 1000 ? search.current.text : "";
    if (event.key === " " && !previous) return;
    const text = previous + event.key.toLocaleLowerCase();
    search.current = { text, time: now };
    const term = [...text].every((character) => character === text[0]) ? text[0] : text;
    const available = [...options.values()].filter((option) => !option.disabled);
    const current = menu
      ? (event.target as HTMLElement).closest<HTMLElement>("[data-option-id]")?.dataset.optionId
      : selectedValue;
    const index = available.findIndex((option) => option.id === current);
    const ordered =
      term.length === 1
        ? [...available.slice(index + 1), ...available.slice(0, index + 1)]
        : available;
    const match = ordered.find(
      (option) =>
        option.id.toLocaleLowerCase().startsWith(term) ||
        option.text.toLocaleLowerCase().startsWith(term),
    );
    if (!match) return;
    event.preventDefault();
    event.stopPropagation();
    if (menu) {
      event.currentTarget
        .querySelector<HTMLElement>(`[data-option-id="${CSS.escape(match.id)}"]`)
        ?.focus();
    } else if (match.id !== selectedValue) changeValue(match.id);
  };
  return (
    <SelectSearchContext.Provider value={{ registerTrigger, options: options, typeahead }}>
      <SelectPrimitive.Root
        {...props}
        open={open ?? internalOpen}
        onOpenChange={changeOpen}
        value={selectedValue}
        onValueChange={changeValue}
      />
    </SelectSearchContext.Provider>
  );
}

function SelectValue(props: ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value {...props} />;
}

function SelectTrigger({
  className,
  children,
  onKeyDown,
  ref: forwardedRef,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger>) {
  const search = useContext(SelectSearchContext);
  const registerTrigger = search?.registerTrigger;
  const setTrigger = useCallback(
    (node: HTMLButtonElement | null) => {
      registerTrigger?.(node);
      if (typeof forwardedRef === "function") return forwardedRef(node);
      if (forwardedRef) forwardedRef.current = node;
    },
    [registerTrigger, forwardedRef],
  );
  return (
    <SelectPrimitive.Trigger
      ref={setTrigger}
      className={cn(
        "theme-3-focus border-input bg-card text-foreground data-[placeholder]:text-muted-foreground hover:border-primary/45 flex h-9 w-full items-center justify-between gap-2 rounded-[6px] border px-3 text-sm shadow-control transition-colors [&>span]:truncate",
        className,
      )}
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        search?.typeahead(event, false);
      }}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown className="text-muted-foreground size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  style,
  children,
  position = "popper",
  onKeyDownCapture,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
  const layer = useDialogLayer();
  const search = useContext(SelectSearchContext);
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position={position}
        className={cn(
          "border-border bg-popover text-popover-foreground z-50 max-h-72 min-w-[8rem] overflow-hidden rounded-[6px] border shadow-lg",
          position === "popper" && "w-[var(--radix-select-trigger-width)]",
          className,
        )}
        {...props}
        style={{ ...style, zIndex: layer.zIndex + 2 }}
        onKeyDownCapture={(event) => {
          onKeyDownCapture?.(event);
          search?.typeahead(event, true);
        }}
      >
        <SelectPrimitive.ScrollUpButton className="flex h-6 items-center justify-center">
          <ChevronUp className="size-4" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="flex h-6 items-center justify-center">
          <ChevronDown className="size-4" />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({
  className,
  children,
  optionText,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item> & { optionText?: string | null }) {
  const registry = useContext(SelectSearchContext)?.options;
  const apiOption = optionText !== undefined || children === undefined;
  const { value, disabled } = props;
  useEffect(() => {
    if (!apiOption || !registry) return;
    registry.set(value, { id: value, text: optionText?.trim() ?? "", disabled });
    return () => {
      registry.delete(value);
    };
  }, [registry, apiOption, value, optionText, disabled]);
  if (children === undefined) children = formatOptionLabel(value, optionText);
  return (
    <SelectPrimitive.Item
      data-option-id={apiOption ? value : undefined}
      className={cn(
        "focus:bg-accent focus:text-primary relative flex cursor-default items-center rounded-[4px] py-1.5 pr-8 pl-2.5 text-[13px] outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <span className="absolute right-2 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  );
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
