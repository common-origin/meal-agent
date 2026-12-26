"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False on the server and while React hydrates its HTML, then true. Render
 * anything read from localStorage only once it's true, so the browser's first
 * render matches the server's. True straight away on client-side navigation.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
