"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { type Akce, DRUHY, akci, denTydne, dnesPraha, pondeli, posledniDen, posun, prvniDen } from "@/lib/akce";

/* Kalendář akcí: měsíc s vyznačeným běžícím týdnem, listování po měsících, pod ním seznam.
   Filtr a měsíc žijí v adrese (?mesic=&druh=&kdo=) jen pro sdílení, kanonická adresa je /akce. */
export type Poradatel = { id: string; nazev: string; web: string; pocet: number; odkaz?: string; foto?: string | null };

const MESICE = ["Leden", "Únor", "Březen", "Duben", "Květen", "Červen", "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec"];
const DNY = ["po", "út", "st", "čt", "pá", "so", "ne"];
const DNY_CELE = ["pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota", "neděle"];
const NAZEV_DRUHU = Object.fromEntries(DRUHY.map(([k, v]) => [k, v.split(" ")[0].toLowerCase()]));
const JEDEN_DRUH: Record<string, string> = { workshop: "workshop", sraz: "sraz", party: "párty", scena: "vystoupení", festival: "festival" };

const hodina = (w: string) => w.slice(11).replace(/^0/, "");
const datum = (iso: string) => `${+iso.slice(8, 10)}. ${+iso.slice(5, 7)}.`;
const posunMesice = (m: string, o: number) => {
  const d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + o, 1));
  return d.toISOString().slice(0, 7);
};

function kdy(a: Akce) {
  if (a.cely) return a.do && posledniDen(a) > prvniDen(a) ? `do ${DNY[denTydne(posledniDen(a))]} ${datum(posledniDen(a))}` : "";
  if (!a.do) return hodina(a.od);
  if (posledniDen(a) > prvniDen(a)) return `${hodina(a.od)} až ${DNY[denTydne(posledniDen(a))]} ${hodina(a.do)}`;
  return `${hodina(a.od)}–${hodina(a.do)}`;
}

export function Kalendar({ akce, poradatele, dnes: dnesServer }: { akce: Akce[]; poradatele: Poradatel[]; dnes: string }) {
  const [dnes, setDnes] = useState(dnesServer);
  const [mesic, setMesic] = useState(dnesServer.slice(0, 7));
  const [druh, setDruh] = useState<string | null>(null);
  const [kdo, setKdo] = useState<string | null>(null);
  const [den, setDen] = useState<string | null>(null);
  const [probehle, setProbehle] = useState(false);
  const nacteno = useRef(false);
  const seznamRef = useRef<HTMLDivElement>(null);

  const meze = useMemo(() => {
    const m = akce.map((a) => a.od.slice(0, 7)).sort();
    return [m[0] ?? dnesServer.slice(0, 7), m.at(-1) ?? dnesServer.slice(0, 7)];
  }, [akce, dnesServer]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const d = dnesPraha();
    setDnes(d);
    const m = q.get("mesic");
    setMesic(m && /^\d{4}-\d{2}$/.test(m) && m >= meze[0] && m <= meze[1] ? m : d.slice(0, 7));
    const dr = q.get("druh");
    if (dr && DRUHY.some(([k]) => k === dr)) setDruh(dr);
    const k = q.get("kdo");
    if (k && poradatele.some((p) => p.id === k)) setKdo(k);
    nacteno.current = true;
  }, [meze, poradatele]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!nacteno.current) return;
    const u = new URL(window.location.href);
    const nastav = (k: string, v: string | null) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k));
    nastav("mesic", mesic === dnes.slice(0, 7) ? null : mesic);
    nastav("druh", druh);
    nastav("kdo", kdo);
    window.history.replaceState(null, "", u.pathname + u.search);
  }, [mesic, druh, kdo, dnes]);

  const vyber = useMemo(() => akce.filter((a) => (!druh || a.typ === druh) && (!kdo || a.zdroj === kdo)), [akce, druh, kdo]);

  /* den → akce, které v něm běží (vícedenní akce jsou v každém svém dni) */
  const podleDne = useMemo(() => {
    const m = new Map<string, Akce[]>();
    for (const a of vyber) for (let d = prvniDen(a), i = 0; d <= posledniDen(a) && i < 8; d = posun(d, 1), i++) (m.get(d) ?? m.set(d, []).get(d)!).push(a);
    return m;
  }, [vyber]);

  const prvni = `${mesic}-01`;
  const posledni = posun(`${posunMesice(mesic, 1)}-01`, -1);
  const tydny: string[][] = [];
  for (let p = pondeli(prvni); p <= posledni; p = posun(p, 7)) tydny.push(Array.from({ length: 7 }, (_, i) => posun(p, i)));
  const tentoTyden = pondeli(dnes);
  const jeLetos = mesic === dnes.slice(0, 7);

  /* Seznam pod mřížkou: akce jednou, u dne, kdy začíná (rozběhlé u prvního vypsaného dne).
     Sahá až do konce posledního vypsaného týdne, aby konec měsíce neuťal nejbližší dny. */
  const konecMrizky = tydny.at(-1)![6];
  const odDne = den ?? (jeLetos && !probehle ? dnes : prvni);
  const doDne = den ?? konecMrizky;
  const skupiny = new Map<string, Akce[]>();
  for (const a of vyber) {
    if (posledniDen(a) < odDne || prvniDen(a) > doDne) continue;
    const d = prvniDen(a) < odDne ? odDne : prvniDen(a);
    (skupiny.get(d) ?? skupiny.set(d, []).get(d)!).push(a);
  }
  const dnySeznamu = [...skupiny.keys()].sort();
  const probehlych = jeLetos ? vyber.filter((a) => posledniDen(a) < dnes && posledniDen(a) >= prvni).length : 0;
  const vMesici = vyber.filter((a) => posledniDen(a) >= prvni && prvniDen(a) <= posledni).length;

  const vyberDen = (d: string) => {
    setDen(den === d ? null : d);
    if (d.slice(0, 7) !== mesic && d.slice(0, 7) >= meze[0] && d.slice(0, 7) <= meze[1]) setMesic(d.slice(0, 7));
    if (window.matchMedia("(max-width: 767px)").matches) requestAnimationFrame(() => seznamRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const listuj = (o: number) => {
    setMesic(posunMesice(mesic, o));
    setDen(null);
  };

  const chip = (klic: string, nazev: string, n: number | null, on: boolean, klik: () => void) => (
    <button
      key={klic}
      type="button"
      aria-pressed={on}
      onClick={klik}
      className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-[14px] transition-colors ${
        on ? "bg-[var(--gold)] text-[var(--deep)]" : "border border-[var(--gold-25)] text-[var(--cream-60)] hover:text-[var(--cream)] hover:border-[var(--gold)]"
      }`}
    >
      {nazev}
      {n != null && <span className={`text-[12px] tabular-nums ${on ? "" : "text-[var(--cream-35)]"}`}>{n}</span>}
    </button>
  );
  const budouci = akce.filter((a) => posledniDen(a) >= dnes);
  const sipka = "w-10 h-10 inline-flex items-center justify-center rounded-full border border-[var(--gold-25)] text-[var(--gold)] text-[18px] hover:bg-[var(--gold)] hover:text-[var(--deep)] hover:border-[var(--gold)] transition-colors disabled:opacity-25 disabled:pointer-events-none";

  return (
    <div className="flex flex-col gap-8">
      {/* Filtry */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2.5">
          <div className="text-[10px] tracking-[3px] uppercase text-[var(--cream-35)]">Na co</div>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-5 px-5 md:mx-0 md:px-0 md:flex-wrap">
            {chip("vse", "Vše", budouci.filter((a) => !kdo || a.zdroj === kdo).length, !druh, () => setDruh(null))}
            {DRUHY.map(([k, nazev]) => chip(k, nazev, budouci.filter((a) => a.typ === k && (!kdo || a.zdroj === kdo)).length, druh === k, () => setDruh(druh === k ? null : k)))}
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <div className="text-[10px] tracking-[3px] uppercase text-[var(--cream-35)]">Kdo pořádá</div>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-5 px-5 md:mx-0 md:px-0 md:flex-wrap">
            {chip("vsichni", "Všichni", null, !kdo, () => setKdo(null))}
            {poradatele.map((p) => chip(p.id, p.nazev, budouci.filter((a) => a.zdroj === p.id && (!druh || a.typ === druh)).length, kdo === p.id, () => setKdo(kdo === p.id ? null : p.id)))}
          </div>
        </div>
      </div>

      {/* Měsíc */}
      <section aria-label="Měsíc" className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Předchozí měsíc" className={sipka} disabled={mesic <= meze[0]} onClick={() => listuj(-1)}>
            ‹
          </button>
          <h2 aria-live="polite" className="font-headline font-normal text-[28px] md:text-[36px] leading-none text-[var(--cream)] m-0 min-w-[200px] md:min-w-[260px] text-center">
            {MESICE[+mesic.slice(5, 7) - 1]} <span className="text-[var(--cream-35)]">{mesic.slice(0, 4)}</span>
          </h2>
          <button type="button" aria-label="Další měsíc" className={sipka} disabled={mesic >= meze[1]} onClick={() => listuj(1)}>
            ›
          </button>
          {(!jeLetos || den) && (
            <button
              type="button"
              onClick={() => {
                setMesic(dnes.slice(0, 7));
                setDen(null);
              }}
              className="ml-auto text-[13px] text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)]"
            >
              Dnes
            </button>
          )}
        </div>

        <div className="rounded-[4px] border border-[var(--gold-10)] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[var(--gold-10)]">
            {DNY.map((d) => (
              <div key={d} className="px-2 py-2 text-center md:text-left text-[10px] tracking-[2px] uppercase text-[var(--cream-35)]">
                {d}
              </div>
            ))}
          </div>
          {tydny.map((tyden) => {
            const tento = tyden[0] === tentoTyden;
            return (
              <div key={tyden[0]} className={`relative grid grid-cols-7 border-b last:border-b-0 border-[var(--gold-10)] ${tento ? "bg-[var(--wine-bg)]" : ""}`}>
                {tento && <span aria-hidden className="absolute left-0 inset-y-0 w-[3px] bg-[#E8B4D8]" />}
                {tyden.map((d) => {
                  const mimo = d.slice(0, 7) !== mesic;
                  const jeDnes = d === dnes;
                  const minule = d < dnes;
                  const a = podleDne.get(d) ?? [];
                  const on = den === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => vyberDen(d)}
                      aria-pressed={on}
                      aria-label={`${DNY_CELE[denTydne(d)]} ${datum(d)}, ${a.length} ${akci(a.length)}${jeDnes ? ", dnes" : ""}`}
                      className={`group relative flex flex-col items-center md:items-stretch gap-1 min-h-[62px] md:min-h-[116px] px-1 md:px-2 pt-3 pb-1.5 md:pb-2 text-left border-l first:border-l-0 border-[var(--gold-06)] transition-colors ${
                        on ? "bg-[var(--gold-10)] shadow-[inset_0_0_0_1px_var(--gold)]" : "hover:bg-[var(--gold-06)]"
                      } ${minule ? (mimo ? "opacity-30" : "opacity-55") : ""}`}
                    >
                      <span className="relative inline-flex self-center md:self-start">
                        {/* Dnešek nosí háček jako Š */}
                        {jeDnes && (
                          <span aria-hidden className="absolute -top-[7px] left-1/2 -translate-x-1/2 font-headline text-[17px] leading-none text-[#E8B4D8]">
                            ˇ
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-[13px] tabular-nums ${
                            jeDnes ? "bg-[var(--gold)] text-[var(--deep)] font-medium" : mimo ? "text-[var(--cream-35)]" : "text-[var(--cream)]"
                          }`}
                        >
                          {+d.slice(8, 10)}
                        </span>
                        {mimo && d.slice(8) === "01" && <span className="hidden md:inline self-center text-[11px] text-[var(--cream-35)]">{MESICE[+d.slice(5, 7) - 1].toLowerCase()}</span>}
                      </span>
                      {/* telefon: tečky */}
                      <span className="md:hidden flex items-center gap-[3px] h-[6px]">
                        {a.slice(0, 3).map((x) => (
                          <span key={x.id} className="w-[5px] h-[5px] rounded-full bg-[var(--gold)]" />
                        ))}
                        {a.length > 3 && <span className="text-[9px] leading-none text-[var(--cream-35)]">+</span>}
                      </span>
                      {/* počítač: první tři akce */}
                      <span className="hidden md:flex flex-col gap-[3px] min-w-0">
                        {a.slice(0, 3).map((x) => (
                          <span key={x.id} className={`block truncate text-[11px] leading-[1.35] ${x.obsazeno ? "text-[var(--cream-35)]" : "text-[var(--cream-60)]"} group-hover:text-[var(--cream)]`}>
                            {!x.cely && prvniDen(x) === d && <span className="tabular-nums text-[var(--gold)]">{hodina(x.od)} </span>}
                            {x.nazev}
                          </span>
                        ))}
                        {a.length > 3 && <span className="text-[11px] text-[var(--cream-35)]">a {a.length - 3} další</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </section>

      {/* Seznam */}
      <section ref={seznamRef} aria-label="Seznam akcí" className="flex flex-col gap-6 scroll-mt-24">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <div className="text-[10px] md:text-[11px] tracking-[3px] uppercase text-[var(--gold)]">
            {den ? `${DNY_CELE[denTydne(den)]} ${datum(den)}` : `${MESICE[+mesic.slice(5, 7) - 1]} · ${vMesici} ${akci(vMesici)}`}
          </div>
          {den && (
            <button type="button" onClick={() => setDen(null)} className="text-[13px] text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)]">
              celý měsíc
            </button>
          )}
          {!den && probehlych > 0 && (
            <button type="button" onClick={() => setProbehle(!probehle)} className="text-[13px] text-[var(--cream-35)] underline decoration-[var(--gold-25)] underline-offset-4 hover:text-[var(--cream)]">
              {probehle ? "skrýt proběhlé" : `i proběhlé (${probehlych})`}
            </button>
          )}
        </div>

        {dnySeznamu.length === 0 && <p className="m-0 py-6 text-[15px] text-[var(--cream-60)]">{den ? "Na tenhle den tu nic vypsaného není." : "Pro tenhle výběr tu v tomhle měsíci nic není."}</p>}

        <ol className="flex flex-col list-none p-0 m-0">
          {dnySeznamu.map((d, i) => {
            const novyTyden = i === 0 || pondeli(d) !== pondeli(dnySeznamu[i - 1]);
            const t = pondeli(d);
            const nadpisTydne = t === tentoTyden ? "Tento týden" : t === posun(tentoTyden, 7) ? "Příští týden" : `Týden ${datum(t)}–${datum(posun(t, 6))}`;
            return (
              <li key={d} className="flex flex-col">
                {novyTyden && !den && (
                  <div className={`flex items-center gap-3 ${i ? "mt-8" : ""} mb-1`}>
                    <span className={`text-[10px] tracking-[3px] uppercase ${t === tentoTyden ? "text-[#E8B4D8]" : "text-[var(--cream-35)]"}`}>{nadpisTydne}</span>
                    <span className="flex-1 h-px bg-[var(--gold-10)]" />
                  </div>
                )}
                <div className={`grid grid-cols-1 md:grid-cols-[120px_minmax(0,1fr)] gap-x-6 gap-y-2 py-4 border-b border-[var(--gold-06)] ${d < dnes ? "opacity-60" : ""}`}>
                  <div className="flex md:flex-col items-baseline md:items-start gap-x-2">
                    <span className="font-headline text-[22px] leading-none text-[var(--cream)] tabular-nums">{datum(d)}</span>
                    <span className={`text-[12px] tracking-[1px] ${d === dnes ? "text-[#E8B4D8]" : "text-[var(--cream-35)]"}`}>{d === dnes ? "dnes" : DNY_CELE[denTydne(d)]}</span>
                  </div>
                  <ul className="flex flex-col gap-4 list-none p-0 m-0">
                    {skupiny.get(d)!.map((a) => {
                      const p = poradatele.find((x) => x.id === a.zdroj);
                      const bezi = prvniDen(a) < d;
                      return (
                        <li key={a.id} className="grid grid-cols-[76px_minmax(0,1fr)] md:grid-cols-[104px_minmax(0,1fr)] gap-x-3">
                          <span className="pt-[3px] text-[13px] tabular-nums text-[var(--gold)]">{bezi ? "probíhá" : kdy(a)}</span>
                          <span className="flex flex-col gap-1 min-w-0">
                            <a href={a.url} target="_blank" rel="noopener noreferrer" className={`group/a text-[16px] md:text-[17px] leading-[1.35] ${a.obsazeno ? "text-[var(--cream-60)]" : "text-[var(--cream)]"} hover:text-[var(--gold)] transition-colors`}>
                              {a.nazev}
                              {a.podtitul && <span className="text-[var(--cream-60)] group-hover/a:text-[var(--gold)]">: {a.podtitul}</span>}
                              <span aria-hidden className="ml-1.5 text-[12px] text-[var(--cream-35)] group-hover/a:text-[var(--gold)]">
                                ↗
                              </span>
                            </a>
                            <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[var(--cream-60)]">
                              {p &&
                                (p.odkaz ? (
                                  <Link href={p.odkaz} className="inline-flex items-center gap-1.5 text-[var(--cream)] hover:text-[var(--gold)]" title={`Šimrání o tom: ${p.nazev}`}>
                                    {p.foto && (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img src={p.foto} alt="" width={20} height={20} className="rounded-full object-cover border border-[var(--gold)]" style={{ width: 20, height: 20 }} />
                                    )}
                                    {p.nazev}
                                  </Link>
                                ) : (
                                  <span className="text-[var(--cream)]">{p.nazev}</span>
                                ))}
                              {a.misto && a.misto !== p?.nazev && !a.misto.startsWith(p?.nazev ?? "~") && <span>{a.misto}</span>}
                              {a.mesto && <span>{a.mesto}</span>}
                              {a.cena && <span className="tabular-nums">{a.cena}</span>}
                              <span className="px-2 py-px rounded-full border border-[var(--gold-25)] text-[11px] text-[var(--gold)]">{JEDEN_DRUH[a.typ] ?? NAZEV_DRUHU[a.typ] ?? a.typ}</span>
                              {a.stitky?.map((s) => (
                                <span key={s} className="px-2 py-px rounded-full border border-[var(--gold-10)] text-[11px]">
                                  {s.toLowerCase()}
                                </span>
                              ))}
                              {a.pozn && <span className="text-[12px] text-[var(--cream-35)]">{a.pozn}</span>}
                              {a.obsazeno && <span className="px-2 py-px rounded-full bg-[var(--wine)] text-[11px] text-[var(--cream)]">obsazeno</span>}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
        {!den && mesic < meze[1] && (
          <button type="button" onClick={() => listuj(1)} className="self-start mt-2 px-5 py-2.5 rounded-full border border-[var(--gold-25)] text-[14px] text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[var(--deep)] hover:border-[var(--gold)] transition-colors">
            {MESICE[+posunMesice(mesic, 1).slice(5, 7) - 1]} ›
          </button>
        )}
      </section>
    </div>
  );
}
