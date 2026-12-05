"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { vazby, type Poukaz } from "@/data/poukazy";
import type { Tip } from "./tipy";
import { KURZIVA } from "./Lic";

/* Tip k tématu pod mřížkou, vztažený k právě vybrané kartě (Jakub 5. 12. 2026). Jeden blok, ne text pod každou kartou.
   Akce, které teprve začnou, se vybírají až v prohlížeči (do té doby se blok akcí nevykreslí, hydratace sedí). */

const NOVA = "(otevře se v nové záložce)";

/* Nadpis „Když se <slovo> chytne“ s klíčovým slovem vybrané karty (Jakub 5. 12. 2026). U množného čísla „chytnou“,
   u témat, kde by „chytne“ vyznělo opačně (žárlivost, LGBTQ+, hosté), zůstává obecné „téma“. */
const NADPIS_TIPU: Record<string, { slovo: string; sloveso?: string }> = {
  komunikace: { slovo: "mluvení o sexu" },
  konsent: { slovo: "ptaní" },
  enm: { slovo: "ENM" },
  terapie: { slovo: "terapie" },
  tantra: { slovo: "tantra" },
  masaz: { slovo: "masáž" },
  orgasmus: { slovo: "rozkoš" },
  nahota: { slovo: "nahota" },
  dirtytalk: { slovo: "dirty talk" },
  pomucky: { slovo: "pomůcky", sloveso: "chytnou" },
  shibari: { slovo: "shibari" },
  bdsm: { slovo: "BDSM" },
  dominance: { slovo: "dominance a submise", sloveso: "chytnou" },
  spanking: { slovo: "spanking" },
  stopka: { slovo: "hra se stopkou" },
  latex: { slovo: "latex" },
  dresscode: { slovo: "dresscode" },
  swingers: { slovo: "swingování" },
  clawdering: { slovo: "clawdering" },
  randeni: { slovo: "randění" },
  rozvod: { slovo: "nový začátek" },
  mista: { slovo: "workshopy", sloveso: "chytnou" },
  playparty: { slovo: "play party" },
  feminismus: { slovo: "feminismus" },
  abeceda: { slovo: "abeceda" },
};
const nadpisTipu = (slug: string) => {
  const n = NADPIS_TIPU[slug];
  return { slovo: n?.slovo ?? "téma", sloveso: n?.sloveso ?? "chytne" };
};

/* Čas prohlížeče pro výběr budoucích akcí: na serveru null (akce se nevykreslí), v prohlížeči jednou změřený okamžik. */
let casKlienta: number | null = null;
const odebirej = () => () => {};
const casVProhlizeci = () => (casKlienta ??= Date.now());
const casNaServeru = () => null;

function Sipka() {
  return (
    <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

export function TipKTematu({ p, tip }: { p: Poukaz; tip?: Tip }) {
  const ted = useSyncExternalStore(odebirej, casVProhlizeci, casNaServeru);

  const lide = tip?.lide ?? [];
  const akce = ted === null ? [] : (tip?.akce ?? []).filter((a) => new Date(a.od).getTime() > ted).slice(0, 2);
  const nadpis = nadpisTipu(p.slug);
  const cesta = p.url.replace(/^simrani\.cz/, "") || "/";

  return (
    <aside
      aria-labelledby="tip-k-tematu"
      className="rounded-[4px] border border-[var(--gold-10)] bg-[var(--wine-bg)] px-5 py-7 md:px-10 md:py-10 flex flex-col gap-7 md:gap-8"
    >
      <div className="flex flex-col gap-3 max-w-[720px]">
        <h3 id="tip-k-tematu" className="m-0 font-headline font-normal text-[28px] md:text-[36px] leading-[1.15] text-[var(--cream)]">
          Když se <span style={{ ...KURZIVA, color: "var(--gold)" }}>{nadpis.slovo}</span> {nadpis.sloveso}
        </h3>
        <p className="m-0 text-[15px] md:text-[16px] leading-[1.6] text-[var(--cream-60)]">
          K dárkovému předplatnému můžeš připsat slib, že zaplatíš i{"\u00A0"}workshop, sezení nebo pomůcku.
        </p>
      </div>

      {lide.length > 0 ? (
        <div className="flex flex-col gap-4">
          <p className="m-0 text-[14px] md:text-[15px] text-[var(--cream)]">Tady jsou lidi z podcastu, kteří to dělají:</p>
          <ul className="list-none m-0 p-0 grid md:grid-cols-3 gap-5 md:gap-6">
            {lide.map((o) => (
              <li key={o.slug} className="flex gap-3.5 min-w-0">
                {o.foto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.foto} alt="" width={52} height={52} loading="lazy" className="rounded-full object-cover border border-[var(--gold-25)] shrink-0" style={{ width: 52, height: 52 }} />
                ) : (
                  <span aria-hidden className="rounded-full bg-[var(--deep)] border border-[var(--gold-25)] flex items-center justify-center font-headline text-[var(--gold)] text-[17px] shrink-0" style={{ width: 52, height: 52 }}>
                    {o.jmeno.split(/\s+/).map((s) => s[0]).join("").slice(0, 2)}
                  </span>
                )}
                <div className="flex flex-col gap-1.5 min-w-0">
                  <span className="font-headline text-[19px] leading-[1.2] text-[var(--cream)]">{o.jmeno}</span>
                  <span className="text-[14px] leading-[1.55] text-[var(--cream-60)]">{vazby(o.text)}</span>
                  <span className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                    <a
                      href={o.nabidka}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-1 text-[14px] font-medium text-[var(--gold)] hover:text-[var(--cream)] transition-colors"
                    >
                      nabídka
                      <Sipka />
                      <span className="sr-only">
                        {" "}
                        {o.jmeno} {NOVA}
                      </span>
                    </a>
                    <Link href={`/host/${o.slug}`} className="text-[12px] text-[var(--cream-35)] hover:text-[var(--gold)] transition-colors">
                      medailonek<span className="sr-only"> {o.jmeno}</span>
                    </Link>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="m-0 text-[15px] md:text-[16px] leading-[1.6] text-[var(--cream)]">
          Lidi a místa k{" "}tomuto tématu najdeš v{" "}
          <Link href={cesta} className="text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)]">
            Abecedě intimity
          </Link>
          .
        </p>
      )}

      {akce.length > 0 && (
        <p className="m-0 pt-5 border-t border-[var(--gold-10)] text-[14px] leading-[1.6] text-[var(--cream-60)]">
          Nejbližší akce:{" "}
          {akce.map((a, i) => (
            <span key={a.od + a.url + a.nazev}>
              {i > 0 && "; "}
              <a href={a.url} target="_blank" rel="noopener" className="text-[var(--cream)] underline decoration-[var(--gold-25)] underline-offset-4 hover:text-[var(--gold)] hover:decoration-[var(--gold)]">
                {a.nazev}
                <span className="sr-only"> {NOVA}</span>
              </a>
              , {a.datum}, {a.mesto}
            </span>
          ))}
        </p>
      )}
    </aside>
  );
}
