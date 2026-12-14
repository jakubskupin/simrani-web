"use client";

import { useState } from "react";
import { NAPOVEDA_TEXT } from "@/components/darek-skin/skiny";

/* „Poslat mu tip“ (Jakub 14. 12. 2026): dopis čte hlavně ona, dárek platí on. Na telefonu otevře systémové sdílení,
   jinde zkopíruje zprávu s odkazem. Stejný text nápovědy jako skin v Abecedě intimity. */
export function PoslatTip({ className = "" }: { className?: string }) {
  const [stav, setStav] = useState<"" | "zkopirovano">("");

  async function posli() {
    // Celá adresa až při kliknutí (na lokálu localhost, na webu simrani.cz)
    const url = new URL("/poukaz?od=napoveda", window.location.origin).toString();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Nápověda k dárku", text: NAPOVEDA_TEXT, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${NAPOVEDA_TEXT} ${url}`);
      setStav("zkopirovano");
      setTimeout(() => setStav(""), 3200);
    } catch {
      window.location.href = url;
    }
  }

  return (
    <button type="button" onClick={posli} className={`cursor-pointer ${className}`}>
      <span aria-live="polite">{stav ? "Zkopírováno, stačí mu to vložit do zprávy" : "Poslat mu tip"}</span>
    </button>
  );
}
