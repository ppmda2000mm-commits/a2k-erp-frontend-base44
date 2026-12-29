import { createContext, useContext } from "react";

export type Theme3SidebarContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
};

export const Theme3SidebarContext = createContext<Theme3SidebarContextValue | null>(null);

export function useTheme3Sidebar(): Theme3SidebarContextValue | null {
  return useContext(Theme3SidebarContext);
}
