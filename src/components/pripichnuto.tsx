import type { CSSProperties } from "react";

/* Připíchnutá akce Šimrání (Vánoční setkání 16. 12. 2026, návrh 27 v pen.dev).
   Markétina červená jen u připíchnuté akce, ostatní akce zůstávají ve zlaté.
   Bez načítání dat, takže to smí použít i klientské komponenty (kalendář, odpočet). */
export const KORAL = "#F0A496";
export const CERVENA = "#D8352A";
/** Červené podsvícení: karta na homepage a položka v seznamu. */
export const ZARE = "radial-gradient(ellipse 95% 150% at 12% 0%, rgba(216,53,42,0.5) 0%, rgba(142,36,63,0.26) 45%, rgba(42,15,38,0) 80%), var(--wine-bg)";
/** Červené podsvícení pruhu na /akce, světlo vychází od data. */
export const ZARE_PRUH = "radial-gradient(ellipse 60% 130% at 9% 45%, rgba(216,53,42,0.62) 0%, rgba(142,36,63,0.34) 45%, rgba(42,15,38,0) 85%), var(--wine-bg)";

/** Háček z jmelí: dnešek v kalendáři nosí háček ze Š, setkání jmelí (pod jmelím se líbá). */
export function Jmeli({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 46" aria-hidden className={className} style={style}>
      <path d="M30 38 C 20 35, 6 24, 4 6 C 17 9, 28 21, 30 38 Z" fill="#7E9A6A" />
      <path d="M30 38 C 40 35, 54 24, 56 6 C 43 9, 32 21, 30 38 Z" fill="#9DB487" />
      <circle cx="24.25" cy="36.75" r="3.75" fill="#F5E6D0" />
      <circle cx="37.25" cy="36.75" r="3.75" fill="#F5E6D0" />
      <circle cx="30.75" cy="41.25" r="3.75" fill="#F5E6D0" />
    </svg>
  );
}

/** Špendlík (lucide pin). */
export function Spendlik({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </svg>
  );
}

/** Kalendář s plusem (lucide calendar-plus). */
export function KalendarPlus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M16 19h6" />
      <path d="M16 2v4" />
      <path d="M19 16v6" />
      <path d="M21 12.598V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5" />
      <path d="M3 10h18" />
      <path d="M8 2v4" />
    </svg>
  );
}

/** Hodiny (lucide clock). */
export function Hodiny({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M12 6v6l4 2" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

/** Místo na mapě (lucide map-pin). */
export function MistoNaMape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

/** Upozornění, že se místo změnilo až po zveřejnění (pole „zmena“ v akce-vlastni.json).
    Plná korálová, ať se nesplete s krémovým tlačítkem a nejde přehlédnout. */
export function ZmenaMista({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span role="note" className={`block rounded-[4px] px-3.5 py-2.5 text-[14px] leading-[1.4] text-[var(--deep)] ${className}`} style={{ background: KORAL }}>
      <strong className="font-semibold">Změna místa.</strong> {text}
    </span>
  );
}

/** „za 13 dní“, „za 3 dny“, „zítra“, „dnes“; po akci nic. Data ve tvaru 2026-12-16. */
export function odpocet(den: string, dnes: string) {
  const utc = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
  const n = Math.round((utc(den) - utc(dnes)) / 864e5);
  if (n < 0) return null;
  if (n === 0) return "dnes";
  if (n === 1) return "zítra";
  return n <= 4 ? `za ${n} dny` : `za ${n} dní`;
}
