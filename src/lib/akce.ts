import data from "@/data/akce.json";
import vlastni from "@/data/akce-vlastni.json";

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
  /** vlastní akce Šimrání: svítí nahoře na homepage i v kalendáři, den po skončení zmizí */
  pripichnuto?: boolean;
  /** jedna věta k připíchnuté akci */
  veta?: string;
  /** ulice a čtvrť vlastní akce („Vltavská 787/8, Smíchov“), město zůstává v „mesto“ */
  adresa?: string;
  /** odkaz na mapu, vede na něj adresa */
  mapa?: string;
  /** místo se změnilo až po zveřejnění: věta s omluvou, svítí u akce pod „Změna místa“ */
  zmena?: string;
  /** přihlašovací formulář vlastní akce = hlavní tlačítko */
  registrace?: string;
};
export type Zdroj = { id: string; nazev: string; web: string; host?: string; misto?: string; stav: string; pocet: number; chyba?: string; vypadekOd?: string };

/* Vlastní akce Šimrání píše člověk do src/data/akce-vlastni.json (sběrač ho nepřepisuje).
   Ve stejný den jdou před akce ze sběrače: připíchnutá akce bez času má od „…T00:00“. */
export const VLASTNI = vlastni.akce as unknown as Akce[];
export const AKCE = [...(data.akce as unknown as Akce[]), ...VLASTNI].sort((a, b) => a.od.localeCompare(b.od));
export const ZDROJE = data.zdroje as unknown as Zdroj[];
export const AKTUALIZOVANO = data.aktualizovano as string;

/** Druh akce jedním slovem (štítek u akce). */
export const DRUH: Record<string, string> = { workshop: "workshop", sraz: "sraz", party: "párty", scena: "vystoupení", festival: "festival", setkani: "setkání" };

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

/* ── Formátování pro kalendář, medailonky i průvodce místy ── */
export const DNY = ["po", "út", "st", "čt", "pá", "so", "ne"];
export const hodina = (w: string) => w.slice(11).replace(/^0/, "");
export const datumKratce = (iso: string) => `${+iso.slice(8, 10)}. ${+iso.slice(5, 7)}.`;
/** Kdy akce běží: „18:30–22:00“, „11:00 až ne 18:30“, u akce bez času „do ne 6. 12.“ nebo nic. */
export function kdy(a: Akce) {
  if (a.cely) return a.do && posledniDen(a) > prvniDen(a) ? `do ${DNY[denTydne(posledniDen(a))]} ${datumKratce(posledniDen(a))}` : "";
  if (!a.do) return hodina(a.od);
  if (posledniDen(a) > prvniDen(a)) return `${hodina(a.od)} až ${DNY[denTydne(posledniDen(a))]} ${hodina(a.do)}`;
  return `${hodina(a.od)}–${hodina(a.do)}`;
}

/** Připíchnutá akce, která ještě neskončila (nejbližší, když jich je víc). */
export const pripichnuta = (dnes = dnesPraha()) => AKCE.find((a) => a.pripichnuto && posledniDen(a) >= dnes);
/** Čas připíchnuté akce: „od 19:00“, s koncem „19:00–22:00“, bez času nic. */
export const casAkce = (a: Akce) => (a.cely ? null : a.do ? kdy(a) : `od ${hodina(a.od)}`);
/** Místo a čas připíchnuté akce v jednom řádku (karta na homepage): „Místo a čas doplníme“, dokud je neznáme. */
export function mistoCas(a: Akce) {
  const cas = casAkce(a);
  const kde = [a.misto, a.mesto].filter(Boolean).join(", ") || null;
  if (!cas && !kde) return "Místo a čas doplníme";
  return [kde ?? "místo doplníme", cas ?? "čas doplníme"].join(", ");
}

/* ── Akce k hostovi a k místu ── */
const hole = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** Jméno jako vzor, který snese skloňování: „Diana Vera“ chytí i „s Dianou Verou“, „Nëya“ i „s Nëyou“. */
const vzorJmena = (jmeno: string) =>
  new RegExp(`(?<![a-z])${hole(jmeno).split(/\s+/).map((w) => `${w.replace(/[aeiouy]$/, "").replace(/[^a-z0-9]/g, "")}[a-z]{0,3}`).join("\\s+")}(?![a-z])`);
/* Jednoslovná jména jen z výběru, ať „Eva“ nebo „Monika“ nechytne cizí jmenovkyni v názvu akce. */
const JEDNOSLOVNA = new Set(["ardent", "neya", "noirot", "nestr", "sikra", "samurai"]);

/** Vzor jména hosta pro hledání v názvech akcí; u obecných jednoslovných jmen žádný. */
export const vzorHosta = (jmeno: string) => (hole(jmeno).includes(" ") || JEDNOSLOVNA.has(hole(jmeno)) ? vzorJmena(jmeno) : null);
/** Hosté Šimrání jmenovaní v názvu akce (kromě toho, na koho vede sám pořadatel): „Adventní waxplay s Nëyou“ → Neya. */
export function hosteVAkci<T extends { slug: string; jmeno: string }>(a: Akce, hoste: T[]): T[] {
  const poradatel = ZDROJE.find((z) => z.id === a.zdroj)?.host;
  const text = hole(`${a.nazev} ${a.podtitul ?? ""}`);
  return hoste.filter((h) => h.slug !== poradatel && (vzorHosta(h.jmeno)?.test(text) ?? false));
}
/** Nadcházející akce k pojmu Abecedy (téma akce). */
export const akceTematu = (slug: string, dnes = dnesPraha()) => AKCE.filter((a) => posledniDen(a) >= dnes && a.temata?.includes(slug));

/** Nadcházející akce hosta: pořádá je (zdroj kalendáře vede na jeho medailonek), nebo je jmenovaný v názvu. */
export function akceHosta(slug: string, jmeno: string, dnes = dnesPraha()) {
  const zdroje = ZDROJE.filter((z) => z.host === slug);
  const vzor = vzorHosta(jmeno);
  const akce = AKCE.filter((a) => posledniDen(a) >= dnes && (zdroje.some((z) => z.id === a.zdroj) || (vzor?.test(hole(`${a.nazev} ${a.podtitul ?? ""}`)) ?? false)));
  return { akce, zdroj: zdroje[0] };
}
/** Nadcházející akce místa z průvodce: zdroj kalendáře na místo vede, nebo je místo jmenované v názvu akce. */
export function akceMista(id: string, nazev: string, dnes = dnesPraha()) {
  const zdroje = ZDROJE.filter((z) => z.misto === id);
  const vzor = nazev.length >= 6 ? hole(nazev.replace(/\s+(studio|festival)$/i, "")) : null;
  const akce = AKCE.filter((a) => posledniDen(a) >= dnes && (zdroje.some((z) => z.id === a.zdroj) || (vzor ? hole(a.nazev).includes(vzor) : false)));
  return { akce, zdroj: zdroje[0] };
}
