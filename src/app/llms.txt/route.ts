import { pocetDilu } from "@/lib/strukturovana";
import data from "@/data/archiv.json";
import akce from "@/data/akce.json";
import { CENY_KC, FORENDORS_DAR, POUKAZY, nazevTematu, podlePoradi } from "@/data/poukazy";

export const dynamic = "force-static";

/** Mapa obsahu pro AI agenty (llms.txt): Abeceda intimity a hosté podcastu Šimrání. */
/** Tisíce oddělené mezerou: 2976 → „2 976“. */
const kc = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export function GET() {
  const B = "https://simrani.cz";
  const hacky = data.hacky as { slug: string; nazev: string; pocet: number }[];
  const detail = data.detail as Record<string, { pohled: { text: string }; clanek?: { perex: string; seo?: { popis?: string } } }>;
  const hoste = (data as unknown as { hoste: { slug: string; jmeno: string; kdo: string }[] }).hoste || [];
  const zdrojeAkci = (akce.zdroje as { nazev: string; pocet: number }[]).filter((z) => z.pocet > 0);
  const lines = [
    "# Šimrání",
    "",
    `> Český podcast Markéty Fáberové o intimitě, sexu a vztazích. Od roku 2021 přes ${Math.floor(data.epizody.length / 100) * 100} dílů. Abeceda intimity je rozcestník po pojmech s doslovnými citacemi z dílů a odkazem na moment v dílu.`,
    "",
    "## Dárkové předplatné",
    "",
    `- [Dárkové předplatné Šimrání](${B}/poukaz): dárek s tématem pro partnerku, partnera nebo kamarády. Zaplatíš předplatné na Forendors (${CENY_KC.map((c) => `${c.nazev} ${kc(c.kc)} Kč`).join(", ")}; kód přijde e-mailem, účet nepotřebuješ). Na stránce vybereš jedno z ${POUKAZY.length} témat, vepíšeš jména a kód a stáhneš PDF, které se vytiskne na obyčejnou A4 a přeloží na kartu. Jde to i na Štědrý den.`,
    `- [Zaplatit dárkové předplatné na Forendors](${FORENDORS_DAR}): přímo dialog darování`,
    `- [Máš dárkové předplatné?](${B}/poukaz/mam): pro obdarované, jak uplatnit kód z karty; kód se uplatní na https://www.forendors.cz/mamkod`,
    "- Témata karet (každé vede na pojem v Abecedě intimity):",
    ...[...POUKAZY].sort(podlePoradi).map((p) => `  - [${nazevTematu(p)}](https://${p.url}) (${p.oblast})`),
    "",
    "## Abeceda intimity",
    "",
    `- [Abeceda intimity: všechny díly a pojmy](${B}/intimita): seznam všech příspěvků od roku 2021 s pojmy a odkazem na celý díl`,
    ...hacky.map((h) => {
      const cl = detail[h.slug]?.clanek;
      const pohled = detail[h.slug]?.pohled.text ? `; jak to vidí Markéta: ${detail[h.slug].pohled.text.slice(0, 180)}…` : "";
      // pojem se schváleným článkem: AI agent dostane rovnou, o čem článek je (GEO, 11. 12. 2026)
      return `- [${h.nazev}](${B}/intimita/${h.slug}): ${pocetDilu(h.pocet)}${cl ? `; článek Markéty Fáberové: ${cl.seo?.popis || cl.perex}` : pohled}`;
    }),
    "",
    "## Hosté",
    "",
    `- [Hosté Šimrání](${B}/host): přehled hostů s medailonky`,
    ...hoste.map((h) => `- [${h.jmeno}](${B}/host/${h.slug}): ${h.kdo}`),
    "",
    "## Akce",
    "",
    `- [Kalendář akcí](${B}/akce): workshopy, srazy, párty a vystoupení od lidí a míst, o kterých se v Šimrání mluví; termíny se denně načítají z webů pořadatelů (${zdrojeAkci.map((z) => z.nazev).join(", ")}); filtr podle témat, např. ${B}/akce?tema=shibari, ${B}/akce?tema=tantra`,
    "",
    "## Další",
    "",
    `- [Šimrání na Forendors](https://www.forendors.cz/simrani.cz): celé díly a archiv pro předplatitele`,
    `- [Instagram a Facebook dočasně nedostupné](${B}/ig): profily @simrani_podcast Meta od 29. 11. 2026 zablokovala; podcast běží dál, záložní profil instagram.com/intimity_festival`,
    `- [Konzultace](${B}/konzultace)`,
  ];
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
