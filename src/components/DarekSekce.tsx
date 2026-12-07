import Link from "next/link";
import { KURZIVA, Lic } from "@/app/poukaz/Lic";
import { frauncesKurziva, greatVibes } from "@/app/poukaz/fonty";
import { FAVORIT, FORENDORS_DAR, poukazPodleId } from "@/data/poukazy";

/* Dárkové předplatné hned pod heroem (Jakub 7. 12. 2026, rám 58 A v pen.dev). Sekce začíná barvou spodní hrany heroa
   (#1A0A14), do vína přechází až u karet a dole se do ní vrací, ať mezi heroem a sekcí není hrana.
   Hlavní akce vede rovnou do darování na Forendors, odkaz pod ní na připravené grafiky (/poukaz). Bez ceny:
   měsíční dárek se nenabízí. */

const NB = " ";
const POZADI = "linear-gradient(180deg, #1A0A14 0%, #1A0A14 15%, #2E0D1C 60%, #1A0A14 100%)";

/* Vějíř tří karet: vzadu 02, uprostřed favorit 30, vpředu vánoční 06. Pozice a natočení z pen.dev
   (tam je natočení proti směru hodin, v CSS opačné znaménko); míry v % kontejneru 605 × 540. */
const VEJIR = [
  { id: "02", left: "0%", top: "0%", rot: -8 },
  { id: FAVORIT, left: "22.3%", top: "18.5%", rot: -1 },
  { id: "06", left: "7.4%", top: "49%", rot: 5 },
];

export function DarekSekce() {
  return (
    <section
      aria-labelledby="darek-nadpis"
      className={`${frauncesKurziva.variable} ${greatVibes.variable} group relative overflow-hidden px-5 md:px-12 py-16 md:py-[110px] cursor-pointer`}
      style={{ background: POZADI }}
    >
      {/* Záře za kartami: na telefonu nahoře (karty jsou nad textem), od lg vpravo */}
      <span aria-hidden className="lg:hidden absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 35% at 50% 20%, rgba(107,26,51,0.4) 0%, rgba(107,26,51,0) 80%)" }} />
      <span aria-hidden className="hidden lg:block absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 50% 70% at 74% 58%, rgba(107,26,51,0.45) 0%, rgba(107,26,51,0) 75%)" }} />

      {/* Celé patro je odkaz na /poukaz (Jakub 7. 12. 2026: víc prokliků). Odkaz leží pod obsahem přes celou sekci,
          obsah propouští kliknutí a vlastní odkazy (Darovat, grafiky) zůstávají klikací nad ním. */}
      <Link href="/poukaz" aria-label="Prohlédnout grafiky dárkového předplatného" className="absolute inset-0 z-[1]" />

      <div className="relative z-[2] pointer-events-none max-w-[1180px] mx-auto flex flex-col-reverse gap-12 lg:grid lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-16 lg:items-center">
        <div className="flex flex-col gap-5 md:gap-6">
          <h2 id="darek-nadpis" className="m-0 font-headline font-normal text-[34px] md:text-[54px] leading-[1.06] text-[var(--cream)]">
            Neuvidí dárek na{NB}poslední{NB}chvíli.
            <span className="block text-[var(--gold)]" style={KURZIVA}>
              Uvidí, že jí nasloucháš
            </span>
          </h2>
          <p className="m-0 max-w-[500px] text-[16px] md:text-[18px] leading-[1.6] text-[var(--cream-60)]">
            Dárkové předplatné Šimrání s{NB}tématem z{NB}Abecedy intimity. Vybereš z{NB}30 témat, vytiskneš na A4 a{NB}přeložíš. Jde to i{NB}na Štědrý{NB}den.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 pt-1">
            <a
              href={FORENDORS_DAR}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto inline-flex items-center justify-center gap-2.5 w-full sm:w-auto shrink-0 whitespace-nowrap px-8 py-4 rounded-full bg-[var(--gold)] text-[15px] font-semibold text-[var(--deep)] hover:bg-[var(--cream)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]"
            >
              <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="8" width="18" height="4" rx="1" />
                <path d="M12 8v13" />
                <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
                <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
              </svg>
              Darovat předplatné
              <span className="sr-only">(otevře se v nové záložce)</span>
            </a>
            <Link
              href="/poukaz"
              className="pointer-events-auto text-[15px] text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)] transition-colors"
            >
              nebo nejdřív omrkni připravené grafiky
            </Link>
          </div>
        </div>

        <div aria-hidden className="relative w-full max-w-[605px] aspect-[605/540] mx-auto lg:mr-0">
          {VEJIR.map((k) => {
            const p = poukazPodleId(k.id);
            if (!p) return null;
            return (
              <div
                key={k.id}
                className="absolute w-[77.7%] origin-top-left rounded-[2px] shadow-[0_24px_60px_rgba(10,2,8,0.6)] transition-[translate] duration-300 group-hover:-translate-y-2"
                style={{ left: k.left, top: k.top, transform: `rotate(${k.rot}deg)` }}
              >
                <Lic p={p} />
                {k.id === FAVORIT && (
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1.5 rounded-[2px] bg-[var(--gold)] text-[10px] leading-none font-semibold tracking-[1.5px] uppercase text-[var(--deep)]">
                    Favorit Šimrání
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
