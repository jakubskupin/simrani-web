import Image from "next/image";
import { OVERENO, STUDIA, TRH, type Studio } from "./studia-data";

/* Interní podklad pro Markétu a Ondřeje: rešerše konkurence a ceny.
   Před spuštěním stránky celý blok smazat (v page.tsx jeden řádek <Konkurence />). */

const WONK = { fontVariationSettings: "'WONK' 1, 'SOFT' 50, 'opsz' 144" };
const kicker = "text-[10px] md:text-[11px] tracking-[3px] uppercase text-[var(--gold)]";
const kc = (n: number) => n.toLocaleString("cs-CZ").replace(/\s/g, " ") + " Kč";

const zdrojOdkaz = "text-[var(--cream-60)] underline decoration-[var(--gold-25)] underline-offset-4 hover:text-[var(--gold)] hover:decoration-[var(--gold)] transition-colors";

const DILY = [
  { t: "Seznamovací jeskyňka /06 [46:51]: pronájem, Myslíkova, kapacita", href: "https://youtu.be/64uezscqYpg?t=2811" },
  { t: "Infojeskyňka 29. 10. 2026 [00:21]: Ondřej a studio", href: "https://youtu.be/ltcxCpNZ6sc?t=21" },
  { t: "Díl 256 [04:16]: „pronajímáme včetně Ondřeje“", href: "https://youtu.be/rOLfselHS_s?t=256" },
  { t: "Díl 229 [14:10]: Zuzka a podcast Hodně Někde", href: "https://youtu.be/iC02815bo8M?t=850" },
  { t: "Popis dílu 208 na Forendors: Ondřej Markus Zeman", href: "https://www.forendors.cz/p/887677683935354464" },
];

const MAX = 6000;
const MEDIAN = 3017;
const NAVRH = 2490; // návrh ceny Šimracího studia za hodinu natáčení s Ondřejem, odůvodnění v page.tsx (PROC_CENY)

function hostname(url: string) {
  return new URL(url).hostname.replace(/^www\./, "");
}

function Sloupce() {
  const rady = STUDIA.filter((s): s is Studio & { srovnani: number } => s.srovnani !== null).sort((a, b) => a.srovnani - b.srovnani);
  return (
    <div className="flex flex-col gap-5">
      <div className="relative flex flex-col gap-3.5 md:gap-3">
        {/* medián přes všechny řádky */}
        <div className="pointer-events-none absolute inset-y-0 left-0 right-0 hidden md:block md:left-[236px] md:right-[126px]" aria-hidden>
          <div className="absolute inset-y-[-10px] border-l border-dashed border-[var(--cream-35)]" style={{ left: `${(MEDIAN / MAX) * 100}%` }}>
            <span className="absolute -top-6 left-2 whitespace-nowrap text-[11px] tracking-[1px] text-[var(--cream-60)]">medián {kc(MEDIAN)}</span>
          </div>
        </div>
        {rady.map((s) => (
          <div key={s.slug} className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[220px_minmax(0,1fr)_110px] items-center gap-x-4 gap-y-1.5">
            <div className="text-[13px] md:text-[14px] text-[var(--cream)] truncate">{s.nazev}</div>
            <div className="order-3 md:order-none col-span-2 md:col-span-1 h-[10px] md:h-[14px] rounded-full bg-[var(--gold-06)] overflow-hidden">
              <div
                className={`h-full rounded-full ${s.slug === "forendors" ? "bg-[var(--cream)]" : "bg-[var(--gold)]"}`}
                style={{ width: `${(s.srovnani / MAX) * 100}%` }}
              />
            </div>
            <div className="text-right text-[13px] md:text-[14px] font-semibold text-[var(--gold)] tabular-nums">{kc(s.srovnani)}</div>
            {s.srovnaniPozn && <div className="order-4 md:order-none col-span-2 md:col-start-2 md:col-span-2 -mt-1 text-[11px] text-[var(--cream-35)]">{s.srovnaniPozn}</div>}
          </div>
        ))}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[220px_minmax(0,1fr)_110px] items-center gap-x-4 gap-y-1.5 pt-2">
          <div className="text-[13px] md:text-[14px] font-semibold text-[var(--cream)]">Šimrací studio</div>
          <div className="order-3 md:order-none col-span-2 md:col-span-1 h-[10px] md:h-[14px]">
            <div
              className="h-full rounded-full border border-dashed border-[var(--gold)]"
              style={{ width: `${(NAVRH / MAX) * 100}%`, backgroundImage: "repeating-linear-gradient(135deg, rgba(197,155,104,0.35) 0 2px, transparent 2px 6px)" }}
            />
          </div>
          <div className="text-right text-[13px] md:text-[14px] font-semibold text-[var(--gold)] tabular-nums">návrh {kc(NAVRH)}</div>
          <div className="order-4 md:order-none col-span-2 md:col-start-2 md:col-span-2 -mt-1 text-[11px] text-[var(--cream-35)]">návrh, studio + Ondřej u techniky, surový záznam</div>
        </div>
      </div>
      <p className="m-0 text-[12px] text-[var(--cream-35)] md:hidden">Medián deseti studií je {kc(MEDIAN)}.</p>
    </div>
  );
}

function Samoobsluha() {
  const rady = [
    ...STUDIA.filter((s) => s.samoobsluha).map((s) => ({ nazev: s.nazev, cena: s.samoobsluha as number, pozn: s.slug === "squat-music" || s.slug === "podcastovna" ? "jen audio" : s.slug === "two-swans" ? "kameru si nosíte" : "bez obsluhy" })),
    { nazev: "StudioHay", cena: 1200, pozn: "3 kamery, základní obsluha v ceně" },
  ].sort((a, b) => a.cena - b.cena);
  return (
    <div className="flex flex-wrap gap-2.5">
      {rady.map((r) => (
        <div key={r.nazev} className="rounded-[4px] border border-[var(--gold-10)] bg-[var(--wine-bg)] px-4 py-3 flex flex-col gap-0.5 min-w-[150px]">
          <span className="font-headline text-[22px] text-[var(--cream)]" style={WONK}>{kc(r.cena)}</span>
          <span className="text-[12px] text-[var(--cream-60)]">{r.nazev}</span>
          <span className="text-[11px] text-[var(--cream-35)]">{r.pozn}</span>
        </div>
      ))}
    </div>
  );
}

const ZJISTENI: { t: string; b: string }[] = [
  {
    t: "Centrum je plné studií",
    b: "Z 49 pražských studií je 15 v Praze 1 a 2, tedy tam, kde je i Myslíkova. Adresa v centru je standard, sama zákazníka nepřivede.",
  },
  {
    t: "Hodina s obsluhou stojí kolem 3 000 Kč",
    b: "Video s obsluhou se v centru pohybuje od 1 600 do 5 900 Kč za hodinu, medián deseti studií je 3 017 Kč. Studio i s Ondřejem patří sem, ne do samoobsluhy za 350 až 1 200 Kč.",
  },
  {
    t: "Všichni prodávají techniku",
    b: "Tři kamery, 4K, mikrofony Shure a RØDE. Nikdo neprodává klid a bezpečí pro otevřený rozhovor. Tady je místo pro Šimrání: studio, kde se mluví o intimitě, sexu a vztazích, a kam se dá přijít s citlivým tématem.",
  },
  {
    t: "Konkrétní člověk je standard",
    b: "Forendors ukazuje pětičlenný tým s fotkami, PodcastPoint píše „Tady jsem já“. Ondřej se jménem, fotkou a telefonem je nutnost, ne bonus.",
  },
  {
    t: "Ondřej už ceník má",
    b: "Na markus-zeman.cz nabízí hodinový podcast s pronájmem studia, natočením, střihem ve Full HD a titulkovaným teaserem za 6 990 Kč za epizodu. Stránka studia by měla říkat totéž, jinak bude mít zákazník dvě ceny.",
  },
  {
    t: "Polovina má online rezervaci",
    b: "23 ze 49 studií jde rezervovat online (Forendors přes Reservio, Bridge Pod přes TidyCal). Šimrací studio zatím jen přes zprávu. Na draftu je proto zpráva předvyplněná, další krok je jednoduchý kalendář.",
  },
  {
    t: "Konečná cena, ne bez DPH",
    b: "Forendors uvádí ceny bez DPH, takže hodina reálně stojí 3 134 Kč. StudioHay a Bridge Pod píšou konečnou cenu. Podcaster bez firmy porovnává, co zaplatí.",
  },
  {
    t: "Šimrací studio v adresáři chybí",
    b: "Na podcaststudia.cz (49 studií v Praze, srovnání cen a vybavení) Šimrací studio není. Zápis jde přes formulář „Přidat studio“.",
  },
];

export function Konkurence() {
  return (
    <section id="konkurence" className="relative max-w-[1280px] mx-auto px-5 md:px-12 pb-24 md:pb-32">
      <div className="rounded-[4px] border border-dashed border-[var(--gold-25)] p-5 md:p-12 flex flex-col gap-12 md:gap-16">
        <div className="flex flex-col gap-4 max-w-[820px]">
          <div className={kicker}>Interní podklad pro Markétu a Ondřeje · před spuštěním smazat</div>
          <h2 className="font-headline font-normal text-[34px] md:text-[56px] leading-[1.04] text-[var(--cream)] m-0" style={WONK}>
            Jak to má konkurence
          </h2>
          <p className="m-0 text-[15px] md:text-[17px] leading-[1.6] text-[var(--cream-60)]">
            Třináct pražských studií, hlavně z Prahy 1 a 2, plus Studio Forendors na Letné jako nejbližší vzor. Ceny jsme ověřili na webech studií {new Date(OVERENO).toLocaleDateString("cs-CZ")}; kde je web neukázal, bereme je z adresáře{" "}
            <a href={TRH.zdroj} target="_blank" rel="noopener noreferrer" className="text-[var(--gold)] underline underline-offset-4 decoration-[var(--gold-25)] hover:decoration-[var(--gold)]">
              podcaststudia.cz
            </a>
            .
          </p>
        </div>

        {/* Trh v číslech */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-[var(--gold-10)] rounded-[4px] overflow-hidden">
          {[
            { n: String(TRH.studii), l: "studií k pronájmu v Praze" },
            { n: String(TRH.sVideem), l: "z nich točí i video" },
            { n: kc(TRH.medianHodina), l: "medián hodiny, všechna studia" },
            { n: String(TRH.praha12), l: "studií v Praze 1 a 2" },
          ].map((x) => (
            <div key={x.l} className="bg-[var(--deep)] p-5 md:p-7 flex flex-col gap-1.5">
              <span className="font-headline text-[34px] md:text-[48px] leading-none text-[var(--cream)]" style={WONK}>{x.n}</span>
              <span className="text-[12px] md:text-[13px] text-[var(--cream-60)]">{x.l}</span>
            </div>
          ))}
        </div>

        {/* Ceny */}
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <div className={kicker}>Ceny</div>
            <h3 className="font-headline font-normal text-[26px] md:text-[36px] leading-[1.1] text-[var(--cream)] m-0" style={WONK}>
              Hodina natáčení na video s obsluhou
            </h3>
            <p className="m-0 text-[13px] text-[var(--cream-35)]">Cena, kterou zaplatí podcaster bez firmy. Forendors přepočten s DPH.</p>
          </div>
          <Sloupce />
          <div className="flex flex-col gap-4 pt-4">
            <h3 className="font-headline font-normal text-[22px] md:text-[28px] leading-[1.1] text-[var(--cream)] m-0" style={WONK}>
              Samoobsluha, bez technika
            </h3>
            <Samoobsluha />
          </div>
        </div>

        {/* Zjištění */}
        <div className="flex flex-col gap-6">
          <div className={kicker}>Co z toho plyne</div>
          <div className="grid md:grid-cols-2 gap-x-12 gap-y-8">
            {ZJISTENI.map((z) => (
              <div key={z.t} className="flex flex-col gap-2 border-t border-[var(--gold-10)] pt-5">
                <h3 className="font-headline font-normal text-[21px] md:text-[24px] leading-[1.2] text-[var(--cream)] m-0" style={WONK}>{z.t}</h3>
                <p className="m-0 text-[14px] md:text-[15px] leading-[1.65] text-[var(--cream-60)]">{z.b}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Studia jedno po druhém */}
        <div className="flex flex-col gap-6">
          <div className={kicker}>Studia a jejich weby</div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {STUDIA.map((s) => (
              <a
                key={s.slug}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col rounded-[4px] border border-[var(--gold-10)] bg-[var(--wine-bg)] overflow-hidden hover:border-[var(--gold-25)] hover:-translate-y-0.5 hover:shadow-[0_12px_36px_rgba(197,155,104,0.12)] transition-all"
              >
                <div className="relative aspect-[16/10] bg-[var(--deep)] overflow-hidden">
                  {s.bezScreenu ? (
                    <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-[12px] text-[var(--cream-35)]">
                      Screen chybí, web blokuje automatické návštěvy
                    </div>
                  ) : (
                    <Image
                      src={`/studio/konkurence/${s.slug}.jpg`}
                      alt={`Úvodní stránka webu ${s.nazev}`}
                      width={960}
                      height={600}
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] origin-top"
                    />
                  )}
                </div>
                <div className="flex flex-col gap-3 p-5 flex-1">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-headline text-[21px] leading-[1.2] text-[var(--cream)]" style={WONK}>{s.nazev}</span>
                    <span className="text-[12px] text-[var(--cream-60)]">{s.misto}</span>
                  </div>
                  <p className="m-0 text-[13px] leading-[1.55] text-[var(--cream)]">{s.cena}</p>
                  <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-[12px]">
                    <dt className="text-[var(--cream-35)]">Kapacita</dt>
                    <dd className="m-0 text-[var(--cream-60)]">{s.kapacita}</dd>
                    <dt className="text-[var(--cream-35)]">Kamery</dt>
                    <dd className="m-0 text-[var(--cream-60)]">{s.kamery}</dd>
                    <dt className="text-[var(--cream-35)]">Technik</dt>
                    <dd className="m-0 text-[var(--cream-60)]">{s.technik}</dd>
                  </dl>
                  <div className="mt-auto pt-2 flex items-baseline justify-between gap-3">
                    <span className="text-[13px] font-medium text-[var(--gold)] group-hover:text-[var(--cream)] transition-colors">
                      {hostname(s.url)} <span aria-hidden>&#8599;</span>
                    </span>
                    <span className="text-[10px] text-[var(--cream-35)] text-right">{s.zdroj === "web studia" ? "ověřeno na webu" : "zdroj: adresář"}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Zdroje rešerše */}
        <div className="flex flex-col gap-6 border-t border-[var(--gold-25)] pt-8 md:pt-10">
          <div className="flex flex-col gap-2">
            <div className={kicker}>Zdroje</div>
            <p className="m-0 max-w-[760px] text-[13px] md:text-[14px] leading-[1.6] text-[var(--cream-60)]">
              Ceny, vybavení a screeny úvodních stránek jsme brali z&nbsp;webů studií {new Date(OVERENO).toLocaleDateString("cs-CZ")}. Medián
              hodiny s&nbsp;obsluhou je spočítaný z&nbsp;deseti studií, která točí video s&nbsp;technikem. Fakta o&nbsp;Šimracím studiu jsou z&nbsp;dílů
              Šimrání, citace jsou ověřené proti přepisům.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 md:gap-10 text-[12px] md:text-[13px] leading-[1.6]">
            <div className="flex flex-col gap-2">
              <span className="text-[11px] tracking-[2px] uppercase text-[var(--cream-35)]">Trh</span>
              <a href={TRH.zdroj} target="_blank" rel="noopener noreferrer" className={zdrojOdkaz}>
                podcaststudia.cz, adresář 49 pražských studií
              </a>
              <a href="https://www.markus-zeman.cz/" target="_blank" rel="noopener noreferrer" className={zdrojOdkaz}>
                markus-zeman.cz, Ondřejův ceník a&nbsp;práce
              </a>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[11px] tracking-[2px] uppercase text-[var(--cream-35)]">Weby studií</span>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {STUDIA.map((st) => (
                  <a key={st.slug} href={st.url} target="_blank" rel="noopener noreferrer" className={zdrojOdkaz}>
                    {st.nazev}
                  </a>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[11px] tracking-[2px] uppercase text-[var(--cream-35)]">Šimrání o&nbsp;studiu</span>
              {DILY.map((d) => (
                <a key={d.href} href={d.href} target="_blank" rel="noopener noreferrer" className={zdrojOdkaz}>
                  {d.t}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
