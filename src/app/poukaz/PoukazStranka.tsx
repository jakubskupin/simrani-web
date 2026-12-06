import Link from "next/link";
import { Footer } from "@/components/Footer";
import { AnimatedSection } from "@/components/AnimatedSection";
import { frauncesKurziva, greatVibes } from "./fonty";
import { KURZIVA } from "./Lic";
import { HeroSmycka } from "./HeroSmycka";
import { HeroVysvetleni } from "./HeroVysvetleni";
import { TemataADarek } from "./TemataADarek";
import { tipyKaret } from "./tipy";
import { Uplatnit } from "./Uplatnit";

/* Dárkové předplatné Šimrání (zadání 5. 12. 2026). Platí se jen na Forendors, tady se vybírá téma,
   vepíšou jména a kód a stáhne PDF k tisku na A4 (přeloží se na třetiny). V textech nikdy slovo z adresy,
   jen „dárkové předplatné“; tykání. */

/* Obsah stránky /poukaz. Varianty heroa k porovnání (Jakub 6. 12.): b2 = hesla v pilulce u smyčky, b3 = při prvním průchodu smyčky hesla místo textu vlevo, pak text heroa; b4 = kicker, H1 a CTA hned, kroky jen místo bloku Markéta a ceny. */

/* Přímo dialog „Darovat předplatné Šimrání“ (zjištěno 6. 12. večer v kódu Forendors: stejný odkaz kopíruje
   jejich tlačítko „Pošlete blízkým odkaz jako tip na dárek“). Profil forendors.cz/simrani.cz ukazoval studenému
   návštěvníkovi na mobilu nejdřív cookie lištu a tarif 248 Kč měsíčně pro sebe, tlačítko dárku až o 1,4 obrazovky níž. */
const FORENDORS_DAR = "https://www.forendors.cz/darovat-predplatne?handle=simrani.cz";
const NB = " ";
const KICKER = "text-[11px] md:text-[12px] tracking-[3px] uppercase text-[var(--gold)] font-normal";
const H2 = "m-0 font-headline font-normal text-[40px] md:text-[64px] leading-[1.04] text-[var(--cream)]";
const PILULKA_ZLATA =
  "inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[var(--gold)] text-[15px] font-semibold text-[var(--deep)] hover:bg-[var(--cream)] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(197,155,104,0.28)] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]";
/* Vedlejší akce jako odkaz, ne druhá pilulka (NN/g Command Links, Button States); dotykový cíl aspoň 48 px. */
const ODKAZ_AKCE =
  "inline-flex items-center gap-2 min-h-[48px] text-[15px] font-medium text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-[6px] hover:text-[var(--cream)] hover:decoration-[var(--cream)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]";

const CENY = [
  { delka: "Měsíc", cena: `248${NB}Kč` },
  { delka: "Půl roku", cena: `1${NB}488${NB}Kč` },
  { delka: "Rok", cena: `2${NB}976${NB}Kč`, zvyraznit: true },
];

/* Pruh čísel s kontextem (Jakub 6. 12.). */
const CISLA = [
  { cislo: "300+", popis: `dílů, které obohatí` },
  { cislo: "45", popis: `pojmů, jak věci pojmenovat` },
  { cislo: "A4", popis: `stačí obyčejný papír` },
  { cislo: `24.${NB}12.`, popis: `vytiskneš i${NB}na Štědrý den` },
];

const FAQ: { o: string; a: React.ReactNode }[] = [
  { o: "Musím mít účet na Forendors?", a: "Když dárek jen kupuješ, nemusíš. Obdarovaný se zaregistruje až při uplatnění kódu." },
  { o: "Jak dlouho kód platí?", a: "Aktivační kód není časově omezený." },
  { o: "Co když už obdarovaný Šimrání předplácí?", a: "Nepřijde o nic. Kód mu předplatné prodlouží." },
  { o: "Na jakou tiskárnu?", a: `Na jakoukoli doma nebo v${NB}práci. Obyčejná A4 na výšku, měřítko 100${NB}%. Nejdřív přelož spodní třetinu dozadu, pak horní, podle čárek na okraji. Kartu pak otáčej jako stránku v${NB}knize.` },
  { o: "Neuvidí obdarovaný hned, o čem to je?", a: "Když zapneš diskrétní líc, téma bude až uvnitř přeloženého listu." },
  {
    o: "Dostanu fakturu?",
    a: (
      <>
        Při objednávce na Forendors zaškrtni <span className="text-[var(--cream)] font-normal">Chci vystavit daňový doklad</span>.
      </>
    ),
  },
  { o: "Můžu darovat víc předplatných naráz?", a: `Ano, v${NB}objednávce nastavíš, pro kolik předplatitelů kupuješ. Pro každý kód si stáhni vlastní PDF.` },
  { o: "Jak zaplatím?", a: "Kartou, převodem, nebo přes Google Pay, vše přímo na Forendors." },
];

function Sipka({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

/** Dárek (lucide gift): stejný piktogram má darování na Forendors, slouží jako vodítko (Jakub 6. 12.). */
function Darek({ className = "w-[18px] h-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13" />
      <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
    </svg>
  );
}

/** Šipka ve stránce (skok na výběr témat): dolů z heroa, nahoru ze závěru. */
function SipkaSkok({ nahoru = false }: { nahoru?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`w-4 h-4 shrink-0 ${nahoru ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 5v14" />
      <path d="m19 12-7 7-7-7" />
    </svg>
  );
}

/* CTA (zadání 45, Jakub 6. 12. večer: „zjednodušit“). Jedna hlavní akce jako pilulka, druhá jako odkaz.
   a = doporučeno: hlavní je darování (přímo dialog na Forendors), výběr grafiky s tématem odkaz se šipkou.
   b = druhá hypotéza (/poukaz/cta-b): hlavní je výběr tématu na stránce, platba tichý odkaz. */
export type VariantaCta = "a" | "b";

function Cta({ varianta = "a", nahoru = false }: { varianta?: VariantaCta; nahoru?: boolean }) {
  const darovat = (trida: string, text: string) => (
    <a href={FORENDORS_DAR} target="_blank" rel="noopener noreferrer" className={trida}>
      <Darek />
      {text}
      <Sipka />
      <span className="sr-only">(otevře se v{NB}nové záložce)</span>
    </a>
  );
  return (
    <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-7">
      {varianta === "a" ? (
        <>
          {darovat(PILULKA_ZLATA, "Darovat na Forendors")}
          <a href="#temata" className={ODKAZ_AKCE}>
            <SipkaSkok nahoru={nahoru} />
            Vybrat grafiku s{NB}tématem
          </a>
        </>
      ) : (
        <>
          <a href="#temata" className={PILULKA_ZLATA}>
            Vybrat téma
            <SipkaSkok nahoru={nahoru} />
          </a>
          {darovat(ODKAZ_AKCE, "Rovnou darovat na Forendors")}
        </>
      )}
    </div>
  );
}

export function PoukazStranka({
  varianta = "a",
  cta = "a",
  video,
  poster,
  citace = false,
}: {
  varianta?: "a" | "b2" | "b3" | "b4";
  cta?: VariantaCta;
  video?: string;
  poster?: string;
  citace?: boolean;
}) {
  /* Jakub 6. 12.: bez fotky i jména Markéty a bez kickeru nad H1, ceny jako drobný řádek, měsíc v heru ne
     (dárek na měsíc je výjimka a kotví cenu dolů; v generátoru zůstává). */
  const stred = (
    <div className="flex flex-col gap-5 md:gap-6">
      <div className="max-w-[460px]">
        <p className="m-0 text-[15px] md:text-[17px] leading-[1.55] text-[var(--cream-60)]">
          {/* Pod 1280 px text z rámu 48-1 („Dárkové předplatné“ už je pod logem), desktop beze změny. */}
          <span className="xl:hidden">Předplatné podcastu s{NB}tématem, které pro ni vybereš. Grafiku máš hotovou.</span>
          <span className="hidden xl:inline">
            Dárkové předplatné s{NB}tématem, které pro ni vybereš. Grafiku máš hotovou, vytiskneš ji i{NB}na Štědrý den.
          </span>
        </p>
      </div>
      <p className="m-0 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[13px] md:text-[14px] text-[var(--cream-60)]">
        {CENY.filter((c) => c.delka !== "Měsíc").map((c, i) => (
          <span key={c.delka} className="inline-flex items-baseline gap-2">
            {i > 0 && <span aria-hidden className="text-[var(--gold-25)] mr-2">·</span>}
            {c.delka}
            <span className={`font-headline text-[18px] md:text-[20px] leading-none whitespace-nowrap ${c.zvyraznit ? "text-[var(--gold)]" : "text-[var(--cream)]"}`}>
              {c.cena}
            </span>
          </span>
        ))}
      </p>
    </div>
  );
  const textHeroa = (prostredek: React.ReactNode) => (
    <AnimatedSection className="flex flex-col gap-6 md:gap-7 max-w-[600px] xl:max-w-[520px]">
      {/* Nadpis nejvýš na 3 řádky, „Uvidí, že jí nasloucháš“ vždy celé na jednom (Jakub 6. 12.); velikost podle šířky okna. */}
      <h1 className="m-0 font-headline font-normal text-[clamp(28px,8vw,48px)] md:text-[48px] xl:text-[50px] leading-[1.06] text-[var(--cream)]">
        Neuvidí dárek na{NB}poslední chvíli.
        <span className="block whitespace-nowrap text-[var(--gold)]" style={KURZIVA}>
          Uvidí, že jí nasloucháš
        </span>
      </h1>
      {prostredek}
      <Cta varianta={cta} />
    </AnimatedSection>
  );
  return (
    <main id="poukaz-stranka" className={`${frauncesKurziva.variable} ${greatVibes.variable} overflow-x-clip`}>
      {/* Mini hlavička */}
      {/* Mobilní hlavička podle rámu 48-1 v pen.dev (Jakub 6. 12. večer): pod 1280 px bez šipky zpět a pod logem
          šedé „Dárkové předplatné“; na telefonu leží přes horní okraj videa. Desktop beze změny. */}
      <header className="relative z-20 px-5 md:px-12 pt-[22px] sm:pt-6 md:pt-8">
        <div className="max-w-[1180px] mx-auto">
          <Link href="/" className="group inline-flex items-center gap-2 font-headline text-[20px] leading-[1.3] md:text-[22px] xl:leading-normal text-[var(--cream)] hover:text-[var(--gold)] transition-colors">
            <svg viewBox="0 0 24 24" className="hidden xl:block w-4 h-4 text-[var(--gold)] transition-transform group-hover:-translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Šimrání
          </Link>
          <p className="xl:hidden m-0 mt-[5px] text-[12px] leading-[1.3] tracking-[0.5px] text-[var(--cream-60)]">Dárkové předplatné</p>
        </div>
      </header>

      {/* 1. Hero B · Co uvidí ona (návrh 36-3B; Jakub 6. 12.: smyčka z Blenderu a claim „Neuvidí dárek na poslední chvíli.
          Uvidí, že tě zajímá.“, pak „Uvidí, že jí nasloucháš“). Smyčka má dění v pravých 58 % obrazu, text vlevo se s ní od xl nepřekrývá. */}
      {/* Hero vyplní první obrazovku, pruh čísel začíná až pod přehybem (Jakub 6. 12.). */}
      <section className="relative flex flex-col xl:block -mt-[30px] sm:mt-0 pb-6 sm:pb-10 md:pb-12 xl:pb-0 min-h-[calc(100svh-40px)] sm:min-h-[calc(100svh-71px)] md:min-h-[calc(100svh-82px)] xl:min-h-0 xl:h-[max(640px,calc(100svh-66px))]">
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-200px] top-[-80px] w-[760px] h-[760px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(107,26,51,0.55) 0%, rgba(26,10,20,0) 70%)" }}
        />
        {/* Volné místo pod 1280 px se dělí nad a pod video: logo má prostor, video stojí mezi logem a textem. */}
        <div aria-hidden className="flex-1 xl:hidden" />
        <HeroSmycka popisky={varianta === "b2"} vysilat={varianta === "b3" || varianta === "b4"} video={video} poster={poster} {...(video ? { videoMobil: null } : {})} />
        {/* … a pod video, ať „Vybrat grafiku s tématem“ končí u přehybu (Jakub 6. 12. večer). */}
        <div aria-hidden className="flex-1 xl:hidden" />
        <div className="relative z-10 px-5 md:px-12 -mt-4 sm:-mt-8 xl:mt-0 xl:h-full xl:flex xl:items-center">
          <div className="max-w-[1180px] w-full mx-auto">
            {varianta === "b3" ? (
              <HeroVysvetleni>{textHeroa(stred)}</HeroVysvetleni>
            ) : (
              textHeroa(varianta === "b4" ? <HeroVysvetleni mala>{stred}</HeroVysvetleni> : stred)
            )}
          </div>
        </div>
      </section>

      {/* 1b. Citace Markéty pod hero (Jakub 6. 12.: „pod hero citaci od Markéty včetně fotky“). Doslova z přepisu
          Infojeskyňka /05 [17:50] (x-2026-05-14-infojeskynka-05-6A_Q_fSEp84.txt), odkaz na přesný moment. */}
      {citace && (
        <section aria-label="Markéta Fáberová" className="px-5 md:px-12 py-14 md:py-20">
          <AnimatedSection className="max-w-[1180px] mx-auto">
            <figure className="m-0 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 md:gap-9 max-w-[860px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/poukaz/marketa-avatar.jpg"
                alt="Markéta Fáberová"
                width={120}
                height={120}
                loading="lazy"
                className="w-[76px] h-[76px] md:w-[120px] md:h-[120px] rounded-full object-cover border-[1.5px] border-[var(--gold)]"
              />
              <div className="flex flex-col gap-3 md:gap-4">
                <blockquote className="m-0 font-headline text-[30px] sm:text-[38px] md:text-[48px] leading-[1.1] text-[var(--cream)]" style={KURZIVA}>
                  <span className="text-[var(--gold)]">„</span>Vždyť nás to nikdo neučí.<span className="text-[var(--gold)]">“</span>
                </blockquote>
                <figcaption className="text-[13px] md:text-[14px] tracking-[0.5px] text-[var(--cream-60)]">
                  Markéta Fáberová, autorka podcastu Šimrání,{" "}
                  <a
                    href="https://youtu.be/6A_Q_fSEp84?t=1070"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)]"
                  >
                    Infojeskyňka /05
                    <span className="sr-only"> (otevře se v nové záložce)</span>
                  </a>
                </figcaption>
              </div>
            </figure>
          </AnimatedSection>
        </section>
      )}

      {/* 2. Pruh čísel */}
      <section aria-label="Šimrání v číslech" className="px-5 md:px-12">
        <AnimatedSection className="max-w-[1180px] mx-auto">
          <ul className="list-none m-0 p-0 grid grid-cols-2 md:grid-cols-4 border-y border-[var(--gold-10)]">
            {CISLA.map((c, i) => (
              <li
                key={c.popis}
                className={`flex flex-col gap-1.5 py-7 md:py-9 px-3 md:px-6 ${i % 2 ? "border-l" : ""} ${i === 2 ? "md:border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""} border-[var(--gold-10)]`}
              >
                <span className="font-headline text-[34px] md:text-[48px] leading-none text-[var(--gold)] whitespace-nowrap">{c.cislo}</span>
                <span className="text-[13px] md:text-[14px] leading-[1.4] text-[var(--cream-60)]">{c.popis}</span>
              </li>
            ))}
          </ul>
        </AnimatedSection>
      </section>

      {/* 3. Témata a 4. generátor */}
      <TemataADarek tipy={tipyKaret()} />

      {/* 5. Máš dárkové předplatné? */}
      <section id="mam-predplatne" className="scroll-mt-4 px-5 md:px-12 py-16 md:py-[110px]">
        <div className="max-w-[1180px] mx-auto grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 lg:gap-16 items-start">
          <AnimatedSection className="flex flex-col gap-4">
            <div className={KICKER}>Pro obdarované</div>
            <h2 className={H2}>
              Máš dárkové <span className="block text-[var(--gold)]" style={KURZIVA}>předplatné?</span>
            </h2>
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

      {/* 6. Časté otázky */}
      <section className="px-5 md:px-12 pb-16 md:pb-[110px]">
        <div className="max-w-[860px] mx-auto flex flex-col gap-8">
          <AnimatedSection>
            <h2 className="m-0 font-headline font-normal text-[32px] md:text-[44px] leading-[1.1] text-[var(--cream)]">Časté otázky</h2>
          </AnimatedSection>
          <div className="border-t border-[var(--gold-10)]">
            {FAQ.map((f, i) => (
              <details key={f.o} open={i === 0} className="group border-b border-[var(--gold-10)]">
                <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-headline text-[19px] md:text-[22px] text-[var(--cream)] hover:text-[var(--gold)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]">
                  {f.o}
                  <span aria-hidden className="shrink-0 w-7 h-7 rounded-full border border-[var(--gold-25)] flex items-center justify-center text-[var(--gold)] transition-transform duration-300 group-open:rotate-45">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </summary>
                <p className="m-0 pb-6 pr-12 text-[15px] md:text-[16px] leading-[1.65] text-[var(--cream-60)]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Závěr */}
      <section className="relative px-5 md:px-12 py-16 md:py-[120px] bg-[var(--wine-bg)] overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 bottom-[-160px] w-[620px] h-[620px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(107,26,51,0.5) 0%, rgba(42,15,38,0) 70%)" }}
        />
        <div className="relative max-w-[1180px] mx-auto grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-12 lg:gap-16 items-end">
          <AnimatedSection>
            <figure className="m-0 flex flex-col gap-5">
              <blockquote className="m-0 font-headline text-[30px] sm:text-[38px] md:text-[52px] leading-[1.12] text-[var(--cream)]" style={KURZIVA}>
                <span className="text-[var(--gold)]">„</span>…když se o{NB}tom nedokážete pobavit, tak se toho moc nestane.<span className="text-[var(--gold)]">“</span>
              </blockquote>
              <figcaption className="text-[13px] md:text-[14px] tracking-[0.5px] text-[var(--cream-60)]">Markéta Fáberová, Infojeskyňka /02</figcaption>
            </figure>
          </AnimatedSection>
          <AnimatedSection delay={0.1} className="flex flex-col gap-7">
            <h2 className="m-0 font-headline font-normal text-[40px] md:text-[56px] leading-[1.04] text-[var(--cream)]">
              Daruj <span className="block text-[var(--gold)]" style={KURZIVA}>začátek rozhovoru</span>
            </h2>
            <Cta varianta={cta} nahoru />
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </main>
  );
}
