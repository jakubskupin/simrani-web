"use client";

import { useSyncExternalStore, type ReactNode } from "react";

/** Konec platnosti tipu: celý den `do` podle pražského času. */
function tipPlati(doDne: string) {
  return Date.now() <= new Date(`${doDne}T23:59:59+01:00`).getTime();
}

const bezOdberu = () => () => {};

/**
 * Dočasný tip v článku (Jakub 11. 12. 2026: voucher do Vánoc). Build ho po datu vynechá sám,
 * tahle obálka ho schová i na stránce, která se od té doby znovu nesestavila.
 */
export function DocasnyTip({ doDne, children }: { doDne: string; children: ReactNode }) {
  const plati = useSyncExternalStore(bezOdberu, () => tipPlati(doDne), () => true);
  return plati ? <>{children}</> : null;
}
