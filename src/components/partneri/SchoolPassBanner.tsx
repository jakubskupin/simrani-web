import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { Great_Vibes, Marcellus, Montserrat } from "next/font/google";
import { DoTerminu } from "./DoTerminu";

/*
 * Partnerská reklama: School Pass Pavline Kan (DOTKNI SE jeHO), Markéta je v jejím Affiliate Clubu.
 * Návrh: pen.dev marketa-simrani.pen, rámy „Abeceda intimity 16“ (pruh 916 × 220), „16b“ (pruh 1184 × 240)
 * a „16m“ (karty 350 × 440). Pruh drží poměr stran návrhu, všechny rozměry jsou v cqw kontejneru.
 * Kampaň (premiéra a kód SIMRANI) končí 31. 12. 2026, pak se banner sám skryje.
 */

const display = Marcellus({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-sp-display", display: "swap" });
const script = Great_Vibes({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-sp-script", display: "swap" });
const body = Montserrat({ weight: ["400", "500", "700"], subsets: ["latin", "latin-ext"], variable: "--font-sp-body", display: "swap" });

export const SCHOOL_PASS_KONEC = "2026-12-31T23:59:59+01:00";

const odkaz = (umisteni: string) =>
  `https://vysimranydotek.cz/?utm_source=simrani.cz&utm_medium=banner&utm_campaign=schoolpass-premiera-2026&utm_content=${umisteni}`;

const B = { deep: "#2A0711", burg: "#490B1E", pink: "#E19CD5", light: "#F6DCEF" };
const NB = " ";
const IMG = "/partneri/schoolpass";

type Plocha = { W: number; H: number };

/** Absolutní poloha v procentech plochy návrhu. */
const pos = (p: Plocha, x: number, y: number, w?: number, h?: number): CSSProperties => ({
  position: "absolute",
  left: `${(x / p.W) * 100}%`,
  top: `${(y / p.H) * 100}%`,
  ...(w !== undefined ? { width: `${(w / p.W) * 100}%` } : {}),
  ...(h !== undefined ? { height: `${(h / p.H) * 100}%` } : {}),
});

/** Velikost v jednotkách šířky kontejneru (px návrhu → cqw). */
const cq = (p: Plocha, px: number) => `${(px / p.W) * 100}cqw`;

const fDisplay = "var(--font-sp-display), Georgia, serif";
const fScript = "var(--font-sp-script), cursive";
const fBody = "var(--font-sp-body), system-ui, sans-serif";

function Text({ p, x, y, size, font, color, children, extra }: { p: Plocha; x: number; y: number; size: number; font: string; color: string; children: ReactNode; extra?: CSSProperties }) {
  return (
    <span style={{ ...pos(p, x, y), fontFamily: font, fontSize: cq(p, size), color, lineHeight: 1.2, whiteSpace: "nowrap", ...extra }}>
      {children}
    </span>
  );
}

function Obr({ p, src, x, y, w, h, sizes }: { p: Plocha; src: string; x: number; y: number; w: number; h: number; sizes: string }) {
  return (
    <span style={pos(p, x, y, w, h)}>
      <Image src={`${IMG}/${src}`} alt="" fill sizes={sizes} className="object-contain" />
    </span>
  );
}

function Logo({ p, x, y, s }: { p: Plocha; x: number; y: number; s: number }) {
  return (
    <span style={{ ...pos(p, x, y, s), aspectRatio: "1", borderRadius: "50%", overflow: "hidden", boxShadow: "0 0 0 1px #E19CD555" }}>
      <Image src={`${IMG}/dsj-logo.webp`} alt="DOTKNI SE jeHO" fill sizes="48px" className="object-cover" />
    </span>
  );
}

function Sipka({ size }: { size: string }) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" style={{ fontSize: size }} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function Cta({ p, x, y, h, w, text = "Odemknout kurzy" }: { p: Plocha; x: number; y: number; h: number; w?: number; text?: string }) {
  return (
    <span
      className="transition-transform duration-300 group-hover:scale-[1.04] group-hover:shadow-[0_8px_24px_rgba(225,156,213,0.35)]"
      style={{
        ...pos(p, x, y, w, h),
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: cq(p, 8),
        padding: `0 ${cq(p, 20)}`,
        borderRadius: 999,
        background: B.pink,
        color: B.burg,
        fontFamily: fBody,
        fontWeight: 700,
        fontSize: cq(p, 13),
        whiteSpace: "nowrap",
        transformOrigin: "left center",
      }}
    >
      {text}
      <Sipka size={cq(p, 15)} />
    </span>
  );
}

function Pecet({ p, x, y, s, f1, f2 }: { p: Plocha; x: number; y: number; s: number; f1: number; f2: number }) {
  return (
    <span
      style={{
        ...pos(p, x, y, s),
        aspectRatio: "1",
        borderRadius: "50%",
        background: B.pink,
        color: B.burg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: cq(p, 2),
        boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
      }}
    >
      <span style={{ fontFamily: fDisplay, fontSize: cq(p, f1), lineHeight: 1.1 }}>{`−100${NB}EUR`}</span>
      <span style={{ fontFamily: fBody, fontWeight: 700, fontSize: cq(p, f2), letterSpacing: "0.17em", lineHeight: 1.2 }}>KÓD SIMRANI</span>
    </span>
  );
}

function Klic({ p, x, y, s }: { p: Plocha; x: number; y: number; s: number }) {
  return (
    <span
      style={{
        ...pos(p, x, y),
        height: cq(p, 44 * s),
        display: "inline-flex",
        alignItems: "center",
        gap: cq(p, 10 * s),
        padding: `0 ${cq(p, 18 * s)} 0 ${cq(p, 12 * s)}`,
        borderRadius: cq(p, 10 * s),
        background: B.pink,
        color: B.burg,
        transform: "rotate(-10deg)",
        transformOrigin: "top left",
        boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
      }}
    >
      <span style={{ width: cq(p, 12 * s), height: cq(p, 12 * s), borderRadius: "50%", background: B.burg, flex: "none" }} />
      <span style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: fDisplay, fontSize: cq(p, 20 * s), letterSpacing: "0.1em", lineHeight: 1.15 }}>SIMRANI</span>
        <span style={{ fontFamily: fBody, fontWeight: 700, fontSize: cq(p, 9 * s), letterSpacing: "0.11em", lineHeight: 1.2 }}>{`−100${NB}EUR`}</span>
      </span>
    </span>
  );
}

/** Tři krabice kurzů (Ženské archetypy, Lingam masáž, Autorská masáž vpředu). */
function Krabice({ p, x, y, h, sizes }: { p: Plocha; x: number; y: number; h: number; sizes: string }) {
  const w = h * 0.654;
  return (
    <>
      <Obr p={p} src="archetypy-box.webp" x={x} y={y + h * 0.1} w={w * 0.9} h={h * 0.9} sizes={sizes} />
      <Obr p={p} src="lingam-box.webp" x={x + w * 1.1} y={y + h * 0.1} w={w * 0.9} h={h * 0.9} sizes={sizes} />
      <Obr p={p} src="autorska-box.webp" x={x + w * 0.5} y={y} w={w} h={h} sizes={sizes} />
    </>
  );
}

function Platno({ p, bg, children }: { p: Plocha; bg: string; children: ReactNode }) {
  return (
    <span
      className="relative block overflow-hidden rounded-[6px] @container transition-shadow duration-300 group-hover:shadow-[0_14px_44px_rgba(225,156,213,0.16)]"
      style={{ aspectRatio: `${p.W} / ${p.H}`, background: bg }}
    >
      {children}
    </span>
  );
}

const SUB_VYSIMRANY = "Tři online kurzy Pavline Kan na celý rok.";
const TERMIN = `Kód platí do 31.${NB}12.`;

function PruhVysimrany() {
  const p = { W: 916, H: 220 };
  return (
    <Platno p={p} bg={`linear-gradient(90deg, ${B.deep}, ${B.burg})`}>
      <Obr p={p} src="pass-cut.webp" x={478} y={46} w={420} h={219} sizes="(min-width: 1280px) 420px, 46vw" />
      <Pecet p={p} x={416} y={26} s={112} f1={21} f2={8.5} />
      <Text p={p} x={40} y={26} size={50} font={fDisplay} color={B.light} extra={{ letterSpacing: "0.02em" }}>VYŠIMRANÝ</Text>
      <Text p={p} x={236} y={58} size={64} font={fScript} color={B.pink}>dotek</Text>
      <Text p={p} x={40} y={132} size={13} font={fBody} color="#F6DCEFCC">{SUB_VYSIMRANY}</Text>
      <Cta p={p} x={40} y={160} h={38} />
      <Text p={p} x={236} y={172} size={11} font={fBody} color="#F6DCEF99">{TERMIN}</Text>
      <Logo p={p} x={862} y={12} s={42} />
    </Platno>
  );
}

function KartaVysimrany() {
  const p = { W: 350, H: 440 };
  return (
    <Platno p={p} bg={`linear-gradient(180deg, ${B.burg}, ${B.deep})`}>
      <Obr p={p} src="pass-cut.webp" x={8} y={58} w={334} h={174} sizes="(max-width: 480px) 90vw, 400px" />
      <Pecet p={p} x={236} y={30} s={92} f1={17} f2={7.5} />
      <Text p={p} x={24} y={244} size={40} font={fDisplay} color={B.light} extra={{ letterSpacing: "0.025em" }}>VYŠIMRANÝ</Text>
      <Text p={p} x={168} y={272} size={52} font={fScript} color={B.pink}>dotek</Text>
      <Text p={p} x={24} y={334} size={13} font={fBody} color="#F6DCEFCC" extra={{ lineHeight: 1.45, whiteSpace: "normal", width: `${(300 / p.W) * 100}%` }}>
        {SUB_VYSIMRANY}
        <br />
        {TERMIN}
      </Text>
      <Cta p={p} x={24} y={380} w={302} h={42} />
      <Logo p={p} x={16} y={14} s={34} />
    </Platno>
  );
}

function PruhPavline() {
  const p = { W: 1184, H: 240 };
  return (
    <Platno p={p} bg={`linear-gradient(90deg, ${B.deep}, ${B.burg})`}>
      <Krabice p={p} x={760} y={28} h={232} sizes="(min-width: 1280px) 152px, 13vw" />
      <Klic p={p} x={640} y={140} s={1.1} />
      <Text p={p} x={48} y={30} size={54} font={fDisplay} color={B.light} extra={{ letterSpacing: "0.02em" }}>CELÝ ROK</Text>
      <Text p={p} x={236} y={80} size={66} font={fScript} color={B.pink}>s Pavline</Text>
      <Text p={p} x={48} y={152} size={14} font={fBody} color="#F6DCEFCC">Ženské archetypy, Autorská masáž a Lingam masáž v jednom School Passu.</Text>
      <Cta p={p} x={48} y={182} h={38} />
      <Text p={p} x={246} y={195} size={11} font={fBody} color="#F6DCEF99">{TERMIN}</Text>
      <Logo p={p} x={1124} y={14} s={44} />
    </Platno>
  );
}

function KartaPavline() {
  const p = { W: 350, H: 440 };
  return (
    <Platno p={p} bg={`linear-gradient(180deg, ${B.burg}, ${B.deep})`}>
      <Krabice p={p} x={56} y={30} h={200} sizes="(max-width: 480px) 38vw, 160px" />
      <Klic p={p} x={20} y={170} s={0.95} />
      <Text p={p} x={24} y={244} size={40} font={fDisplay} color={B.light} extra={{ letterSpacing: "0.025em" }}>CELÝ ROK</Text>
      <Text p={p} x={156} y={278} size={52} font={fScript} color={B.pink}>s Pavline</Text>
      <Text p={p} x={24} y={334} size={13} font={fBody} color="#F6DCEFCC" extra={{ lineHeight: 1.45, whiteSpace: "normal", width: `${(300 / p.W) * 100}%` }}>
        Tři její online kurzy v jednom School Passu.
        <br />
        {TERMIN}
      </Text>
      <Cta p={p} x={24} y={380} w={302} h={42} />
      <Logo p={p} x={300} y={14} s={34} />
    </Platno>
  );
}

const VARIANTY = {
  vysimrany: { umisteni: "intimita-masaz", Pruh: PruhVysimrany, Karta: KartaVysimrany },
  pavline: { umisteni: "host-pavline-kan", Pruh: PruhPavline, Karta: KartaPavline },
} as const;

/**
 * Reklama School Pass. Široký kontejner (720 px a víc) = podlouhlý pruh, užší = karta pro mobil.
 * Každý tvar má vlastní utm_content, ať je v datech vidět desktop a mobil zvlášť.
 */
export function SchoolPassBanner({ varianta }: { varianta: keyof typeof VARIANTY }) {
  if (Date.now() > Date.parse(SCHOOL_PASS_KONEC)) return null;
  const v = VARIANTY[varianta];
  const popis = `Reklama: School Pass Pavline Kan, tři online kurzy na rok, s kódem SIMRANI o 100 EUR méně do 31. 12. 2026`;
  return (
    <DoTerminu konec={SCHOOL_PASS_KONEC}>
      <aside aria-label="Reklama" className={`${display.variable} ${script.variable} ${body.variable} @container flex flex-col gap-5`}>
        <p className="m-0 text-[11px] tracking-[3px] uppercase text-[var(--cream-35)]">Reklama · partnerka Šimrání</p>
        <a href={odkaz(v.umisteni)} target="_blank" rel="sponsored noopener" aria-label={popis} className="group hidden @[720px]:block">
          <v.Pruh />
        </a>
        <a href={odkaz(`${v.umisteni}-mobil`)} target="_blank" rel="sponsored noopener" aria-label={popis} className="group block w-full max-w-[420px] @[720px]:hidden">
          <v.Karta />
        </a>
      </aside>
    </DoTerminu>
  );
}
