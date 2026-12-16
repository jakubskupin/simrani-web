import Link from "next/link";
import type { ReactNode } from "react";
import data from "@/data/archiv.json";
import { DETAIL, HOSTE_LITE } from "@/lib/archiv";
import { AKCE, DNY, datumKratce, denTydne, dnesPraha, mistoCas, pripichnuta, prvniDen } from "@/lib/akce";
import { Jmeli, KORAL, Spendlik, ZARE, ZmenaMista } from "@/components/pripichnuto";
import { Odpocet } from "@/components/Odpocet";

/* Sekce na homepage pod „Nejnovější epizody“: Od poslechu k doteku, návrh 20A (Jakub 29. 11. 2026).
   Tři celé klikací karty: Abeceda intimity, Hosté, Kalendář akcí. Bez počtů dílů a pojmů (čísla nemusí sedět).
   Štítky v Abecedě: články Markéty na vlastní stránku, ostatní pojmy jako filtr výpisu (viz STITKY níž). */
const POJMY = Object.fromEntries((data.oblasti as { pojmy: { slug: string; label: string }[] }[]).flatMap((o) => o.pojmy.map((p) => [p.slug, p.label])));
/* Štítky (Jakub 29. 11. 2026 večer): pojmy, ke kterým Markéta napsala článek, vedou na jejich stránku
   (ENM, tantra, BDSM; nový článek přibude sám), ostatní jen zafiltrují výpis dílů na /intimita?pojem=… */
const CLANKY_PORADI = ["enm", "tantra", "bdsm"];
const CLANKY = Object.keys(DETAIL)
  .filter((s) => DETAIL[s]?.clanek && POJMY[s])
  .sort((a, b) => (CLANKY_PORADI.indexOf(a) + 1 || 99) - (CLANKY_PORADI.indexOf(b) + 1 || 99));
const FILTRY = ["pomucky", "shibari", "mista", "randeni"].filter((s) => POJMY[s] && !CLANKY.includes(s));
const STITKY = [...CLANKY.map((s) => ({ s, href: `/intimita/${s}` })), ...FILTRY.map((s) => ({ s, href: `/intimita?pojem=${s}` }))];
const PISMENA = [...new Set(Object.values(POJMY).map((l) => l[0].toUpperCase()))].sort((a, b) => a.localeCompare(b, "cs"));
const TVARE = ["diana-vera", "jan-komeda", "joan", "josef", "ardent", "kristyna-pracharova"]
  .map((s) => HOSTE_LITE.find((h) => h.slug === s && h.foto))
  .filter((h) => h !== undefined);

const KICKER = "text-[10px] md:text-[11px] tracking-[3px] uppercase text-[var(--gold)]";
const H3 = "m-0 font-headline font-normal text-[30px] md:text-[34px] leading-[1.1] text-[var(--cream)] group-hover:text-[var(--gold)] transition-colors";
const TEXT = "m-0 text-[15px] md:text-[16px] leading-[1.55] text-[var(--cream-60)]";

/* Celá karta je odkaz: průhledný odkaz přes celou plochu, obsah nad ním propouští kliky (pointer-events-none),
   vlastní odkazy uvnitř karty (štítky pojmů) si kliky berou zpět. */
function Karta({ href, nazev, kicker, odkaz, children }: { href: string; nazev: string; kicker: string; odkaz: string; children: ReactNode }) {
  return (
    <div className="group relative flex flex-col p-7 md:p-9 rounded-[4px] bg-[var(--wine-bg)] border border-[var(--gold-10)] min-w-0 hover:border-[var(--gold-25)] hover:-translate-y-0.5 hover:shadow-[0_18px_50px_rgba(74,25,66,0.55)] transition-all">
      <Link href={href} aria-label={nazev} className="absolute inset-0 z-0 rounded-[4px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]" />
      <div className="relative z-10 flex flex-col gap-4 h-full pointer-events-none">
        <div className={KICKER}>{kicker}</div>
        <h3 className={H3}>{nazev}</h3>
        {children}
        <span className="mt-auto pt-4 text-[14px] font-medium text-[var(--gold)]">{odkaz} →</span>
      </div>
    </div>
  );
}

export function ArchivTeaser() {
  const dnes = dnesPraha();
  /* Připíchnutá akce Šimrání (Vánoční setkání, varianta 27A, Jakub 3. 12. 2026) jde nahoru, pod ní dvě nejbližší.
     Jen akce, které teprve začnou: vícedenní akce rozběhnutá od minulého týdne by na homepage svítila starým datem. */
  const pin = pripichnuta(dnes);
  const akce = AKCE.filter((a) => !a.pripichnuto && prvniDen(a) >= dnes).slice(0, pin ? 2 : 3);
  return (
    <section id="intimita" className="relative pt-4 pb-16 md:pt-6 md:pb-[110px] px-5 md:px-12 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 w-[620px] h-[620px] rounded-full opacity-60"
        style={{ background: "radial-gradient(circle, rgba(74,25,66,0.55) 0%, rgba(26,10,20,0) 70%)" }}
      />
      <div className="relative max-w-[1180px] mx-auto flex flex-col gap-10 md:gap-12">
        <div className="flex flex-col gap-4 min-w-0">
          <h2 className="m-0 font-headline font-normal text-[40px] md:text-[64px] leading-[1.04] text-[var(--cream)]">Od poslechu k&nbsp;doteku</h2>
          <p className="m-0 font-headline text-[20px] md:text-[24px] text-[var(--cream-60)]">
            Pojmenovat, poznat, <strong className="font-semibold text-[var(--gold)]">zažít.</strong>
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
          <Karta href="/intimita" kicker="Abeceda intimity" nazev="Najděte slovo pro to, co cítíte" odkaz="Abeceda">
            <p className={TEXT}>Od masáže po BDSM. U každého pojmu to, co v&nbsp;podcastu zaznělo.</p>
            <ul className="flex flex-wrap gap-2 list-none p-0 m-0 pt-1">
              {STITKY.map(({ s, href }) => (
                <li key={s}>
                  <Link
                    href={href}
                    className="pointer-events-auto inline-block px-3 py-1 rounded-full border border-[var(--gold-25)] text-[13px] md:text-[14px] text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[var(--deep)] hover:border-[var(--gold)] transition-colors"
                  >
                    #{POJMY[s]}
                  </Link>
                </li>
              ))}
            </ul>
            <p aria-hidden className="m-0 font-headline text-[13px] md:text-[15px] tracking-[0.5px] md:tracking-[1px] text-[var(--cream-35)] whitespace-nowrap overflow-hidden">
              {PISMENA.join(" ")}
            </p>
          </Karta>

          <Karta href="/host" kicker="Hosté" nazev="Kdo vám poradí" odkaz="Medailonky">
            <p className={TEXT}>Odbornice, performeři i lidé s vlastním příběhem.</p>
            <span className="flex items-center pt-1" aria-hidden>
              {TVARE.map((h, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={h.slug}
                  src={h.foto!}
                  alt=""
                  width={56}
                  height={56}
                  className="w-12 h-12 md:w-14 md:h-14 rounded-full object-cover border-[3px] border-[var(--wine-bg)]"
                  style={{ marginLeft: i ? -14 : 0 }}
                />
              ))}
              <span
                className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center bg-[var(--wine)] border-[3px] border-[var(--wine-bg)] font-headline text-[15px] text-[var(--gold)]"
                style={{ marginLeft: -14 }}
              >
                +{HOSTE_LITE.length - TVARE.length}
              </span>
            </span>
          </Karta>

          <Karta href="/akce" kicker="Kalendář akcí" nazev="Kam se vydat naživo" odkaz="Akce">
            {pin && (
              /* Celý lístek vede na detail v kalendáři (odkaz přes plochu), tlačítko nad ním rovnou na registraci. */
              <div
                className="group/pin pointer-events-auto relative rounded-[4px] border border-[rgba(216,53,42,0.5)] px-4 pt-3.5 pb-4 hover:border-[rgba(216,53,42,0.9)] transition-colors"
                style={{ background: ZARE }}
              >
                <Link href={`/akce?den=${prvniDen(pin)}`} aria-label={pin.nazev} className="absolute inset-0 rounded-[4px]" />
                <span className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[3px] uppercase" style={{ color: KORAL }}>
                    <Spendlik className="w-3 h-3" />
                    Připíchnuto
                  </span>
                  <span className="text-[12px] text-[var(--cream-60)]">
                    <Odpocet den={prvniDen(pin)} dnes={dnes} />
                  </span>
                </span>
                <span className="grid grid-cols-[52px_minmax(0,1fr)] gap-x-3.5 pt-7 items-baseline">
                  <span className="relative flex flex-col">
                    {/* háček z jmelí nad datem */}
                    <Jmeli className="absolute -top-[24px] left-0 w-[30px]" />
                    <span className="text-[10px] tracking-[2px] uppercase" style={{ color: KORAL }}>{DNY[denTydne(prvniDen(pin))]}</span>
                    <span className="font-headline text-[17px] text-[var(--cream)] tabular-nums">{datumKratce(prvniDen(pin))}</span>
                  </span>
                  <span className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-headline text-[19px] leading-[1.2] text-[var(--cream)] group-hover/pin:text-[#F0A496] transition-colors">{pin.nazev}</span>
                    <span className="text-[13px] text-[var(--cream-60)]">{mistoCas(pin)}</span>
                  </span>
                </span>
                {pin.zmena && <ZmenaMista text={pin.zmena} className="mt-3.5" />}
                {pin.registrace && (
                  <a
                    href={pin.registrace}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative mt-3.5 flex items-center justify-center w-full px-5 py-2 rounded-full bg-[var(--cream)] text-[14px] font-semibold text-[var(--deep)] hover:bg-[var(--gold)] transition-colors"
                  >
                    Zaregistrovat se
                  </a>
                )}
              </div>
            )}
            <ul className="list-none p-0 m-0">
              {akce.map((a) => {
                const tema = a.temata?.find((t) => POJMY[t]);
                return (
                  <li key={a.id} className="grid grid-cols-[52px_minmax(0,1fr)] gap-x-3.5 py-3 border-t border-[var(--gold-10)] items-baseline">
                    <span className="flex flex-col">
                      <span className="text-[10px] tracking-[2px] uppercase text-[var(--cream-35)]">{DNY[denTydne(prvniDen(a))]}</span>
                      <span className="font-headline text-[17px] text-[var(--gold)] tabular-nums">{datumKratce(prvniDen(a))}</span>
                    </span>
                    <span className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-[15px] leading-[1.3] text-[var(--cream)]">
                        {a.nazev}
                        {a.podtitul ? `: ${a.podtitul}` : ""}
                      </span>
                      <span className="text-[13px] text-[var(--cream-35)]">{[a.misto ?? a.mesto, tema ? `#${POJMY[tema]}` : null].filter(Boolean).join(" · ")}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Karta>
        </div>
      </div>
    </section>
  );
}
