import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { AnimatedSection } from "@/components/AnimatedSection";

/* Dočasná stránka od 30. 11. 2026: Meta zablokovala profily @simrani_podcast na Instagramu, Facebooku a Threads.
   Vede sem lišta na homepage (AnnouncementBarIG) a patička. Po obnovení účtů přepnout na krátké „Jsme zpět“, adresa už koluje. */

const FORENDORS = "https://www.forendors.cz/simrani.cz";
const TITLE = "Instagram a Facebook Šimrání jsou dočasně nedostupné";
const DESC =
  "Profily @simrani_podcast na Instagramu a Facebooku jsou od 29. 11. 2026 dočasně zablokované. Podcast běží dál: všechny díly na Forendors, Spotify, YouTube a Apple Podcasts.";

export const metadata: Metadata = {
  title: `${TITLE} | Šimrání`,
  description: DESC,
  alternates: { canonical: "/ig" },
  openGraph: {
    title: TITLE,
    description: DESC,
    type: "website",
    locale: "cs_CZ",
    siteName: "Šimrání",
    images: [{ url: "/og-ig.png", width: 1200, height: 630, alt: "Instagram a Facebook Šimrání jsou dočasně nedostupné. Podcast běží dál." }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/og-ig.png"] },
};

const WONK = { fontVariationSettings: "'WONK' 1, 'SOFT' 50, 'opsz' 144" };
const kicker = "text-[10px] md:text-[11px] tracking-[3px] uppercase text-[var(--gold)]";
const odkaz = "text-[14px] font-medium text-[var(--gold)] hover:text-[var(--cream)] transition-colors";
// Odkaz uvnitř Markétina dopisu: text zůstává čitelný, odkaz prozradí zlaté podtržení.
const odkazVTextu =
  "text-[var(--cream)] underline decoration-[var(--gold)] decoration-1 underline-offset-[5px] hover:text-[var(--gold)] transition-colors";
const karta = "bg-[var(--wine-bg)] rounded-[4px] border border-[var(--gold-10)]";

function Zamek({ className = "" }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

/* Zamčený profil jako maketa telefonu, přes roh nalepený vzkaz (easter egg). */
function ZamcenyProfil() {
  return (
    <div className="relative w-full max-w-[342px] md:max-w-[300px] mx-auto md:mx-0" aria-hidden>
      <div className="md:rotate-[3deg] rounded-[24px] md:rounded-[40px] bg-[var(--wine-bg)] border border-[var(--gold-25)] px-5 pt-6 pb-0 md:pt-10 overflow-hidden">
        <div className="hidden md:block mx-auto mb-8 h-[5px] w-16 rounded-full bg-[var(--deep)]" />
        <div className="flex items-center justify-center gap-1.5 text-[14px] font-semibold text-[var(--cream-60)]">
          <Zamek className="w-3.5 h-3.5 text-[var(--cream-35)]" />
          simrani_podcast
        </div>
        <div className="mx-auto mt-5 flex h-16 w-16 md:h-[88px] md:w-[88px] items-center justify-center rounded-full bg-[var(--deep)] border border-[var(--gold-25)]">
          <span className="font-headline text-[30px] md:text-[40px] text-[var(--gold)] opacity-40" style={WONK}>Š</span>
        </div>
        <p className="mt-4 mb-5 md:mb-7 text-center text-[13px] text-[var(--cream-60)]">Tento účet je dočasně nedostupný</p>
        <div className="-mx-5 grid grid-cols-3 gap-[3px]">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className={`aspect-square bg-[var(--deep)] ${i > 2 ? "hidden md:block" : ""}`} />
          ))}
        </div>
      </div>
      <div className="absolute -bottom-3 right-2 md:-bottom-4 md:-left-10 md:right-auto -rotate-[5deg] rounded-[2px] bg-[var(--gold)] px-4 py-2.5 shadow-[0_8px_24px_rgba(26,10,20,0.45)]">
        <span className="font-headline italic text-[18px] md:text-[22px] text-[var(--deep)]" style={WONK}>Pšt. Jsme tady&nbsp;↓</span>
      </div>
    </div>
  );
}

const POSLECH = [
  { label: "Spotify", href: "https://open.spotify.com/show/4YtZKf6TsvMbCiuEu2zoUc" },
  { label: "YouTube", href: "https://www.youtube.com/@%C5%A0imr%C3%A1n%C3%ADpodcast" },
  { label: "Apple Podcasts", href: "https://podcasts.apple.com/cz/podcast/%C5%A1imr%C3%A1n%C3%AD/id1579002710" },
];

const NA_WEBU = [
  { label: "Abeceda intimity", href: "/intimita" },
  { label: "Hosté", href: "/host" },
  { label: "Kalendář akcí", href: "/akce" },
];

export default function IgPage() {
  return (
    <>
      <header className="sticky top-0 z-50 bg-[var(--deep)]/90 backdrop-blur-lg border-b border-[var(--gold-06)]">
        <div className="max-w-[1280px] mx-auto flex items-center gap-3 md:gap-4 px-5 md:px-12 py-4">
          <Link href="/" className="font-headline text-[20px] md:text-[22px] text-[var(--cream)]" style={WONK}>
            Šimrání
          </Link>
          <span className="text-[var(--cream-35)]">/</span>
          <span className="text-[13px] tracking-[1px] text-[var(--gold)]">ig</span>
          <a
            href={FORENDORS}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto shrink-0 px-4 md:px-5 py-2 rounded-full border border-[var(--gold)] text-[var(--gold)] text-[12px] md:text-[13px] font-medium tracking-[1px] hover:bg-[var(--gold)] hover:text-[var(--deep)] transition-all"
          >
            Forendors
          </a>
        </div>
      </header>

      <main className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-40 right-[-10%] h-[620px] w-[620px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(197,155,104,0.12) 0%, rgba(197,155,104,0) 70%)" }}
          aria-hidden
        />

        {/* Hlavička: co je zamčené a že podcast běží */}
        <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pt-10 md:pt-24 pb-16 md:pb-28 grid md:grid-cols-[minmax(0,1fr)_340px] gap-12 md:gap-20 items-center">
          <div className="flex flex-col gap-5 md:gap-6">
            <div className={kicker}>@simrani_podcast · od 29.&nbsp;11.&nbsp;2026</div>
            <h1 className="font-headline font-normal text-[40px] md:text-[72px] leading-[1.02] text-[var(--cream)] m-0" style={WONK}>
              Instagram a&nbsp;Facebook jsou dočasně nedostupné
            </h1>
            <p className="font-headline text-[22px] md:text-[28px] leading-[1.3] m-0" style={WONK}>
              <span className="text-[var(--cream-60)]">Zamčené jsou jen sítě. </span>
              <span className="font-semibold text-[var(--gold)]">Podcast běží dál.</span>
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 pt-2">
              <a
                href={FORENDORS}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-7 py-4 text-[15px] font-semibold text-[var(--deep)] shadow-[0_8px_30px_rgba(197,155,104,0.18)] hover:scale-[1.02] hover:shadow-[0_12px_36px_rgba(197,155,104,0.28)] transition-all"
              >
                Celý archiv na Forendors <span aria-hidden>&rarr;</span>
              </a>
              <span className="text-center sm:text-left text-[13px] text-[var(--cream-60)]">Všechny epizody a&nbsp;bonusový obsah</span>
            </div>
          </div>
          <ZamcenyProfil />
        </section>

        {/* Dopis od Markéty: hlavní text stránky */}
        <AnimatedSection>
          <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28">
            <div className="max-w-[780px] flex flex-col gap-6 md:gap-7 font-headline text-[19px] md:text-[25px] leading-[1.55] text-[var(--cream)]" style={WONK}>
              <p className="m-0 italic text-[var(--cream-60)]">Milí posluchači, partneři a&nbsp;přátelé Šimrání,</p>
              <p className="m-0">
                oficiální profily @simrani_podcast na Instagramu, Facebooku a&nbsp;Threads jsou od 29.&nbsp;listopadu 2026{" "}
                <strong className="font-semibold">dočasně nedostupné</strong> z&nbsp;důvodu chybného automatizovaného zásahu algoritmů
                společnosti Meta.
              </p>
              <p className="m-0">K&nbsp;zablokování došlo, aniž bych porušila jakékoli pravidlo.</p>
              <p className="m-0">
                Můj edukační obsah o&nbsp;
                <Link href="/intimita" className={odkazVTextu}>
                  vztazích, intimitě a&nbsp;sexuální výchově
                </Link>{" "}
                vzniká už přes pět let ve spolupráci s&nbsp;
                <Link href="/host" className={odkazVTextu}>
                  odborníky, terapeuty a&nbsp;právníky
                </Link>
                .
              </p>
              <p className="m-0">
                <span className="font-semibold text-[var(--gold)]">Co právě děláme: </span>
                situaci aktivně řešíme oficiálními právními a&nbsp;regulačními cestami v&nbsp;rámci EU (Akt o&nbsp;digitálních službách, DSA)
                i&nbsp;přímou eskalací na podporu společnosti Meta, aby účty přezkoumal člověk a&nbsp;obnovil je.
              </p>
            </div>
          </section>
        </AnimatedSection>

        {/* Kde nás najdete */}
        <AnimatedSection>
          <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 flex flex-col gap-8 md:gap-10">
            <div className="flex flex-col gap-3">
              <div className={kicker}>Kde nás najdete</div>
              <h2 className="font-headline font-normal text-[32px] md:text-[48px] leading-[1.05] text-[var(--cream)] m-0" style={WONK}>
                Podcast běží bez omezení
              </h2>
            </div>
            <div className="grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-4 md:gap-6">
              <a
                href={FORENDORS}
                target="_blank"
                rel="noopener noreferrer"
                className={`${karta} group border-[var(--gold-25)] p-6 md:p-10 flex flex-col gap-4 justify-between min-h-[240px] hover:border-[var(--gold)] transition-colors`}
              >
                <div className="flex flex-col gap-4">
                  <div className={kicker}>Všechny epizody a&nbsp;bonusový obsah</div>
                  <div className="font-headline text-[26px] md:text-[38px] leading-[1.12] text-[var(--cream)]" style={WONK}>
                    Celý archiv bez omezení na Forendors
                  </div>
                </div>
                <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-[var(--gold)]">
                  forendors.cz/simrani.cz <span className="transition-transform group-hover:translate-x-1" aria-hidden>&rarr;</span>
                </span>
              </a>
              <div className="flex flex-col gap-4 md:gap-6">
                <div className={`${karta} p-6 md:p-7 flex flex-col gap-3`}>
                  <div className={kicker}>Poslech zdarma</div>
                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    {POSLECH.map((p) => (
                      <a key={p.label} href={p.href} target="_blank" rel="noopener noreferrer" className={odkaz}>
                        {p.label} &rarr;
                      </a>
                    ))}
                  </div>
                </div>
                <div className={`${karta} p-6 md:p-7 flex flex-col gap-2`}>
                  <div className={kicker}>Aktuální dění</div>
                  <div className="font-headline text-[20px] md:text-[22px] text-[var(--cream)]" style={WONK}>Záložní profil Intimity Festival</div>
                  <a href="https://www.instagram.com/intimity_festival" target="_blank" rel="noopener noreferrer" className={odkaz}>
                    @intimity_festival &rarr;
                  </a>
                </div>
                <div className={`${karta} p-6 md:p-7 flex flex-col gap-2`}>
                  <div className={kicker}>Markéta osobně</div>
                  <a href="https://www.instagram.com/marketa_faberova" target="_blank" rel="noopener noreferrer" className={odkaz}>
                    @marketa_faberova &rarr;
                  </a>
                </div>
              </div>
            </div>
            <p className="m-0 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-[15px] text-[var(--cream-60)]">
              <span>Tady na webu dál přibývají díly, pojmy a&nbsp;akce:</span>
              {NA_WEBU.map((p) => (
                <Link key={p.href} href={p.href} className={odkaz}>
                  {p.label} &rarr;
                </Link>
              ))}
            </p>
          </section>
        </AnimatedSection>

        {/* Média a partneři, poděkování */}
        <AnimatedSection>
          <section className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-20 md:pb-28 flex flex-col gap-16 md:gap-24">
            <div className="border-t border-[var(--gold-10)] pt-8 flex flex-col md:flex-row md:items-baseline gap-3 md:gap-8">
              <div className={kicker}>Pro média a&nbsp;partnery</div>
              <p className="m-0 text-[17px] text-[var(--cream-60)]">
                Napište nám přímo na{" "}
                <a href="mailto:marketa@simrani.cz" className="font-semibold text-[var(--gold)] hover:text-[var(--cream)] transition-colors">
                  marketa@simrani.cz
                </a>
              </p>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <p className="m-0 font-headline text-[28px] md:text-[40px] leading-[1.2] text-[var(--cream)]" style={WONK}>
                Děkujeme za vaši přízeň a&nbsp;důvěru.
              </p>
              <p className="m-0 font-headline italic text-[28px] md:text-[40px] leading-[1.2] text-[var(--gold)]" style={WONK}>
                Brzy jsme zpět!
              </p>
              <p className="m-0 mt-4 text-[14px] tracking-[1px] text-[var(--cream-60)]">Markéta Fáberová</p>
            </div>
          </section>
        </AnimatedSection>
      </main>
      <Footer />
    </>
  );
}
