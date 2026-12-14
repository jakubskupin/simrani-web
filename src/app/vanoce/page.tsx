import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Marcellus } from "next/font/google";
import { frauncesKurziva, greatVibes } from "../poukaz/fonty";
import { PoslatTip } from "./PoslatTip";

/* Vánoční newsletter „Tři dárky. Jeden je pro vás“ jako stránka (Jakub 10. 12. 2026, pen.dev rám 70-1).
   Neindexuje se, není v sitemapě a nikde na webu na ni nevede odkaz.
   Sleva z Forendors je tu dárek čtenáři (předplatné na vlastní účet, platí se měsíčně), dárkové předplatné
   s kódem zůstává na /poukaz za plnou cenu. Text prošla Markéta 14. 12. 2026 (Google dokument „textová korektura“).
   Třetí dárek je partnerská reklama (Markéta má ze School Passu provizi), proto štítek a rel="sponsored". */

const TITLE = "Tři dárky. Jeden je pro vás";
const DESC = "Vánoční dopis Šimrání: předplatné až o třetinu levněji a dva tipy pod stromeček.";

// Náhled při sdílení 74-2 z pen.dev (Jakub 14. 12. 2026), zdroj navrhy-poukazy/74-og-vanoce/og-74-2.png.
const OG = { url: "/og-vanoce.jpg", width: 1200, height: 630, alt: "Mám pro vás tři dárky. Markéta, podcast Šimrání" };

export const metadata: Metadata = {
  title: `${TITLE} | Šimrání`,
  description: DESC,
  robots: { index: false, follow: false },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: "/vanoce",
    type: "website",
    locale: "cs_CZ",
    siteName: "Šimrání",
    images: [OG],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG.url] },
};

const marcellus = Marcellus({ weight: "400", subsets: ["latin", "latin-ext"], display: "swap" });

const NB = " ";
const PROMO_PULROK = "https://www.forendors.cz/simrani.cz/promo/PSMTFhP7";
const PROMO_ROK = "https://www.forendors.cz/simrani.cz/promo/4DtFCGtW";
const SCHOOL_PASS = "https://schoolpass.dotknisejeho.cz/simrani";
const INSTAGRAM = "https://ig.me/m/marketa_faberova";

const KURZIVA = { fontFamily: "var(--font-fraunces-it), var(--font-fraunces), serif", fontStyle: "italic" } as const;
const ODSAZENI = "px-6 sm:px-10";
const KICKER = "m-0 text-[11px] tracking-[2px] uppercase";
const H2 = "m-0 font-headline font-normal text-[32px] sm:text-[36px] leading-[1.1]";
const TEXT = "m-0 text-[16px] leading-[1.6]";
const DROBNE = "m-0 text-[13px] leading-[1.6] text-[var(--cream-60)]";
const PILULKA = "block w-full rounded-full px-5 py-[15px] text-center text-[15px] font-semibold transition-colors";
const ZLATA = `${PILULKA} bg-[var(--gold)] text-[var(--deep)] hover:bg-[var(--cream)]`;
const OBRYS = `${PILULKA} border border-[var(--gold)] text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[var(--deep)]`;
const ODKAZ = "underline decoration-[var(--gold)] decoration-1 underline-offset-[5px] transition-colors hover:text-[var(--gold)]";
const NOVA_ZALOZKA = <span className="sr-only"> (otevře se v{NB}nové záložce)</span>;

function Karta({
  delka,
  puvodne,
  nove,
  splatky,
  usetri,
  sleva,
  tlacitko,
  href,
  hlavni = false,
}: {
  delka: string;
  puvodne: string;
  nove: string;
  splatky: string;
  usetri: string;
  sleva: string;
  tlacitko: string;
  href: string;
  hlavni?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-4 rounded-[4px] bg-[#3D0F1F] p-[22px] ${hlavni ? "border-2 border-[var(--gold)]" : "border border-[var(--gold-25)]"}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[14px] text-[var(--cream-60)]">{delka}</span>
          <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
            <s className="pb-[7px] font-headline text-[20px] leading-none text-[var(--cream-60)]">{puvodne}</s>
            <span className="whitespace-nowrap font-headline text-[40px] leading-none text-[var(--gold)] sm:text-[46px]">{nove}</span>
          </div>
        </div>
        {hlavni ? (
          <span className="shrink-0 rounded-full bg-[var(--gold)] px-4 py-2 font-headline text-[24px] leading-none text-[var(--deep)] sm:text-[28px]">{sleva}</span>
        ) : (
          <span className="shrink-0 rounded-full border border-[var(--gold)] px-3 py-[5px] text-[13px] font-semibold text-[var(--gold)]">{sleva}</span>
        )}
      </div>
      <p className="m-0 text-[15px] leading-[1.5] text-[var(--cream)]">
        {splatky}. <span className="block text-[var(--gold)]">{usetri}</span>
      </p>
      <a href={href} target="_blank" rel="noopener noreferrer" className={ZLATA}>
        {tlacitko}
        {NOVA_ZALOZKA}
      </a>
    </div>
  );
}

/* Rozcestník jako odrážky v Markétině úvodu (Jakub 14. 12. 2026): kdo přijde pro dárek, nemusí projít slevu pro sebe. */
const ROZCESTNIK = [
  { kam: "#pro-vas", komu: "Pro vás", co: `Šimrání až o${NB}třetinu levněji, jako${NB}poděkování` },
  { kam: "#pro-ni", komu: "Pro ni", co: `předplatné s${NB}kartou` },
  { kam: "#pro-nej", komu: "Pro něj", co: "kurzy doteku" },
];

function Bod({ children, radek = false }: { children: React.ReactNode; radek?: boolean }) {
  return (
    <li className="flex gap-3.5">
      <span aria-hidden className={`${radek ? "mt-[22px]" : "mt-[12px]"} h-[1.5px] w-3 shrink-0 bg-[var(--gold)]`} />
      <span>{children}</span>
    </li>
  );
}

export default function Vanoce() {
  return (
    <main className={`${frauncesKurziva.variable} ${greatVibes.variable} min-h-screen bg-[#120710] font-body text-[var(--cream)] sm:py-10`}>
      <article className="mx-auto max-w-[600px] overflow-hidden bg-[var(--deep)] sm:rounded-[4px] sm:border sm:border-[var(--gold-10)]">
        <header className={`${ODSAZENI} flex items-center justify-between border-b border-[var(--gold-10)] py-7`}>
          <span className="font-headline text-[26px] leading-none">Šimrání</span>
          <span className={`${KICKER} text-[var(--gold)]`}>Vánoční dopis</span>
        </header>

        <section className={`${ODSAZENI} flex flex-col gap-6 pb-[52px] pt-14`}>
          <h1 className="m-0 font-headline text-[42px] font-normal leading-[1.05] sm:text-[50px]">
            Tři dárky.
            <span className="block text-[var(--gold)]" style={KURZIVA}>
              Jeden je pro vás
            </span>
          </h1>
          <p className="m-0 text-[18px] leading-[1.6] text-[var(--cream)]">
            Přátelé, mám pro vás Vánoční infoservis a{NB}tentokrát jsou to samé dárky. Jeden je pro vás, dva jsou tipy pod stromeček. Popořadě, ať v{NB}tom máme jasno:
          </p>
          <ul className="m-0 -mt-3 flex list-none flex-col p-0 text-[17px] leading-[1.45]">
            {ROZCESTNIK.map((r) => (
              <Bod key={r.kam} radek>
                <a href={r.kam} className="group block py-2.5">
                  <span className={`font-semibold ${ODKAZ} group-hover:text-[var(--gold)]`}>{r.komu}</span>: {r.co}
                </a>
              </Bod>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <Image src="/poukaz/marketa-dekuje.jpg" alt="Markéta Fáberová" width={44} height={44} className="h-11 w-11 rounded-full border border-[var(--gold-25)] object-cover" />
            <span className="text-[14px] text-[var(--cream-60)]">Markéta</span>
          </div>
        </section>

        <section id="pro-vas" aria-labelledby="darek-prvni" className={`${ODSAZENI} flex flex-col gap-[22px] bg-[var(--wine-bg)] py-[52px]`}>
          <p className={`${KICKER} text-[var(--gold)]`}>Dárek první</p>
          <h2 id="darek-prvni" className={H2}>
            Šimrání až o{NB}třetinu levněji
          </h2>
          <p className={TEXT}>
            Děkuju, že Šimrání posloucháte. Bez vás bych si povídala sama se sebou, a{NB}to sice umím, ale není to ono. Do Štědrého dne pro vás mám předplatné levněji.
          </p>
          <Karta
            delka="Půl roku"
            puvodne={`1${NB}488${NB}Kč`}
            nove={`1${NB}188${NB}Kč`}
            splatky={`Platíte měsíčně, 6${NB}×${NB}198${NB}Kč`}
            usetri={`Ušetříte 300${NB}Kč.`}
            sleva={`−20${NB}%`}
            tlacitko="Půl roku se slevou"
            href={PROMO_PULROK}
          />
          <Karta
            delka="Rok"
            puvodne={`2${NB}976${NB}Kč`}
            nove={`1${NB}992${NB}Kč`}
            splatky={`Platíte měsíčně, 12${NB}×${NB}166${NB}Kč`}
            usetri={`Ušetříte 984${NB}Kč.`}
            sleva={`−33${NB}%`}
            tlacitko="Rok se slevou"
            href={PROMO_ROK}
            hlavni
          />
          <p className={DROBNE}>
            Je to předplatné pro vás, na váš účet na Forendors. Platí se kartou a{NB}zrušit jde kdykoli. Po půl roce nebo roce běží dál za 248{NB}Kč měsíčně. Odkazy fungují do 24.{NB}12.
          </p>
          <p className={DROBNE}>Sleva platí jen na předplatné pro vás. Dárek s{NB}kódem a{NB}kartou je o{NB}kousek níž, za plnou cenu.</p>
        </section>

        <section id="pro-ni" aria-labelledby="darek-druhy">
          <Link href="/poukaz" aria-label="Darovat předplatné Šimrání" className="block">
            <Image src="/poukaz/hero/foto-1440.jpg" alt="Dárkové předplatné Šimrání převázané stuhou na zabalených dárcích" width={1440} height={810} sizes="(min-width: 640px) 600px, 100vw" className="block h-auto w-full" />
          </Link>
          <div className={`${ODSAZENI} flex flex-col gap-5 pb-14 pt-11`}>
            <p className={`${KICKER} text-[var(--gold)]`}>Dárek druhý</p>
            <h2 id="darek-druhy" className={H2}>
              Muž daruje ženě
            </h2>
            <ul className={`${TEXT} flex list-none flex-col gap-2.5 p-0`}>
              <Bod>Předplatné Šimrání na půl roku nebo na rok. Přes 300{NB}dílů o{NB}vztazích a{NB}intimitě.</Bod>
              <Bod>
                <Link href="/poukaz#temata" className={ODKAZ}>
                  Vybere téma
                </Link>
                , který jí udělá radost, a{NB}to se napíše na kartu.
              </Bod>
              <Bod>Kód přijde e-mailem a{NB}kartu vytiskne doma na A4, klidně až na Štědrej den.</Bod>
            </ul>
            <p className="m-0 font-headline text-[21px] leading-[1.3]">
              Půl roku 1{NB}488{NB}Kč, rok 2{NB}976{NB}Kč
            </p>
            <Link href="/poukaz" className={ZLATA}>
              Darovat předplatné
            </Link>
            <div className="mt-3 flex flex-col gap-3.5">
              <p className={TEXT}>Čtete to vy a{NB}dárek byste chtěly dostat? Mrk{NB}mrk.</p>
              <PoslatTip className={OBRYS} />
            </div>
          </div>
        </section>

        <section id="pro-nej" aria-labelledby="darek-treti" className="bg-[#2A0711] text-[#F6DCEF]">
          <a href={SCHOOL_PASS} target="_blank" rel="sponsored noopener noreferrer" aria-label="Podívat se na School Pass (otevře se v nové záložce)" className="block">
            <Image src="/vanoce/pavline-masaz.jpg" alt="Pavline Kan při masáži" width={1000} height={700} sizes="(min-width: 640px) 600px, 100vw" className="block h-auto w-full" />
          </a>
          <div className={`${ODSAZENI} flex flex-col gap-5 pb-14 pt-11`}>
            <div className="flex items-center gap-3">
              <p className={`${KICKER} text-[#E19CD5]`}>Dárek třetí</p>
              <span className="rounded-[3px] border border-[#E19CD5]/50 px-2 py-1 text-[9px] uppercase leading-none tracking-[1.5px]">Reklama</span>
            </div>
            <h2 id="darek-treti" className={H2}>
              Žena daruje muži
            </h2>
            <p className="m-0 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-headline text-[20px] text-[var(--gold)]">Šimrání</span>
              <span aria-hidden className="text-[15px] opacity-60">
                ×
              </span>
              <span className={`${marcellus.className} text-[17px] tracking-[1.5px]`}>DOTKNI SE jeHO</span>
            </p>
            <p className={`${TEXT} opacity-90`}>
              <Link href="/host/pavline-kan" className="text-[#F6DCEF] underline decoration-[#E19CD5] decoration-1 underline-offset-[5px] transition-colors hover:text-[#E19CD5]">
                Pavline Kan
              </Link>{" "}
              znáte ze Šimrání. Její School Pass jsou tři online kurzy doteku na celej rok: Ženské archetypy, Autorská masáž a{NB}Lingam masáž. Učíte se vy, rozbaluje on.
            </p>
            <p className="m-0 flex flex-wrap items-center gap-x-3.5 gap-y-1 self-start rounded-[4px] border border-dashed border-[#E19CD5] px-4 py-3">
              <span className="text-[16px] font-bold tracking-[3px]">SIMRANI</span>
              <span className="text-[14px] opacity-90">
                390 místo 490{NB}EUR, do 31.{NB}12.
              </span>
            </p>
            <a href={SCHOOL_PASS} target="_blank" rel="sponsored noopener noreferrer" className={`${PILULKA} bg-[#E19CD5] text-[#2A0711] hover:bg-[#F6DCEF]`}>
              Podívat se na School Pass
              {NOVA_ZALOZKA}
            </a>
            <p className="m-0 text-[13px] leading-[1.6] opacity-60">Kód se v{NB}pokladně vyplní sám. Jsem partnerka School Passu a{NB}z{NB}nákupu mám provizi.</p>
          </div>
        </section>

        <section className={`${ODSAZENI} flex flex-col gap-3.5 pb-11 pt-14`}>
          <p className="m-0 font-headline text-[24px] leading-[1.35]">Z{NB}celého srdce vám přeji Krásné Vánoce! Užijte si je po{NB}svém.</p>
          <p className="m-0 text-[54px] leading-none text-[var(--gold)]" style={{ fontFamily: "var(--font-great-vibes)" }}>
            Markéta
          </p>
          <p className="m-0 text-[14px] leading-[1.6] text-[var(--cream-60)]">
            P.{NB}S. Kdyby něco nešlo nebo jste si nevěděli rady, odpovězte mi na tenhle e-mail nebo mi napište na Instagram{" "}
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={`${ODKAZ} text-[var(--cream)]`}>
              @marketa_faberova
              {NOVA_ZALOZKA}
            </a>
            . Nekoušu, maximálně odpovím se zpožděním.
          </p>
        </section>
      </article>
    </main>
  );
}
