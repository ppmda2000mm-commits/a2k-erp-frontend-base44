import { ArrowLeftRight, ChevronRight, ChevronUp, X } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

import { APP_NAVIGATION_SECTIONS } from "@/app/navigation/navigation-config";
import { cn } from "@/components/ui/utils";

type Theme3SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: () => void;
};

export function Theme3Sidebar({ isOpen, onClose, onNavigate }: Theme3SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      APP_NAVIGATION_SECTIONS.map((section) => [section.id, section.defaultExpanded]),
    ),
  );

  const toggleSection = (sectionId: string) => {
    setExpandedSections((current) => ({
      ...current,
      [sectionId]: !current[sectionId],
    }));
  };

  return (
    <aside
      id="app-navigation-sidebar"
      aria-label="Application navigation"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={cn(
        "bg-sidebar fixed inset-y-0 left-0 z-50 flex w-64 flex-col text-white shadow-xl transition-transform duration-200 ease-out",
        isOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="grid size-8 shrink-0 place-items-center rounded-[6px] bg-white shadow-sm"
            aria-hidden="true"
          >
            <span className="flex items-end gap-[2px]">
              <span className="bg-primary h-3 w-[3px] rounded-full" />
              <span className="bg-success h-4 w-[3px] rounded-full" />
              <span className="bg-warning h-2.5 w-[3px] rounded-full" />
            </span>
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-[15px] font-bold tracking-tight">A2000</p>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-white/55 uppercase">
              ERP
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="focus-visible:ring-offset-sidebar grid size-8 shrink-0 place-items-center rounded-[6px] text-white/80 transition-colors hover:bg-sidebar-hover hover:text-white focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pt-3 pb-4">
        <div className="space-y-4">
          {APP_NAVIGATION_SECTIONS.map((section) => {
            const expanded = expandedSections[section.id] ?? section.defaultExpanded;
            const listId = `app-navigation-section-${section.id}`;

            return (
              <section key={section.id}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={listId}
                  onClick={() => toggleSection(section.id)}
                  className="focus-visible:ring-offset-sidebar flex w-full items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-left text-[11px] font-semibold tracking-[0.12em] text-white/65 uppercase transition-colors hover:bg-sidebar-hover hover:text-white focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ArrowLeftRight className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{section.label}</span>
                  </span>
                  {expanded ? (
                    <ChevronUp className="size-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {expanded ? (
                  <ul id={listId} className="mt-1 space-y-1">
                    {section.items.map((item) => (
                      <li key={item.id}>
                        {item.to ? (
                          <NavLink
                            to={item.to}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                              cn(
                                "focus-visible:ring-offset-sidebar flex w-full items-center rounded-[6px] px-2.5 py-2 pl-8 text-[13px] leading-5 transition-colors focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:outline-none",
                                isActive
                                  ? "bg-sidebar-active font-semibold text-white shadow-sm"
                                  : "text-white/80 hover:bg-sidebar-hover hover:text-white",
                              )
                            }
                          >
                            {item.label}
                          </NavLink>
                        ) : (
                          <span
                            aria-disabled="true"
                            className="flex w-full cursor-default items-center rounded-[6px] px-2.5 py-2 pl-8 text-[13px] leading-5 text-white/45"
                          >
                            {item.label}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
