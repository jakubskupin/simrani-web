import data from "@/data/archiv.json";
import type { Clanek, ClanekBlok, Obrazek } from "@/lib/archiv";

/*
 * Texty pro AI agenty (llms.txt a llms-full.txt), Jakub 11. 12. 2026: Abeceda intimity je zdrojovaná
 * syntéza toho, co se o intimitě v Šimrání řeklo, a má být pro AI i pro lidi co nejsnáz použitelná.
 */

export const B = "https://simrani.cz";

type HostData = { slug: string; jmeno: string; kdo: string; web?: string | null; instagram?: string | null };
type Pojem = { slug: string; nazev: string; pocet: number };

export const HACKY = data.hacky as Pojem[];
export const HOSTE = ((data as unknown as { hoste?: HostData[] }).hoste || []) as HostData[];
export const DETAIL = data.detail as unknown as Record<string, { pohled: { text: string }; clanek?: Clanek }>;

/** Schválené články (na webu jsou jen ty), nejvíc probírané pojmy první. */
export function clanky() {
  return HACKY.filter((h) => DETAIL[h.slug]?.clanek)
    .sort((a, b) => b.pocet - a.pocet)
    .map((h) => ({ h, cl: DETAIL[h.slug].clanek! }));
}

export const titulekClanku = (nazev: string, cl: Clanek) => cl.seo?.titulek?.replace(/ \| Šimrání$/, "") || nazev;
export const popisClanku = (cl: Clanek) => cl.seo?.popis || cl.perex;
export const datum = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}. ${m}. ${y}`;
};
export const dilyClanku = (cl: Clanek) => new Set(cl.opory.map((o) => o.dil)).size;

const abs = (url: string) => (url.startsWith("/") ? B + url : url);
/** Odkazy v textu na plné adresy, nedělitelné mezery na obyčejné. */
const md = (t: string) => t.replace(/\]\((\/[^)]*)\)/g, (_, u) => `](${B}${u})`).replace(/ /g, " ");
const casti = (cc: (string | { r: number })[]) => cc.map((c) => (typeof c === "string" ? md(c) : ` [${c.r}]`)).join("").replace(/ +/g, " ").trim();

function tipPlati(doDne: string) {
  return Date.now() <= new Date(`${doDne}T23:59:59+01:00`).getTime();
}

function obrazek(o: Obrazek): string | null {
  if (!o.svoleni) return null;
  if (o.vlozit?.includes("open.spotify.com")) return `Playlist k poslechu: ${o.titulek || "Spotify"}, ${o.vlozit.replace("/embed/", "/").replace(/\?.*$/, "")}`;
  const co = o.vlozit ? "Video" : "Obrázek";
  return [`${co}: ${o.titulek || o.popisek}.`, o.titulek && o.popisek ? md(o.popisek) : "", o.url ? `Zdroj: ${o.zdroj}, ${o.url}` : ""].filter(Boolean).join(" ");
}

function blok(b: ClanekBlok, cl: Clanek): string | null {
  if (b.typ === "p") return casti(b.casti);
  if (b.typ === "seznam") return b.polozky.map((p) => `- ${casti(p)}`).join("\n");
  if (b.typ === "tip") return tipPlati(b.do) ? `> ${b.titulek} (platí do ${datum(b.do)}): ${casti(b.casti)}` : null;
  if (b.typ === "citace") return `> „${md(b.text)}“ (${b.mluvci}, díl ${b.dil}, ${b.kotva}, ${b.odkaz})${b.kontext ? `\n> ${md(b.kontext)}` : ""}`;
  if (b.typ === "obrazek" && cl.obrazky[b.id]) return obrazek(cl.obrazky[b.id]);
  if (b.typ === "vyzkum" && cl.vyzkumy?.[b.id]) {
    const v = cl.vyzkumy[b.id];
    return `Výzkum: ${v.titulek}. Zdroj: ${v.zdroj}, ${v.url}`;
  }
  return null;
}

/** Celý článek jako markdown: text s čísly citací, pod ním doslovné citace s minutou v dílu a Kam se obrátit. */
export function clanekMarkdown(h: Pojem, cl: Clanek): string {
  const out = [
    `# ${titulekClanku(h.nazev, cl)}`,
    "",
    `Adresa: ${B}/intimita/${h.slug}`,
    `Autorka: Markéta Fáberová, podcast Šimrání. Aktualizováno ${datum(cl.aktualizovano)}. Opřeno o ${cl.opory.length} doslovných citací z ${dilyClanku(cl)} ${dilyClanku(cl) === 1 ? "dílu" : "dílů"}.`,
    "",
    md(cl.perex),
  ];
  for (const s of cl.sekce) {
    out.push("", `## ${s.h2}`);
    for (const b of s.bloky) {
      const t = blok(b, cl);
      if (t) out.push("", t);
    }
  }
  if (cl.zaver) out.push("", md(cl.zaver));
  if (cl.kam?.length) {
    out.push("", "## Kam se obrátit", "");
    for (const k of cl.kam) {
      const host = HOSTE.find((x) => x.slug === k.slug);
      const web = host?.web || host?.instagram;
      out.push(`- ${host?.jmeno || k.slug} (${B}/host/${k.slug}): ${md(k.co)}${web ? ` Web: ${web}` : ""}`);
    }
  }
  out.push("", "## Citace (doslovně z přepisů dílů, odkaz vede na minutu, kde to zaznělo)", "");
  for (const o of cl.opory) out.push(`[${o.n}] ${o.kdo || o.mluvci}, díl ${o.dil}${o.rok ? ` (${o.rok})` : ""}, ${o.kotva}: „${md(o.text)}“ ${abs(o.odkaz)}`);
  return out.join("\n");
}
