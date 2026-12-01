import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { AnimatedSection } from "@/components/AnimatedSection";
import { NaVzduchu } from "./NaVzduchu";
import { Konkurence } from "./Konkurence";

/* DRAFT od 1. 12. 2026: promo Šimracího studia v Myslíkově, které Markéta pronajímá i s Ondřejem.
   Zatím nikde neprolinkované, noindex, mimo sitemapu. Hranaté závorky = placeholdery k doplnění.
   Fakta o studiu z dílů: Seznamovací jeskyňka /06 [46:51]–[48:02], Infojeskyňka 29. 10. 2026 [00:21], díl 256 [04:16]. */

const ONDREJ = {
  jmeno: "Ondřej",
  prijmeni: "[příjmení]",
  tel: "", // [doplnit, např. +420 …]
  email: "", // [doplnit]
};
const FORENDORS = "https://www.forendors.cz/simrani.cz";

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

const PROC = [
  {
    t: "Klid uprostřed Prahy",
    b: (
      <>
        Okna do vnitrobloku, a&nbsp;přitom v&nbsp;samém centru. Metro i&nbsp;tramvaj za rohem, kolem Mánes, náplavka a&nbsp;Národní divadlo.
      </>
    ),
  },
  {
    t: "Ondřej u techniky",
    b: (
      <>
        Točí a&nbsp;stříhá Šimrání, takže ví, jak má rozhovor vypadat i&nbsp;znít. <Ph>co přesně je v&nbsp;ceně</Ph>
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

const CENIK = [
  { t: "Natáčení", c: "Kč / hodina", b: "Studio, Ondřej u techniky, surový záznam zvuku i obrazu", hl: false },
  { t: "Natáčení a střih", c: "Kč / hodina", b: "Hotový díl: střih, zvuk, vaše intro a outro", hl: true },
  { t: "Pravidelně", c: "Kč / balíček", b: "Pro pořady, které točí každý týden nebo každých 14 dní", hl: false },
];

const PODCASTY = [
  { nazev: "Šimrání", kdo: "Markéta Fáberová", o: "Otevřené rozhovory o intimitě, vztazích a sexualitě", href: FORENDORS, cta: "Poslouchat na Forendors" },
  { nazev: null, kdo: null, o: null, href: null, cta: null },
  { nazev: null, kdo: null, o: null, href: null, cta: null },
];

const FAQ: { q: string; a: ReactNode }[] = [
  { q: "Kolik lidí se do studia vejde?", a: <>Natáčí se v&nbsp;jednom, ve dvou i&nbsp;ve třech lidech.</> },
  { q: "Točíte i video?", a: <>Ano, audio i&nbsp;video. <Ph>počet kamer a&nbsp;rozlišení</Ph></> },
  { q: "Musím rozumět technice?", a: <>Nemusíte. O&nbsp;obraz a&nbsp;zvuk se postará Ondřej.</> },
  { q: "Jak dostanu záznam?", a: <Ph>disk, odkaz ke stažení, do kdy</Ph> },
  { q: "Jak dlouho dopředu rezervovat?", a: <Ph>doplnit</Ph> },
  { q: "Dá se u studia zaparkovat?", a: <Ph>doplnit</Ph> },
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

        {/* Hero */}
        <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pt-8 md:pt-20 pb-16 md:pb-28 grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-10 md:gap-16 items-center">
          <div className="flex flex-col gap-5 md:gap-6">
            <div className={kicker}>Podcastové studio · Myslíkova, Praha</div>
            <h1 className="font-headline font-normal text-[42px] md:text-[76px] leading-[1.0] text-[var(--cream)] m-0" style={WONK}>
              Natočte podcast tam, kde vzniká Šimrání
            </h1>
            <p className="font-headline text-[22px] md:text-[28px] leading-[1.3] m-0" style={WONK}>
              <span className="text-[var(--cream-60)]">Vy se soustředíte na rozhovor. </span>
              <span className="font-semibold text-[var(--gold)]">Zbytek pohlídá Ondřej.</span>
            </p>
            <p className="m-0 max-w-[520px] text-[16px] md:text-[17px] leading-[1.6] text-[var(--cream-60)]">
              Studio v&nbsp;centru Prahy pro audio i&nbsp;video, pro jednoho až tři lidi. Ondřej natočí obraz i&nbsp;zvuk a&nbsp;když chcete, díl
              rovnou sestříhá.
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 pt-2">
              <a href={MAILTO} className={btnPrimary}>
                Poptat termín <span aria-hidden>&rarr;</span>
              </a>
              <a href="#studio" className={btnSecondary}>
                Prohlédnout studio
              </a>
            </div>
          </div>

          <div className="relative">
            <PhMedia
              typ="Slideshow"
              popis="6–8 fotek studia: stůl s mikrofony, pohled z kamery, světlo, Ondřej u techniky, Markéta s hostem při natáčení"
              className="aspect-[4/5] md:aspect-[5/6]"
            >
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[12px] text-[var(--cream-35)]">
                <span className="tabular-nums">1 / 6</span>
                <span className="flex gap-2" aria-hidden>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--gold-25)]">&larr;</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--gold-25)]">&rarr;</span>
                </span>
              </div>
            </PhMedia>
            <NaVzduchu className="absolute -top-4 left-4 md:-top-5 md:-left-5 -rotate-[3deg]" />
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
            <div className="grid grid-cols-3 gap-3 md:gap-5">
              <PhMedia typ="Foto" popis="detail mikrofonů na stole" className="aspect-square md:aspect-[4/3]" />
              <PhMedia typ="Foto" popis="záběr z kamery na dva lidi" className="aspect-square md:aspect-[4/3]" />
              <PhMedia typ="Foto" popis="zázemí, kde hosté čekají" className="aspect-square md:aspect-[4/3]" />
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
                    {c.hl && <span className="rounded-full bg-[var(--gold)] px-3 py-1 text-[10px] font-semibold tracking-[2px] uppercase text-[var(--deep)]">Nejčastější</span>}
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline text-[34px] md:text-[40px] leading-none text-[var(--cream)]" style={WONK}><Ph>cena</Ph></span>
                    <span className="text-[13px] text-[var(--cream-60)]">{c.c}</span>
                  </div>
                  <p className="m-0 text-[15px] leading-[1.6] text-[var(--cream-60)]">{c.b}</p>
                  <a href={MAILTO} className="mt-auto pt-2 text-[14px] font-semibold text-[var(--gold)] hover:text-[var(--cream)] transition-colors">
                    Poptat termín &rarr;
                  </a>
                </div>
              ))}
            </div>
            <p className="m-0 text-[13px] text-[var(--cream-35)]">
              <Ph>Ceny konečné, nebo bez DPH</Ph> · <Ph>kolik minut na přípravu je v&nbsp;hodině</Ph>
            </p>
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
                  {ONDREJ.jmeno} <Ph>{ONDREJ.prijmeni.replace(/[[\]]/g, "")}</Ph>
                </h2>
                <p className="m-0 text-[16px] md:text-[17px] text-[var(--cream-60)]">Kameraman a&nbsp;střihač podcastu Šimrání</p>
              </div>
              <Citace
                text="fantastický trpělivý zvukař"
                kdo="Markéta Fáberová o Ondřejovi, Šimrání 208"
                odkaz="https://youtu.be/b0_NdthmGEA?t=36"
                kotva="[00:36]"
              />
              <p className="m-0 text-[15px] md:text-[16px] leading-[1.6] text-[var(--cream-60)]">
                <Ph>2–3 věty o Ondřejovi: kolik dílů natočil, co umí navíc (střih, reels, livestream)</Ph>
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
              {PODCASTY.map((p, i) => (
                <div key={i} className={`${karta} shrink-0 w-[82%] sm:w-[60%] md:w-auto snap-start overflow-hidden flex flex-col`}>
                  <PhMedia typ="Náhled" popis={p.nazev ? "náhled videa dílu natočeného ve studiu" : "náhled dílu"} className="aspect-video rounded-none border-0 border-b" />
                  <div className="p-5 md:p-6 flex flex-col gap-2 flex-1">
                    <h3 className="font-headline font-normal text-[24px] text-[var(--cream)] m-0" style={WONK}>{p.nazev ?? <Ph>název podcastu</Ph>}</h3>
                    <span className="text-[13px] text-[var(--cream-60)]">{p.kdo ?? <Ph>kdo ho točí</Ph>}</span>
                    <p className="m-0 text-[14px] leading-[1.55] text-[var(--cream-60)]">{p.o ?? <Ph>o čem je, jednou větou</Ph>}</p>
                    {p.href ? (
                      <a href={p.href} target="_blank" rel="noopener noreferrer" className="mt-auto pt-3 text-[14px] font-semibold text-[var(--gold)] hover:text-[var(--cream)] transition-colors">
                        {p.cta} &rarr;
                      </a>
                    ) : (
                      <span className="mt-auto pt-3 text-[14px]"><Ph>odkaz na podcast</Ph></span>
                    )}
                  </div>
                </div>
              ))}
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
              <PhMedia typ="Mapa" popis="Mapy.cz nebo Google mapa s&nbsp;bodem studia a&nbsp;zastávkou Karlovo náměstí" className="aspect-[16/10]" />
              <div className="flex flex-col gap-1 text-[15px] text-[var(--cream-60)]">
                <span className="text-[var(--cream)]">
                  Myslíkova <Ph>číslo</Ph>, Praha <Ph>1 / 2</Ph>
                </span>
                <span><Ph>jak najít vchod, patro, zvonek</Ph></span>
              </div>
            </div>
            <div className="flex flex-col gap-6 md:pt-24">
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
