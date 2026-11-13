import { createContext, useContext, useId, useLayoutEffect, useSyncExternalStore } from "react";

type DialogLayer = {
  zIndex: number;
  topmost: boolean;
};

const BASE_Z_INDEX = 1000;
const LAYER_STEP = 10;

let layers: string[] = [];

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return layers;
}

function notify() {
  listeners.forEach((listener) => listener());
}

export const DialogLayerContext = createContext<DialogLayer>({
  zIndex: BASE_Z_INDEX,
  topmost: true,
});

export function useDialogLayer() {
  return useContext(DialogLayerContext);
}

export function useDialogStack(open: boolean): DialogLayer {
  const id = useId();

  const stack = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useLayoutEffect(() => {
    if (!open) return;

    if (!layers.includes(id)) {
      layers = [...layers, id];
      notify();
    }

    return () => {
      if (layers.includes(id)) {
        layers = layers.filter((layerId) => layerId !== id);
        notify();
      }
    };
  }, [open, id]);

  const index = stack.indexOf(id);

  // Use a provisional position until the effect registers
  // this dialog in the shared stack.
  const effectiveIndex = index >= 0 ? index : stack.length;

  return {
    zIndex: BASE_Z_INDEX + effectiveIndex * LAYER_STEP,

    topmost: !open || index === -1 || index === stack.length - 1,
  };
}
