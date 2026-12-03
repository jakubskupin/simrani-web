import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { AbecedaPanel } from "../intimita/ArchivChrome";
import { Kalendar, type Poradatel, type Tema, type Zminka } from "./Kalendar";
import { AKCE, ZDROJE, AKTUALIZOVANO, akci, dnesPraha, hosteVAkci, posledniDen, pripichnuta } from "@/lib/akce";
import { PripichnutyPruh } from "./Pripichnuto";
import archiv from "@/data/archiv.json";
import { WEB, ldJson, seznamLd, drobeckyLd } from "@/lib/strukturovana";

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
        budouci.filter((a) => a.misto || a.zdroj !== "simrani").slice(0, 80).map((a) => {
          const z = a.zdroj === "simrani" ? { nazev: "Šimrání", web: WEB } : ZDROJE.find((x) => x.id === a.zdroj);
          return {
            "@type": "Event",
            name: a.podtitul ? `${a.nazev}: ${a.podtitul}` : a.nazev,
            startDate: a.cely ? a.od.slice(0, 10) : a.od,
            ...(a.do ? { endDate: a.do } : {}),
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            location: { "@type": "Place", name: a.misto ?? z?.nazev, address: { "@type": "PostalAddress", addressLocality: a.mesto ?? "Praha", addressCountry: ZEME[a.mesto ?? ""] ?? "CZ" } },
            organizer: { "@type": "Organization", name: z?.nazev, url: z?.web },
            url: a.url.startsWith("/") ? WEB + a.url : a.url,
          };
        }),
      ),
    },
    drobeckyLd([["Šimrání", "/"], ["Akce", "/akce"]]),
  ]);
  const vypadky = ZDROJE.filter((z) => z.stav === "chyba");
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
        <div className="max-w-[1280px] mx-auto flex items-center gap-3 md:gap-4 px-5 md:px-12 py-4">
          <Link href="/" className="font-headline text-[20px] md:text-[22px] text-[var(--cream)]" style={{ fontVariationSettings: "'WONK' 1, 'SOFT' 50, 'opsz' 144" }}>
            Šimrání
          </Link>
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
        <aside className="min-w-0 md:sticky md:top-24 md:self-start md:max-h-[calc(100vh-120px)] md:overflow-y-auto scrollbar-hide">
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
              Termíny se jednou denně načítají z webů pořadatelů:{" "}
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
              {vypadky.length > 0 && ` Dnes se nepodařilo načíst: ${vypadky.map((z) => z.nazev).join(", ")}. Ukazujeme poslední známé termíny.`}
            </p>
          </footer>
        </div>
      </main>
      <Footer />
    </>
  );
}
