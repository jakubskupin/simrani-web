import archiv from "@/data/archiv.json";
import akceData from "@/data/akce.json";
import { POUKAZY } from "@/data/poukazy";

/* Tip k tématu pod mřížkou (Jakub 5. 12. 2026): lidi z podcastu, kteří k tématu nabízejí workshop, sezení nebo
   pomůcku, a nejbližší akce z kalendáře. Počítá se na serveru (archiv.json je velký, do prohlížeče jde jen výtah).
   Data jen z archiv.json a akce.json, nic dopsaného. Z akcí jen název, začátek, město a odkaz (BDSM klub adresu
   nezveřejňuje). Které akce teprve začnou, rozhoduje až prohlížeč, ať statický build nezamrzne na datu buildu. */

export type TipOsoba = { slug: string; jmeno: string; foto: string | null; text: string; nabidka: string };
export type TipAkce = { nazev: string; od: string; datum: string; mesto: string; url: string };
export type Tip = { pojem: string | null; lide: TipOsoba[]; akce: TipAkce[] };

type Host = { slug: string; jmeno: string; kdo: string; web: string | null; instagram?: string | null; foto: string | null; dily: unknown[]; pojmy: string[] };
type Archiv = {
  hoste: Host[];
  oblasti: { pojmy: { slug: string; label: string }[] }[];
  detail: Record<string, { clanek?: { kam?: { slug: string; co: string }[] } }>;
};
type AkceZaznam = { nazev: string; od: string; mesto?: string; url: string; temata?: string[] };

const A = archiv as unknown as Archiv;
const AKCE = (akceData as unknown as { akce: AkceZaznam[] }).akce;
const LABEL = Object.fromEntries(A.oblasti.flatMap((o) => o.pojmy.map((p) => [p.slug, p.label])));

const MAX_LIDI = 3;
/** Kolik budoucích akcí na téma poslat do prohlížeče (vybere z nich 1 až 2, které ještě nezačaly). */
const ZASOBA_AKCI = 12;

/** První věta textu (konec věty = .!? a za ním velké písmeno nebo konec). */
const prvniVeta = (t: string) => t.match(/^(.+?[.!?])(?=\s+[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ„]|\s*$)/)?.[1] ?? t;
/** Kam vede „nabídka“: web, jinak Instagram. Kdo nemá ani jedno, v tipu není (nemá kde nabídnout). */
const nabidka = (h: Host) => h.web || h.instagram || null;
const datumKratce = (iso: string) => `${+iso.slice(8, 10)}. ${+iso.slice(5, 7)}.`;

function osoba(h: Host, text: string): TipOsoba | null {
  const n = nabidka(h);
  return n ? { slug: h.slug, jmeno: h.jmeno, foto: h.foto, text, nabidka: n } : null;
}

/** Ruční výběr tam, kde automatika podle pojmů trefí hosta mimo téma (u komunikace by vyšla riggerka se svíčkami). */
const RUCNE: Record<string, string[]> = {
  komunikace: ["renata", "marketa-setinova", "eliska-kodysova"],
  terapie: ["marketa-setinova", "eliska-kodysova", "renata"],
  zarlivost: ["renata", "marketa-setinova", "zdenka-pospisilova"],
};

function lide(slug: string): TipOsoba[] {
  const kam = A.detail[slug]?.clanek?.kam;
  const rucne = RUCNE[slug];
  const vyber = kam?.length
    ? kam.map((k) => {
        const h = A.hoste.find((x) => x.slug === k.slug);
        return h ? osoba(h, k.co) : null;
      })
    : rucne
    ? rucne.map((s) => {
        const h = A.hoste.find((x) => x.slug === s);
        return h ? osoba(h, prvniVeta(h.kdo)) : null;
      })
    : A.hoste
        .filter((h) => h.pojmy.includes(slug))
        .sort((a, b) => b.dily.length - a.dily.length)
        .map((h) => osoba(h, prvniVeta(h.kdo)));
  return vyber.filter((x): x is TipOsoba => !!x).slice(0, MAX_LIDI);
}

function akce(slug: string, odBuildu: string): TipAkce[] {
  return AKCE.filter((a) => a.temata?.includes(slug) && a.od >= odBuildu)
    .sort((a, b) => a.od.localeCompare(b.od))
    .slice(0, ZASOBA_AKCI)
    .map((a) => ({ nazev: a.nazev, od: a.od, datum: datumKratce(a.od), mesto: a.mesto ?? "", url: a.url }));
}

/** Tipy pro všechna témata karet, klíč = slug karty. */
export function tipyKaret(): Record<string, Tip> {
  // Den rezervy: build běží v UTC, časy akcí jsou pražské; dál filtruje prohlížeč.
  const odBuildu = new Date(Date.now() - 864e5).toISOString().slice(0, 16);
  const slugy = [...new Set(POUKAZY.map((p) => p.slug))];
  return Object.fromEntries(slugy.map((s) => [s, { pojem: LABEL[s] ?? null, lide: lide(s), akce: akce(s, odBuildu) }]));
}
