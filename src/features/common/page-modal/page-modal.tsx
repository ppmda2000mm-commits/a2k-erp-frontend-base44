import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SelectContent } from "@/components/ui/select";
import { cn } from "@/components/ui/utils";
import "./page-modal.css";

const PageModalTheme = createContext<CSSProperties>({});
const colorTokens = [
  "--background",
  "--foreground",
  "--card",
  "--card-foreground",
  "--popover",
  "--popover-foreground",
  "--primary",
  "--primary-hover",
  "--primary-foreground",
  "--secondary",
  "--secondary-foreground",
  "--muted",
  "--muted-foreground",
  "--accent",
  "--accent-foreground",
  "--border",
  "--input",
  "--table-header",
] as const;

// Portals escape the page's CSS ancestry. Carry its semantic colors into both
// the dialog and its portalled menus; font size stays linked to the live global variable.
export function PageModal(props: ComponentProps<typeof Dialog>) {
  const [theme, setTheme] = useState<CSSProperties>({});
  const anchor = useCallback((node: HTMLSpanElement | null) => {
    if (!node) return;
    const source = getComputedStyle(node);
    const colors = Object.fromEntries(
      colorTokens.map((token) => [token, source.getPropertyValue(token)]),
    );
    colors["--ring"] = source.getPropertyValue("--primary");
    setTheme(colors as CSSProperties);
  }, []);
  return (
    <PageModalTheme.Provider value={theme}>
      <span hidden aria-hidden="true" ref={anchor} />
      <Dialog {...props} />
    </PageModalTheme.Provider>
  );
}

export function PageModalContent({
  className,
  style,
  ...props
}: ComponentProps<typeof DialogContent>) {
  const theme = useContext(PageModalTheme);
  return (
    <DialogContent
      {...props}
      className={cn("erp-page-modal", className)}
      style={{ ...theme, ...style }}
    />
  );
}

export function PageModalSelectContent({
  className,
  style,
  ...props
}: ComponentProps<typeof SelectContent>) {
  const theme = useContext(PageModalTheme);
  return (
    <SelectContent
      {...props}
      className={cn("erp-page-modal-menu", className)}
      style={{ ...theme, ...style }}
    />
  );
}
