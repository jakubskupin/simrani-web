import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { AnimatedSection } from "@/components/AnimatedSection";
import { NaVzduchu } from "./NaVzduchu";
import { Konkurence } from "./Konkurence";
import { LogoS } from "./LogoS";
import { HeroVideo } from "./HeroVideo";
import { MapaStudia } from "./MapaStudia";

/* DRAFT od 1. 12. 2026: promo Šimracího studia v Myslíkově, které Markéta pronajímá i s Ondřejem.
   Zatím nikde neprolinkované, noindex, mimo sitemapu. Hranaté závorky = placeholdery k doplnění.
   Fakta o studiu z dílů: Seznamovací jeskyňka /06 [46:51]–[48:02], Infojeskyňka 29. 10. 2026 [00:21], díl 256 [04:16].
   Ondřej a jeho ceník: markus-zeman.cz (odkaz z popisu dílu 256 na YouTube), ověřeno 1. 12. 2026. Ceny na stránce jsou NÁVRH. */

const ONDREJ = {
  jmeno: "Ondřej Markus Zeman",
  tel: "+420 723 478 078",
  email: "ondrej@markus-zeman.cz",
  web: "https://www.markus-zeman.cz/",
};
const FORENDORS = "https://www.forendors.cz/simrani.cz";
const MAPA_DOTAZ = "Myslíkova, Praha"; // [doplnit číslo domu, třeba „Myslíkova 12, Praha“]

const ZPRAVA = `Dobrý den, Ondřeji,

rád/a bych si pronajal/a studio v Myslíkově.

Termín:
Počet lidí:
Audio, nebo video:
Střih: ano / ne

Děkuji`;
const MAILTO = `mailto:${ONDREJ.email}?subject=${encodeURIComponent("Pronájem studia v Myslíkově")}&body=${encodeURIComponent(ZPRAVA)}`;
const WHATSAPP = `https://wa.me/${ONDREJ.tel.replace(/\D/g, "")}?text=${encodeURIComponent(ZPRAVA)}`;
const TEL = `tel:${ONDREJ.tel.replace(/\s/g, "")}`;

const TITLE = "Podcastové studio v Myslíkově, kde vzniká Šimrání";
const DESC = "Natočte podcast tam, kde vzniká Šimrání. Studio v centru Prahy pro audio i video, pro jednoho až tři lidi, i s Ondřejem, který natočí obraz i zvuk.";

export const metadata: Metadata = {
  title: `${TITLE} | Šimrání`,
  description: DESC,
  robots: { index: false, follow: false },
  alternates: { canonical: "/studio" },
  openGraph: { title: TITLE, description: DESC, type: "website", locale: "cs_CZ", siteName: "Šimrání" },
};

const WONK = { fontVariationSettings: "'WONK' 1, 'SOFT' 50, 'opsz' 144" };
const kicker = "text-[10px] md:text-[11px] tracking-[3px] uppercase text-[var(--gold)]";
const h2 = "font-headline font-normal text-[34px] md:text-[56px] leading-[1.04] text-[var(--cream)] m-0";
const karta = "bg-[var(--wine-bg)] rounded-[4px] border border-[var(--gold-10)]";
const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-7 py-4 text-[15px] font-semibold text-[var(--deep)] shadow-[0_8px_30px_rgba(197,155,104,0.18)] hover:scale-[1.02] hover:shadow-[0_12px_36px_rgba(197,155,104,0.28)] transition-all";
const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[var(--gold-25)] px-6 py-4 text-[15px] font-medium text-[var(--cream)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-all";

/* Placeholder v textu: co doplnit */
function Ph({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-[3px] border border-dashed border-[var(--gold)]/60 bg-[var(--gold-06)] px-1.5 text-[var(--gold)] leading-[1.35]">
      [{children}]
    </span>
  );
}

/* Zhasnuté světlo nahrávání: místo, které čeká na vás */
function NaVzduchuStatic() {
  return (
    <span className="absolute top-3 left-3 rounded-[5px] border border-[var(--cream-35)]/40 px-2.5 py-1 text-[9px] font-semibold tracking-[3px] text-[var(--cream-35)]">
      NAHRÁVÁ SE
    </span>
  );
}

/* Dostupnost: zastávky PID a garáže z OpenStreetMap (1. 12. 2026), chůze orientačně ze 376 m dlouhé Myslíkovy */
const DOSTUPNOST: { typ: "tram" | "metro" | "parking"; nazev: string; linky: string; pesky: string }[] = [
  { typ: "tram", nazev: "Myslíkova", linky: "tramvaj 5", pesky: "1–5 min" },
  { typ: "tram", nazev: "Lazarská", linky: "tramvaje 3, 5, 6, 9, 23, 24 a noční", pesky: "1–6 min" },
  { typ: "tram", nazev: "Karlovo náměstí", linky: "tramvaje 2, 3, 4, 6, 10, 18, 21, 22, 24 a noční", pesky: "3–7 min" },
  { typ: "metro", nazev: "Karlovo náměstí", linky: "metro B", pesky: "4–6 min" },
  { typ: "metro", nazev: "Národní třída", linky: "metro B", pesky: "2–8 min" },
  { typ: "parking", nazev: "Central Parking Prague", linky: "podzemní garáže, Karlovo náměstí", pesky: "3–5 min" },
  { typ: "parking", nazev: "Václavské garáže", linky: "podzemní garáže", pesky: "5–7 min" },
];

function ZnackaDopravy({ typ }: { typ: "tram" | "metro" | "parking" }) {
  if (typ === "metro")
    return <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8C15A] text-[13px] font-bold text-[var(--deep)]">M</span>;
  if (typ === "parking")
    return <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#3D6FB6] text-[13px] font-bold text-white">P</span>;
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--cream)] text-[var(--deep)]">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
        <rect width="16" height="16" x="4" y="3" rx="2" />
        <path d="M4 11h16M12 3v8M8 19l-2 3M18 22l-2-3M8 15h.01M16 15h.01" />
      </svg>
    </span>
  );
}

/* Štítek návrhu: cena a texty, které ještě nikdo neschválil */
function Navrh() {
  return (
    <span className="inline-flex items-center rounded-full border border-dashed border-[var(--gold)] px-2.5 py-0.5 text-[10px] font-semibold tracking-[2px] uppercase text-[var(--gold)]">
      Návrh
    </span>
  );
}

/* Placeholder pro obraz: co tam má být */
function PhMedia({ typ, popis, className = "", children }: { typ: string; popis: string; className?: string; children?: ReactNode }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[4px] border border-dashed border-[var(--gold-25)] bg-[var(--wine-bg)] ${className}`}
      style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(197,155,104,0.05) 0 1px, transparent 1px 14px)" }}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center">
        <span className={kicker}>{typ}</span>
        <span className="max-w-[340px] text-[13px] md:text-[14px] leading-[1.5] text-[var(--cream-60)]">{popis}</span>
      </div>
      {children}
    </div>
  );
}

function Citace({ text, kdo, odkaz, kotva }: { text: string; kdo: string; odkaz: string; kotva: string }) {
  return (
    <figure className="m-0 flex flex-col gap-3">
      <blockquote className="m-0 font-headline italic text-[22px] md:text-[28px] leading-[1.3] text-[var(--cream)]" style={WONK}>
        &bdquo;{text}&ldquo;
      </blockquote>
      <figcaption className="text-[12px] md:text-[13px] text-[var(--cream-60)]">
        {kdo} ·{" "}
        <a href={odkaz} target="_blank" rel="noopener noreferrer" className="text-[var(--gold)] hover:text-[var(--cream)] transition-colors">
          {kotva}
        </a>
      </figcaption>
    </figure>
  );
}

const FAKTA: { l: string; v: ReactNode }[] = [
  { l: "Rozměry", v: <Ph>__ m²</Ph> },
  { l: "Kapacita", v: "1–3 lidé" },
  { l: "Záznam", v: "audio i video" },
  { l: "Kamery", v: <Ph>počet, rozlišení</Ph> },
  { l: "Mikrofony", v: <Ph>počet a typ</Ph> },
  { l: "Světlo", v: <Ph>typ světel</Ph> },
];

const FOTKY = [
  { src: "/studio/foto/studio-mikrofony.jpg", alt: "Mikrofony RØDE na ramenech a modrá světla ve studiu", pos: "40% 50%" },
  { src: "/studio/foto/studio-stul-tri.jpg", alt: "Stůl pro tři při natáčení Šimrání v červeném světle", pos: "50% 50%" },
  { src: "/studio/foto/studio-stul-dva.jpg", alt: "Rozhovor ve dvou u stolu v modrém světle", pos: "50% 50%" },
];

const NASTAVENI = [
  { t: "Sólo do kamery", b: "Frontální záběr, kamera i světlo jen na vás. Takhle točí Markéta své Jeskyňky.", img: "/studio/nastaveni/solo.jpg", alt: "Markéta sama u stolu, frontální záběr v růžovém světle" },
  { t: "Ve dvou u stolu", b: "Klasický rozhovor tváří v tvář, každý má svůj mikrofon.", img: "/studio/nastaveni/dva-stul.jpg", alt: "Dvě ženy u stolu s mikrofony v modrém světle" },
  { t: "V křeslech", b: "Volnější sezení bez stolu, když má rozhovor plynout.", img: "/studio/nastaveni/kresla.jpg", alt: "Markéta a host v křeslech v modrém světle" },
  { t: "Tři u stolu", b: "Moderátor a dva hosté, jak to znáte ze Šimrání.", img: "/studio/nastaveni/tri-stul.jpg", alt: "Tři lidé u stolu s mikrofony v červeném světle" },
];
const NALADA = [
  { t: "Červená", img: "/studio/nalada/cervena.jpg" },
  { t: "Modrá", img: "/studio/nalada/modra.jpg" },
  { t: "Růžová", img: "/studio/nalada/ruzova.jpg" },
  { t: "Oranžová", img: "/studio/nalada/oranzova.jpg" },
  { t: "Fialová", img: "/studio/nalada/fialova.jpg" },
];

const PROC = [
  {
    t: "Klid uprostřed Prahy",
    b: (
      <>
        Okna do vnitrobloku, a&nbsp;přitom v&nbsp;samém centru. Tramvaj staví přímo v&nbsp;Myslíkově, metro B na Karlově náměstí je pár minut pěšky.
      </>
    ),
  },
  {
    t: "Ondřej u techniky",
    b: (
      <>
        Studio sám navrhl a&nbsp;točí v&nbsp;něm Šimrání, takže ví, jak má rozhovor vypadat i&nbsp;znít.
      </>
    ),
  },
  {
    t: "Bezpečí pro otevřené téma",
    b: (
      <>
        Hosté Šimrání tu mluví o&nbsp;intimitě, sexu a&nbsp;vztazích. Přijďte s&nbsp;jakýmkoli tématem, nikdo vás tu nesoudí.
      </>
    ),
  },
];

const KROKY = [
  { t: "Napíšete Ondřejovi", b: <>Termín, počet lidí, audio, nebo video. Zprávu máme předvyplněnou.</> },
  { t: "Přijdete a mluvíte", b: <>Ondřej nastaví světlo, zvuk a&nbsp;kamery. <Ph>kolik času na přípravu je v&nbsp;ceně</Ph></> },
  { t: "Odnesete si záznam", b: <>Surová data, nebo hotový díl. <Ph>jak předáváme a&nbsp;do kdy</Ph></> },
];

/* NÁVRH cen (1. 12. 2026) z neúplných informací, odůvodnění v bloku „Proč tyhle ceny“ pod ceníkem. */
const CENIK: { t: string; cena: string; c: string; pod?: string; body: string[]; hl: boolean }[] = [
  {
    t: "Natáčení",
    cena: "2\u00a0490",
    c: "Kč / hodina",
    body: ["hodina natáčení ve studiu", "Ondřej u techniky", "až tři lidé u mikrofonů", "zvuk i obraz", "surový záznam k předání"],
    hl: false,
  },
  {
    t: "Hotový díl",
    cena: "6\u00a0990",
    c: "Kč / epizoda",
    body: ["konzultace předem", "natočení hodinového podcastu až pro tři lidi", "střih a doručení ve Full HD", "titulkovaný teaser na sítě"],
    hl: true,
  },
  {
    t: "Pravidelně",
    cena: "23\u00a0960",
    c: "Kč / 4 díly",
    pod: "tedy 5\u00a0990 Kč za díl, ušetříte 4\u00a0000 Kč",
    body: ["4 hotové díly měsíčně", "všechno jako u hotového dílu"],
    hl: false,
  },
];

const PROC_CENY: { t: string; b: ReactNode }[] = [
  {
    t: "Natáčení za 2 490 Kč",
    b: (
      <>
        Pod mediánem centra (3&nbsp;017&nbsp;Kč), pod Bridge Pod (2&nbsp;500&nbsp;Kč) i&nbsp;Forendors (3&nbsp;134&nbsp;Kč s&nbsp;DPH). Pod medián proto, že
        studio zatím nemá recenze, online rezervaci ani veřejný seznam techniky. Nad samoobsluhou (350–1&nbsp;200&nbsp;Kč), protože u&nbsp;natáčení je
        Ondřej a&nbsp;jeho hodina práce stojí 2&nbsp;000&nbsp;Kč.
      </>
    ),
  },
  {
    t: "Hotový díl za 6 990 Kč",
    b: (
      <>
        Ondřejova cena z&nbsp;jeho webu, ať všude platí jedna. Za podobné bere Bridge Pod 6&nbsp;000&nbsp;Kč (natáčení, postprodukce, 3&nbsp;reels),
        Pražský Podcast 8&nbsp;900&nbsp;Kč a&nbsp;Forendors 10&nbsp;878&nbsp;Kč s&nbsp;DPH.
      </>
    ),
  },
  {
    t: "Pravidelně za 23 960 Kč (5 990 Kč za díl)",
    b: (
      <>
        Sleva 14&nbsp;% jako u&nbsp;konkurence (Forendors −15&nbsp;% za 4&nbsp;hodiny, Bridge Pod −16&nbsp;% za 10&nbsp;hodin). Pravidelný pořad studio
        naplní, o&nbsp;což Markétě jde: &bdquo;potřebuju, aby tu někdo byl&ldquo;.
      </>
    ),
  },
];

type Podcast = { nazev: string; kdo: string; stav: string; o: string; href: string; cta: string; img: string; alt: string; logo: "s" | string };
const PODCASTY: Podcast[] = [
  {
    nazev: "Šimrání",
    kdo: "Markéta Fáberová",
    stav: "Vychází každý týden",
    o: "Otevřené rozhovory o intimitě, vztazích a sexualitě. Běží od července 2021.",
    href: FORENDORS,
    cta: "Poslouchat na Forendors",
    img: "/studio/podcasty/simrani-studio.jpg",
    alt: "Markéta Fáberová u mikrofonu ve studiu v Myslíkově",
    logo: "s",
  },
  {
    nazev: "Hodně Někde",
    kdo: "Zuzana Dobšíčková",
    stav: "Běží od dubna 2026",
    o: "Podcast o životě s ADHD. Rozhovory s hosty i kamarádkou Ančí, přes 25 epizod.",
    href: "https://www.youtube.com/@hodnenekde_podcast",
    cta: "Sledovat na YouTube",
    img: "/studio/podcasty/hodne-nekde-studio.jpg",
    alt: "Zuzana Dobšíčková, autorka podcastu Hodně Někde, ve studiu v Myslíkově",
    logo: "/studio/podcasty/hodne-nekde-logo.png",
  },
];

const FAQ: { q: string; a: ReactNode }[] = [
  { q: "Kolik lidí se do studia vejde?", a: <>Natáčí se v&nbsp;jednom, ve dvou i&nbsp;ve třech lidech.</> },
  { q: "Točíte i video?", a: <>Ano, audio i&nbsp;video. <Ph>počet kamer a&nbsp;rozlišení</Ph></> },
  { q: "Musím rozumět technice?", a: <>Nemusíte. O&nbsp;obraz a&nbsp;zvuk se postará Ondřej.</> },
  { q: "Jak dostanu záznam?", a: <Ph>disk, odkaz ke stažení, do kdy</Ph> },
  { q: "Jak dlouho dopředu rezervovat?", a: <Ph>doplnit</Ph> },
  { q: "Dá se u studia zaparkovat?", a: <>Ulice v&nbsp;centru jsou v&nbsp;zónách placeného stání. Nejbližší veřejné garáže jsou na Karlově náměstí (Central Parking Prague), 3–5 minut pěšky. <Ph>cena a&nbsp;otevírací doba</Ph></> },
];

export default function StudioPage() {
  return (
    <>
      <header className="sticky top-0 z-50 bg-[var(--deep)]/90 backdrop-blur-lg border-b border-[var(--gold-06)]">
        <div className="max-w-[1280px] mx-auto flex items-center gap-3 md:gap-4 px-5 md:px-12 py-4">
          <Link href="/" className="font-headline text-[20px] md:text-[22px] text-[var(--cream)]" style={WONK}>
            Šimrání
          </Link>
          <span className="text-[var(--cream-35)]">/</span>
          <span className="text-[13px] tracking-[1px] text-[var(--gold)]">studio</span>
          <nav className="ml-auto hidden md:flex items-center gap-7 text-[13px] text-[var(--cream-60)]">
            <a href="#studio" className="hover:text-[var(--gold)] transition-colors">Studio</a>
            <a href="#cenik" className="hover:text-[var(--gold)] transition-colors">Ceník</a>
            <a href="#kde" className="hover:text-[var(--gold)] transition-colors">Kde</a>
          </nav>
          <a
            href={MAILTO}
            className="ml-auto md:ml-4 shrink-0 px-4 md:px-5 py-2 rounded-full border border-[var(--gold)] text-[var(--gold)] text-[12px] md:text-[13px] font-medium tracking-[1px] hover:bg-[var(--gold)] hover:text-[var(--deep)] transition-all"
          >
            Poptat termín
          </a>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-40 right-[-10%] h-[620px] w-[620px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(197,155,104,0.12) 0%, rgba(197,155,104,0) 70%)" }}
          aria-hidden
        />

        {/* Hero: smyčka 16 s ze studia přes celou šířku, bez zvuku a bez tlačítka Přehrát (HeroVideo.tsx) */}
        <section className="relative min-h-[86svh] md:min-h-[92vh] flex items-end overflow-hidden border-b border-[var(--gold-10)] bg-[var(--deep)]">
          <HeroVideo />
          <div className="absolute inset-0 bg-[var(--deep)]/35" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 h-[78%] md:hidden" style={{ background: "linear-gradient(to top, rgba(26,10,20,0.96) 0%, rgba(26,10,20,0.8) 55%, rgba(26,10,20,0) 100%)" }} aria-hidden />
          <div
            className="absolute inset-0"
            style={{ background: "radial-gradient(130% 90% at 0% 100%, rgba(26,10,20,0.94) 0%, rgba(26,10,20,0.7) 40%, rgba(26,10,20,0) 78%)" }}
            aria-hidden
          />
          <NaVzduchu className="absolute top-8 left-5 md:top-12 md:left-12 -rotate-[3deg]" />
          <div className="relative w-full max-w-[1280px] mx-auto px-5 md:px-12 pb-10 md:pb-20">
            <div className="flex max-w-[760px] flex-col gap-5 md:gap-6">
              <div className={kicker}>Podcastové studio · Myslíkova, Praha</div>
              <h1 className="font-headline font-normal text-[42px] md:text-[84px] leading-[1.0] text-[var(--cream)] m-0" style={WONK}>
                Natočte podcast tam, kde vzniká Šimrání
              </h1>
              <p className="font-headline text-[22px] md:text-[28px] leading-[1.3] m-0" style={WONK}>
                <span className="text-[var(--cream-60)]">Vy se soustředíte na rozhovor. </span>
                <span className="font-semibold text-[var(--gold)]">Zbytek pohlídá Ondřej.</span>
              </p>
              <p className="m-0 max-w-[540px] text-[16px] md:text-[17px] leading-[1.6] text-[var(--cream-60)]">
                Studio v&nbsp;centru Prahy pro audio i&nbsp;video, pro jednoho až tři lidi. Ondřej natočí obraz i&nbsp;zvuk a&nbsp;když chcete, díl
                rovnou sestříhá.
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-2">
                <a href={MAILTO} className={btnPrimary}>
                  Poptat termín <span aria-hidden>&rarr;</span>
                </a>
                <a href="#studio" className={`${btnSecondary} bg-[var(--deep)]/40 backdrop-blur-sm`}>
                  Prohlédnout studio
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Studio v kostce */}
        <AnimatedSection>
          <section id="studio" className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 flex flex-col gap-8 md:gap-10 scroll-mt-24">
            <div className="flex flex-col gap-3">
              <div className={kicker}>Studio</div>
              <h2 className={h2} style={WONK}>Studio v kostce</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-px bg-[var(--gold-10)] rounded-[4px] overflow-hidden">
              {FAKTA.map((f) => (
                <div key={f.l} className="bg-[var(--deep)] p-5 md:p-6 flex flex-col gap-2">
                  <span className="text-[11px] tracking-[2px] uppercase text-[var(--cream-35)]">{f.l}</span>
                  <span className="font-headline text-[20px] md:text-[22px] leading-[1.2] text-[var(--cream)]" style={WONK}>{f.v}</span>
                </div>
              ))}
            </div>
            {/* Dočasně snímky z videí natočených ve studiu (Hodně Někde E26, Šimrání 256), nahradit fotkami */}
            <div className="grid grid-cols-3 gap-3 md:gap-5">
              {FOTKY.map((f) => (
                <div key={f.src} className="relative aspect-square md:aspect-[4/3] overflow-hidden rounded-[4px] bg-[var(--wine-bg)]">
                  <Image src={f.src} alt={f.alt} fill sizes="(min-width: 768px) 400px, 33vw" className="object-cover" style={{ objectPosition: f.pos }} />
                </div>
              ))}
            </div>
          </section>
        </AnimatedSection>

        {/* Nastavení studia a barevná nálada (snímky z dílů natočených ve studiu) */}
        <AnimatedSection>
          <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 flex flex-col gap-8 md:gap-10">
            <div className="flex flex-col gap-3 max-w-[760px]">
              <div className={kicker}>Nastavení</div>
              <h2 className={h2} style={WONK}>Studio se přizpůsobí vašemu pořadu</h2>
              <p className="font-headline text-[20px] md:text-[24px] leading-[1.35] m-0" style={WONK}>
                <span className="text-[var(--cream-60)]">Jiný formát, jiné nastavení. </span>
                <span className="font-semibold text-[var(--gold)]">Pořád stejné studio.</span>
              </p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
              {NASTAVENI.map((n) => (
                <figure key={n.t} className="m-0 flex flex-col gap-3">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-[var(--wine-bg)]">
                    <Image src={n.img} alt={n.alt} fill sizes="(min-width: 1024px) 300px, 50vw" className="object-cover transition-transform duration-500 hover:scale-[1.03]" />
                  </div>
                  <figcaption className="flex flex-col gap-1">
                    <span className="font-headline text-[19px] md:text-[22px] leading-[1.2] text-[var(--cream)]" style={WONK}>{n.t}</span>
                    <span className="text-[13px] md:text-[14px] leading-[1.5] text-[var(--cream-60)]">{n.b}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="flex flex-col gap-4 border-t border-[var(--gold-10)] pt-8">
              <div className="flex flex-col gap-2 max-w-[640px]">
                <h3 className="font-headline font-normal text-[24px] md:text-[30px] leading-[1.15] text-[var(--cream)] m-0" style={WONK}>Barevná nálada</h3>
                <p className="m-0 text-[15px] leading-[1.6] text-[var(--cream-60)]">
                  Světelné lišty za vámi svítí červeně, modře, růžově, oranžově i&nbsp;fialově. Barvu sladíme s&nbsp;tónem vašeho pořadu.
                </p>
              </div>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-5 px-5 md:mx-0 md:px-0 md:grid md:grid-cols-5">
                {NALADA.map((n) => (
                  <figure key={n.t} className="m-0 shrink-0 w-[46%] sm:w-[30%] md:w-auto flex flex-col gap-2">
                    <div className="relative aspect-video overflow-hidden rounded-[4px] bg-[var(--wine-bg)]">
                      <Image src={n.img} alt={`Studio v ${n.t.toLowerCase()} světle`} fill sizes="(min-width: 768px) 230px, 46vw" className="object-cover" />
                    </div>
                    <figcaption className="text-[12px] tracking-[2px] uppercase text-[var(--cream-60)]">{n.t}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Proč tady */}
        <AnimatedSection>
          <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 md:gap-20">
            <div className="flex flex-col gap-4 md:sticky md:top-28 self-start">
              <div className={kicker}>Proč u nás</div>
              <h2 className={h2} style={WONK}>Tady se lidé rozmluví</h2>
              <p className="font-headline text-[20px] md:text-[24px] leading-[1.35] m-0" style={WONK}>
                <span className="text-[var(--cream-60)]">Točí se tu Šimrání. </span>
                <span className="font-semibold text-[var(--gold)]">Citlivá témata tu nikoho nezaskočí.</span>
              </p>
            </div>
            <div className="flex flex-col">
              {PROC.map((p) => (
                <div key={p.t} className="flex flex-col gap-2 border-t border-[var(--gold-10)] py-6 md:py-8">
                  <h3 className="font-headline font-normal text-[24px] md:text-[30px] leading-[1.15] text-[var(--cream)] m-0" style={WONK}>{p.t}</h3>
                  <p className="m-0 text-[15px] md:text-[17px] leading-[1.65] text-[var(--cream-60)]">{p.b}</p>
                </div>
              ))}
            </div>
          </section>
        </AnimatedSection>

        {/* Jak to probíhá */}
        <AnimatedSection>
          <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 flex flex-col gap-8 md:gap-10">
            <div className="flex flex-col gap-3">
              <div className={kicker}>Jak to probíhá</div>
              <h2 className={h2} style={WONK}>Od zprávy po hotový díl</h2>
            </div>
            <ol className="m-0 p-0 list-none grid md:grid-cols-3 gap-4 md:gap-6">
              {KROKY.map((k, i) => (
                <li key={k.t} className={`${karta} p-6 md:p-8 flex flex-col gap-3 ${i === 1 ? "md:translate-y-8" : ""}`}>
                  <span className="font-headline text-[44px] md:text-[56px] leading-none text-[var(--gold)]" style={WONK}>{i + 1}</span>
                  <h3 className="font-headline font-normal text-[22px] md:text-[26px] leading-[1.2] text-[var(--cream)] m-0" style={WONK}>{k.t}</h3>
                  <p className="m-0 text-[15px] leading-[1.6] text-[var(--cream-60)]">{k.b}</p>
                </li>
              ))}
            </ol>
          </section>
        </AnimatedSection>

        {/* Ceník */}
        <AnimatedSection>
          <section id="cenik" className="relative max-w-[1280px] mx-auto px-5 md:px-12 pt-4 md:pt-12 pb-20 md:pb-28 flex flex-col gap-8 md:gap-10 scroll-mt-24">
            <div className="flex flex-col gap-3">
              <div className={kicker}>Ceník</div>
              <h2 className={h2} style={WONK}>Kolik to stojí</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4 md:gap-6">
              {CENIK.map((c) => (
                <div
                  key={c.t}
                  className={`rounded-[4px] p-6 md:p-8 flex flex-col gap-4 ${
                    c.hl ? "bg-[var(--wine)] border border-[var(--gold-25)] shadow-[0_16px_48px_rgba(74,25,66,0.45)]" : karta
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-headline font-normal text-[22px] md:text-[26px] text-[var(--cream)] m-0" style={WONK}>{c.t}</h3>
                    <Navrh />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline text-[40px] md:text-[48px] leading-none text-[var(--cream)] tabular-nums" style={WONK}>{c.cena}</span>
                      <span className="text-[13px] text-[var(--cream-60)]">{c.c}</span>
                    </div>
                    {c.pod && <span className="text-[13px] text-[var(--gold)]">{c.pod}</span>}
                  </div>
                  <ul className="m-0 p-0 list-none flex flex-col gap-2 border-t border-[var(--gold-10)] pt-4">
                    {c.body.map((b) => (
                      <li key={b} className="grid grid-cols-[16px_minmax(0,1fr)] gap-2 text-[15px] leading-[1.45] text-[var(--cream-60)]">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="mt-[3px] h-4 w-4 text-[var(--gold)]" aria-hidden>
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <a href={MAILTO} className="mt-auto pt-2 text-[14px] font-semibold text-[var(--gold)] hover:text-[var(--cream)] transition-colors">
                    Poptat termín &rarr;
                  </a>
                </div>
              ))}
            </div>
            <p className="m-0 text-[13px] text-[var(--cream-35)]">
              Konečné ceny <Ph>plátce DPH? ověřit</Ph> · <Ph>kolik minut na přípravu je v&nbsp;hodině</Ph>
            </p>

            {/* NÁVRH: odůvodnění cen pro Markétu a Ondřeje, před spuštěním smazat */}
            <div className="rounded-[4px] border border-dashed border-[var(--gold-25)] p-5 md:p-8 flex flex-col gap-6">
              <div className="flex flex-col gap-3 max-w-[760px]">
                <div className="flex flex-wrap items-center gap-3">
                  <Navrh />
                  <span className={kicker}>Interní, před spuštěním smazat</span>
                </div>
                <h3 className="font-headline font-normal text-[24px] md:text-[32px] leading-[1.15] text-[var(--cream)] m-0" style={WONK}>
                  Proč tyhle ceny
                </h3>
                <p className="m-0 text-[14px] md:text-[15px] leading-[1.6] text-[var(--cream-60)]">
                  Návrh z&nbsp;prvních, neúplných informací. Neznáme nájem, techniku, velikost studia ani to, kolik času Ondřej na natáčení
                  skutečně stráví, takže čísla nemusí sedět. Jsou to první odhady, od kterých se dá odpíchnout. Srovnání s&nbsp;konkurencí je
                  dole na stránce.
                </p>
              </div>
              <div className="grid md:grid-cols-3 gap-6 md:gap-8">
                {PROC_CENY.map((x) => (
                  <div key={x.t} className="flex flex-col gap-2 border-t border-[var(--gold-10)] pt-4">
                    <h4 className="font-headline font-normal text-[19px] md:text-[21px] leading-[1.25] text-[var(--cream)] m-0" style={WONK}>{x.t}</h4>
                    <p className="m-0 text-[14px] leading-[1.6] text-[var(--cream-60)]">{x.b}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Ondřej */}
        <AnimatedSection>
          <section id="ondrej" className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-8 md:gap-16 items-center scroll-mt-24">
            <PhMedia typ="Portrét" popis="Ondřej u kamery nebo u mixu, světlo ze studia" className="aspect-[4/5] max-w-[440px] w-full" />
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <div className={kicker}>Kdo se o studio stará</div>
                <h2 className={h2} style={WONK}>
                  {ONDREJ.jmeno}
                </h2>
                <p className="m-0 text-[16px] md:text-[17px] leading-[1.55] text-[var(--cream-60)]">
                  Zvukař, kameraman a&nbsp;střihač. Studio navrhl a&nbsp;od roku 2020 má za sebou přes 2&nbsp;000 epizod.
                </p>
              </div>
              <Citace
                text="můj zlatý zvukař se svatozáří a trpělivostí"
                kdo="Markéta Fáberová o Ondřejovi"
                odkaz="https://www.forendors.cz/p/887677683935354464"
                kotva="popis dílu 208"
              />
              <p className="m-0 text-[15px] md:text-[16px] leading-[1.6] text-[var(--cream-60)]">
                Kromě Šimrání pracoval třeba na podcastech Insider, Elektromentor nebo &bdquo;Pravda neexistuje?&ldquo;
              </p>
              <div className="flex flex-col gap-2 text-[15px]">
                <div className="flex items-center gap-3">
                  <span className="w-20 text-[12px] tracking-[2px] uppercase text-[var(--cream-35)]">Telefon</span>
                  {ONDREJ.tel ? <a href={TEL} className="text-[var(--cream)] hover:text-[var(--gold)]">{ONDREJ.tel}</a> : <Ph>telefon</Ph>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-20 text-[12px] tracking-[2px] uppercase text-[var(--cream-35)]">E-mail</span>
                  {ONDREJ.email ? <a href={MAILTO} className="text-[var(--cream)] hover:text-[var(--gold)]">{ONDREJ.email}</a> : <Ph>e-mail</Ph>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-20 text-[12px] tracking-[2px] uppercase text-[var(--cream-35)]">Web</span>
                  <a href={ONDREJ.web} target="_blank" rel="noopener noreferrer" className="text-[var(--cream)] hover:text-[var(--gold)]">markus-zeman.cz</a>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <a href={MAILTO} className={btnPrimary}>Napsat Ondřejovi <span aria-hidden>&rarr;</span></a>
                <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={btnSecondary}>WhatsApp</a>
                <a href={TEL} className={btnSecondary}>Zavolat</a>
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Co tu vzniká */}
        <AnimatedSection>
          <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 flex flex-col gap-8 md:gap-10">
            <div className="flex flex-col gap-3">
              <div className={kicker}>Co tu vzniká</div>
              <h2 className={h2} style={WONK}>Podcasty z&nbsp;tohohle studia</h2>
            </div>
            <div className="flex md:grid md:grid-cols-3 gap-4 md:gap-6 overflow-x-auto scrollbar-hide -mx-5 px-5 md:mx-0 md:px-0 snap-x snap-mandatory">
              {PODCASTY.map((p) => (
                <div key={p.nazev} className={`${karta} shrink-0 w-[82%] sm:w-[60%] md:w-auto snap-start overflow-hidden flex flex-col`}>
                  <a href={p.href} target="_blank" rel="noopener noreferrer" className="group relative block aspect-video overflow-hidden bg-[var(--deep)]">
                    <Image
                      src={p.img}
                      alt={p.alt}
                      width={1280}
                      height={720}
                      sizes="(min-width: 768px) 400px, 82vw"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-3 left-3 flex h-14 w-14 items-center justify-center overflow-hidden rounded-[10px] bg-[var(--deep)] shadow-[0_8px_24px_rgba(26,10,20,0.55)] ring-1 ring-[var(--gold-25)]">
                      {p.logo === "s" ? (
                        <LogoS className="h-9 w-9" />
                      ) : (
                        <Image src={p.logo} alt={`Logo ${p.nazev}`} width={112} height={112} className="h-full w-full object-cover" />
                      )}
                    </span>
                  </a>
                  <div className="p-5 md:p-6 flex flex-col gap-2 flex-1">
                    <span className="self-start rounded-full border border-[var(--gold-25)] px-3 py-1 text-[10px] font-semibold tracking-[2px] uppercase text-[var(--gold)]">
                      {p.stav}
                    </span>
                    <h3 className="font-headline font-normal text-[24px] text-[var(--cream)] m-0" style={WONK}>{p.nazev}</h3>
                    <span className="text-[13px] text-[var(--cream-60)]">{p.kdo}</span>
                    <p className="m-0 text-[14px] leading-[1.55] text-[var(--cream-60)]">{p.o}</p>
                    <a href={p.href} target="_blank" rel="noopener noreferrer" className="mt-auto pt-3 text-[14px] font-semibold text-[var(--gold)] hover:text-[var(--cream)] transition-colors">
                      {p.cta} &rarr;
                    </a>
                  </div>
                </div>
              ))}
              {/* Třetí místo patří zákazníkovi */}
              <a
                href={MAILTO}
                className="group shrink-0 w-[82%] sm:w-[60%] md:w-auto snap-start overflow-hidden flex flex-col rounded-[4px] border border-dashed border-[var(--gold-25)] hover:border-[var(--gold)] transition-colors"
              >
                <div
                  className="relative aspect-video flex items-center justify-center bg-[var(--wine-bg)]"
                  style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(197,155,104,0.06) 0 1px, transparent 1px 14px)" }}
                >
                  <span className="font-headline italic text-[40px] md:text-[48px] text-[var(--gold)] transition-transform duration-500 group-hover:scale-[1.04]" style={WONK}>
                    Váš podcast
                  </span>
                  <NaVzduchuStatic />
                </div>
                <div className="p-5 md:p-6 flex flex-col gap-2 flex-1">
                  <span className="self-start rounded-full border border-dashed border-[var(--gold-25)] px-3 py-1 text-[10px] font-semibold tracking-[2px] uppercase text-[var(--cream-60)]">
                    Volné místo
                  </span>
                  <h3 className="font-headline font-normal text-[24px] text-[var(--cream)] m-0" style={WONK}>Tady může být váš podcast</h3>
                  <p className="m-0 text-[14px] leading-[1.55] text-[var(--cream-60)]">Natočte ho tady, i&nbsp;s&nbsp;Ondřejem u&nbsp;techniky.</p>
                  <span className="mt-auto pt-3 text-[14px] font-semibold text-[var(--gold)] group-hover:text-[var(--cream)] transition-colors">
                    Poptat studio &rarr;
                  </span>
                </div>
              </a>
            </div>
          </section>
        </AnimatedSection>

        {/* Kde */}
        <AnimatedSection>
          <section id="kde" className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-8 md:gap-14 scroll-mt-24">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                <div className={kicker}>Kde nás najdete</div>
                <h2 className={h2} style={WONK}>Myslíkova, kousek od Karláku</h2>
              </div>
              <MapaStudia />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPA_DOTAZ)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start text-[14px] font-semibold text-[var(--gold)] hover:text-[var(--cream)] transition-colors"
              >
                Otevřít v&nbsp;Google Mapách &rarr;
              </a>
              <div className="flex flex-col gap-1 text-[15px] text-[var(--cream-60)]">
                <span className="text-[var(--cream)]">
                  Myslíkova <Ph>číslo</Ph>, Praha <Ph>1 / 2</Ph>
                </span>
                <span><Ph>jak najít vchod, patro, zvonek</Ph></span>
              </div>
            </div>
            <div className="flex flex-col gap-6 md:pt-24">
              <div className={`${karta} p-6 md:p-8 flex flex-col gap-5`}>
                <div className="flex flex-col gap-2">
                  <div className={kicker}>Jak se k&nbsp;nám dostanete</div>
                  <h3 className="font-headline font-normal text-[22px] md:text-[26px] leading-[1.2] text-[var(--cream)] m-0" style={WONK}>
                    Tramvaj staví přímo v&nbsp;Myslíkově
                  </h3>
                </div>
                <ul className="m-0 p-0 list-none flex flex-col gap-3.5">
                  {DOSTUPNOST.map((d) => (
                    <li key={`${d.typ}-${d.nazev}`} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-3">
                      <ZnackaDopravy typ={d.typ} />
                      <span className="flex flex-col leading-tight">
                        <span className="text-[15px] text-[var(--cream)]">{d.nazev}</span>
                        <span className="text-[12px] text-[var(--cream-60)]">{d.linky}</span>
                      </span>
                      <span className="text-[13px] text-[var(--gold)] tabular-nums whitespace-nowrap">{d.pesky}</span>
                    </li>
                  ))}
                </ul>
                <p className="m-0 text-[12px] leading-[1.5] text-[var(--cream-35)]">
                  Pěšky orientačně podle toho, kde v&nbsp;Myslíkově studio je. Linky podle PID k&nbsp;1.&nbsp;12.&nbsp;2026. <Ph>ceny a&nbsp;otevírací doba garáží</Ph>
                </p>
              </div>
              <div className={`${karta} p-6 md:p-8`}>
                <Citace
                  text="Výhled je tady spíše horší, ale já koukám do kamery."
                  kdo="Markéta Fáberová, Seznamovací jeskyňka /06"
                  odkaz="https://youtu.be/64uezscqYpg?t=2852"
                  kotva="[47:32]"
                />
              </div>
              <div className={`${karta} p-6 md:p-8 flex flex-col gap-3`}>
                <div className={kicker}>Hned vedle</div>
                <h3 className="font-headline font-normal text-[22px] md:text-[24px] leading-[1.2] text-[var(--cream)] m-0" style={WONK}>
                  Místnost na terapie a&nbsp;konzultace
                </h3>
                <p className="m-0 text-[14px] md:text-[15px] leading-[1.6] text-[var(--cream-60)]">
                  Klidná místnost, kde terapie dělá Markétin manžel Marcel. Když je volná, můžete ji mít vy. <Ph>podmínky a&nbsp;cena</Ph>
                </p>
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Časté otázky */}
        <AnimatedSection>
          <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-8 md:gap-16">
            <div className="flex flex-col gap-3">
              <div className={kicker}>Časté otázky</div>
              <h2 className={h2} style={WONK}>Než napíšete</h2>
            </div>
            <div className="flex flex-col">
              {FAQ.map((f) => (
                <details key={f.q} className="group border-t border-[var(--gold-10)] py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-headline text-[19px] md:text-[22px] text-[var(--cream)] [&::-webkit-details-marker]:hidden" style={WONK}>
                    {f.q}
                    <span className="text-[var(--gold)] transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <div className="pt-3 text-[15px] leading-[1.6] text-[var(--cream-60)]">{f.a}</div>
                </details>
              ))}
            </div>
          </section>
        </AnimatedSection>

        {/* Závěrečná výzva */}
        <AnimatedSection>
          <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-24 md:pb-32">
            <div className="relative overflow-hidden rounded-[4px] bg-[var(--wine)] px-6 py-12 md:px-16 md:py-20 flex flex-col md:flex-row md:items-end md:justify-between gap-8">
              <div
                className="pointer-events-none absolute -bottom-40 -left-20 h-[420px] w-[420px] rounded-full"
                style={{ background: "radial-gradient(circle, rgba(232,180,216,0.18) 0%, rgba(232,180,216,0) 70%)" }}
                aria-hidden
              />
              <div className="relative flex flex-col gap-4 max-w-[640px]">
                <h2 className={h2} style={WONK}>Kdy chcete točit?</h2>
                <p className="m-0 text-[16px] md:text-[18px] leading-[1.6] text-[var(--cream-60)]">
                  Stačí termín a&nbsp;počet lidí. Ondřej se ozve <Ph>do kdy</Ph>.
                </p>
              </div>
              <a href={MAILTO} className={`relative ${btnPrimary}`}>
                Poptat termín <span aria-hidden>&rarr;</span>
              </a>
            </div>
          </section>
        </AnimatedSection>

        {/* Interní podklad: před spuštěním smazat tenhle řádek a soubory Konkurence.tsx, studia-data.ts, public/studio/konkurence */}
        <Konkurence />
      </main>

      {/* Mobil: výzva vždy po ruce */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-50 border-t border-[var(--gold-10)] bg-[var(--deep)]/95 backdrop-blur-lg px-4 py-3 flex gap-3">
        <a href={MAILTO} className="flex-1 inline-flex items-center justify-center rounded-full bg-[var(--gold)] py-3.5 text-[15px] font-semibold text-[var(--deep)]">
          Poptat termín
        </a>
        <a href={TEL} aria-label="Zavolat Ondřejovi" className="inline-flex w-[52px] items-center justify-center rounded-full border border-[var(--gold-25)] text-[var(--gold)]">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </a>
      </div>
      <div className="pb-[76px] md:pb-0">
        <Footer />
      </div>
    </>
  );
}
