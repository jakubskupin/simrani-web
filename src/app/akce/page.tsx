import type { Metadata } from "next";
import { LogoZpet, ZkusebniProvoz } from "@/components/ZkusebniProvoz";
import { Footer } from "@/components/Footer";
import { AbecedaPanel } from "../intimita/ArchivChrome";
import { Kalendar, type Poradatel, type Tema, type Zminka } from "./Kalendar";
import { AKCE, ZDROJE, AKTUALIZOVANO, DRUH, akci, dnesPraha, hosteVAkci, posledniDen, pripichnuta, type Akce } from "@/lib/akce";
import { PripichnutyPruh } from "./Pripichnuto";
import archiv from "@/data/archiv.json";
import { WEB, OBRAZEK, ldJson, seznamLd, drobeckyLd, sPasmem } from "@/lib/strukturovana";

/* Kalendář akcí (živě a v indexu od 29. 11. 2026). Data přepisuje jednou denně sběrač scripts/akce/sber.mjs
   (GitHub Actions). Stránka se přegeneruje každou hodinu, aby „dnes“ a běžící týden seděly i bez nasazení. */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Akce: kalendář workshopů, srazů a párty | Šimrání",
  description: "Workshopy, srazy, párty a vystoupení od lidí a míst, o kterých se mluví v podcastu Šimrání. Termíny se každý den načítají z webů pořadatelů.",
  alternates: { canonical: "/akce" },
};

const HOSTE = (archiv as unknown as { hoste: { slug: string; jmeno: string; foto: string | null }[] }).hoste;
const MISTA = ((archiv.detail as unknown as { mista?: { pruvodce?: { mista: { id: string }[] } } }).mista?.pruvodce?.mista ?? []).map((m) => m.id);

/* Pořadatel vede dovnitř webu: na místo v průvodci, jinak na medailonek hosta. */
const PORADATELE: Poradatel[] = ZDROJE.map((z) => {
  const host = HOSTE.find((h) => h.slug === z.host);
  const misto = z.misto && MISTA.includes(z.misto) ? `/intimita/mista#${z.misto}` : undefined;
  return { id: z.id, nazev: z.nazev, web: z.web, pocet: z.pocet, odkaz: misto ?? (host ? `/host/${host.slug}` : undefined), foto: misto ? null : (host?.foto ?? null) };
});

/* Témata = pojmy Abecedy intimity. Názvy bere z Abecedy, takže štítek tady i v levém panelu zní stejně. */
const POJMY = Object.fromEntries((archiv.oblasti as { pojmy: { slug: string; label: string }[] }[]).flatMap((o) => o.pojmy.map((x) => [x.slug, x.label])));

const ZEME: Record<string, string> = { Vídeň: "AT", Berlín: "DE" };
const datumCz = (w: string) => `${+w.slice(8, 10)}. ${+w.slice(5, 7)}. ${w.slice(0, 4)}`;

/* „1200 Kč“ → 1200. Cenu bereme jen od pořadatele; kde ji neuvádí, nabídka nese jen odkaz a dostupnost, nic nevymýšlíme. */
const cenaKc = (cena?: string) => {
  const m = cena?.replace(/\s/g, "").match(/^(\d+)Kč$/);
  return m ? +m[1] : null;
};

/* Akce jako schema.org Event se vším, co Google u akcí chce (Search Console, 17. 12. 2026: chyběly offers, description,
   image, performer, eventStatus). Účinkující = host Šimrání jmenovaný v názvu akce, jinak pořadatel. */
function udalostLd(a: Akce) {
  const z = a.zdroj === "simrani" ? { nazev: "Šimrání", web: WEB } : ZDROJE.find((x) => x.id === a.zdroj);
  const url = a.url.startsWith("/") ? WEB + a.url : a.url;
  const online = a.mesto === "online";
  const lide = hosteVAkci(a, HOSTE);
  const temata = (a.temata ?? []).map((t) => POJMY[t]).filter(Boolean);
  const druh = a.pozn ?? DRUH[a.typ] ?? "akce";
  const kde = online ? "online" : [a.misto, a.adresa, a.mesto].filter(Boolean).join(", ");
  const description = [
    a.veta,
    `${druh[0].toUpperCase()}${druh.slice(1)}${temata.length ? ` (${temata.join(", ")})` : ""}${kde ? `, ${kde}` : ""}.`,
    a.stitky?.length ? `${a.stitky.join(", ")}.` : null,
    `Pořádá ${z?.nazev}.`,
    a.cena ? `Cena ${a.cena}.` : null,
  ].filter(Boolean).join(" ");
  const cena = cenaKc(a.cena);
  const datum = (w: string) => (a.cely ? w.slice(0, 10) : sPasmem(w));
  const foto = lide.find((h) => h.foto)?.foto;
  return {
    "@type": "Event",
    name: a.podtitul ? `${a.nazev}: ${a.podtitul}` : a.nazev,
    description,
    startDate: datum(a.od),
    ...(a.do ? { endDate: datum(a.do) } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: online ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
    location: online
      ? { "@type": "VirtualLocation", url }
      : { "@type": "Place", name: a.misto ?? z?.nazev, address: { "@type": "PostalAddress", ...(a.adresa ? { streetAddress: a.adresa } : {}), addressLocality: a.mesto ?? "Praha", addressCountry: ZEME[a.mesto ?? ""] ?? "CZ" } },
    image: foto ? WEB + foto : OBRAZEK,
    organizer: { "@type": "Organization", name: z?.nazev, url: z?.web },
    performer: lide.length ? lide.map((h) => ({ "@type": "Person", name: h.jmeno, url: `${WEB}/host/${h.slug}` })) : { "@type": "Organization", name: z?.nazev, url: z?.web },
    offers: {
      "@type": "Offer",
      url: a.registrace ?? url,
      availability: a.obsazeno ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
      ...(cena !== null ? { price: cena, priceCurrency: "CZK" } : {}),
    },
    url,
  };
}

export default function AkcePage() {
  const dnes = dnesPraha();
  const pin = pripichnuta(dnes);
  const budouci = AKCE.filter((a) => posledniDen(a) >= dnes);
  const ld = ldJson([
    {
      "@type": "CollectionPage",
      "@id": WEB + "/akce",
      url: WEB + "/akce",
      name: "Kalendář akcí Šimrání",
      inLanguage: "cs",
      isPartOf: { "@type": "WebSite", name: "Šimrání", url: WEB },
      mainEntity: seznamLd(
        // Vlastní akce Šimrání bez místa do strukturovaných dat nepatří (Event bez místa je neúplný).
        budouci.filter((a) => a.misto || a.zdroj !== "simrani").slice(0, 80).map(udalostLd),
      ),
    },
    drobeckyLd([["Šimrání", "/"], ["Akce", "/akce"]]),
  ]);
  // Ve filtru jen témata s aspoň dvěma nadcházejícími akcemi, od nejčastějšího; u akce se ukážou všechna.
  const pocty = new Map<string, number>();
  for (const a of budouci) for (const t of a.temata ?? []) if (POJMY[t]) pocty.set(t, (pocty.get(t) ?? 0) + 1);
  const temata: Tema[] = [...pocty].sort((a, b) => b[1] - a[1]).map(([slug]) => ({ slug, label: POJMY[slug] }));
  // Hosté Šimrání jmenovaní v názvu akce dostanou odkaz na medailonek (waxplay s Nëyou → Neya).
  const zminky: Record<string, Zminka[]> = {};
  for (const a of budouci) {
    const lide = hosteVAkci(a, HOSTE);
    if (lide.length) zminky[a.id] = lide.map((h) => ({ slug: h.slug, jmeno: h.jmeno, foto: h.foto }));
  }
  const veFiltru = new Set([...pocty].filter(([, n]) => n >= 2).map(([t]) => t));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <header className="sticky top-0 z-50 bg-[var(--deep)]/90 backdrop-blur-lg border-b border-[var(--gold-06)]">
        <ZkusebniProvoz />
        <div className="max-w-[1280px] mx-auto flex items-center gap-3 md:gap-4 px-5 md:px-12 py-4">
          <LogoZpet />
          <span className="text-[var(--cream-35)]">/</span>
          <span className="text-[13px] tracking-[1px] text-[var(--gold)]">akce</span>
          <a
            href="https://www.forendors.cz/simrani.cz"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto shrink-0 px-4 md:px-5 py-2 rounded-full border border-[var(--gold)] text-[var(--gold)] text-[12px] md:text-[13px] font-medium tracking-[1px] hover:bg-[var(--gold)] hover:text-[var(--deep)] transition-all"
          >
            Forendors
          </a>
        </div>
      </header>
      <main className="max-w-[1280px] mx-auto px-5 md:px-12 pt-6 md:pt-12 pb-20 grid grid-cols-[minmax(0,1fr)] md:grid-cols-[220px_minmax(0,1fr)] gap-6 md:gap-12">
        <aside className="min-w-0 md:sticky md:top-[128px] md:self-start md:max-h-[calc(100vh-150px)] md:overflow-y-auto scrollbar-hide">
          <AbecedaPanel aktivni="akce" />
        </aside>
        <div className="flex flex-col gap-10 min-w-0">
          <header className="flex flex-col gap-4 max-w-[760px]">
            <div className="text-[10px] md:text-[11px] tracking-[3px] uppercase text-[var(--gold)]">
              Kde to šimrá · {budouci.length} {akci(budouci.length)} od {ZDROJE.filter((z) => z.pocet > 0).length} pořadatelů
            </div>
            <h1 className="font-headline font-normal text-[44px] md:text-[80px] leading-[1] text-[var(--cream)] m-0" style={{ fontVariationSettings: "'WONK' 1, 'SOFT' 50, 'opsz' 144" }}>
              Akce
            </h1>
            <p className="m-0 text-[16px] md:text-[20px] text-[var(--cream-60)]">
              Od sluchátek k setkání. <strong className="font-medium text-[var(--cream)]">Tady je kam jít.</strong>
            </p>
          </header>
          {pin && <PripichnutyPruh a={pin} dnes={dnes} />}
          <Kalendar akce={AKCE} poradatele={PORADATELE} temata={temata} veFiltru={[...veFiltru]} zminky={zminky} dnes={dnes} />
          <footer className="flex flex-col gap-2 pt-6 border-t border-[var(--gold-10)] text-[13px] leading-[1.6] text-[var(--cream-35)] max-w-[760px]">
            <p className="m-0">
              Termíny se každý den načítají z webů pořadatelů:{" "}
              {ZDROJE.map((z, i) => (
                <span key={z.id}>
                  {i > 0 && ", "}
                  <a href={z.web} target="_blank" rel="noopener noreferrer" className="text-[var(--cream-60)] underline decoration-[var(--gold-25)] underline-offset-4 hover:text-[var(--gold)]">
                    {z.nazev}
                  </a>
                </span>
              ))}
              . Než vyrazíte, ověřte si akci u pořadatele.
            </p>
            <p className="m-0">
              Poslední změna {datumCz(AKTUALIZOVANO)}.
            </p>
          </footer>
        </div>
      </main>
      <Footer />
    </>
  );
}
