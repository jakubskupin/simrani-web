import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { AnimatedSection } from "@/components/AnimatedSection";
import { frauncesKurziva } from "../fonty";
import { KURZIVA } from "../Lic";
import { Uplatnit } from "../Uplatnit";

/* Pro obdarované: jak uplatnit kód. Dřív sekce #mam-predplatne na /poukaz, od 7. 12. 2026 samostatně (rám 55-A2),
   vedou sem QR z karet bez kódu (staré karty přes přesměrování z kotvy). */
const NB = " ";

export const metadata: Metadata = {
  title: "Máš dárkové předplatné Šimrání?",
  description: "Jak uplatnit kód z dárkového předplatného podcastu Šimrání na Forendors.",
  alternates: { canonical: "/poukaz/mam" },
  robots: { index: false, follow: true },
};

export default function MamPredplatne() {
  return (
    <main className={`${frauncesKurziva.variable} overflow-x-clip`}>
      <header className="px-5 md:px-12 pt-[22px] sm:pt-6 md:pt-8">
        <div className="max-w-[1180px] mx-auto">
          <Link href="/" className="inline-flex items-center font-headline text-[20px] leading-[1.3] md:text-[22px] text-[var(--cream)] hover:text-[var(--gold)] transition-colors">
            Šimrání
          </Link>
          <p className="m-0 mt-[5px] text-[12px] leading-[1.3] tracking-[0.5px] text-[var(--cream-60)]">Dárkové předplatné</p>
        </div>
      </header>

      <section id="mam-predplatne" className="px-5 md:px-12 py-16 md:py-[110px]">
        <div className="max-w-[1180px] mx-auto grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 lg:gap-16 items-start">
          <AnimatedSection className="flex flex-col gap-4">
            <div className="text-[11px] md:text-[12px] tracking-[3px] uppercase text-[var(--gold)] font-normal">Pro obdarované</div>
            <h1 className="m-0 font-headline font-normal text-[40px] md:text-[64px] leading-[1.04] text-[var(--cream)]">
              Máš dárkové <span className="block text-[var(--gold)]" style={KURZIVA}>předplatné?</span>
            </h1>
          </AnimatedSection>
          <AnimatedSection delay={0.1} className="flex flex-col gap-8">
            <ol className="list-none m-0 p-0 flex flex-col gap-5">
              {[
                <>
                  Naskenuj QR, kód se vyplní sám. Nebo otevři{" "}
                  <a href="https://www.forendors.cz/mamkod" target="_blank" rel="noopener noreferrer" className="text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)]">
                    forendors.cz/mamkod
                  </a>
                  .
                </>,
                <>Přihlas se na Forendors a{NB}kód odešli.</>,
                <>Pusť si první díl a{NB}začni u{NB}svého tématu.</>,
              ].map((t, i) => (
                <li key={i} className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-3 items-baseline">
                  <span aria-hidden className="font-headline text-[34px] leading-none text-[var(--gold)]" style={KURZIVA}>
                    {i + 1}
                  </span>
                  <span className="text-[16px] md:text-[18px] leading-[1.55] text-[var(--cream)]">{t}</span>
                </li>
              ))}
            </ol>
            <Uplatnit />
            <Link href="/intimita" className="inline-flex items-center gap-2 text-[15px] font-medium text-[var(--gold)] hover:text-[var(--cream)] transition-colors self-start">
              Otevřít Abecedu intimity
              <span aria-hidden>→</span>
            </Link>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </main>
  );
}
