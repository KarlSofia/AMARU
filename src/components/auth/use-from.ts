"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Valor de ?from= de la URL actual (null en el servidor o si no viene). */
export function useFrom() {
  return useSyncExternalStore(
    noop,
    () => new URLSearchParams(window.location.search).get("from"),
    () => null,
  );
}
