"use client";

import { useEffect, useRef, useState } from "react";
import { KURZIVA } from "./Lic";

/* Smyčka z Blenderu (navrhy-poukazy/40-smycka, 14 s): list A4, výměna témat, věnování, složení, stuha.
   Je komponovaná pro text vlevo: dění leží v pravých 58 % obrazu. Od xl jde přes celou výšku heroa
   zarovnaná vpravo, levý okraj se ztrácí do pozadí; pod xl je to blok nad textem s vlastním střihem (viz slot níže).
   Při prefers-reduced-motion zůstane jen první snímek a hesla se neukazují.

   Varianta s popisky (/poukaz/b2, Jakub 6. 12.: „psaná animace, heslovitě“): u videa se v rytmu smyčky
   píše krátké heslo. Časy odpovídají časové ose v smycka_blend.py (výměny 1,3 a 3,0 s, otočení 4,6 s,
   jména 6,1 až 8,3 s, skládání 8,5 až 12,5 s, stuha 12,6 s, prolnutí od 13,4 s). */

/* Telefon (rám 48-1 v pen.dev): video začíná pod logem s „Dárkovým předplatným“, horní okraj se ztmaví, ať logo
   zůstane čitelné i ve fázi s bílým listem A4; spodek se ztrácí pod nadpis. */
const MASKA_MOBIL =
  ".hero-smycka { -webkit-mask-image: linear-gradient(to bottom, transparent 0, rgba(0,0,0,0.2) 9%, #000 30%, #000 72%, transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, rgba(0,0,0,0.2) 9%, #000 30%, #000 72%, transparent 100%); }";

/* Od sm je rámeček užší než okno: boky se ztrácí do pozadí stránky, spodek pod nadpis jako na telefonu. */
const MASKA_BOKY =
  "linear-gradient(to right, transparent 0, #000 7%, #000 93%, transparent 100%), linear-gradient(to bottom, #000 72%, transparent 100%)";

const MASKA_XL =
  "linear-gradient(to right, transparent 0, #000 22%), linear-gradient(to bottom, transparent 0, #000 9%, #000 91%, transparent 100%)";

type Heslo = { od: number; do: number; text: string; slova: { od: number; slovo: string }[] };

export const HESLA: Heslo[] = [
  { od: 0.15, do: 4.45, text: "Vyber téma", slova: [{ od: 0.15, slovo: "komunikace" }, { od: 1.5, slovo: "tantra" }, { od: 3.2, slovo: "masáž" }] },
  { od: 4.8, do: 8.4, text: "Napiš", slova: [{ od: 4.8, slovo: "věnování" }] },
  { od: 8.6, do: 12.45, text: "Vytiskni a", slova: [{ od: 8.6, slovo: "přelož" }] },
  { od: 12.65, do: 13.45, text: "Hotovo, teď", slova: [{ od: 12.65, slovo: "daruj" }] },
];

export const PSANI = 0.5; // s, za jak dlouho se dopíše celé slovo
const ZMIZENI = 0.3; // s, zmizení na konci hesla

/** Písmena se objevují postupně: průhlednost, posun a rozostření podle času od začátku psaní. */
export function Psane({ text, start, t, className, style }: { text: string; start: number; t: number; className?: string; style?: React.CSSProperties }) {
  const p = Math.max(0, Math.min(1, (t - start) / PSANI)) * text.length;
  return (
    <span className={className} style={style} aria-hidden>
      {[...text].map((z, i) => {
        const v = Math.max(0, Math.min(1, p - i));
        return (
          <span
            key={i}
            style={{ opacity: v, filter: `blur(${(1 - v) * 4}px)`, transform: `translateY(${(1 - v) * 0.25}em)`, display: "inline-block", whiteSpace: "pre" }}
          >
            {z}
          </span>
        );
      })}
    </span>
  );
}

function Popisek({ t }: { t: number }) {
  const h = HESLA.find((x) => t >= x.od && t < x.do);
  if (!h) return null;
  const slovo = [...h.slova].reverse().find((s) => t >= s.od) ?? h.slova[0];
  const alfa = Math.max(0, Math.min(1, (h.do - t) / ZMIZENI, (t - h.od) / 0.2));
  return (
    <div
      className="inline-flex items-baseline gap-2 rounded-full px-4 py-2 md:px-5 md:py-2.5 bg-[rgba(26,10,20,0.72)] backdrop-blur-md border border-[var(--gold-25)] shadow-[0_12px_32px_rgba(10,2,8,0.45)]"
      style={{ opacity: alfa }}
    >
      <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] self-center" />
      <Psane text={h.text} start={h.od} t={t} className="text-[14px] md:text-[16px] font-medium text-[var(--cream)]" />
      <Psane
        key={slovo.slovo}
        text={slovo.slovo}
        start={Math.max(slovo.od, h.od + PSANI * 0.6)}
        t={t}
        className="text-[18px] md:text-[22px] leading-none text-[var(--gold)]"
        style={KURZIVA}
      />
    </div>
  );
}

/** Událost s časem smyčky pro b3 (HeroVysvetleni čte, kdy skončí první průchod). */
export const UDALOST_CASU = "simrani-smycka-cas";

/* Slot na médium (Jakub 6. 12. večer, zadání 45): rámeček s pevným poměrem, do kterého jde vložit jakékoli
   pozdější video. Od xl (1280 px) 16 : 9 vpravo přes výšku heroa jako dřív. Pod xl vlastní střih 4 : 3
   s děním na středu (navrhy-poukazy/40-smycka/kamera_mobil.py: virtuální kamera nad bezztrátovými snímky,
   záběr se podle fází přibližuje). Na telefonu přes celou šířku, výška nejvýš 36 % okna (na nízkých
   telefonech se ořízne nahoře a dole, dění drží střední pás); od sm rámeček na střed se ztracenými boky.
   Soubor vybírá prohlížeč podle <source media>, plakát je obrázek pod videem (<picture>), takže je
   správný na obou šířkách i tehdy, když video nehraje. */
const MEDIUM_DESKTOP = "(min-width: 1280px)";

export function HeroSmycka({
  popisky = false,
  vysilat = false,
  video = "/poukaz/smycka-hero.mp4",
  poster = "/poukaz/smycka-hero-poster.jpg",
  videoMobil = "/poukaz/smycka-hero-mobil.mp4",
  posterMobil = "/poukaz/smycka-hero-mobil-poster.jpg",
}: {
  popisky?: boolean;
  vysilat?: boolean;
  /** Desktop od 1280 px, 16 : 9, dění vpravo (vlevo je text). */
  video?: string;
  poster?: string;
  /** Pod 1280 px, 4 : 3, dění na středu. Když chybí, použije se desktopové video. */
  videoMobil?: string | null;
  posterMobil?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(-1);
  const [klid, setKlid] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      v.removeAttribute("autoplay");
      const id = requestAnimationFrame(() => setKlid(true));
      return () => cancelAnimationFrame(id);
    }
    if (!popisky && !vysilat) return;
    let id = 0;
    const krok = () => {
      if (popisky) setT(v.currentTime);
      if (vysilat) window.dispatchEvent(new CustomEvent(UDALOST_CASU, { detail: v.currentTime }));
      id = requestAnimationFrame(krok);
    };
    id = requestAnimationFrame(krok);
    return () => cancelAnimationFrame(id);
  }, [popisky, vysilat]);

  return (
    <div className="relative xl:static">
      <div
        aria-hidden
        className="hero-smycka relative mx-auto w-full h-[min(75vw,36svh)] max-w-[calc(min(75vw,36svh)*1.6)] sm:h-[min(38svh,50vw)] sm:max-w-[calc(min(38svh,50vw)*1.6)] xl:mx-0 xl:max-w-none xl:absolute xl:right-0 xl:top-1/2 xl:-translate-y-1/2 xl:h-[min(720px,100%,calc((100vw_-_610px)*0.97))] xl:w-auto xl:aspect-video overflow-hidden"
      >
        <picture>
          <source media={MEDIUM_DESKTOP} srcSet={poster} />
          <img src={videoMobil ? posterMobil : poster} alt="" className="absolute inset-0 w-full h-full object-cover" />
        </picture>
        <video ref={ref} className="absolute inset-0 w-full h-full object-cover" autoPlay muted loop playsInline preload="auto">
          {videoMobil && <source src={video} media={MEDIUM_DESKTOP} type="video/mp4" />}
          <source src={videoMobil ?? video} type="video/mp4" />
        </video>
      </div>
      {popisky && !klid && t >= 0 && (
        <div className="absolute z-20 left-5 bottom-[24%] sm:left-12 sm:bottom-[20%] xl:left-auto xl:right-0 xl:bottom-14 xl:w-[717px] pointer-events-none">
          <Popisek t={t} />
        </div>
      )}
      {popisky && <p className="sr-only">Jak to funguje: vyber téma, napiš věnování, vytiskni na A4, přelož a daruj.</p>}
      <style>{`
        ${MASKA_MOBIL}
        .hero-smycka video::-webkit-media-controls-start-playback-button { display: none !important; -webkit-appearance: none; }
        @media (min-width: 640px) and (max-width: 1279.98px) {
          .hero-smycka { -webkit-mask-image: ${MASKA_BOKY}; mask-image: ${MASKA_BOKY}; -webkit-mask-composite: source-in; mask-composite: intersect; }
        }
        @media (min-width: 1280px) {
          .hero-smycka { -webkit-mask-image: ${MASKA_XL}; mask-image: ${MASKA_XL}; -webkit-mask-composite: source-in; mask-composite: intersect; }
        }
      `}</style>
    </div>
  );
}
