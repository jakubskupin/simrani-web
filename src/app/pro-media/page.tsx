import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Tlacitka } from "./Tlacitka";

/* PR zpráva o Abecedě intimity s obrázky ke stažení (Jakub 14. 12. 2026, pen.dev řada 77).
   Neindexuje se (robots v metadatech a hlavička X-Robots-Tag v next.config.ts), není v sitemapě, v robots.txt schválně
   chybí (zákaz procházení by vyhledávači skryl i noindex) a nikde na webu na ni nevede odkaz.
   Zdroj textu: ../pr-ceske-podcasty/pr-zprava.md, obrázky a GIFy tamtéž (build/). Text je návrh pro Markétu. */

const TITLE = "Abeceda intimity: text a obrázky pro média";
const DESC = "Přes 300 dílů podcastu Šimrání, ve kterých se dá konečně hledat.";
const OG = { url: "/pro-media/1-uvodni-obrazek.jpg", width: 2048, height: 1365, alt: "Abeceda intimity, podcast Šimrání" };

export const metadata: Metadata = {
  title: `${TITLE} | Šimrání`,
  description: DESC,
  robots: { index: false, follow: false, noarchive: true, noimageindex: true },
  openGraph: { title: TITLE, description: DESC, url: "/pro-media", type: "website", locale: "cs_CZ", siteName: "Šimrání", images: [OG] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: [OG.url] },
};

const H2 = "font-headline font-normal text-[28px] sm:text-[32px] leading-[1.15] mt-14 mb-4 text-balance";
const ODKAZ = "underline decoration-[var(--gold)] decoration-1 underline-offset-[5px] transition-colors hover:text-[var(--gold)]";

const O = ({ na, children }: { na: string; children: ReactNode }) => (
  <a href={na} className={ODKAZ}>
    {children}
  </a>
);

function Obrazek({ soubor, alt, w = 1200, h = 800, hned = false }: { soubor: string; alt: string; w?: number; h?: number; hned?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- GIFy se přes optimalizaci obrázků neposílají, redakce stahuje originál
    <img src={`/pro-media/${soubor}`} width={w} height={h} alt={alt} loading={hned ? "eager" : "lazy"} className="block w-full h-auto my-8 rounded-md border border-[var(--gold-25)]" />
  );
}

export default function ProMediaPage() {
  return (
    <main className="min-h-screen px-6 pt-8 pb-36">
      <div className="mx-auto max-w-[720px] text-[17px] sm:text-[18px] leading-[1.65]">
        <Link href="/" className="font-headline text-[26px]">
          Šimrání
        </Link>
        <article id="zprava" className="mt-12 [&_p]:mb-5">
          <p>Dobrý den,</p>
          <p>
            v&nbsp;podcastu Šimrání mluvím s&nbsp;hosty o&nbsp;intimitě, sexu a&nbsp;vztazích. Teď z&nbsp;něj vznikla Abeceda intimity: wiki, kde si lidé vyberou téma a&nbsp;rovnou vidí, co si k&nbsp;němu pustit. Najdete ji na <O na="https://simrani.cz/intimita">simrani.cz/intimita</O>.
          </p>
          <p>
            Experimentuju tak s&nbsp;obsahem a&nbsp;hledám cesty, jak dostat k&nbsp;lidem a&nbsp;prodat i&nbsp;starší, ale pořád hodnotné díly za paywallem. Témata jsou nadčasová, takže rozhovor z&nbsp;roku 2021 má pořád co říct.
          </p>

          <h1 className="font-headline font-normal text-[38px] sm:text-[50px] leading-[1.08] mt-12 mb-6 text-balance">Přes 300&nbsp;dílů, ve kterých se dá konečně hledat</h1>
          <Obrazek soubor="1-uvodni-obrazek.jpg" w={2048} h={1365} hned alt="Markéta Fáberová ve studiu a písmena Abecedy intimity" />
          <p>
            Šimrání točím od roku 2021. Je z&nbsp;toho přes 300&nbsp;dílů o&nbsp;vztazích, sexu a&nbsp;intimitě a&nbsp;s&nbsp;každým dalším se v&nbsp;nich hůř hledá. To asi zná každý podcast, který vydrží pár let. Kdo doma zrovna řeší žárlivost, nebude proklikávat pět let nahrávek. Proto jsem chtěla, aby se dalo začít tématem, a&nbsp;ne číslem dílu.
          </p>

          <h2 className={H2}>Co to přinese posluchačům</h2>
          <p>
            <strong className="font-semibold">Začnou tím, co je zajímá.</strong> Vyberou písmeno nebo téma a&nbsp;hned vidí díly, ve kterých se o&nbsp;něm mluví. Témat je 45, od komunikace a&nbsp;žárlivosti po tantru a&nbsp;shibari.
          </p>
          <Obrazek soubor="2-hledani-tematu.gif" alt="Klik na písmeno Ž v Abecedě intimity vybere z 316 dílů pět o žárlivosti" />
          <p>
            <strong className="font-semibold">Pustí si přesnou minutu.</strong> V&nbsp;článcích k&nbsp;tématům jsou doslovné citace hostů. Na většinu stačí kliknout a&nbsp;hraje rovnou místo, kde to v&nbsp;dílu zaznělo.
          </p>
          <Obrazek soubor="3-citace-na-minutu.gif" alt="Klik na citaci v článku přehraje 252. díl od času 39:09" />
          <p>
            <strong className="font-semibold">Vědí, na koho se obrátit.</strong> <O na="https://simrani.cz/host">Přes 40&nbsp;hostů</O> tu má svůj medailonek: terapeutky, lektoři, masérky, lékařka i&nbsp;advokátka.
          </p>
          <p>Abeceda je zdarma a&nbsp;bez registrace. Celé díly si pak posluchači pustí s&nbsp;předplatným na Forendors.</p>

          <h2 className={H2}>Z&nbsp;nahrávek k&nbsp;syntéze vhledů</h2>
          <p>
            Z&nbsp;nahrávek postupně vznikají přepisy, v&nbsp;nich se dá dohledat, kdo kde o&nbsp;čem mluví, a&nbsp;z&nbsp;toho se skládají články k&nbsp;jednotlivým tématům. Zatím jich je pět, podívejte se třeba na <O na="https://simrani.cz/intimita/enm">ENM a&nbsp;otevřené vztahy</O> (zrovna tenhle se některým lidem začal objevovat na prvním místě v&nbsp;přehledu, který Google ukazuje nad výsledky). Citace jsou doslovné a&nbsp;u&nbsp;každé je číslo dílu a&nbsp;čas, takže se dá dohledat. Pořád je to zkušební provoz a&nbsp;ladím za pochodu.
          </p>
          <Obrazek soubor="4-jak-to-vzniklo.jpg" w={2048} h={1365} alt="Cesta od 316 dílů přes přepis k doslovné citaci s minutou" />

          <h2 className={H2}>Z&nbsp;tématu je i&nbsp;dárek</h2>
          <p>
            Abeceda mi pomohla tematicky navléct i&nbsp;dárkové předplatné. Dřív to byl jen kód v&nbsp;e-mailu. Dneska si dárce vybere téma, třeba masáž, která nikam nespěchá, a&nbsp;má k&nbsp;němu hotovou kartu. Dopíše jména a&nbsp;kód, doma ji vytiskne na A4 a&nbsp;přeloží. Obdarovaný tak dostane téma, o&nbsp;kterém si spolu můžou povídat, a&nbsp;na kartě adresu, kde k&nbsp;němu najde všechny díly. Karet je 30 a&nbsp;dají se stihnout i&nbsp;na Štědrý den: <O na="https://simrani.cz/poukaz">simrani.cz/poukaz</O>.
          </p>
          <Obrazek soubor="5-tema-jako-darek.gif" alt="Vybrané téma z Abecedy, karta k vytištění a díly k tématu v telefonu" />

          <h2 className={H2}>Co s&nbsp;Abecedou dál</h2>
          <p>
            Takhle vzniklou wiki plánuju víc provazovat se zmínkami na YouTube, s&nbsp;newsletterem a&nbsp;taky s&nbsp;experimentálním videoobsahem na Instagramu. Vzniká tím obsahový ekosystém, který má posluchačům něco přinést, ať na Šimrání narazí kdekoli.
          </p>
          <p>
            Text i&nbsp;obrázky klidně použijte, zkraťte nebo přepište po svém, ke stažení jsou na <O na="https://simrani.cz/pro-media">simrani.cz/pro-media</O>. A&nbsp;velmi vás zvu, ať si Abecedu proklikáte. Dejte mi vědět, které písmeno ve vás zadrnkalo, ráda o&nbsp;tom povykládám.
          </p>
          <p>
            Markéta Fáberová
            <br />
            podcast Šimrání
            <br />
            <O na="mailto:marketa@simrani.cz">marketa@simrani.cz</O>
          </p>
          <hr className="my-10 border-[var(--gold-25)]" />
          <p>Šimrání je podcast Markéty Fáberové o&nbsp;intimitě, sexu a&nbsp;vztazích. Vychází od července 2021 a&nbsp;je pro dospělé.</p>
          <p>Abeceda intimity k&nbsp;14.&nbsp;12.&nbsp;2026: 316&nbsp;dílů, 45&nbsp;témat, 42&nbsp;hostů s&nbsp;medailonkem, 5&nbsp;článků se 170&nbsp;citacemi.</p>
        </article>
      </div>
      <Tlacitka />
    </main>
  );
}
