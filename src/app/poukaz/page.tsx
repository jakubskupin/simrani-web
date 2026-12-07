import type { Metadata } from "next";
import { PoukazStranka } from "./PoukazStranka";
import archiv from "@/data/archiv.json";
import { CENY_KC, FORENDORS_DAR, POUKAZY, nazevTematu, podlePoradi } from "@/data/poukazy";
import { WEB, drobeckyLd, ldJson } from "@/lib/strukturovana";

const TITULEK = "Dárkové předplatné Šimrání: daruj péči o vztah";
const POPIS =
  "Vyber téma z Abecedy intimity, vytiskni si dárkové předplatné podcastu Šimrání doma na A4 a přelož. Platba na Forendors, kód a QR uvnitř.";

// Titulek a popis vlastní, ať sdílený odkaz neříká jen „Podcast o intimitě“. OG obrázek 54-5 z pen.dev „Šimrá to i po Vánocích“
// (Jakub 6. 12. 2026 večer), fotka z heroa; zdroj navrhy-poukazy/52-og/og-54-5.png.
const OG = { url: "/og-poukaz.jpg", width: 1200, height: 630, alt: "Šimrá to i po Vánocích. Dárkové předplatné Šimrání" };
export const metadata: Metadata = {
  title: TITULEK,
  description: POPIS,
  alternates: { canonical: "/poukaz" },
  openGraph: {
    title: TITULEK,
    description: POPIS,
    url: "/poukaz",
    type: "website",
    locale: "cs_CZ",
    siteName: "Šimrání",
    images: [OG],
  },
  twitter: { card: "summary_large_image", title: TITULEK, description: POPIS, images: [OG.url] },
};

/* Strukturovaná data pro vyhledávače a AI agenty (Jakub 7. 12. 2026: „SEO a GEO zaplněné“). Jen to, co stránka opravdu ukazuje:
   produkt s cenami z hero, tři kroky generátoru a všech 30 témat karet s odkazem do Abecedy intimity. */
const DILU = `přes ${Math.floor(archiv.epizody.length / 100) * 100} dílů`;
const TEMATA = [...POUKAZY].sort(podlePoradi);
const LD = ldJson([
  {
    "@type": "WebPage",
    "@id": `${WEB}/poukaz`,
    url: `${WEB}/poukaz`,
    name: TITULEK,
    description: POPIS,
    inLanguage: "cs",
    isPartOf: { "@type": "WebSite", name: "Šimrání", url: WEB },
    primaryImageOfPage: { "@type": "ImageObject", url: WEB + OG.url, width: OG.width, height: OG.height },
    mainEntity: { "@id": `${WEB}/poukaz#predplatne` },
  },
  {
    "@type": "Product",
    "@id": `${WEB}/poukaz#predplatne`,
    name: "Dárkové předplatné podcastu Šimrání",
    description: `Dárek s tématem: vybereš jedno z ${TEMATA.length} témat z Abecedy intimity, zaplatíš předplatné na Forendors (kód přijde e-mailem, účet nepotřebuješ), vepíšeš jména a kód a stáhneš PDF. Vytiskne se na obyčejnou A4 a přeloží na kartu, i na Štědrý den. Obdarovaná osoba kód uplatní na Forendors a poslouchá celé díly podcastu Šimrání Markéty Fáberové o intimitě, sexu a vztazích, ${DILU} od roku 2021.`,
    brand: { "@type": "Brand", name: "Šimrání" },
    image: WEB + OG.url,
    category: "Dárkové předplatné podcastu",
    offers: CENY_KC.map((c) => ({
      "@type": "Offer",
      name: `Dárkové předplatné ${c.nazev}`,
      price: c.kc,
      priceCurrency: "CZK",
      availability: "https://schema.org/InStock",
      url: FORENDORS_DAR,
      seller: { "@type": "Organization", name: "Šimrání", url: WEB },
    })),
  },
  {
    "@type": "HowTo",
    name: "Jak darovat předplatné podcastu Šimrání",
    inLanguage: "cs",
    supply: [{ "@type": "HowToSupply", name: "obyčejný papír A4" }],
    tool: [{ "@type": "HowToTool", name: "tiskárna" }],
    step: [
      { "@type": "HowToStep", position: 1, name: "Zaplať na Forendors", text: "Vyber délku předplatného a zaplať na Forendors. Kód ti přijde e-mailem, účet nepotřebuješ.", url: FORENDORS_DAR },
      { "@type": "HowToStep", position: 2, name: "Napiš jména a kód", text: "Na stránce vyber téma a vepiš, pro koho a od koho dárek je, a kód z e-mailu.", url: `${WEB}/poukaz#darek` },
      { "@type": "HowToStep", position: 3, name: "Stáhni, vytiskni a přelož", text: "Stáhni PDF, vytiskni ho na obyčejnou A4 na výšku a přelož: spodní třetinu dozadu, pak horní.", url: `${WEB}/poukaz#darek` },
    ],
  },
  {
    "@type": "ItemList",
    name: "Témata dárkového předplatného Šimrání",
    numberOfItems: TEMATA.length,
    itemListElement: TEMATA.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: nazevTematu(p), url: `https://${p.url}` })),
  },
  drobeckyLd([
    ["Šimrání", "/"],
    ["Dárkové předplatné", "/poukaz"],
  ]),
]);

export default function PoukazPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: LD }} />
      <PoukazStranka />
    </>
  );
}
