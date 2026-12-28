import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet } from "react-router-dom";

import { cn } from "@/components/ui/utils";
import { Theme3Sidebar } from "@/layouts/theme-3/theme-3-sidebar";
import {
  Theme3SidebarContext,
  type Theme3SidebarContextValue,
} from "@/layouts/theme-3/theme-3-sidebar-context";

const NARROW_SCREEN_QUERY = "(max-width: 1023px)";

export function Theme3AppShell() {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((current) => !current), []);
  const handleNavigate = useCallback(() => {
    if (window.matchMedia(NARROW_SCREEN_QUERY).matches) close();
  }, [close]);

  const contextValue = useMemo<Theme3SidebarContextValue>(
    () => ({ isOpen, open, close, toggle }),
    [close, isOpen, open, toggle],
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [close, isOpen]);

  return (
    <Theme3SidebarContext.Provider value={contextValue}>
      <Theme3Sidebar isOpen={isOpen} onClose={close} onNavigate={handleNavigate} />
      {isOpen ? (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          onClick={close}
        />
      ) : null}
      <div className={cn("min-h-screen", isOpen && "lg:pl-64")}>
        <Outlet />
      </div>
    </Theme3SidebarContext.Provider>
  );
}
