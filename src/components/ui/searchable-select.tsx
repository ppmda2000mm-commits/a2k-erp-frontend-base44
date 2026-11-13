import { useEffect, useId, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { formatOptionLabel, matchesOption } from "@/components/ui/option-label";
import { FloatingSelectMenu } from "./floating-select-menu";

export type SearchableSelectOption = {
  id: string;
  text?: string | null;
  disabled?: boolean;
};

type Props = {
  id?: string;
  label: string;
  value: string;
  options: SearchableSelectOption[];
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  onSearchChange?: (search: string) => void;
  serverSearch?: boolean;
  clearable?: boolean;
  textOnly?: boolean;
};

export function SearchableSelect({
  id,
  label,
  value,
  options,
  onValueChange,
  onBlur,
  inputRef,
  placeholder = "Select an option",
  disabled = false,
  loading = false,
  required = false,
  invalid = false,
  describedBy,
  onSearchChange,
  serverSearch = false,
  clearable = true,
  textOnly = false,
}: Props) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listId = `${inputId}-options`;

  const rootRef = useRef<HTMLDivElement>(null);
  const localInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(inputRef, () => localInputRef.current!, []);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const [remembered, setRemembered] = useState<SearchableSelectOption>();

  // Remove duplicate options.
  const uniqueOptions = useMemo(() => {
    return Array.from(
      new Map(
        options.filter((option) => option.id).map((option) => [option.id, option] as const),
      ).values(),
    );
  }, [options]);

  // Preserve the selected option when
  // server-side search returns another page.
  const selected =
    uniqueOptions.find((option) => option.id === value) ??
    (remembered?.id === value ? remembered : undefined);

  const optionLabel = (id: string, text?: string | null) =>
    textOnly ? text || id : formatOptionLabel(id, text);
  const selectedLabel = value ? optionLabel(value, selected?.text) : "";

  const availableOptions = useMemo(() => {
    if (value && !uniqueOptions.some((option) => option.id === value)) {
      return [
        {
          id: value,
          text: remembered?.id === value ? remembered.text : undefined,
        },
        ...uniqueOptions,
      ];
    }

    return uniqueOptions;
  }, [uniqueOptions, value, remembered]);

  // IMPORTANT:
  // Server search results should NOT be
  // filtered again on the frontend.
  const filteredOptions = useMemo(() => {
    if (serverSearch) {
      return uniqueOptions;
    }

    return availableOptions.filter((option) => matchesOption(option, search));
  }, [serverSearch, uniqueOptions, availableOptions, search]);

  const menuOpen = open && !disabled;

  const activeOption = filteredOptions[activeIndex];

  // Keep active option visible.
  useEffect(() => {
    if (!menuOpen || activeIndex < 0 || !activeOption) {
      return;
    }

    const element = menuRef.current?.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`,
    );

    element?.scrollIntoView({
      block: "nearest",
    });
  }, [menuOpen, activeIndex, activeOption]);

  // Reset search and notify parent.
  function resetSearch() {
    setSearch("");
    setActiveIndex(-1);
    onSearchChange?.("");
  }

  function closeMenu() {
    setOpen(false);
    resetSearch();
  }

  function openMenu() {
    if (disabled || localInputRef.current?.matches(":disabled")) {
      return;
    }

    if (selected) setRemembered(selected);
    setOpen(true);
    resetSearch();
  }

  // Handle option selection.
  function selectOption(option: SearchableSelectOption) {
    if (disabled || option.disabled || localInputRef.current?.matches(":disabled")) {
      return;
    }

    setRemembered(option);
    onValueChange(option.id);

    closeMenu();
  }

  // Clear selected value.
  function clearSelection() {
    if (disabled) return;

    setRemembered(undefined);
    onValueChange("");

    resetSearch();
    setOpen(true);

    localInputRef.current?.focus();
  }

  // Keyboard navigation.
  function moveActive(direction: 1 | -1) {
    if (loading || filteredOptions.length === 0) {
      return;
    }

    let index = activeIndex;

    if (index < 0) {
      index = direction === 1 ? -1 : 0;
    }

    for (let count = 0; count < filteredOptions.length; count += 1) {
      index = (index + direction + filteredOptions.length) % filteredOptions.length;

      if (!filteredOptions[index].disabled) {
        setActiveIndex(index);
        return;
      }
    }
  }

  return (
    <div
      ref={rootRef}
      className="erp-search-select"
      onBlur={(event) => {
        const nextTarget = event.relatedTarget as Node | null;

        if (
          !nextTarget ||
          (!event.currentTarget.contains(nextTarget) && !menuRef.current?.contains(nextTarget))
        ) {
          if (open) {
            closeMenu();
          }

          onBlur?.();
        }
      }}
    >
      <div className="erp-search-select-control">
        <input
          id={inputId}
          ref={localInputRef}
          role="combobox"
          aria-label={label}
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? listId : undefined}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-activedescendant={
            menuOpen && !loading && activeOption ? `${listId}-${activeIndex}` : undefined
          }
          aria-required={required}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          autoComplete="off"
          disabled={disabled}
          value={menuOpen ? search : selectedLabel}
          placeholder={
            loading ? "Loading…" : menuOpen && selectedLabel ? selectedLabel : placeholder
          }
          onFocus={() => {
            if (!open) {
              openMenu();
            }
          }}
          onClick={() => {
            if (!open) {
              openMenu();
            }
          }}
          onChange={(event) => {
            if (disabled || event.currentTarget.matches(":disabled")) {
              return;
            }

            const nextSearch = event.currentTarget.value;
            if (selected) setRemembered(selected);

            setSearch(nextSearch);
            setActiveIndex(-1);
            setOpen(true);

            // Pass typed text to parent.
            // Parent performs API request.
            onSearchChange?.(nextSearch);
          }}
          onKeyDown={(event) => {
            if (
              event.nativeEvent.isComposing ||
              disabled ||
              event.currentTarget.matches(":disabled")
            ) {
              return;
            }

            if (event.key === "ArrowDown") {
              event.preventDefault();

              if (!menuOpen) {
                openMenu();
              } else {
                moveActive(1);
              }

              return;
            }

            if (event.key === "ArrowUp") {
              event.preventDefault();

              if (!menuOpen) {
                openMenu();
              } else {
                moveActive(-1);
              }

              return;
            }

            if (event.key === "Enter" && menuOpen) {
              event.preventDefault();

              if (!loading && activeOption && !activeOption.disabled) {
                selectOption(activeOption);
              }

              return;
            }

            if (event.key === "Escape" && menuOpen) {
              event.preventDefault();
              event.stopPropagation();

              closeMenu();
              return;
            }

            if (event.key === "Tab" && menuOpen) {
              closeMenu();
            }
          }}
        />

        {/* Clear selected value */}
        {clearable && !!value && (
          <button
            type="button"
            className="erp-search-select-clear"
            disabled={disabled}
            aria-label={`Clear ${label}`}
            onMouseDown={(event) => {
              event.preventDefault();
            }}
            onClick={() => {
              clearSelection();
            }}
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}

        {/* Dropdown arrow */}
        <button
          type="button"
          className="erp-search-select-arrow"
          disabled={disabled}
          tabIndex={-1}
          aria-label={`Show ${label} options`}
          onMouseDown={(event) => {
            event.preventDefault();
          }}
          onClick={() => {
            if (disabled) return;

            if (menuOpen) {
              closeMenu();
            } else {
              localInputRef.current?.focus();

              if (!open) {
                openMenu();
              }
            }
          }}
        >
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Dropdown options */}
      {menuOpen && (
        <FloatingSelectMenu
          anchorRef={localInputRef}
          menuRef={menuRef}
          onDismiss={closeMenu}
          className="erp-search-select-menu"
        >
          <ul id={listId} role="listbox" aria-label={label} aria-busy={loading}>
            {!loading &&
              filteredOptions.map((option, index) => (
                <li
                  key={option.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={option.id === value}
                  aria-disabled={option.disabled || undefined}
                  data-option-index={index}
                  data-active={index === activeIndex}
                  onMouseDown={(event) => {
                    event.preventDefault();
                  }}
                  onMouseMove={() => {
                    if (!option.disabled) {
                      setActiveIndex(index);
                    }
                  }}
                  onClick={() => {
                    if (
                      option.disabled ||
                      disabled ||
                      localInputRef.current?.matches(":disabled")
                    ) {
                      return;
                    }

                    selectOption(option);

                    localInputRef.current?.focus();
                  }}
                >
                  <span>{optionLabel(option.id, option.text)}</span>

                  {option.id === value && <Check size={16} aria-hidden="true" />}
                </li>
              ))}
          </ul>

          {/* Loading */}
          {loading && (
            <div className="erp-search-select-message" role="status">
              Loading…
            </div>
          )}

          {/* Empty results */}
          {!loading && filteredOptions.length === 0 && (
            <div className="erp-search-select-message" role="status">
              No results found.
            </div>
          )}
        </FloatingSelectMenu>
      )}
    </div>
  );
}
