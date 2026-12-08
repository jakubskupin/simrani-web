/* Skin dárkového předplatného na stránkách Abecedy intimity (/intimita, /intimita/<pojem>, /host, /host/<host>).
   Návrh 64 (Jakub 8. 12. 2026): celoformátový skin jako u School Passu (série 26), šest kreativ, každé načtení jiná,
   vše vede na /poukaz. Pevná kostra: horní pás (kicker, headline s jedním slovem kurzívou, pivot, tlačítko),
   levý bok = hrdina kreativy, pravý bok = stálá nabídka (ceny a tlačítko), protože po scrollu zůstává.
   Texty podle pravidel dárkového předplatného: tykání, „předplatné“, nikdy „poukaz“, bez času v headlinu,
   sdělení jako péče, žádná dlouhá pomlčka. */

import { POUKAZY, PORADI, poukazPodleId, type Poukaz } from "@/data/poukazy";

export type Motiv = "vino" | "slonovina" | "cerna";

export type Skin = {
  id: string;
  /** Písmeno kreativy pro přehled a ?skin= v adrese. */
  kod: string;
  motiv: Motiv;
  kicker: string;
  pred: string;
  kurziva: string;
  po?: string;
  plain?: string;
  bold?: string;
  cta: string;
  /** Tlačítko sdílí odkaz (nápověda), místo aby vedlo na /poukaz. */
  sdilet?: boolean;
  /** „stranka“ = karta podle pojmu stránky, jinak id karty z poukazy.ts. */
  tema?: "stranka" | string;
  /** Kotva na /poukaz (bez tématu). */
  kotva?: string;
  /** Do kdy se kreativa smí ukázat (ISO, čas Prahy). */
  do?: string;
};

export const SKINY: Skin[] = [
  {
    id: "naslouchas",
    kod: "A",
    motiv: "vino",
    kicker: "Dárek na poslední chvíli, který tak nevypadá",
    pred: "Uvidí, že jí",
    kurziva: "nasloucháš",
    cta: "Vybrat téma pro ni",
    kotva: "temata",
  },
  {
    id: "tema",
    kod: "B",
    motiv: "vino",
    kicker: "Dárkové předplatné podcastu Šimrání",
    pred: "Tohle téma se dá",
    kurziva: "darovat",
    plain: "Grafiku máš hotovou.",
    bold: "Jen ji vytiskneš.",
    cta: "Darovat tohle téma",
    tema: "stranka",
  },
  {
    id: "stedry",
    kod: "C",
    motiv: "vino",
    kicker: "Vytiskneš doma na obyčejnou A4",
    pred: "Stihneš to",
    kurziva: "i na Štědrý den",
    plain: "Nic nebalíš.",
    bold: "Jen přeložíš.",
    cta: "Připravit dárek",
    do: "2026-12-24T23:59:59+01:00",
  },
  {
    id: "spolu",
    kod: "D",
    motiv: "slonovina",
    kicker: "Vztahy a intimitu naši generaci moc neučili",
    pred: "Doučíte se to",
    kurziva: "spolu",
    cta: "Darovat předplatné",
  },
  {
    id: "napoveda",
    kod: "E",
    motiv: "vino",
    kicker: "Shání ti někdo dárek?",
    pred: "Pošli mu",
    kurziva: "nápovědu",
    plain: "Vybereš téma, pošleš odkaz.",
    bold: "Zbytek zvládne sám.",
    cta: "Poslat nápovědu",
    sdilet: true,
    tema: "stranka",
  },
  {
    id: "clawdering",
    kod: "F",
    motiv: "cerna",
    kicker: "Favorit Šimrání",
    pred: "Nech se",
    kurziva: "poškrábat",
    plain: "Zní to divně, já vím.",
    bold: "Prý je to relax.",
    cta: "Mám odvahu",
    tema: "30",
  },
];

/** Text, který nápověda pošle (sdílení nebo schránka). */
export const NAPOVEDA_TEXT = "Nevíš, co mi dát? Tady máš nápovědu.";

const poradi = (id: string) => {
  const i = PORADI.indexOf(id);
  return i < 0 ? 999 : i;
};

/** Karta k pojmu stránky: první v pořadí mřížky na /poukaz (tantra = 06 „Milý Ježíšku“, ne 07). */
export const kartaKPojmu = (pojem?: string): Poukaz | undefined =>
  pojem ? [...POUKAZY].sort((a, b) => poradi(a.id) - poradi(b.id)).find((p) => p.slug === pojem) : undefined;

/** Karta, kterou kreativa ukazuje a na kterou odkazuje (undefined = bez tématu). */
export function kartaSkinu(s: Skin, pojem?: string): Poukaz | undefined {
  if (!s.tema) return undefined;
  if (s.tema !== "stranka") return poukazPodleId(s.tema);
  // Bez karty k pojmu (katalog, hosté): u „Tohle téma“ celá abeceda (28), u nápovědy výchozí tantra (06)
  return kartaKPojmu(pojem) ?? poukazPodleId(s.id === "tema" ? "28" : "06");
}

/** Odkaz kreativy na /poukaz: s tématem rovnou do mřížky s vybranou kartou. „od“ = která kreativa přivedla. */
export function odkazSkinu(s: Skin, pojem?: string): string {
  const k = kartaSkinu(s, pojem);
  const q = new URLSearchParams();
  if (k) q.set("tema", k.id);
  q.set("od", `skin-${s.id}`);
  return `/poukaz?${q.toString()}${k ? "#temata" : s.kotva ? `#${s.kotva}` : ""}`;
}

/* Rotace jako na cc.cz: kreativa, kterou tenhle návštěvník viděl nejméně, shoda losem; nikdy dvakrát po sobě.
   Počty v localStorage. ?skin=<kód nebo id> v adrese kreativu vynutí a nepočítá se. */
const KLIC = "simrani-darek-skin";
type Stav = { v: Record<string, number>; posledni?: string };

export const dostupne = (ted = Date.now()) => SKINY.filter((s) => !s.do || ted <= Date.parse(s.do));

export function vyberSkin(vynutit?: string | null): Skin {
  if (vynutit) {
    const s = SKINY.find((x) => x.id === vynutit || x.kod.toLowerCase() === vynutit.toLowerCase());
    if (s) return s;
  }
  let st: Stav = { v: {} };
  try {
    st = { v: {}, ...JSON.parse(localStorage.getItem(KLIC) || "{}") };
  } catch {}
  const pool = dostupne();
  const kandidati = pool.length > 1 ? pool.filter((s) => s.id !== st.posledni) : pool;
  const min = Math.min(...kandidati.map((s) => st.v[s.id] ?? 0));
  const nejmene = kandidati.filter((s) => (st.v[s.id] ?? 0) === min);
  const s = nejmene[Math.floor(Math.random() * nejmene.length)];
  st.v[s.id] = (st.v[s.id] ?? 0) + 1;
  st.posledni = s.id;
  try {
    localStorage.setItem(KLIC, JSON.stringify(st));
  } catch {}
  return s;
}

/* Jedna volba na zobrazení stránky, sdílená pásem, boky i čtvercem v obsahu (telefon). */
let aktualni: Skin | null = null;
const posluchaci = new Set<() => void>();
export const nastavSkin = (s: Skin) => {
  aktualni = s;
  posluchaci.forEach((f) => f());
};
export const odebirejSkin = (f: () => void) => {
  posluchaci.add(f);
  return () => {
    posluchaci.delete(f);
  };
};
export const snimekSkinu = () => aktualni;
