import data from "@/data/akce.json";

/* Kalendář akcí: data jednou denně přepisuje sběrač (scripts/akce/sber.mjs, GitHub Actions).
   Časy jsou pražský čas „na hodinách“ ve tvaru 2026-12-05T18:00. */
export type Akce = {
  id: string;
  zdroj: string;
  nazev: string;
  podtitul?: string;
  od: string;
  do?: string;
  cely?: boolean;
  misto?: string;
  mesto?: string;
  url: string;
  typ: string;
  /** pojmy Abecedy intimity, pod které akce patří (štítky filtru) */
  temata?: string[];
  cena?: string;
  stitky?: string[];
  obsazeno?: boolean;
  pozn?: string;
};
export type Zdroj = { id: string; nazev: string; web: string; host?: string; misto?: string; stav: string; pocet: number; chyba?: string };

export const AKCE = data.akce as unknown as Akce[];
export const ZDROJE = data.zdroje as unknown as Zdroj[];
export const AKTUALIZOVANO = data.aktualizovano as string;

/** Druh akce jedním slovem (štítek u akce). */
export const DRUH: Record<string, string> = { workshop: "workshop", sraz: "sraz", party: "párty", scena: "vystoupení", festival: "festival" };

export const dnesPraha = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague" }).format(new Date());

const ms = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
export const posun = (iso: string, dni: number) => new Date(ms(iso) + dni * 864e5).toISOString().slice(0, 10);
/** 0 = pondělí … 6 = neděle */
export const denTydne = (iso: string) => (new Date(ms(iso)).getUTCDay() + 6) % 7;
export const pondeli = (iso: string) => posun(iso, -denTydne(iso));

export const prvniDen = (a: Akce) => a.od.slice(0, 10);
/** Poslední den akce. Konec po půlnoci (do 6:00) patří ještě k večeru předtím. */
export const posledniDen = (a: Akce) => {
  if (!a.do) return prvniDen(a);
  const d = a.do.slice(0, 10);
  return d > prvniDen(a) && a.do.slice(11) <= "06:00" ? posun(d, -1) : d;
};

export const akci = (n: number) => (n === 1 ? "akce" : n >= 2 && n <= 4 ? "akce" : "akcí");
