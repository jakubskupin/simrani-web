"use client";

import { useEffect, useRef, useState } from "react";
import { FAVORIT, OBLASTI, POUKAZY, PRVNICH, PRVNICH_MOBIL, VYCHOZI_TEMA, headlineText, podlePoradi, podobaPodleRodu, poukazPodleId, rodKarty, type Delka, type Oblast, type Rod } from "@/data/poukazy";
import { AnimatedSection } from "@/components/AnimatedSection";
import { KURZIVA, Lic } from "./Lic";
import { Lupa } from "./Lupa";
import { OtocnaKarta, Otocit, type Strana } from "./Karta";
import { ClawderingPribeh } from "./ClawderingPribeh";

/* Sekce Témata (#temata) a generátor (#darek). Výběr líce drží i adresa (?tema=06, u karet s rodovou
   podobou i &rod=ona), aby šel sdílet. PDF vzniká jen v prohlížeči (pdf.ts se načte až po kliknutí). */

type Filtr = "vse" | "vanoce" | Oblast;
const FILTRY: { id: Filtr; label: string }[] = [
  { id: "vse", label: "Vše" },
  { id: "vanoce", label: "Vánoce" },
  ...OBLASTI.map((o) => ({ id: o, label: o })),
];

/* Délky v kroku 1 (rám 55-A2, Jakub 7. 12.): volba se napíše i na líc. Výchozí rok, stejně jako dialog na Forendors;
   měsíc nenabízíme, „neuvádět“ odpadlo. */
const DELKY_KARTY: { id: Delka; label: string; cena: string; veta: string; doporuceno?: boolean }[] = [
  { id: "pulrok", label: "Půl roku", cena: "1\u00A0488\u00A0Kč", veta: "Ponoříte se do tématu" },
  { id: "rok", label: "Rok", cena: "2\u00A0976\u00A0Kč", veta: "Rok spolu, ve vlnách", doporuceno: true },
];

/** iPhone a iPad (iPadOS se hlásí jako Mac s dotykem). */
const jeIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** Jméno na kartu: bez emoji a řídicích znaků (kaligrafické písmo je nemá), nejvýš 32 znaků. */
const cistiJmeno = (t: string) => t.replace(/[\p{Extended_Pictographic}\p{Cc}\u200d\ufe0f]/gu, "").slice(0, 32);
const jeRod = (x: string | null): x is Rod => x === "ona" || x === "on";

/* Přímo dialog „Darovat předplatné Šimrání“, ne profil (zadání 45, 6. 12. večer; stejný odkaz dává Forendors jako tip na dárek). */
const FORENDORS = "https://www.forendors.cz/darovat-predplatne?handle=simrani.cz";
const H2 = "m-0 font-headline font-normal text-[40px] md:text-[64px] leading-[1.04] text-[var(--cream)]";
const INPUT =
  "w-full rounded-[4px] border border-[var(--gold-25)] bg-transparent px-[18px] py-3.5 text-[16px] text-[var(--cream)] placeholder:text-[var(--cream-35)] outline-none transition-colors focus:border-[var(--gold)] focus-visible:ring-2 focus-visible:ring-[var(--gold)]/40";
const PILULKA_ZLATA =
  "inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[var(--gold)] text-[15px] font-semibold text-[var(--deep)] hover:bg-[var(--cream)] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(197,155,104,0.28)] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)] disabled:opacity-60 disabled:hover:translate-y-0";
const PILULKA_OBRYS_ZLATA =
  "inline-flex items-center justify-center gap-2 px-[26px] py-3.5 rounded-full border border-[var(--gold)] text-[15px] font-medium text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[var(--deep)] hover:-translate-y-0.5 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]";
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

/** Náhled listu A4 (rám 55-A2): horní a spodní třetina jen naznačené, uprostřed líc vybraného tématu, čárky přehybů na okraji. */
function MiniA4({ children }: { children: React.ReactNode }) {
  const linka = "block h-[3px] rounded-full bg-[rgba(74,25,66,0.16)]";
  const carka = "absolute w-1.5 h-px bg-[var(--cream-35)]";
  return (
    <div aria-hidden className="relative w-[140px] shrink-0 aspect-[210/297] bg-[#F7F1E8] shadow-[0_18px_40px_rgba(10,2,8,0.5)] grid grid-rows-3">
      <span className={`${carka} -left-2.5 top-1/3`} />
      <span className={`${carka} -right-2.5 top-1/3`} />
      <span className={`${carka} -left-2.5 top-2/3`} />
      <span className={`${carka} -right-2.5 top-2/3`} />
      <div className="flex flex-col justify-end items-center gap-[5px] px-4 pb-3">
        <span className={`${linka} w-3/5`} />
        <span className={`${linka} w-2/5`} />
      </div>
      <div className="flex items-center overflow-hidden">{children}</div>
      <div className="flex items-start gap-2.5 px-3 pt-3">
        <span className="block w-6 h-6 shrink-0 border-[3px] border-[rgba(74,25,66,0.35)]" />
        <span className="flex-1 flex flex-col gap-[5px] pt-0.5">
          <span className={`${linka} w-full`} />
          <span className={`${linka} w-4/5`} />
          <span className={`${linka} w-3/5`} />
        </span>
      </div>
    </div>
  );
}

/** Přepínač diskrétního líce (rám 55-A2): na desktopu pod náhledem, na telefonu v kroku 3. */
function Diskretni({ zapnuto, zmena }: { zapnuto: boolean; zmena: (v: boolean) => void }) {
  return (
    <label className="inline-flex items-center gap-3 cursor-pointer text-[14px] text-[var(--cream-60)] self-start">
      <input type="checkbox" checked={zapnuto} onChange={(e) => zmena(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className="relative shrink-0 w-10 h-[22px] rounded-full border border-[var(--gold-25)] transition-colors peer-checked:bg-[var(--gold)] peer-checked:border-[var(--gold)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--gold)] after:absolute after:top-[2px] after:left-[2px] after:w-4 after:h-4 after:rounded-full after:bg-[var(--cream-35)] after:transition-transform peer-checked:after:translate-x-[18px] peer-checked:after:bg-[var(--deep)]"
      />
      Diskrétní líc: téma až uvnitř
    </label>
  );
}

/** „další 3 témata“, „dalších 13 témat“; „zbylá 3 témata“, „zbylých 13 témat“. */
const temat = (n: number) => (n === 1 ? "téma" : n <= 4 ? "témata" : "témat");
const dalsich = (n: number) => `${n <= 4 ? "další" : "dalších"} ${n} ${temat(n)}`;
const zbylych = (n: number) => (n === 1 ? "zbylé téma" : `${n <= 4 ? "zbylá" : "zbylých"} ${n} ${temat(n)}`);

export function TemataADarek() {
  const [filtr, setFiltr] = useState<Filtr>("vse");
  const [vybrane, setVybrane] = useState(VYCHOZI_TEMA);
  /** Volba Jí / Jemu; null = výchozí podoba karty. */
  const [rodVolba, setRodVolba] = useState<Rod | null>(null);
  const [pro, setPro] = useState("");
  const [od, setOd] = useState("");
  const [kod, setKod] = useState("");
  const [delka, setDelka] = useState<Delka>("rok");
  const [diskretni, setDiskretni] = useState(false);
  /** Strana karty v náhledu: při psaní jmen rub, při psaní kódu vnitřek; tlačítko Otočit přepíná přední a poslední zadní. */
  /** Strana karty v náhledu a poslední zadní strana (rub, nebo vnitřek po psaní kódu), kam vede tlačítko Otočit. */
  const [karta, setKarta] = useState<{ strana: Strana; zadni: Strana }>({ strana: "lic", zadni: "rub" });
  const { strana, zadni } = karta;
  const otoc = (s: Strana) => setKarta((k) => ({ strana: s, zadni: s === "lic" ? k.zadni : s }));
  /** Diskrétní líc i délka mění přední stranu, proto se karta otočí na ni (Jakub 7. 12.). */
  const prepniDiskretni = (v: boolean) => {
    setDiskretni(v);
    otoc("lic");
  };
  /** Příběh ke clawderingu jde zavřít křížkem; při novém výběru tématu se zase ukáže. */
  const [pribehZavren, setPribehZavren] = useState(false);
  const prepniDelku = (d: Delka) => {
    setDelka(d);
    otoc("lic");
  };
  const [stav, setStav] = useState<"" | "pracuji" | "chyba">("");
  /** Hotové PDF pro záložní odkaz (Safari na iPhonu někdy samo stažení nespustí). */
  const [pdf, setPdf] = useState<{ url: string; nazev: string } | null>(null);
  /** Odkrývání mřížky ve „Vše“: 0 = první várka (desktop PRVNICH, telefon PRVNICH_MOBIL), 1 = telefon s polovinou zbytku, 2 = vše. */
  const [krok, setKrok] = useState<0 | 1 | 2>(0);
  const nadpisDarek = useRef<HTMLHeadingElement>(null);
  const koren = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const forendors = useRef<HTMLAnchorElement>(null);
  /** Pole kroku 2 (jména a kód): když je v nich kurzor, karta se při scrollu nahoru neotočí na líc. */
  const psani = useRef<HTMLDivElement>(null);

  // Telefon (Jakub 7. 12.): karta sleduje, kde na stránce člověk je. Jakmile tlačítko Otevřít Forendors zajede pod spodní hranu
  // přilepeného náhledu, karta se otočí na rub (další krok jsou jména). Při návratu nahoru se vrátí na líc, ať vidí téma a délku.
  // Mezi oběma hranami je pásmo, ať karta na hranici neposkakuje. Kdo zrovna píše jména nebo kód, musí vidět zadní stranu:
  // zpětné otočení se pak odloží a proběhne při prvním scrollu po dopsání, pokud je člověk pořád nahoře.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const PASMO = 40;
    const odstup = () => {
      if (desktop.matches || !lista.current || !forendors.current) return null;
      return forendors.current.getBoundingClientRect().top - lista.current.getBoundingClientRect().bottom;
    };
    const zacatek = odstup();
    let pod = zacatek !== null && zacatek <= 0;
    let dluh = false;
    let ramec = 0;
    const pise = () => document.activeElement instanceof HTMLElement && !!psani.current?.contains(document.activeElement);
    const kontrola = () => {
      ramec = 0;
      const ted = odstup();
      if (ted === null) return;
      if (!pod && ted <= 0) {
        pod = true;
        dluh = false;
        setKarta((k) => (k.strana === "lic" ? { strana: "rub", zadni: "rub" } : k));
      } else if (pod && ted > PASMO) {
        pod = false;
        dluh = true;
      }
      if (dluh && !pod && !pise()) {
        dluh = false;
        setKarta((k) => (k.strana === "lic" ? k : { ...k, strana: "lic" }));
      }
    };
    const naScroll = () => {
      if (!ramec) ramec = requestAnimationFrame(kontrola);
    };
    window.addEventListener("scroll", naScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", naScroll);
      cancelAnimationFrame(ramec);
    };
  }, []);

  // Sdílený odkaz ?tema=12&rod=ona předvybere líc i podobu textu (adresu čteme až v prohlížeči).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = poukazPodleId(q.get("tema"));
    if (!t) return;
    setVybrane(t.id);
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
    setRodVolba(null);
    setPribehZavren(false);
    otoc("lic"); // nové téma je na přední straně, ať ho po návratu ke kartě hned vidí
    const nova = poukazPodleId(id);
    zapisAdresu(id, nova ? rodKarty(nova) : undefined, "darek");
    const plynule = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("darek")?.scrollIntoView({ behavior: plynule ? "smooth" : "auto", block: "start" });
    if (zKlavesnice) nadpisDarek.current?.focus({ preventScroll: true });
  };

  const stahnout = async () => {
    if (!koren.current) return;
    // iPhone a iPad: PDF do nové záložky, ať se stránka nezavře (Jakub 7. 12.). Záložka se musí otevřít hned při klepnutí,
    // po čekání na PDF by ji Safari zablokoval; než je PDF hotové, ukazuje „Chystám PDF…“.
    const okno = jeIos() ? window.open("", "_blank") : null;
    if (okno) {
      okno.document.title = "Chystám PDF…";
      okno.document.body.innerHTML = '<p style="font:17px -apple-system,system-ui,sans-serif;padding:28px;color:#6B1A33">Chystám PDF…</p>';
    }
    setStav("pracuji");
    setPdf(null);
    try {
      const { stahnoutPdf } = await import("./pdf");
      const hotovo = await stahnoutPdf({ p: podobaPodleRodu(p, rod), pro: pro.trim(), od: od.trim(), kod, delka, diskretni, koren: koren.current }, okno);
      setPdf(hotovo);
      setStav("");
    } catch (e) {
      console.error(e);
      okno?.close();
      setStav("chyba");
    }
  };

  return (
    <div ref={koren}>
      {/* 3. Témata */}
      <section id="temata" className="scroll-mt-4 px-5 md:px-12 py-16 md:py-[110px] bg-[var(--wine-bg)]">
        <div className="max-w-[1180px] mx-auto flex flex-col gap-8 md:gap-10">
          <AnimatedSection>
            <h2 className={H2}>
              Vyber, o{"\u00A0"}čem <span className="block text-[var(--gold)]" style={KURZIVA}>si spolu povíte</span>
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
                    aria-label={`Vybrat téma: ${headlineText(x)}${x.akcent ? " " + x.akcent : ""}${x.id === FAVORIT ? ", favorit Šimrání" : ""}`}
                    onClick={(e) => vyber(x.id, e.detail === 0)}
                    className={`group relative hover:z-20 block w-full p-0 border-0 bg-transparent cursor-pointer rounded-[2px] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(107,26,51,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[5px] focus-visible:outline-[var(--cream)] ${
                      aktivni ? "ring-2 ring-[var(--gold)] ring-offset-[5px] ring-offset-[var(--deep)]" : ""
                    }`}
                  >
                    <Lic p={x} />
                    {/* Easter egg (Jakub 7. 12. 2026, rám 57 A3): při najetí myší se favorit prolne do divoké černé grafiky.
                        Jen na zařízeních s myší (Tailwind 4 obaluje hover do @media (hover: hover)), na telefonu nic. */}
                    {x.id === FAVORIT && (
                      <span aria-hidden className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none">
                        <Lic p={x} divoka />
                      </span>
                    )}
                    {/* Hláška jako bublina pod kartou (Jakub 7. 12.: uvnitř karty nebyla vidět), ať je jasné, že po kliknutí
                        něco prozradíme. Vyjede při najetí myší a leží přes sousední karty. */}
                    {x.id === FAVORIT && (
                      <span
                        aria-hidden
                        className="absolute left-1/2 top-full z-20 mt-3 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-[4px] border border-[var(--gold-25)] bg-[#0C090A] px-5 py-3 text-[18px] leading-none text-[var(--gold)] opacity-0 shadow-[0_14px_40px_rgba(10,2,8,0.6)] transition-all duration-300 pointer-events-none group-hover:translate-y-0 group-hover:opacity-100"
                        style={KURZIVA}
                      >
                        Psst! Klikni, jen jestli máš odvahu.
                      </span>
                    )}
                    {x.id === FAVORIT && (
                      <span aria-hidden className="absolute top-2.5 right-2.5 px-2.5 py-1.5 rounded-[2px] bg-[var(--gold)] text-[10px] leading-none font-semibold tracking-[1.5px] uppercase text-[var(--deep)]">
                        Favorit Šimrání
                      </span>
                    )}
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

        </div>
      </section>

      {/* 4. Generátor */}
      <section id="darek" className="scroll-mt-4 relative px-5 md:px-12 py-16 md:py-[110px] bg-[var(--deep)] overflow-x-clip">
        <div className="relative max-w-[1180px] mx-auto flex flex-col gap-10 md:gap-14">
          <AnimatedSection>
            <h2 ref={nadpisDarek} tabIndex={-1} className={`${H2} outline-none`}>
              Nic nebalíš. <span className="block text-[var(--gold)]" style={KURZIVA}>Jen přeložíš</span>
            </h2>
          </AnimatedSection>

          {/* Na telefonu drží vybraná grafika nahoře, dokud vyplňuješ (Jakub 6. 12. večer: „vybral jsem kartu a pak ji neviděl“). */}
          {/* Bez backdrop-blur: rozmazání pod přilepenou lištou se na telefonu přepočítávalo každý snímek scrollu a lišta se sekala
              (Jakub 6. 12. večer). Pevné pozadí a vlastní kompoziční vrstva (translateZ, contain), náhled větší (104 → 140 px). */}
          {/* Jakub 7. 12.: na telefonu přilepený náhled přes celou šířku, pod ním Otočit a Změnit. Karta se při psaní jmen
              otočí na rub a při psaní kódu ukáže vnitřek. */}
          <div ref={lista} className="lg:hidden sticky top-0 z-30 -mx-5 px-4 -my-4 pt-3 pb-1.5 flex flex-col gap-1.5 bg-[rgb(26,10,20)] border-b border-[var(--gold-10)] [transform:translateZ(0)] [will-change:transform] [contain:layout_paint]">
            <div className="w-full rounded-[2px] shadow-[0_6px_18px_rgba(10,2,8,0.5)]">
              <OtocnaKarta strana={strana} p={p} delka={delka} diskretni={diskretni} rod={rod} pro={pro} od={od} kod={kod} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <Otocit strana={strana} zadni={zadni} otoc={otoc} />
              <a href="#temata" className="shrink-0 min-h-[40px] inline-flex items-center text-[14px] text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4">
                Změnit
              </a>
            </div>
          </div>

          {/* Easter egg (Jakub 7. 12. 2026, rám 57 E3): u clawderingu se rozbalí psaníčko s fórkem a tipem z dílu 109 */}
          {p.slug === "clawdering" && !pribehZavren && (
            <AnimatedSection>
              <ClawderingPribeh zavrit={() => setPribehZavren(true)} />
            </AnimatedSection>
          )}

          <div className="grid lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] gap-x-16 gap-y-12">
            <div className="flex flex-col gap-9 md:gap-10 min-w-0">
              <Krok n={1} nadpis="Zaplať na Forendors">
                <fieldset className="m-0 p-0 border-0 min-w-0">
                  <legend className="sr-only">Délka předplatného, napíše se i na grafiku</legend>
                  <div className="grid grid-cols-2 gap-3 md:gap-3.5 max-w-[480px]">
                    {DELKY_KARTY.map((d) => {
                      const zvolena = delka === d.id;
                      return (
                        <label
                          key={d.id}
                          className={`flex flex-col gap-1.5 p-4 md:p-[18px] rounded-[4px] border cursor-pointer transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--gold)] ${
                            zvolena ? "bg-[#3D0F1F] border-[var(--gold)]" : "border-[var(--gold-25)] hover:border-[var(--gold)]"
                          }`}
                        >
                          <input type="radio" name="delka" value={d.id} checked={zvolena} onChange={() => prepniDelku(d.id)} className="sr-only" />
                          {d.doporuceno && <span className="text-[10px] leading-[1.3] tracking-[2px] uppercase text-[var(--gold)]">Markéta doporučuje</span>}
                          <span className="text-[14px] text-[var(--cream-60)]">{d.label}</span>
                          <span className={`font-headline text-[26px] md:text-[30px] leading-[1.1] whitespace-nowrap ${zvolena ? "text-[var(--gold)]" : "text-[var(--cream)]"}`}>{d.cena}</span>
                          <span className="font-headline text-[15px] md:text-[17px] leading-[1.3] text-[var(--cream)]" style={KURZIVA}>
                            {d.veta}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                <p className="m-0 text-[15px] md:text-[16px] leading-[1.6] text-[var(--cream-60)]">Kód ti přijde e-mailem. Účet nepotřebuješ.</p>
                <div>
                  <a ref={forendors} href={FORENDORS} target="_blank" rel="noopener noreferrer" className={PILULKA_OBRYS_ZLATA}>
                    Otevřít Forendors
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M7 17 17 7" />
                      <path d="M8 7h9v9" />
                    </svg>
                    <span className="sr-only">(otevře se v nové záložce)</span>
                  </a>
                </div>
              </Krok>

              <Krok n={2} nadpis="Napiš jména a kód">
                <div ref={psani} className="flex flex-col gap-3 max-w-[480px]">
                  <input aria-label="Pro koho" onFocus={() => otoc("rub")} value={pro} onChange={(e) => setPro(cistiJmeno(e.target.value))} placeholder="Pro koho" maxLength={32} autoComplete="off" className={INPUT} />
                  <input aria-label="Od koho" onFocus={() => otoc("rub")} value={od} onChange={(e) => setOd(cistiJmeno(e.target.value))} placeholder="Od koho" maxLength={32} autoComplete="off" className={INPUT} />
                  <input
                    aria-label="Kód z e-mailu"
                    onFocus={() => otoc("uvnitr")}
                    value={kod}
                    onChange={(e) => setKod(e.target.value.replace(/[^0-9A-Za-z]/g, "").toUpperCase())}
                    placeholder="Kód z e-mailu"
                    maxLength={24}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    className={`${INPUT} font-semibold tracking-[0.2em] uppercase placeholder:font-normal placeholder:tracking-normal placeholder:normal-case`}
                  />
                </div>
              </Krok>

              <Krok n={3} nadpis="Stáhni, vytiskni a přelož">
                <p className="m-0 text-[15px] md:text-[16px] leading-[1.6] text-[var(--cream-60)]">Obyčejná A4 na výšku. Spodní třetinu dozadu, pak horní.</p>
                <div className="lg:hidden">
                  <Diskretni zapnuto={diskretni} zmena={prepniDiskretni} />
                </div>
                <div>
                  <button type="button" onClick={stahnout} disabled={stav === "pracuji"} className={PILULKA_ZLATA}>
                    {stav === "pracuji" ? "Chystám PDF…" : "Stáhnout PDF"}
                  </button>
                </div>
                {pdf && stav === "" && (
                  <p className="m-0 text-[13px] leading-[1.6] text-[var(--cream-60)]">
                    PDF je hotové. Když se nestáhlo samo,{" "}
                    <a href={pdf.url} download={pdf.nazev} target="_blank" rel="noopener" className="text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4">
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

            {/* Náhled: list A4 a líc vybraného tématu (rám 55-A2). Na telefonu ho zastoupí přilepená lišta nahoře. */}
            <div className="hidden lg:flex flex-col gap-6 pt-5 lg:sticky lg:top-8 lg:self-start lg:justify-self-start">
              <div className="flex items-center gap-5">
                <MiniA4>
                  <Lic p={p} delka={delka} diskretni={diskretni} rod={rod} />
                </MiniA4>
                <span aria-hidden className="text-[28px] leading-none text-[var(--gold)]">
                  →
                </span>
                <div className="w-[300px] xl:w-[330px] shrink-0 rounded-[2px] shadow-[0_30px_80px_rgba(10,2,8,0.6)]">
                  <Lupa>
                    <OtocnaKarta strana={strana} p={p} delka={delka} diskretni={diskretni} rod={rod} pro={pro} od={od} kod={kod} />
                  </Lupa>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                {/* Změnit téma vpravo pod kartou, jak bylo před rámem 55-A2 (Jakub 7. 12.). */}
                <div className="flex items-center justify-between gap-6">
                  <Otocit strana={strana} zadni={zadni} otoc={otoc} />
                  <a href="#temata" className="shrink-0 min-h-[40px] inline-flex items-center text-[14px] text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)] transition-colors">
                    Změnit téma
                  </a>
                </div>
                <Diskretni zapnuto={diskretni} zmena={prepniDiskretni} />
              </div>
            </div>
          </div>

          {/* Kam se obrátit, když něco nejde (Jakub 7. 12.): Markétin osobní Instagram, @simrani_podcast je od 29. 11. zablokovaný.
              ig.me/m otevře rovnou konverzaci v aplikaci Instagram. */}
          {/* Bez ikony; na telefonu „Něco nefunguje?“ na vlastním řádku, na desktopu jedna věta (Jakub 7. 12.). */}
          <p className="m-0 border-t border-[var(--gold-10)] pt-6 text-[14px] leading-[1.6] text-[var(--cream-60)]">
            <span className="block md:inline">Něco{"\u00A0"}nefunguje?</span>{" "}
            <span>
              Napiš mi přímo DM na{"\u00A0"}
              <a
                href="https://ig.me/m/marketa_faberova"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)] transition-colors"
              >
                @marketa_faberova
              </a>
            </span>
          </p>
        </div>
      </section>
    </div>
  );
}
