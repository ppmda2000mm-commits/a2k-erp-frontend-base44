import { configureStore } from "@reduxjs/toolkit";

import { api } from "@/services/common/api";
import { clearAccessToken } from "@/services/common/auth-token";
import { startMvcSessionMonitor } from "@/services/common/mvc-session";

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export function monitorMvcSession(): () => void {
  return startMvcSessionMonitor(() => {
    clearAccessToken();
    for (const request of store.dispatch(api.util.getRunningQueriesThunk())) request.abort();
    for (const request of store.dispatch(api.util.getRunningMutationsThunk())) request.abort();
    store.dispatch(api.util.resetApiState());
  });
}
