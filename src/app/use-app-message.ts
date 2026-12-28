import { App } from "antd";

// Use the context-aware instance, never Ant Design's static message methods.
export function useAppMessage() {
  return App.useApp().message;
}
