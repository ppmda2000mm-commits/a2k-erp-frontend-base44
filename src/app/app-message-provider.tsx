import { App as AntApp, ConfigProvider } from "antd";
import { useRef, type ReactNode } from "react";
import { useProductModalViewport } from "@/features/sales/sales-operation/customer-sales/product-maintenance/hooks/use-product-modal-viewport";

// Lives above RouterProvider: a route change never unmounts the message holder.
export function AppMessageProvider({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const viewport = useProductModalViewport();
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#2b8463",
          colorSuccess: "#2b8463",
          fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif',
        },
      }}
    >
      <AntApp
        component={false}
        message={{
          duration: 3,
          pauseOnHover: false,
          maxCount: 3,
          top: 0,
          getContainer: () => host.current ?? document.body,
          styles: {
            list: {
              position: "absolute",
              inset: 0,
              transform: "none",
              width: "100%",
              maxWidth: "100%",
              height: "100%",
              maxHeight: "100%",
              padding: 0,
              pointerEvents: "none",
            },
            root: {
              maxWidth: "min(560px, calc(100% - 24px))",
              padding: "8px 12px",
              borderRadius: 6,
              background: "var(--card, #fff)",
              color: "var(--foreground, #263544)",
              fontSize: "var(--global-font-size, 14px)",
            },
            title: {
              fontSize: "var(--global-font-size, 14px)",
              color: "var(--foreground, #263544)",
              lineHeight: 1.5,
            },
            icon: { fontSize: "calc(var(--global-font-size, 14px) + 2px)" },
          },
        }}
      >
        <div
          ref={host}
          data-app-message-host
          style={{
            position: "fixed",
            pointerEvents: "none",
            zIndex: 3000,
            left: viewport?.left ?? 0,
            top: (viewport?.top ?? 0) + 12,
            width: viewport?.width ?? "100%",
            height: viewport ? Math.max(0, viewport.height - 24) : "calc(100dvh - 24px)",
            visibility: viewport && (!viewport.width || !viewport.height) ? "hidden" : undefined,
          }}
        />
        {children}
      </AntApp>
    </ConfigProvider>
  );
}
