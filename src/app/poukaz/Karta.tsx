"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { mezeraPo, podobaPodleRodu, vazby, type Delka, type Poukaz, type Rod } from "@/data/poukazy";
import { KURZIVA, Lic } from "./Lic";
import { BARVY, MIRY, POZNAMKY_KODU, krokySkryte, obsahQr } from "./navrh";

/* Otočná karta v generátoru (Jakub 7. 12. 2026): při psaní jmen se otočí na rub, při psaní kódu ukáže vnitřek,
   tlačítkem se dá otáčet. Rub a vnitřek kreslí totéž co PDF (pdf.ts, kresliRub a kresliSkryty): míry v px listu
   2 480 px široké přepočtené na šířku karty (cqw), takže náhled drží proporce tisku. */

export type Strana = "lic" | "rub" | "uvnitr";
export const POPIS_STRANY: Record<Strana, string> = {
  lic: "Přední strana",
  rub: "Zadní strana se jmény",
  uvnitr: "Uvnitř: kód a QR",
};

/** px listu A4 (2 480 px na šířku) → šířka karty v cqw. */
const u = (px: number) => `${(px / 24.8).toFixed(3)}cqw`;
/** Horní hrana písma tak, aby účaří sedělo na y z PDF (účaří ~0,78 em pod horní hranou řádku s line-height 1). */
const nad = (baseline: number, px: number) => u(baseline - px * 0.78);
const PAPIR: CSSProperties = { background: "#FFFFFF", color: BARVY.claret };
const KALIGRAFIE: CSSProperties = { fontFamily: "var(--font-great-vibes), cursive" };

function Rub({ pro, od }: { pro: string; od: string }) {
  const radek = (popis: string, jmeno: string, y: number) => {
    // Jméno se jako v PDF zmenší, když by přetékalo linku (odhad šířky Great Vibes ~0,42 em na znak)
    const px = jmeno ? Math.max(56, Math.min(128, 1160 / (jmeno.length * 0.42))) : 128;
    return (
      <span key={popis}>
        <span className="absolute leading-none font-medium" style={{ left: u(560), top: nad(y, 36), fontSize: u(36) }}>
          {popis}
        </span>
        <span className="absolute" style={{ left: u(680), width: u(1240), top: u(y + 13), height: u(3), background: "rgba(107,26,51,0.55)" }} />
        {jmeno && (
          <span className="absolute leading-none whitespace-nowrap" style={{ ...KALIGRAFIE, left: u(720), top: nad(y - 2, px), fontSize: u(px) }}>
            {jmeno}
          </span>
        )}
      </span>
    );
  };
  return (
    <span className="@container relative block w-full aspect-[210/99] overflow-hidden select-none text-left" style={PAPIR}>
      <span className="absolute inset-x-0 text-center font-headline leading-none" style={{ top: nad(330, 88), fontSize: u(88) }}>
        Šimrání
      </span>
      <span className="absolute inset-x-0 text-center leading-none opacity-[0.78]" style={{ top: nad(396, 32), fontSize: u(32) }}>
        dárkové předplatné podcastu Šimrání
      </span>
      {radek("Pro", pro, 650)}
      {radek("Od", od, 860)}
    </span>
  );
}

function Qr({ kod }: { kod: string }) {
  const [moduly, setModuly] = useState<{ n: number; data: ArrayLike<number> } | null>(null);
  useEffect(() => {
    let platne = true;
    import("qrcode").then((QRCode) => {
      const qr = QRCode.create(obsahQr(kod), { errorCorrectionLevel: "M" });
      if (platne) setModuly({ n: qr.modules.size, data: qr.modules.data });
    });
    return () => {
      platne = false;
    };
  }, [kod]);
  if (!moduly) return <span className="block w-full h-full" />;
  const { n, data } = moduly;
  const cesta: string[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (data[r * n + c]) cesta.push(`M${c} ${r}h1v1h-1z`);
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="block w-full h-full" shapeRendering="crispEdges" aria-hidden>
      <path d={cesta.join("")} fill={BARVY.deep} />
    </svg>
  );
}

function Vnitrek({ p, kod, diskretni }: { p: Poukaz; kod: string; diskretni: boolean }) {
  const ad = diskretni ? 70 : 84;
  const B = 72;
  return (
    <span className="@container relative block w-full aspect-[210/99] overflow-hidden select-none text-left" style={PAPIR}>
      <span className="absolute flex flex-col" style={{ left: u(190), right: u(190), top: u(diskretni ? 180 : 235) }}>
        {diskretni && (
          <span className="block font-headline" style={{ fontSize: u(B), lineHeight: 1.08, marginBottom: u(34) }}>
            {vazby(p.pred)}
            {p.tema && (
              <>
                {p.pred ? " " : ""}
                <span style={{ ...KURZIVA, color: "#9A6F3E", fontSize: u(B * MIRY.tema) }}>{vazby(p.tema)}</span>
              </>
            )}
            {p.po && (mezeraPo(p.po) === " " ? " " : "")}
            {vazby(p.po)}
            {p.akcent && (
              <span style={{ ...KALIGRAFIE, color: "#9A6F3E", fontSize: u(B * MIRY.akcent) }}> {p.akcent}</span>
            )}
          </span>
        )}
        <span className="block leading-none font-medium opacity-80" style={{ fontSize: u(40) }}>
          Začni tady
        </span>
        <span className="flex items-center leading-none font-semibold whitespace-nowrap" style={{ fontSize: u(ad), marginTop: u(20), gap: u(ad * 0.15) }}>
          <svg viewBox="0 0 24 24" style={{ width: u(ad * 0.8), height: u(ad * 0.8) }} fill="none" stroke={BARVY.zlata} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M7 17 17 7" />
            <path d="M8 7h9v9" />
          </svg>
          {p.url}
        </span>
        <span className="block" style={{ height: u(3), marginTop: u(40), background: "rgba(107,26,51,0.22)" }} />
        <span className="relative block" style={{ marginTop: u(70), height: u(340) }}>
          <span className="absolute left-0 top-0 flex flex-col" style={{ width: u(620) }}>
            <span className="block leading-none font-medium" style={{ fontSize: u(36) }}>
              Aktivační kód
            </span>
            <span
              className="flex items-center justify-center font-semibold leading-none"
              style={{
                marginTop: u(16),
                height: u(170),
                borderRadius: u(18),
                border: `${u(4)} solid ${BARVY.claret}`,
                background: "#FBF6EF",
                fontSize: u(kod.length > 8 ? Math.max(40, 88 * (8 / kod.length)) : 88),
                letterSpacing: "0.3em",
                paddingLeft: "0.3em",
              }}
            >
              {kod}
            </span>
            <span className="block opacity-[0.78]" style={{ fontSize: u(28), lineHeight: 1.36, marginTop: u(26) }}>
              {POZNAMKY_KODU[0]}
              <br />
              {POZNAMKY_KODU[1]}
            </span>
          </span>
          <span className="absolute top-0 flex flex-col" style={{ left: u(740), width: u(900), gap: u(30) }}>
            {krokySkryte(kod).map((t, i) => (
              <span key={i} className="flex items-baseline" style={{ gap: u(30) }}>
                <span className="leading-none shrink-0" style={{ ...KURZIVA, fontSize: u(64), width: u(46) }}>
                  {i + 1}
                </span>
                <span style={{ fontSize: u(34), lineHeight: 1.35 }}>{t}</span>
              </span>
            ))}
          </span>
          <span className="absolute right-0 top-0" style={{ width: u(331), height: u(331) }}>
            <Qr kod={kod} />
          </span>
        </span>
      </span>
    </span>
  );
}

/** Karta, která se při změně strany otočí. Dvě plochy (přední a zadní) se střídají, každé otočení je o 180°. */
export function OtocnaKarta({
  strana,
  p,
  delka,
  diskretni,
  rod,
  pro,
  od,
  kod,
}: {
  strana: Strana;
  p: Poukaz;
  delka: Delka;
  diskretni: boolean;
  rod?: Rod;
  pro: string;
  od: string;
  kod: string;
}) {
  // Stav z minulého vykreslení (vzor React „storing information from previous renders“): n = počet otočení
  const [stav, setStav] = useState<{ n: number; a: Strana; b: Strana; posledni: Strana }>({ n: 0, a: strana, b: "rub", posledni: strana });
  if (stav.posledni !== strana) {
    const n = stav.n + 1;
    setStav(n % 2 === 0 ? { n, a: strana, b: stav.b, posledni: strana } : { n, a: stav.a, b: strana, posledni: strana });
  }
  const plocha = (s: Strana): ReactNode =>
    s === "lic" ? <Lic p={p} delka={delka} diskretni={diskretni} rod={rod} /> : s === "rub" ? <Rub pro={pro} od={od} /> : <Vnitrek p={podobaPodleRodu(p, rod)} kod={kod} diskretni={diskretni} />;
  const skryt: CSSProperties = { backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" };
  return (
    <span className="block [perspective:1400px]" aria-label={POPIS_STRANY[strana]}>
      <span
        className="relative block transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none [transform-style:preserve-3d]"
        style={{ transform: `rotateY(${stav.n * 180}deg)` }}
      >
        <span className="block" style={skryt} aria-hidden={stav.n % 2 !== 0}>
          {plocha(stav.a)}
        </span>
        <span className="absolute inset-0 block" style={{ ...skryt, transform: "rotateY(180deg)" }} aria-hidden={stav.n % 2 === 0}>
          {plocha(stav.b)}
        </span>
      </span>
    </span>
  );
}

/** Tlačítko Otočit: z přední strany na poslední zadní (rub, nebo vnitřek po psaní kódu) a zpět. */
export function Otocit({ strana, zadni, otoc, className = "" }: { strana: Strana; zadni: Strana; otoc: (s: Strana) => void; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 min-w-0 ${className}`}>
      <button
        type="button"
        onClick={() => otoc(strana === "lic" ? zadni : "lic")}
        className="shrink-0 inline-flex items-center gap-2 min-h-[40px] px-4 rounded-full border border-[var(--gold-25)] text-[14px] font-medium text-[var(--gold)] hover:border-[var(--gold)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
          <path d="M21 3v5h-5" />
        </svg>
        Otočit
      </button>
      <span aria-live="polite" className="text-[13px] leading-[1.3] text-[var(--cream-60)] truncate">
        {POPIS_STRANY[strana]}
      </span>
    </span>
  );
}
