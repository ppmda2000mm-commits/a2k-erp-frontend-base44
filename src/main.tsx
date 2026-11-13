import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import App from "@/App";
import { monitorMvcSession, store } from "@/app/store";
import { AppMessageProvider } from "@/app/app-message-provider";
import "@/index.css";

const stopSessionMonitor = monitorMvcSession();
if (import.meta.hot) import.meta.hot.dispose(stopSessionMonitor);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <AppMessageProvider>
        <App />
      </AppMessageProvider>
    </Provider>
  </StrictMode>,
);
