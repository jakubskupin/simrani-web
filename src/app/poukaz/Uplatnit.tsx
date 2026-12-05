"use client";

import { useState } from "react";

/* Pole „Tvůj kód“: odkaz rovnou na okno Uplatnit darovaný kód na Forendors (kód se tam vyplní sám).
   Bez kódu vede na forendors.cz/mamkod. Odkaz místo window.open, ať ho neblokuje prohlížeč. */
export function Uplatnit() {
  const [kod, setKod] = useState("");
  const href = kod ? `https://www.forendors.cz/darovat-predplatne?code=${encodeURIComponent(kod)}` : "https://www.forendors.cz/mamkod";
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
      <label className="flex flex-col gap-1.5 flex-1 min-w-0">
        <span className="text-[13px] text-[var(--cream-60)]">Tvůj kód</span>
        <input
          value={kod}
          onChange={(e) => setKod(e.target.value.replace(/\s+/g, "").toUpperCase())}
          placeholder="HVUEU5"
          maxLength={24}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="w-full rounded-[4px] border border-[var(--gold-25)] bg-[var(--deep)] px-4 py-3 text-[16px] font-semibold tracking-[0.2em] uppercase text-[var(--cream)] placeholder:text-[var(--cream-35)] outline-none transition-colors focus:border-[var(--gold)] focus-visible:ring-2 focus-visible:ring-[var(--gold)]/40"
        />
      </label>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[var(--gold)] text-[15px] font-semibold text-[var(--deep)] hover:bg-[var(--cream)] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(197,155,104,0.28)] transition-all whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]"
      >
        Uplatnit na Forendors
        <span className="sr-only">(otevře se v nové záložce)</span>
      </a>
    </div>
  );
}
