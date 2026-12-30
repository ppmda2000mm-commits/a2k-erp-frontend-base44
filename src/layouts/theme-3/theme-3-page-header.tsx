import { ChevronRight, List, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { AddToShortcutButton } from "@/components/common/add-to-shortcut-button";
import { Button } from "@/components/ui/button";
import { useTheme3Sidebar } from "@/layouts/theme-3/theme-3-sidebar-context";
import { toggleMvcSidebar } from "@/utils/mvc-bridge";

export type Theme3BreadcrumbItem = { label: string; to?: string };

const defaultBreadcrumb: Theme3BreadcrumbItem[] = [{ label: "Supplier Management" }];

type Theme3PageHeaderProps = {
  title: string;
  breadcrumb?: Theme3BreadcrumbItem[];
  /** Optional secondary strip rendered inside the same card, below the title row. */
  toolbar?: ReactNode;
  /** Replaces the default Add To Shortcut / Settings actions for module-specific headers. */
  actions?: ReactNode;
};

export function Theme3PageHeader({
  title,
  breadcrumb = defaultBreadcrumb,
  toolbar,
  actions,
}: Theme3PageHeaderProps) {
  const sidebar = useTheme3Sidebar();
  const handleMenuClick = sidebar ? sidebar.toggle : toggleMvcSidebar;

  return (
    <header className="border-border shadow-panel bg-header-surface mb-4 overflow-hidden rounded-[6px] border">
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="theme-3-focus border-border bg-card text-primary hover:border-primary/40 hover:bg-accent shadow-control grid size-9 shrink-0 place-items-center rounded-[6px] border transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={sidebar?.isOpen}
            aria-controls={sidebar ? "app-navigation-sidebar" : undefined}
            onClick={handleMenuClick}
          >
            <List className="size-[18px]" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <nav
              className="text-muted-foreground mb-0.5 flex flex-wrap items-center gap-1 text-[11px] font-medium"
              aria-label="Breadcrumb"
            >
              {breadcrumb.map((item, index) => (
                <span key={item.label} className="flex items-center gap-1">
                  {index > 0 ? (
                    <ChevronRight className="size-3 opacity-70" aria-hidden="true" />
                  ) : null}
                  {item.to ? (
                    <Link
                      className="theme-3-focus hover:text-primary rounded-sm transition-colors"
                      to={item.to}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span>{item.label}</span>
                  )}
                </span>
              ))}
            </nav>
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="bg-primary h-7 w-[3px] shrink-0 rounded-full" aria-hidden="true" />
              <h1 className="text-foreground truncate text-[24px] leading-tight font-bold tracking-tight sm:text-[26px]">
                {title}
              </h1>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
          {actions ?? (
            <>
              <AddToShortcutButton />
              <Button variant="outline" size="sm">
                <Settings />
                Settings
              </Button>
            </>
          )}
        </div>
      </div>
      {toolbar ? (
        <div className="border-border bg-section-surface flex flex-wrap items-center gap-2 border-t px-4 py-2.5 sm:px-5">
          {toolbar}
        </div>
      ) : null}
    </header>
  );
}
