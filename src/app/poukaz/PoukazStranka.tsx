import Link from "next/link";
import Image from "next/image";
import { Footer } from "@/components/Footer";
import { AnimatedSection } from "@/components/AnimatedSection";
import { frauncesKurziva, greatVibes } from "./fonty";
import { KURZIVA } from "./Lic";
import { HeroSmycka } from "./HeroSmycka";
import { HeroFoto } from "./HeroFoto";
import { HeroObal, HeroPlay, HeroSipka } from "./HeroPrehravani";
import { HeroVysvetleni } from "./HeroVysvetleni";
import { TemataADarek } from "./TemataADarek";
import { PresmerovaniMam } from "./PresmerovaniMam";
import archiv from "@/data/archiv.json";

/* Dárkové předplatné Šimrání (zadání 5. 12. 2026). Platí se jen na Forendors, tady se vybírá téma,
   vepíšou jména a kód a stáhne PDF k tisku na A4 (přeloží se na třetiny). V textech nikdy slovo z adresy,
   jen „dárkové předplatné“; tykání. */

/* Obsah stránky /poukaz. Varianty heroa k porovnání (Jakub 6. 12.): b2 = hesla v pilulce u smyčky, b3 = při prvním průchodu smyčky hesla místo textu vlevo, pak text heroa; b4 = kicker, H1 a CTA hned, kroky jen místo bloku Markéta a ceny. */

/* Přímo dialog „Darovat předplatné Šimrání“ (zjištěno 6. 12. večer v kódu Forendors: stejný odkaz kopíruje
   jejich tlačítko „Pošlete blízkým odkaz jako tip na dárek“). Profil forendors.cz/simrani.cz ukazoval studenému
   návštěvníkovi na mobilu nejdřív cookie lištu a tarif 248 Kč měsíčně pro sebe, tlačítko dárku až o 1,4 obrazovky níž. */
const FORENDORS_DAR = "https://www.forendors.cz/darovat-predplatne?handle=simrani.cz";
const NB = " ";
const H2 = "m-0 font-headline font-normal text-[40px] md:text-[64px] leading-[1.04] text-[var(--cream)]";
const PILULKA_ZLATA =
  "inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[var(--gold)] text-[15px] font-semibold text-[var(--deep)] hover:bg-[var(--cream)] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(197,155,104,0.28)] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]";
/* Vedlejší akce jako odkaz, ne druhá pilulka (NN/g Command Links, Button States); dotykový cíl aspoň 48 px.
   Šedě a upozaděně, ať hlavní je jen Darovat (Jakub 6. 12. večer). */
const ODKAZ_AKCE =
  "inline-flex items-center gap-2 min-h-[48px] text-[15px] font-normal text-[var(--cream-60)] underline decoration-[var(--cream-35)] underline-offset-[6px] hover:text-[var(--cream)] hover:decoration-[var(--cream)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]";

const CENY = [
  { delka: "Měsíc", cena: `248${NB}Kč` },
  { delka: "Půl roku", cena: `1${NB}488${NB}Kč` },
  { delka: "Rok", cena: `2${NB}976${NB}Kč`, zvyraznit: true },
];

/* Pruh čísel s kontextem (Jakub 6. 12.). Počty z dat Abecedy intimity: díly zaokrouhlené dolů na stovky,
   pojmy jen ty z panelu Abecedy (33 k 7. 12. 2026). Dřív tu bylo 45, to byly i staré široké okruhy bez místa v panelu. */
const POCET_DILU = `${Math.floor(archiv.epizody.length / 100) * 100}+`;
const POCET_POJMU = archiv.oblasti.reduce((n, o) => n + o.pojmy.length, 0);
const CISLA = [
  { cislo: POCET_DILU, popis: `dílů, které obohatí` },
  { cislo: String(POCET_POJMU), popis: `pojmů, jak věci pojmenovat` },
  { cislo: "A4", popis: `stačí obyčejný papír` },
  { cislo: `24.${NB}12.`, popis: `vytiskneš i${NB}na Štědrý den` },
];

/* Sekce Proč téma (rám 55-A2 v pen.dev, Jakub 7. 12. 2026). FAQ, sekce pro obdarované a citát na konci pryč. */
const ODKAZ_V_TEXTU =
  "text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)] transition-colors";
/* Texty Markétiným hlasem a v každém sloupci jeden tučný payoff (Jakub 7. 12. 2026, rám 55-A4). Druhý sloupec ukazuje,
   co je kolem dílů (hosté, akce); namátkou tři pojmy pod třetím sloupcem, u „společné mapy pojmů“. */
const TUCNE = "font-semibold text-[var(--cream)]";
const PROC: { nadpis: string; text: React.ReactNode; pojmy?: { slug: string; label: string }[] }[] = [
  {
    nadpis: "Gesto",
    text: (
      <>
        Konkrétní <strong className={TUCNE}>téma říká: naslouchám ti</strong> a{NB}nebojím se o{NB}tom mluvit. U{NB}intimity je to velký krok.
      </>
    ),
  },
  {
    nadpis: "Studijní téma, ne playlist",
    text: (
      <>
        Vytvořila jsem{" "}
        <Link prefetch={false} href="/intimita" className={ODKAZ_V_TEXTU}>
          Abecedu intimity
        </Link>
        , kde si přes 300{NB}dílů filtruje <strong className={TUCNE}>přesně podle témat</strong>. Najde i{NB}
        <Link prefetch={false} href="/host" className={ODKAZ_V_TEXTU}>
          hosty z{NB}praxe
        </Link>{" "}
        a{NB}
        <Link prefetch={false} href="/akce" className={ODKAZ_V_TEXTU}>
          akce
        </Link>
        , kam vyrazit.
      </>
    ),
  },
  {
    nadpis: "Témata na rozhovor",
    text: (
      <>
        Díly vám dají <strong className={TUCNE}>společnou mapu pojmů</strong> pro věci, o{NB}kterých se doma těžko začíná. Líp si pak rozumíte.
      </>
    ),
    pojmy: [
      { slug: "enm", label: "ENM" },
      { slug: "bdsm", label: "BDSM" },
      { slug: "zarlivost", label: "žárlivost" },
    ],
  },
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

/* jenDarovat: hero s fotkou (rám 50-5 a 50-4, Jakub 6. 12.) má jen pilulku; na desktopu místo odkazu šipka dolů, na telefonu nic. */
function Cta({
  varianta = "a",
  nahoru = false,
  jenDarovat = false,
  odkaz = `Vybrat grafiku s${NB}tématem`,
}: {
  varianta?: VariantaCta;
  nahoru?: boolean;
  jenDarovat?: boolean;
  odkaz?: string;
}) {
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
          {darovat(PILULKA_ZLATA, "Darovat přes Forendors")}
          {!jenDarovat && (
          <a href="#temata" className={ODKAZ_AKCE}>
            <SipkaSkok nahoru={nahoru} />
            {odkaz}
          </a>
          )}
        </>
      ) : (
        <>
          <a href="#temata" className={PILULKA_ZLATA}>
            Vybrat téma
            <SipkaSkok nahoru={nahoru} />
          </a>
          {darovat(ODKAZ_AKCE, "Rovnou darovat přes Forendors")}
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
}: {
  varianta?: "a" | "b2" | "b3" | "b4";
  cta?: VariantaCta;
  video?: string;
  poster?: string;
}) {
  /* Jakub 6. 12.: bez fotky i jména Markéty a bez kickeru nad H1, ceny jako drobný řádek, měsíc v heru ne
     (dárek na měsíc je výjimka a kotví cenu dolů; v generátoru zůstává). */
  const stred = (
    <div className="flex flex-col gap-5 md:gap-6">
      <div className="max-w-[460px]">
        <p className="m-0 text-[15px] md:text-[17px] leading-[1.55] text-[var(--cream-60)]">
          {/* „Dárkové předplatné podcastu“ říká hlavička (C1), proto podnadpis začíná až tématem (Jakub 11. 12., řada 72). */}
          S{NB}tématem, které{NB}pro{NB}ni{NB}vybereš. Grafiku{NB}máš{NB}hotovou.
        </p>
      </div>
      <p className="m-0 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[13px] md:text-[14px] text-[var(--cream-60)]">
        {CENY.filter((c) => c.delka !== "Měsíc").map((c, i) => (
          <span key={c.delka} className="inline-flex items-baseline gap-2">
            {/* Oddělovač cen jako tenká linka (střední tečku nepoužíváme, Jakub 11. 12.). */}
            {i > 0 && <span aria-hidden className="self-center w-px h-[14px] bg-[var(--gold-25)] mr-2" />}
            {c.delka}
            <span className={`font-headline text-[18px] md:text-[20px] leading-none whitespace-nowrap ${c.zvyraznit ? "text-[var(--gold)]" : "text-[var(--cream)]"}`}>
              {c.cena}
            </span>
          </span>
        ))}
      </p>
    </div>
  );
  /* Hero s fotkou (rámy 50-5 a 50-4, Jakub 6. 12. večer); varianty b2 až b4 a /poukaz/sd drží smyčku. */
  const foto = varianta === "a" && !video;
  const textHeroa = (prostredek: React.ReactNode) => (
    <AnimatedSection className="flex flex-col gap-6 md:gap-7 max-w-[600px] xl:max-w-[520px]">
      {/* Nadpis nejvýš na 3 řádky, „Uvidí, že jí nasloucháš“ vždy celé na jednom (Jakub 6. 12.); velikost podle šířky okna. */}
      <h1 className="m-0 font-headline font-normal text-[clamp(28px,8vw,48px)] md:text-[48px] xl:text-[50px] leading-[1.06] text-[var(--cream)]">
        Neuvidí dárek na{NB}poslední{NB}chvíli.{" "}
        <span className="block whitespace-nowrap text-[var(--gold)]" style={KURZIVA}>
          Uvidí, že jí nasloucháš
        </span>
      </h1>
      {prostredek}
      <Cta varianta={cta} jenDarovat={foto && cta === "a"} />
    </AnimatedSection>
  );
  return (
    <main id="poukaz-stranka" className={`${frauncesKurziva.variable} ${greatVibes.variable} overflow-x-clip`}>
      <PresmerovaniMam />
      {/* Mini hlavička */}
      {/* Mobilní hlavička podle rámu 48-1 v pen.dev (Jakub 6. 12. večer): pod 1280 px bez šipky zpět a pod logem
          šedé „Dárkové předplatné“; na telefonu leží přes horní okraj videa. Desktop beze změny. */}
      {/* Fotka heroa leží i pod hlavičkou, proto společný obal. */}
      <HeroObal>
      {foto && <HeroFoto />}
      {/* Hlavička C1 (pen.dev řada 72, Jakub 11. 12.): logo, zlatá linka a „Dárkové předplatné podcastu“ vedle,
          větší a plnou krémovou, na telefonu i desktopu na jednom řádku. Bez šipky zpět. */}
      <header className="relative z-20 px-5 md:px-12 pt-[22px] sm:pt-6 md:pt-8">
        <div className="max-w-[1180px] mx-auto flex items-center gap-3 md:gap-4">
          <Link prefetch={false} href="/" className="inline-flex items-center shrink-0 font-headline text-[22px] leading-[1.3] md:text-[26px] text-[var(--cream)] hover:text-[var(--gold)] transition-colors">
            Šimrání
          </Link>
          <span aria-hidden className="shrink-0 w-px h-[22px] md:h-[26px] bg-[var(--gold)]" />
          <p className="m-0 min-w-0 text-[14px] md:text-[16px] leading-[1.3] tracking-[0.2px] font-normal text-[var(--cream)]">Dárkové předplatné podcastu</p>
        </div>
      </header>

      {/* 1. Hero B · Co uvidí ona (návrh 36-3B; Jakub 6. 12.: smyčka z Blenderu a claim „Neuvidí dárek na poslední chvíli.
          Uvidí, že tě zajímá.“, pak „Uvidí, že jí nasloucháš“). Smyčka má dění v pravých 58 % obrazu, text vlevo se s ní od xl nepřekrývá. */}
      {/* Hero vyplní první obrazovku, pruh čísel začíná až pod přehybem (Jakub 6. 12.). Odečty = výška hlavičky C1
          (telefon 51 px minus překryv 30, sm 53, od md 66), 11. 12. přepočteno z jednořádkové hlavičky. */}
      <section className="relative flex flex-col xl:block -mt-[30px] sm:mt-0 pb-6 sm:pb-20 xl:pb-0 min-h-[calc(100svh-20px)] sm:min-h-[calc(100svh-53px)] md:min-h-[calc(100svh-66px)] xl:min-h-0 xl:h-[max(640px,calc(100svh-66px))]">
        {!foto && (
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-200px] top-[-80px] w-[760px] h-[760px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(107,26,51,0.55) 0%, rgba(26,10,20,0) 70%)" }}
        />
        )}
        {/* Volné místo pod 1280 px se dělí nad a pod video: logo má prostor, video stojí mezi logem a textem. */}
        <div aria-hidden className="flex-1 xl:hidden" />
        {!foto && <HeroSmycka popisky={varianta === "b2"} vysilat={varianta === "b3" || varianta === "b4"} video={video} poster={poster} {...(video ? { videoMobil: null } : {})} />}
        {/* … a pod video, ať „Vybrat grafiku s tématem“ končí u přehybu (Jakub 6. 12. večer). */}
        <div aria-hidden className="flex-1 xl:hidden" />
        {/* Play na fotce (rámy 51-1 a 51-4): telefon a tablet vpravo nad nadpisem, desktop vpravo dole u sloupce obsahu. */}
        {foto && (
          <div className="relative z-20 flex justify-end px-5 md:px-12 mb-10 sm:mb-12 xl:mb-0 xl:px-0 xl:absolute xl:bottom-16 xl:right-[max(48px,calc((100%-1180px)/2))]">
            <HeroPlay />
          </div>
        )}
        <div className="relative z-10 px-5 md:px-12 -mt-4 sm:-mt-8 xl:mt-0 xl:h-full xl:flex xl:items-center xl:pb-[82px]">
          <div className="max-w-[1180px] w-full mx-auto">
            {varianta === "b3" ? (
              <HeroVysvetleni>{textHeroa(stred)}</HeroVysvetleni>
            ) : (
              textHeroa(varianta === "b4" ? <HeroVysvetleni mala>{stred}</HeroVysvetleni> : stred)
            )}
          </div>
        </div>
        {/* Šipka dolů k tématům až po přehrání smyčky, i na telefonu (Jakub 6. 12. večer). */}
        {foto && <HeroSipka />}
      </section>
      </HeroObal>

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

      {/* 3. Proč téma (rám 55-A2) */}
      <section aria-labelledby="proc-tema" className="px-5 md:px-12 py-16 md:py-[110px]">
        <div className="max-w-[1180px] mx-auto flex flex-col gap-10">
          <AnimatedSection>
            <h2 id="proc-tema" className={H2}>
              Nedáváš jí podcast. <span className="block text-[var(--gold)]" style={KURZIVA}>Dáváš jí téma</span>
            </h2>
            {/* Kicker a tučný pivot (rám 55-A4): první věta doslova z Markétina vzkazu, na telefonu pivot na vlastním řádku. */}
            <p className="m-0 mt-5 md:mt-6 text-[17px] md:text-[21px] leading-[1.5] text-[var(--cream-60)]">
              Vztahy a{NB}intimitu naši generaci moc neučili. <strong className={`block md:inline ${TUCNE}`}>Doučíte se to spolu.</strong>
            </p>
          </AnimatedSection>
          <ul className="list-none m-0 p-0 grid md:grid-cols-3 gap-10 md:gap-12">
            {PROC.map((x, i) => (
              <li key={x.nadpis}>
                <AnimatedSection delay={i * 0.08} className="flex flex-col gap-3.5">
                  <span aria-hidden className="block w-12 h-px bg-[var(--gold)] mb-3.5" />
                  <h3 className="m-0 font-headline font-normal text-[26px] md:text-[30px] leading-[1.15] text-[var(--cream)]">{x.nadpis}</h3>
                  <p className="m-0 text-[16px] md:text-[17px] leading-[1.6] text-[var(--cream-60)]">{x.text}</p>
                  {x.pojmy && (
                    <ul aria-label="Pojmy z Abecedy intimity, namátkou" className="list-none m-0 mt-2 p-0 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
                      {x.pojmy.map((pj) => (
                        <li key={pj.slug}>
                          <Link prefetch={false} href={`/intimita/${pj.slug}`} className={ODKAZ_V_TEXTU}>
                            {pj.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </AnimatedSection>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Témata a 5. generátor */}
      <TemataADarek />

      {/* 6. Markéta děkuje (rám 55-A2, fotka 02-J52 z Infojeskyňky /02). Nahrazuje citát a „Daruj začátek rozhovoru“. */}
      <section aria-labelledby="marketa-dekuje" className="px-5 md:px-12 py-16 md:py-[110px] bg-[#3D0F1F]">
        <div className="max-w-[1180px] mx-auto flex flex-col md:flex-row md:items-center gap-8 md:gap-14 lg:gap-20 lg:pl-[60px]">
          <AnimatedSection className="shrink-0">
            <Image
              src="/poukaz/marketa-dekuje.jpg"
              alt="Markéta Fáberová"
              width={260}
              height={260}
              sizes="(min-width: 1024px) 260px, (min-width: 768px) 220px, 150px"
              className="w-[150px] h-[150px] md:w-[220px] md:h-[220px] lg:w-[260px] lg:h-[260px] rounded-full border border-[var(--gold-25)] object-cover"
            />
          </AnimatedSection>
          <AnimatedSection delay={0.1} className="flex flex-col gap-5 md:gap-[22px] max-w-[660px]">
            <h2 id="marketa-dekuje" className="m-0 font-headline font-normal text-[38px] md:text-[56px] leading-[1.06] text-[var(--cream)]">
              Podporuješ vás dva. <span className="block text-[var(--gold)]" style={KURZIVA}>A mě taky</span>
            </h2>
            <p className="m-0 font-headline text-[19px] md:text-[24px] leading-[1.45] text-[var(--cream)]">
              Předplatným podporuješ i{NB}Šimrání, abych dál mohla zvát hosty a{NB}mluvit nahlas o{NB}tom, o{NB}čem se jinde šeptá. Děkuju.
            </p>
            <p className="m-0 text-[52px] md:text-[64px] leading-none text-[var(--gold)]" style={{ fontFamily: "var(--font-great-vibes)" }}>
              Markéta
            </p>
            <div className="pt-2">
              <Cta varianta={cta} nahoru odkaz="Vybrat téma" />
            </div>
            {/* P. S. pro toho, kdo chce Šimrání pro sebe a nemá na něj (Jakub 10. 12., rám 69-E): úplně dole a potichu,
                stejný vzhled jako „Něco nefunguje?“ pod generátorem. Odkaz otevře zprávy na Markétině osobním Instagramu,
                @simrani_podcast je od 29. 11. zablokovaný. Znění je od Jakuba, čeká na Markétin souhlas. */}
            <p className="m-0 mt-2 border-t border-[var(--gold-10)] pt-6 text-[14px] leading-[1.6] text-[var(--cream-60)]">
              <span aria-hidden>🎁{NB}</span>P.{NB}S. Jsou Vánoce. Pokud si aktuální předplatné Šimrání nemůžeš dovolit,{" "}
              <a
                href="https://ig.me/m/marketa_faberova"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)] transition-colors"
              >
                napiš mi na{NB}IG
                <span className="sr-only"> (otevře se v{NB}nové záložce)</span>
              </a>
              . S{NB}Ježíškem něco vymyslíme.
            </p>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </main>
  );
}
