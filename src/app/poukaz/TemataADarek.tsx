"use client";

import { useEffect, useRef, useState } from "react";
import { DELKY, OBLASTI, POUKAZY, PRVNICH, PRVNICH_MOBIL, VYCHOZI_TEMA, headlineText, podlePoradi, podobaPodleRodu, poukazPodleId, rodKarty, type Delka, type Oblast, type Rod } from "@/data/poukazy";
import { AnimatedSection } from "@/components/AnimatedSection";
import { KURZIVA, Lic } from "./Lic";
import { Lupa } from "./Lupa";
import { TipKTematu } from "./TipKTematu";
import type { Tip } from "./tipy";

/* Sekce Témata (#temata) a generátor (#darek). Výběr líce drží i adresa (?tema=06, u karet s rodovou
   podobou i &rod=ona), aby šel sdílet. PDF vzniká jen v prohlížeči (pdf.ts se načte až po kliknutí). */

type Filtr = "vse" | "vanoce" | Oblast;
const FILTRY: { id: Filtr; label: string }[] = [
  { id: "vse", label: "Vše" },
  { id: "vanoce", label: "Vánoce" },
  ...OBLASTI.map((o) => ({ id: o, label: o })),
];

/* Délky na líci: měsíc nenabízíme, tlačíme půl roku a rok (Jakub 6. 12. večer). */
const DELKY_NABIDKA = DELKY.filter((d) => d.id !== "mesic");

/** Jméno na kartu: bez emoji a řídicích znaků (kaligrafické písmo je nemá), nejvýš 32 znaků. */
const cistiJmeno = (t: string) => t.replace(/[\p{Extended_Pictographic}\p{Cc}\u200d\ufe0f]/gu, "").slice(0, 32);
const jeRod = (x: string | null): x is Rod => x === "ona" || x === "on";

/* Přímo dialog „Darovat předplatné Šimrání“, ne profil (zadání 45, 6. 12. večer; stejný odkaz dává Forendors jako tip na dárek). */
const FORENDORS = "https://www.forendors.cz/darovat-predplatne?handle=simrani.cz";
const KICKER = "text-[11px] md:text-[12px] tracking-[3px] uppercase text-[var(--gold)] font-normal";
const H2 = "m-0 font-headline font-normal text-[40px] md:text-[64px] leading-[1.04] text-[var(--cream)]";
const LABEL = "text-[13px] text-[var(--cream-60)]";
const INPUT =
  "w-full rounded-[4px] border border-[var(--gold-25)] bg-[var(--wine-bg)] px-4 py-3 text-[16px] text-[var(--cream)] placeholder:text-[var(--cream-35)] outline-none transition-colors focus:border-[var(--gold)] focus-visible:ring-2 focus-visible:ring-[var(--gold)]/40";
const PILULKA_ZLATA =
  "inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[var(--gold)] text-[15px] font-semibold text-[var(--deep)] hover:bg-[var(--cream)] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(197,155,104,0.28)] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)] disabled:opacity-60 disabled:hover:translate-y-0";
const VOLBA =
  "cursor-pointer px-4 py-2 rounded-full border border-[var(--gold-25)] text-[14px] text-[var(--gold)] transition-colors hover:border-[var(--gold)] has-[:checked]:bg-[var(--gold)] has-[:checked]:border-[var(--gold)] has-[:checked]:text-[var(--deep)] has-[:checked]:font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--gold)]";
const PILULKA_OBRYS =
  "inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-[var(--gold-25)] text-[15px] font-medium text-[var(--cream)] hover:border-[var(--gold)] hover:text-[var(--gold)] hover:-translate-y-0.5 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]";

function Krok({ n, nadpis, children, className = "" }: { n: number; nadpis: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`grid grid-cols-[44px_minmax(0,1fr)] md:grid-cols-[56px_minmax(0,1fr)] gap-x-3 ${className}`}>
      <span aria-hidden className="font-headline text-[40px] md:text-[48px] leading-none text-[var(--gold)]" style={KURZIVA}>
        {n}
      </span>
      <div className="flex flex-col gap-4 min-w-0">
        <h3 className="m-0 font-headline font-normal text-[24px] md:text-[28px] leading-[1.15] text-[var(--cream)]">
          <span className="sr-only">Krok {n}: </span>
          {nadpis}
        </h3>
        {children}
      </div>
    </div>
  );
}

/** Tři linkové piktogramy skládání: list, spodní třetina dozadu, horní třetina dozadu. */
function Skladani() {
  const tah = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const carka = { ...tah, strokeDasharray: "2.5 2.5", opacity: 0.7 };
  const sipka = (d: string, hrot: string) => (
    <>
      <path d={d} {...tah} />
      <path d={hrot} {...tah} />
    </>
  );
  return (
    <div role="img" aria-label="Skládání: list A4, spodní třetinu přehni dozadu, pak horní třetinu dozadu" className="flex items-center gap-3 text-[var(--gold)]">
      <svg viewBox="0 0 48 64" className="w-10 h-[54px]">
        <rect x="9" y="4" width="30" height="56" rx="1" {...tah} />
        <path d="M5 22.7h4M39 22.7h4M5 41.3h4M39 41.3h4" {...tah} opacity={0.7} />
      </svg>
      <span aria-hidden className="text-[var(--cream-35)] text-[14px]">›</span>
      <svg viewBox="0 0 48 64" className="w-10 h-[54px]">
        <rect x="9" y="4" width="30" height="37.3" rx="1" {...tah} />
        <rect x="9" y="41.3" width="30" height="18.7" rx="1" {...carka} />
        {sipka("M43 54c4-5 4-12-1-17", "M39.5 39.5l2.6-2.6 2.6 2.4")}
      </svg>
      <span aria-hidden className="text-[var(--cream-35)] text-[14px]">›</span>
      <svg viewBox="0 0 48 64" className="w-10 h-[54px]">
        <rect x="9" y="22.7" width="30" height="18.6" rx="1" {...tah} />
        <rect x="9" y="4" width="30" height="18.7" rx="1" {...carka} />
        {sipka("M43 10c4 5 4 12-1 17", "M39.5 24.5l2.6 2.6 2.6-2.4")}
      </svg>
    </div>
  );
}

/** „další 3 témata“, „dalších 13 témat“; „zbylá 3 témata“, „zbylých 13 témat“. */
const temat = (n: number) => (n === 1 ? "téma" : n <= 4 ? "témata" : "témat");
const dalsich = (n: number) => `${n <= 4 ? "další" : "dalších"} ${n} ${temat(n)}`;
const zbylych = (n: number) => (n === 1 ? "zbylé téma" : `${n <= 4 ? "zbylá" : "zbylých"} ${n} ${temat(n)}`);

export function TemataADarek({ tipy }: { tipy: Record<string, Tip> }) {
  const [filtr, setFiltr] = useState<Filtr>("vse");
  const [vybrane, setVybrane] = useState(VYCHOZI_TEMA);
  /** Volba Jí / Jemu; null = výchozí podoba karty. */
  const [rodVolba, setRodVolba] = useState<Rod | null>(null);
  const [pro, setPro] = useState("");
  const [od, setOd] = useState("");
  const [kod, setKod] = useState("");
  const [delka, setDelka] = useState<Delka>("");
  const [diskretni, setDiskretni] = useState(false);
  const [stav, setStav] = useState<"" | "pracuji" | "chyba">("");
  /** Hotové PDF pro záložní odkaz (Safari na iPhonu někdy samo stažení nespustí). */
  const [pdf, setPdf] = useState<{ url: string; nazev: string } | null>(null);
  /** Odkrývání mřížky ve „Vše“: 0 = první várka (desktop PRVNICH, telefon PRVNICH_MOBIL), 1 = telefon s polovinou zbytku, 2 = vše. */
  const [krok, setKrok] = useState<0 | 1 | 2>(0);
  /** Vybral téma sám (klik nebo ?tema v adrese); do té doby se tip k tématu neukazuje. */
  const [zvoleno, setZvoleno] = useState(false);
  const nadpisDarek = useRef<HTMLHeadingElement>(null);
  const koren = useRef<HTMLDivElement>(null);

  // Sdílený odkaz ?tema=12&rod=ona předvybere líc i podobu textu (adresu čteme až v prohlížeči).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = poukazPodleId(q.get("tema"));
    if (!t) return;
    setVybrane(t.id);
    setZvoleno(true);
    const r = q.get("rod");
    if (t.rod && jeRod(r)) setRodVolba(r);
  }, []);

  const p = poukazPodleId(vybrane) ?? poukazPodleId(VYCHOZI_TEMA) ?? POUKAZY[0];
  const rod = rodKarty(p, rodVolba);

  /** Zapíše téma a podobu textu do adresy (rod jen u karet, které ho mají). */
  const zapisAdresu = (id: string, r: Rod | undefined, hash?: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("tema", id);
    if (r) url.searchParams.set("rod", r);
    else url.searchParams.delete("rod");
    if (hash) url.hash = hash;
    window.history.replaceState(null, "", url);
  };
  const seznam = POUKAZY.filter((x) => (filtr === "vse" ? true : filtr === "vanoce" ? x.vanoce : x.oblast === filtr)).sort(podlePoradi);
  /** Ve „Vše“ postupně (Jakub 6. 12. večer): desktop prvních PRVNICH a pak vše; telefon PRVNICH_MOBIL, pak polovina zbytku, pak zbytek.
      Zkracuje se jen, když je vybrané téma mezi ukázanými (jinak vše, ať vybraná karta nezmizí). Telefon skrývá karty nad PRVNICH_MOBIL
      jen třídou, bez zjišťování šířky v JS, ať mřížka po načtení neposkočí. */
  const polovina = PRVNICH_MOBIL + Math.ceil((seznam.length - PRVNICH_MOBIL) / 2);
  const limit = krok === 0 ? PRVNICH : krok === 1 ? polovina : seznam.length;
  const zkratit = filtr === "vse" && krok < 2 && seznam.slice(0, limit).some((x) => x.id === vybrane);
  const viditelne = zkratit ? seznam.slice(0, limit) : seznam;

  const vyber = (id: string, zKlavesnice: boolean) => {
    setVybrane(id);
    setZvoleno(true);
    setRodVolba(null);
    const nova = poukazPodleId(id);
    zapisAdresu(id, nova ? rodKarty(nova) : undefined, "darek");
    const plynule = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("darek")?.scrollIntoView({ behavior: plynule ? "smooth" : "auto", block: "start" });
    if (zKlavesnice) nadpisDarek.current?.focus({ preventScroll: true });
  };

  const stahnout = async () => {
    if (!koren.current) return;
    setStav("pracuji");
    setPdf(null);
    try {
      const { stahnoutPdf } = await import("./pdf");
      const hotovo = await stahnoutPdf({ p: podobaPodleRodu(p, rod), pro: pro.trim(), od: od.trim(), kod, delka, diskretni, koren: koren.current });
      setPdf(hotovo);
      setStav("");
    } catch (e) {
      console.error(e);
      setStav("chyba");
    }
  };

  return (
    <div ref={koren}>
      {/* 3. Témata */}
      <section id="temata" className="scroll-mt-4 px-5 md:px-12 py-16 md:py-[110px]">
        <div className="max-w-[1180px] mx-auto flex flex-col gap-8 md:gap-10">
          <AnimatedSection className="flex flex-col gap-4">
            <div className={KICKER}>30 témat</div>
            {/* Nadpis odpovídá odkazu „Vybrat grafiku s tématem“ v heroi (skok na stránce, NN/g In-Page Links). */}
            <h2 className={H2}>
              Vyber grafiku <span className="text-[var(--gold)]" style={KURZIVA}>s{"\u00A0"}tématem</span>
            </h2>
          </AnimatedSection>

          <div className="-mx-5 md:mx-0 overflow-x-auto scrollbar-hide">
            <div role="group" aria-label="Filtr témat" className="flex gap-2 px-5 md:px-0 w-max md:w-auto md:flex-wrap">
              {FILTRY.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filtr === f.id}
                  onClick={() => setFiltr(f.id)}
                  className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-full border text-[14px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] ${
                    filtr === f.id
                      ? "bg-[var(--gold)] border-[var(--gold)] text-[var(--deep)] font-semibold"
                      : "border-[var(--gold-25)] text-[var(--gold)] hover:border-[var(--gold)]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <ul className="list-none m-0 p-0 grid md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-7">
            {viditelne.map((x, i) => {
              const aktivni = x.id === vybrane;
              return (
                <li key={x.id} className={zkratit && krok === 0 && i >= PRVNICH_MOBIL && !aktivni ? "hidden md:block" : undefined}>
                  <button
                    type="button"
                    aria-pressed={aktivni}
                    aria-label={`Vybrat téma: ${headlineText(x)}${x.akcent ? " " + x.akcent : ""}`}
                    onClick={(e) => vyber(x.id, e.detail === 0)}
                    className={`block w-full p-0 border-0 bg-transparent cursor-pointer rounded-[2px] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(107,26,51,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-[var(--cream)] ${
                      aktivni ? "ring-2 ring-[var(--gold)] ring-offset-[5px] ring-offset-[var(--deep)]" : ""
                    }`}
                  >
                    <Lic p={x} />
                  </button>
                </li>
              );
            })}
          </ul>

          {zkratit && (
            <div>
              {krok === 0 && (
                <div className="hidden md:block">
                  <button type="button" onClick={() => setKrok(2)} className={PILULKA_OBRYS}>
                    Ukázat {dalsich(seznam.length - PRVNICH)}
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
                  </button>
                </div>
              )}
              <div className="md:hidden">
                <button type="button" onClick={() => setKrok(krok === 0 ? 1 : 2)} className={PILULKA_OBRYS}>
                  Ukázat {krok === 0 ? dalsich(polovina - PRVNICH_MOBIL) : zbylych(seznam.length - polovina)}
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
                </button>
              </div>
            </div>
          )}

          {/* Tip k tématu až po vlastním výběru, ať výchozí karta nezabírá místo (Jakub 6. 12. večer). */}
          {zvoleno && <TipKTematu p={p} tip={tipy[p.slug]} />}
        </div>
      </section>

      {/* 4. Generátor */}
      <section id="darek" className="scroll-mt-4 relative px-5 md:px-12 py-16 md:py-[110px] bg-[var(--wine-bg)] overflow-x-clip">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-48 -top-24 w-[640px] h-[640px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(107,26,51,0.45) 0%, rgba(42,15,38,0) 70%)" }}
        />
        <div className="relative max-w-[1180px] mx-auto flex flex-col gap-10 md:gap-14">
          <AnimatedSection className="flex flex-col gap-4">
            <div className={KICKER}>Tvoje dárkové předplatné</div>
            <h2 ref={nadpisDarek} tabIndex={-1} className={`${H2} outline-none`}>
              Tři kroky <span className="text-[var(--gold)]" style={KURZIVA}>a máš dárek</span>
            </h2>
          </AnimatedSection>

          {/* Na telefonu drží vybraná grafika nahoře, dokud vyplňuješ (Jakub 6. 12. večer: „vybral jsem kartu a pak ji neviděl“). */}
          {/* Bez backdrop-blur: rozmazání pod přilepenou lištou se na telefonu přepočítávalo každý snímek scrollu a lišta se sekala
              (Jakub 6. 12. večer). Pevné pozadí a vlastní kompoziční vrstva (translateZ, contain), náhled větší (104 → 140 px). */}
          <div className="lg:hidden sticky top-0 z-30 -mx-5 px-5 -my-4 py-2.5 flex items-center gap-3 bg-[rgb(42,15,38)] border-b border-[var(--gold-10)] [transform:translateZ(0)] [will-change:transform] [contain:layout_paint]">
            <div className="w-[140px] shrink-0 rounded-[2px] overflow-hidden shadow-[0_6px_18px_rgba(10,2,8,0.5)]">
              <Lic p={p} delka={delka} diskretni={diskretni} rod={rod} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="m-0 text-[11px] tracking-[2px] uppercase text-[var(--gold)]">Tvoje grafika</p>
              <p className="m-0 text-[14px] leading-[1.35] text-[var(--cream)] line-clamp-3">{headlineText(podobaPodleRodu(p, rod))}</p>
            </div>
            <a href="#temata" className="shrink-0 min-h-[44px] inline-flex items-center text-[13px] text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4">
              Změnit
            </a>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-x-14 gap-y-12">
            <Krok n={1} nadpis="Zaplať na Forendors" className="lg:col-start-1 lg:row-start-1">
              <p className="m-0 text-[15px] md:text-[16px] leading-[1.6] text-[var(--cream-60)]">
                Otevře se rovnou darování Šimrání. Vyber půl roku, nebo rok, kód ti přijde e-mailem.
              </p>
              <div>
                <a href={FORENDORS} target="_blank" rel="noopener noreferrer" className={PILULKA_OBRYS}>
                  Otevřít Forendors
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M7 17 17 7" />
                    <path d="M8 7h9v9" />
                  </svg>
                  <span className="sr-only">(otevře se v nové záložce)</span>
                </a>
              </div>
            </Krok>

            <Krok n={2} nadpis="Napiš jména a kód" className="lg:col-start-1 lg:row-start-2">
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className={LABEL}>Pro koho</span>
                  <input value={pro} onChange={(e) => setPro(cistiJmeno(e.target.value))} placeholder="Jana" maxLength={32} autoComplete="off" className={INPUT} />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={LABEL}>Od koho</span>
                  <input value={od} onChange={(e) => setOd(cistiJmeno(e.target.value))} placeholder="Petr" maxLength={32} autoComplete="off" className={INPUT} />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className={LABEL}>Aktivační kód</span>
                <input
                  value={kod}
                  onChange={(e) => setKod(e.target.value.replace(/[^0-9A-Za-z]/g, "").toUpperCase())}
                  placeholder="HVUEU5"
                  maxLength={24}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  className={`${INPUT} font-semibold tracking-[0.2em] uppercase`}
                />
              </label>
              <fieldset className="m-0 p-0 border-0 flex flex-col gap-2">
                <legend className={`${LABEL} mb-1.5`}>Délka na líci</legend>
                <div className="flex flex-wrap gap-2">
                  {DELKY_NABIDKA.map((d) => (
                    <label key={d.id || "nic"} className={VOLBA}>
                      <input type="radio" name="delka" value={d.id} checked={delka === d.id} onChange={() => setDelka(d.id)} className="sr-only" />
                      {d.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="flex items-center gap-3 cursor-pointer text-[15px] text-[var(--cream)]">
                <input type="checkbox" checked={diskretni} onChange={(e) => setDiskretni(e.target.checked)} className="w-5 h-5 accent-[var(--gold)] shrink-0" />
                Diskrétní líc: téma schovám dovnitř
              </label>
            </Krok>

            <div className="lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:self-start lg:sticky lg:top-8 flex flex-col gap-4">
              <div className="rounded-[2px] shadow-[0_30px_80px_rgba(10,2,8,0.6)]">
                <Lupa>
                  <Lic p={p} delka={delka} diskretni={diskretni} rod={rod} />
                </Lupa>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <p className="m-0 text-[12px] md:text-[13px] text-[var(--cream-35)]">Jména ani kód nikam neposíláme, PDF vzniká jen v{"\u00A0"}tvém prohlížeči.</p>
                <a href="#temata" className="text-[13px] text-[var(--gold)] hover:text-[var(--cream)] transition-colors">
                  Změnit téma
                </a>
              </div>
            </div>

            <Krok n={3} nadpis="Stáhni, vytiskni, přelož" className="lg:col-start-1 lg:row-start-3">
              <div>
                <button type="button" onClick={stahnout} disabled={stav === "pracuji"} className={PILULKA_ZLATA}>
                  {stav === "pracuji" ? "Chystám PDF…" : "Stáhnout PDF k tisku"}
                </button>
              </div>
              <p className="m-0 text-[14px] leading-[1.6] text-[var(--cream-60)]">Tiskni na A4 na výšku, měřítko 100{"\u00A0"}%. Nejdřív přelož spodní třetinu dozadu, pak horní, podle čárek na okraji.</p>
              <Skladani />
              {!kod && (
                <p className="m-0 text-[13px] leading-[1.6] text-[var(--cream-35)] border-l-2 border-[var(--gold-25)] pl-3">
                  Kód zatím nemáš? Nevadí. Na listu zůstane prázdný rámeček, kód do něj dopíšeš rukou.
                </p>
              )}
              {pdf && stav === "" && (
                <p className="m-0 text-[13px] leading-[1.6] text-[var(--cream-60)]">
                  PDF je hotové. Když se nestáhlo samo,{" "}
                  <a href={pdf.url} download={pdf.nazev} className="text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4">
                    otevři ho tady
                  </a>
                  .
                </p>
              )}
              <p role="status" aria-live="polite" className={`m-0 text-[13px] text-[#F0A496] ${stav === "chyba" ? "" : "sr-only"}`}>
                {stav === "chyba" ? "PDF se nepodařilo vytvořit. Zkus to prosím znovu, případně v jiném prohlížeči." : ""}
              </p>
            </Krok>
          </div>
        </div>
      </section>
    </div>
  );
}
