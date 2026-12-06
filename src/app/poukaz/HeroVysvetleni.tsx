"use client";

import { useEffect, useState } from "react";
import { KURZIVA } from "./Lic";
import { Psane, UDALOST_CASU } from "./HeroSmycka";

/* Varianta b3 (Jakub 6. 12.: „hesla v první části NAMÍSTO textu vlevo v heru, co tam pak zůstane; napřed se to
   vysvětlí“). Při prvním průchodu smyčky se vlevo postupně píšou kroky v rytmu videa, předchozí kroky zešednou.
   Po prvním průchodu (13,4 s, začátek prolnutí švu) kroky zmizí a objeví se text heroa, který už zůstane.
   Pojistky: scroll, klik nebo klávesa ukáže text hned; když video do 2,5 s nehraje (úsporný režim), text hned;
   při omezeném pohybu text hned. Kroky i text leží v jedné buňce mřížky, takže se stránka při výměně nepohne. */

type Krok = { od: number; text: string; slova: { od: number; slovo: string }[] };

const KROKY: Krok[] = [
  { od: 0.15, text: "Vyber téma:", slova: [{ od: 0.15, slovo: "komunikace" }, { od: 1.5, slovo: "tantra" }, { od: 3.2, slovo: "masáž" }] },
  { od: 4.8, text: "Vepiš", slova: [{ od: 4.8, slovo: "věnování" }] },
  { od: 8.6, text: "Vytiskni a", slova: [{ od: 8.6, slovo: "přelož" }] },
  { od: 12.65, text: "Hotovo. Teď", slova: [{ od: 12.65, slovo: "daruj" }] },
];
const KONEC_PRUCHODU = 13.4;

/* mala = varianta b4: kicker, H1 a CTA jsou vidět hned, kroky (menší) jen místo bloku Markéta a ceny. */
export function HeroVysvetleni({ children, mala = false }: { children: React.ReactNode; mala?: boolean }) {
  const [t, setT] = useState(0);
  const [hotovo, setHotovo] = useState(false);

  useEffect(() => {
    let posledni = -1;
    let hraje = false;
    const konec = () => setHotovo(true);
    const naCas = (e: Event) => {
      const c = (e as CustomEvent<number>).detail;
      if (c > 0.05) hraje = true;
      if ((posledni > 1 && c + 1 < posledni) || c >= KONEC_PRUCHODU) konec();
      posledni = c;
      setT(c);
    };
    const naScroll = () => window.scrollY > 40 && konec();
    const id = requestAnimationFrame(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) konec();
    });
    const pojistka = window.setTimeout(() => !hraje && konec(), 2500);
    window.addEventListener(UDALOST_CASU, naCas);
    window.addEventListener("scroll", naScroll, { passive: true });
    window.addEventListener("pointerdown", konec);
    window.addEventListener("keydown", konec);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(pojistka);
      window.removeEventListener(UDALOST_CASU, naCas);
      window.removeEventListener("scroll", naScroll);
      window.removeEventListener("pointerdown", konec);
      window.removeEventListener("keydown", konec);
    };
  }, []);

  const aktivni = KROKY.reduce((a, k, i) => (t >= k.od ? i : a), -1);

  return (
    <div className="grid">
      <div
        aria-hidden
        className={`[grid-area:1/1] flex flex-col transition-all duration-700 ${mala ? "self-start gap-1.5 md:gap-2" : "self-center gap-3 md:gap-4 max-w-[600px] xl:max-w-[480px]"}`}
        style={{ opacity: hotovo ? 0 : 1, transform: hotovo ? "translateY(-12px)" : "none", pointerEvents: "none" }}
      >
        {!mala && <div className="text-[11px] md:text-[12px] tracking-[3px] uppercase text-[var(--gold)] mb-2">Dárkové předplatné podcastu</div>}
        {KROKY.map((k, i) => {
          if (i > aktivni) return null;
          const slovo = [...k.slova].reverse().find((s) => t >= s.od) ?? k.slova[0];
          return (
            <p
              key={k.text}
              className={`m-0 font-headline font-normal leading-[1.15] text-[var(--cream)] transition-opacity duration-500 ${mala ? "text-[22px] sm:text-[25px] md:text-[28px]" : "text-[34px] sm:text-[42px] md:text-[48px]"}`}
              style={{ opacity: i < aktivni ? 0.32 : 1 }}
            >
              <Psane text={k.text} start={k.od} t={t} />{" "}
              <Psane key={slovo.slovo} text={slovo.slovo} start={Math.max(slovo.od, k.od + 0.3)} t={t} className="text-[var(--gold)]" style={KURZIVA} />
            </p>
          );
        })}
      </div>
      <div
        className="[grid-area:1/1] transition-all duration-[900ms] delay-300"
        style={{ opacity: hotovo ? 1 : 0, transform: hotovo ? "none" : "translateY(18px)", pointerEvents: hotovo ? "auto" : "none" }}
      >
        {children}
      </div>
    </div>
  );
}
