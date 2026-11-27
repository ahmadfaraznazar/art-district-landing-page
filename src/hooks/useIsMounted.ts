import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Hydration-safe client-mounting hook using React 18/19's useSyncExternalStore.
 * Returns false during SSR and true immediately upon client hydration without
 * triggering cascading renders or effect setState violations.
 */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

