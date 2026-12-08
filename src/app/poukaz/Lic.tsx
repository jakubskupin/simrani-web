import type { CSSProperties } from "react";
import { DISKRETNI, kickerLice, mezeraPo, vazby, headlineText, podobaPodleRodu, type Delka, type Poukaz, type Rod } from "@/data/poukazy";
import { BARVY, MIRY } from "./navrh";
import { S_GLYF, S_SLEPOTISK } from "./sGlyf";

/* Líc dárkového předplatného (210 × 99 mm). Škáluje se podle šířky: všechny míry jsou v cqw kontejneru.
   Zákazy (Jakub 5. 12. 2026): žádný stín pod textem, kovový přechod v písmu, zlaté ovály, pečeti ani mašle.
   Jen span prvky, aby líc mohl ležet i uvnitř tlačítka (výběr tématu). */

const cqw = (n: number) => `${n}cqw`;
export const KURZIVA: CSSProperties = { fontFamily: "var(--font-fraunces-it), var(--font-fraunces), serif", fontStyle: "italic" };
const KALIGRAFIE: CSSProperties = { fontFamily: "var(--font-great-vibes), cursive" };

/** Pozadí vínového pole: claret, světlejší záře vlevo nahoře, tmavší viněta k okrajům. */
export const POZADI_LICE = [
  `radial-gradient(ellipse 75% 95% at 12% 8%, ${BARVY.zare} 0%, rgba(138,42,69,0.55) 35%, rgba(138,42,69,0) 70%)`,
  `radial-gradient(ellipse 110% 130% at 38% 45%, rgba(61,15,31,0) 50%, rgba(61,15,31,0.85) 100%)`,
  BARVY.claret,
].join(", ");

/** Divoká grafika clawderingu (rám 57 A3). */
const DIVOKA = { pozadi: "#050405", fotka: "/poukaz/clawdering-drapy-ze-tmy.jpg" } as const;

export function ArrowUpRight({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className} style={style}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export function Lic({
  p: karta,
  delka = "",
  diskretni = false,
  rod,
  divoka = false,
  className = "",
}: {
  p: Poukaz;
  delka?: Delka;
  diskretni?: boolean;
  /** Rodová podoba textu (jen u karet s rod); bez ní výchozí podoba. */
  rod?: Rod;
  /** Divoká grafika clawderingu (rám 57, varianta A3 „Víc tmy“): černé pole, rukavice s baňkou vpravo, zlatý znak.
      Zatím jen jako náhled při najetí myší na favorit v mřížce (Jakub 7. 12. 2026), PDF dál tiskne klasickou. */
  divoka?: boolean;
  className?: string;
}) {
  const p = podobaPodleRodu(karta, rod);
  const citace = diskretni ? undefined : p.citace;
  const h = diskretni ? { pred: DISKRETNI.pred, tema: DISKRETNI.tema, po: "" } : { pred: p.pred, tema: p.tema, po: p.po };
  const akcent = diskretni ? undefined : p.akcent;
  const delkaZnaku = headlineText(h).length + (akcent ? akcent.length : 0);
  const velikost = delkaZnaku > MIRY.dlouhy ? MIRY.headlineDlouhy : MIRY.headline;

  return (
    <span
      className={`@container relative block w-full aspect-[210/99] overflow-hidden select-none text-left ${className}`}
      style={{ background: divoka ? DIVOKA.pozadi : POZADI_LICE }}
    >
      {/* Velké vytlačené Š (varianta 32-1): stín vpravo dole, světlo vlevo nahoře, plocha navrch, ořízlé hranou */}
      {!divoka && [
        { d: S_SLEPOTISK.posun, barva: S_SLEPOTISK.stin.barva, alfa: S_SLEPOTISK.stin.alfa },
        { d: -S_SLEPOTISK.posun, barva: S_SLEPOTISK.svetlo.barva, alfa: S_SLEPOTISK.svetlo.alfa },
        { d: 0, barva: S_SLEPOTISK.plocha, alfa: 1 },
      ].map((v, i) => (
        <svg
          key={i}
          aria-hidden
          viewBox={`0 0 ${S_GLYF.w} ${S_GLYF.h}`}
          preserveAspectRatio="none"
          className="absolute pointer-events-none"
          style={{
            left: cqw(S_SLEPOTISK.x + v.d),
            top: cqw(S_SLEPOTISK.y + v.d),
            height: cqw(S_SLEPOTISK.vyska),
            width: cqw((S_SLEPOTISK.vyska * S_GLYF.w) / S_GLYF.h),
            opacity: v.alfa,
          }}
        >
          <path d={S_GLYF.d} fill={v.barva} />
        </svg>
      ))}
      {divoka && (
        <>
          {/* Fotka vpravo (39 % zleva až k okraji), lehce zesvětlená, prolnutá doleva do černé; záře vlevo nahoře přes všechno,
              ať na hraně fotky není šev (stejné vrstvy jako v pen.dev) */}
          <span aria-hidden className="absolute pointer-events-none" style={{ left: "39.29%", top: 0, bottom: 0, right: 0, backgroundImage: `url(${DIVOKA.fotka})`, backgroundSize: "cover", backgroundPosition: "center" }} />
          <span aria-hidden className="absolute pointer-events-none" style={{ left: "39.29%", top: 0, bottom: 0, right: 0, background: "rgba(255,255,255,0.12)", mixBlendMode: "overlay" }} />
          <span aria-hidden className="absolute pointer-events-none" style={{ left: "39.05%", top: 0, bottom: 0, width: "35.71%", background: `linear-gradient(to right, ${DIVOKA.pozadi}, rgba(5,4,5,0))` }} />
          <span aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 90% at 12% 8%, #22161A 0%, rgba(34,22,26,0.5) 35%, rgba(34,22,26,0) 70%)" }} />
        </>
      )}
      {/* Zrno papíru přes celé pole */}
      <span
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "url(/poukaz/zrno-svetle.webp)", backgroundSize: "cover", opacity: divoka ? 0.2 : 0.35 }}
      />

      <span
        className="absolute flex flex-col justify-between"
        style={{ left: cqw(MIRY.padX), top: cqw(MIRY.padY), bottom: cqw(MIRY.padY), width: cqw(MIRY.sirkaTextu + 10) }}
      >
        <span className="block font-headline leading-none" style={{ fontSize: cqw(MIRY.wordmark), color: divoka ? BARVY.zlata : BARVY.ivory }}>
          Šimrání
        </span>

        <span className="block">
          <span
            className="block font-body font-medium uppercase leading-none"
            style={{ fontSize: cqw(MIRY.kicker), letterSpacing: cqw(MIRY.kickerTracking), color: BARVY.zlata, marginBottom: cqw(MIRY.mezeraKicker) }}
          >
            {kickerLice(delka)}
          </span>
          <span
            className="block font-headline font-normal"
            style={{ fontSize: cqw(velikost), lineHeight: MIRY.radek, color: BARVY.ivory, maxWidth: cqw(MIRY.sirkaTextu) }}
          >
            {h.pred ? vazby(h.pred) + " " : ""}
            <span style={{ ...KURZIVA, fontSize: `${MIRY.tema}em`, color: BARVY.zlata }}>{vazby(h.tema)}</span>
            {mezeraPo(h.po)}
            {vazby(h.po)}
            {akcent && (
              <span
                className="inline-block whitespace-nowrap"
                style={{ ...KALIGRAFIE, fontSize: `${MIRY.akcent}em`, color: BARVY.zlata, marginLeft: "0.35em", transform: "rotate(-6deg) translateY(-0.15em)" }}
              >
                {akcent}
              </span>
            )}
          </span>
          <span className="block font-body leading-tight" style={{ fontSize: cqw(MIRY.pivot), marginTop: cqw(MIRY.mezeraPivot), color: BARVY.ivory }}>
            {diskretni ? (
              <span className="font-light" style={{ opacity: 0.8 }}>{DISKRETNI.text}</span>
            ) : (
              <>
                <span className="font-light" style={{ opacity: 0.8 }}>{vazby(p.plain)}</span>{" "}
                <span className="font-semibold">{vazby(p.bold)}</span>
              </>
            )}
          </span>
          {citace && (
            <span
              className="block leading-snug"
              style={{ fontSize: cqw(MIRY.citace), marginTop: cqw(MIRY.mezeraCitace), maxWidth: cqw(MIRY.sirkaCitace) }}
            >
              <span style={{ ...KURZIVA, color: BARVY.ivory, opacity: MIRY.citaceAlfa }}>„{vazby(citace.text)}“</span>
              <span className="font-body font-medium" style={{ fontSize: cqw(MIRY.citaceKdo), color: BARVY.zlata }}>
                {" "}
                <span className="whitespace-nowrap">· {citace.kdo}</span>
              </span>
            </span>
          )}
        </span>

        {diskretni ? (
          <span aria-hidden className="block" style={{ height: cqw(MIRY.adresa) }} />
        ) : (
          <span className="flex items-center font-body font-medium leading-none" style={{ fontSize: cqw(MIRY.adresa), color: BARVY.ivory, gap: cqw(1.1) }}>
            <ArrowUpRight style={{ width: "0.85em", height: "0.85em", color: BARVY.zlata, flexShrink: 0 }} />
            {p.url}
          </span>
        )}
      </span>
    </span>
  );
}
