"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { HESLA, PSANI, Psane } from "./HeroSmycka";
import { KURZIVA } from "./Lic";

/* Smyčka z Blenderu přehraná v heroi s fotkou (rámy 51-1 až 51-6 v pen.dev, Jakub 6. 12. večer: „dej to do ostré verze
   v tom heroi, jak jsi to navrhl“). Play leží přímo na fotce: desktop vpravo dole, telefon a tablet nad nadpisem vpravo.
   Po kliknutí se fotka v místě prolne do smyčky (desktop přes celou plochu jako fotka, telefon 4:3 mezi logem a nadpisem),
   hraje jednou s popisky kroků a na konci se vrátí fotka s „Přehrát znovu“. Žádné okno ani kinový režim.
   Video se stahuje až po kliknutí, načtení stránky se nemění (stahování začne už dotykem na tlačítko). */

type Stav = "klid" | "nacita" | "hraje" | "pauza" | "dozniva" | "konec";
/** Mašle je hotová kolem 13,8 s a drží do 15,2 s, pak smyčka prolíná na začátek (změřeno ze snímků 6. 12.; komentář
    v HeroSmycka „prolnutí od 13,4 s“ nesedí). Hraje se do 15,2 s a na hotové mašli se ještě 0,8 s počká (Jakub: „nechat
    sekundu dvě na mašli“), pak se vrátí fotka. */
const KONEC = 15.2;
const DOZNENI_MS = 800;
const TELEFON = "(max-width: 639px)";

type Kontext = { stav: Stav; setStav: (s: Stav) => void; video: RefObject<HTMLVideoElement | null> };
const Ctx = createContext<Kontext | null>(null);

/** Obal hlavičky a heroa: drží stav přehrávání a vystavuje ho jako data-stav pro CSS (fotka se schová, video ukáže). */
export function HeroObal({ children }: { children: ReactNode }) {
  const [stav, setStav] = useState<Stav>("klid");
  const video = useRef<HTMLVideoElement>(null);
  return (
    <Ctx.Provider value={{ stav, setStav, video }}>
      <div className="relative" data-stav={stav}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

const zdrojVidea = () => (window.matchMedia(TELEFON).matches ? "/poukaz/smycka-hero-mobil.mp4" : "/poukaz/smycka-hero.mp4");

/** Video ve vrstvě fotky (pod ztmavením). Při načtení stránky se nestahuje nic (preload none); zdroj se nastaví
    při dotyku nebo najetí na Přehrát, tedy o chvíli dřív než přijde klik (viz HeroPlay, 8. 12. 2026). */
export function HeroVideo() {
  const c = useContext(Ctx);
  if (!c) return null;
  return <video ref={c.video} className="hero-video" muted playsInline preload="none" aria-hidden />;
}

function IkonaPlay() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] xl:w-5 xl:h-5 translate-x-[1px]" fill="currentColor" aria-hidden>
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
    </svg>
  );
}
function IkonaPauza() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] xl:w-5 xl:h-5" fill="currentColor" aria-hidden>
      <rect x="6" y="4.5" width="4" height="15" rx="1" />
      <rect x="14" y="4.5" width="4" height="15" rx="1" />
    </svg>
  );
}
function IkonaZnovu() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] xl:w-5 xl:h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}

/** Tlačítko play a během přehrávání popisek kroku s pauzou. */
export function HeroPlay() {
  const c = useContext(Ctx);
  const [t, setT] = useState(0);
  const stav = c?.stav ?? "klid";

  useEffect(() => {
    if (!c || c.stav !== "hraje") return;
    let id = 0;
    const krok = () => {
      const v = c.video.current;
      if (!v) return;
      if (v.currentTime >= KONEC || v.ended) {
        v.pause();
        c.setStav("dozniva");
        return;
      }
      setT(v.currentTime);
      id = requestAnimationFrame(krok);
    };
    id = requestAnimationFrame(krok);
    return () => cancelAnimationFrame(id);
  }, [c, c?.stav]);

  useEffect(() => {
    if (!c || c.stav !== "dozniva") return;
    const id = window.setTimeout(() => c.setStav("konec"), DOZNENI_MS);
    return () => window.clearTimeout(id);
  }, [c, c?.stav]);

  if (!c) return null;

  /** Záměr přehrát: dotyk na tlačítko nebo najetí myší. Video se začne stahovat hned, klik pak hraje bez čekání. */
  const nachystej = () => {
    const v = c.video.current;
    if (!v || (stav !== "klid" && stav !== "konec")) return;
    const src = zdrojVidea();
    if ((v.getAttribute("src") ?? "").endsWith(src)) return;
    v.setAttribute("preload", "auto");
    v.setAttribute("src", src);
  };

  const klik = () => {
    const v = c.video.current;
    if (!v) return;
    if (stav === "hraje") {
      v.pause();
      c.setStav("pauza");
      return;
    }
    if (stav === "pauza") {
      v.play().then(() => c.setStav("hraje")).catch(() => c.setStav("pauza"));
      return;
    }
    const src = zdrojVidea();
    if (!(v.getAttribute("src") ?? "").endsWith(src)) v.src = src;
    v.currentTime = 0;
    setT(0);
    c.setStav("nacita");
    v.play().then(() => c.setStav("hraje")).catch(() => c.setStav("klid"));
  };

  const prehrava = stav === "hraje" || stav === "pauza" || stav === "dozniva";
  const h = [...HESLA].reverse().find((x) => t >= x.od) ?? HESLA[0];
  const slovo = [...h.slova].reverse().find((s) => t >= s.od) ?? h.slova[0];
  const popis = stav === "hraje" ? "Pozastavit" : stav === "pauza" ? "Pokračovat v přehrávání" : stav === "konec" ? "Přehrát znovu, jak dárek vznikne" : "Přehrát, jak dárek vznikne";

  return (
    <button
      type="button"
      onClick={klik}
      onPointerDown={nachystej}
      onPointerEnter={(e) => e.pointerType === "mouse" && nachystej()}
      aria-label={popis}
      className={`group inline-flex items-center gap-3 flex-row-reverse xl:flex-row text-left cursor-pointer rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)] ${
        prehrava ? "bg-[rgba(26,10,20,0.78)] py-1.5 pl-5 pr-1.5 xl:pl-1.5 xl:pr-5" : ""
      }`}
    >
      <span
        className={`shrink-0 w-11 h-11 xl:w-14 xl:h-14 rounded-full border-[1.5px] border-[rgba(245,230,208,0.7)] bg-[rgba(26,10,20,0.4)] flex items-center justify-center text-[var(--cream)] transition-transform group-hover:scale-105 ${
          stav === "nacita" ? "animate-pulse" : ""
        }`}
      >
        {stav === "hraje" ? <IkonaPauza /> : stav === "konec" || stav === "dozniva" ? <IkonaZnovu /> : <IkonaPlay />}
      </span>
      {prehrava ? (
        <span className="inline-flex items-baseline gap-2 min-w-[150px] xl:min-w-[190px]" aria-hidden>
          <Psane key={h.text} text={h.text} start={h.od} t={stav === "pauza" ? h.od + PSANI : t} className="text-[14px] xl:text-[16px] text-[var(--cream)]" />
          <Psane
            key={slovo.slovo}
            text={slovo.slovo}
            start={Math.max(slovo.od, h.od + PSANI * 0.6)}
            t={stav === "pauza" ? slovo.od + 2 : t}
            className="text-[19px] xl:text-[24px] leading-none text-[var(--gold)]"
            style={KURZIVA}
          />
        </span>
      ) : (
        <span className="text-[15px] xl:text-[16px] text-[var(--cream)]">{stav === "konec" ? "Přehrát znovu" : "Přehraj si, jak dárek vznikne"}</span>
      )}
    </button>
  );
}

/** Šipka dolů k tématům: ukáže se až po přehrání smyčky, na desktopu i telefonu (Jakub 6. 12. večer).
    Telefon vpravo v řádku tlačítka Darovat, od 640 px dole uprostřed. */
export function HeroSipka() {
  const c = useContext(Ctx);
  const videt = c?.stav === "konec";
  return (
    <a
      href="#temata"
      aria-hidden={!videt}
      tabIndex={videt ? 0 : -1}
      className={`absolute z-20 right-5 bottom-7 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-4 flex w-12 h-12 items-center justify-center text-[var(--cream-60)] hover:text-[var(--cream)] hover:translate-y-0.5 transition-all duration-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] ${
        videt ? "opacity-100 visible" : "opacity-0 invisible"
      }`}
    >
      <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 5v14" />
        <path d="m19 12-7 7-7-7" />
      </svg>
      <span className="sr-only">Vybrat grafiku s tématem</span>
    </a>
  );
}
