"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Skryje obsah po konci kampaně i na stránce vygenerované dřív (statický build). */
export function DoTerminu({ konec, children }: { konec: string; children: ReactNode }) {
  const [platne, setPlatne] = useState(true);
  useEffect(() => {
    if (Date.now() > Date.parse(konec)) setPlatne(false);
  }, [konec]);
  return platne ? <>{children}</> : null;
}
