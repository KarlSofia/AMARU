"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Valor de un parámetro de la URL actual (null en el servidor o si no viene). */
export function useQueryParam(name: string) {
  return useSyncExternalStore(
    noop,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
}

/** Valor de ?from= de la URL actual. */
export function useFrom() {
  return useQueryParam("from");
}
