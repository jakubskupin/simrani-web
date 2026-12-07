"use client";

import { useEffect } from "react";

/* Vytištěné karty bez kódu mají v QR simrani.cz/poukaz#mam-predplatne. Sekce pro obdarované se 7. 12. 2026
   přestěhovala na /poukaz/mam (rám 55-A2), kotva se na server neposílá, proto přesměrování v prohlížeči. */
export function PresmerovaniMam() {
  useEffect(() => {
    if (window.location.hash === "#mam-predplatne") window.location.replace("/poukaz/mam");
  }, []);
  return null;
}
