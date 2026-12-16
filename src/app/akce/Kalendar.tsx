"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { type Akce, DNY, DRUH, akci, casAkce, datumKratce as datum, denTydne, dnesPraha, hodina, kdy, pondeli, posledniDen, posun, prvniDen } from "@/lib/akce";
import { Jmeli, KORAL, KalendarPlus, Spendlik, ZARE, ZmenaMista, odpocet } from "@/components/pripichnuto";

/* Kalendář akcí: měsíc s vyznačeným běžícím týdnem, listování po měsících, pod ním seznam.
   Jediný filtr jsou témata, tedy pojmy Abecedy intimity (#shibari sejde Subspace, Alive i Dianu Veru).
   Téma a měsíc žijí v adrese (?mesic=&tema=) jen pro sdílení, kanonická adresa je /akce.
   Z medailonku hosta a z průvodce místy vede odkaz s ?kdo=<zdroj>: ukáže akce jednoho pořadatele. */
export type Poradatel = { id: string; nazev: string; web: string; pocet: number; odkaz?: string; foto?: string | null };
export type Tema = { slug: string; label: string };
export type Zminka = { slug: string; jmeno: string; foto: string | null };

const MESICE = ["Leden", "Únor", "Březen", "Duben", "Květen", "Červen", "Červenec", "Srpen", "Září", "Říjen", "Listopad", "Prosinec"];
const DNY_CELE = ["pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota", "neděle"];

const posunMesice = (m: string, o: number) => {
  const d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + o, 1));
  return d.toISOString().slice(0, 7);
};

export function Kalendar({ akce, poradatele, temata, veFiltru, zminky, dnes: dnesServer }: { akce: Akce[]; poradatele: Poradatel[]; temata: Tema[]; veFiltru: string[]; zminky: Record<string, Zminka[]>; dnes: string }) {
  const [dnes, setDnes] = useState(dnesServer);
  const [mesic, setMesic] = useState(dnesServer.slice(0, 7));
  const [tema, setTema] = useState<string | null>(null);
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
    const t = q.get("tema");
    if (t && temata.some((x) => x.slug === t)) setTema(t);
    const k = q.get("kdo");
    if (k && poradatele.some((x) => x.id === k)) setKdo(k);
    /* ?den=2026-12-16: odkaz na jeden den (připíchnutá akce z homepage) otevře jeho měsíc a vybere ho */
    const dd = q.get("den");
    if (dd && /^\d{4}-\d{2}-\d{2}$/.test(dd) && dd.slice(0, 7) >= meze[0] && dd.slice(0, 7) <= meze[1]) {
      setMesic(dd.slice(0, 7));
      setDen(dd);
    }
    nacteno.current = true;
  }, [meze, temata, poradatele]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!nacteno.current) return;
    const u = new URL(window.location.href);
    const nastav = (k: string, v: string | null) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k));
    nastav("mesic", mesic === dnes.slice(0, 7) ? null : mesic);
    nastav("tema", tema);
    nastav("kdo", kdo);
    nastav("den", den);
    window.history.replaceState(null, "", u.pathname + u.search);
  }, [mesic, tema, kdo, den, dnes]);

  /* Připíchnutá akce Šimrání zůstává v každém filtru témat (ne u akcí jednoho pořadatele). */
  const vyber = useMemo(() => akce.filter((a) => (a.pripichnuto && !kdo) || ((!tema || a.temata?.includes(tema)) && (!kdo || a.zdroj === kdo))), [akce, tema, kdo]);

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
  const nazevTematu = Object.fromEntries(temata.map((t) => [t.slug, t.label]));
  const sipka = "w-10 h-10 inline-flex items-center justify-center rounded-full border border-[var(--gold-25)] text-[var(--gold)] text-[18px] hover:bg-[var(--gold)] hover:text-[var(--deep)] hover:border-[var(--gold)] transition-colors disabled:opacity-25 disabled:pointer-events-none";

  return (
    <div className="flex flex-col gap-8">
      {/* Témata */}
      <div className="flex flex-col gap-2.5">
        <div className="text-[10px] tracking-[3px] uppercase text-[var(--cream-35)]">Téma</div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-5 px-5 md:mx-0 md:px-0 md:flex-wrap">
          {kdo && chip("kdo", `${poradatele.find((x) => x.id === kdo)?.nazev} ×`, budouci.filter((a) => a.zdroj === kdo).length, true, () => setKdo(null))}
          {chip("vse", "Vše", budouci.filter((a) => !kdo || a.zdroj === kdo).length, !tema, () => setTema(null))}
          {temata
            .filter((t) => (veFiltru.includes(t.slug) || t.slug === tema) && (!kdo || t.slug === tema || budouci.some((a) => a.zdroj === kdo && a.temata?.includes(t.slug))))
            .map((t) => chip(t.slug, `#${t.label}`, budouci.filter((a) => a.temata?.includes(t.slug) && (!kdo || a.zdroj === kdo)).length, tema === t.slug, () => setTema(tema === t.slug ? null : t.slug)))}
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
                  const pin = a.find((x) => x.pripichnuto);
                  const ostatni = pin ? a.filter((x) => x !== pin) : a;
                  const videt = pin ? 2 : 3;
                  const on = den === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => vyberDen(d)}
                      aria-pressed={on}
                      aria-label={`${DNY_CELE[denTydne(d)]} ${datum(d)}, ${a.length} ${akci(a.length)}${jeDnes ? ", dnes" : ""}`}
                      className={`group relative flex flex-col items-center md:items-stretch gap-1 min-h-[62px] md:min-h-[116px] px-1 md:px-2 pt-3 pb-1.5 md:pb-2 text-left border-l first:border-l-0 border-[var(--gold-06)] transition-colors ${
                        on
                          ? "bg-[var(--gold-10)] shadow-[inset_0_0_0_1px_var(--gold)]"
                          : pin
                            ? "bg-[rgba(216,53,42,0.14)] shadow-[inset_0_0_0_1px_rgba(216,53,42,0.7)] hover:bg-[rgba(216,53,42,0.22)]"
                            : "hover:bg-[var(--gold-06)]"
                      } ${minule ? (mimo ? "opacity-30" : "opacity-55") : ""}`}
                    >
                      <span className="relative inline-flex self-center md:self-start">
                        {/* Dnešek nosí háček jako Š, den připíchnuté akce háček z jmelí */}
                        {pin && <Jmeli className="absolute -top-[12px] left-1/2 -translate-x-1/2 w-[20px]" />}
                        {!pin && jeDnes && (
                          <span aria-hidden className="absolute -top-[7px] left-1/2 -translate-x-1/2 font-headline text-[17px] leading-none text-[#E8B4D8]">
                            ˇ
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-[13px] tabular-nums ${
                            pin ? "bg-[#D8352A] text-[var(--cream)] font-medium" : jeDnes ? "bg-[var(--gold)] text-[var(--deep)] font-medium" : mimo ? "text-[var(--cream-35)]" : "text-[var(--cream)]"
                          }`}
                        >
                          {+d.slice(8, 10)}
                        </span>
                        {mimo && d.slice(8) === "01" && <span className="hidden md:inline self-center text-[11px] text-[var(--cream-35)]">{MESICE[+d.slice(5, 7) - 1].toLowerCase()}</span>}
                      </span>
                      {/* telefon: tečky */}
                      <span className="md:hidden flex items-center gap-[3px] h-[6px]">
                        {ostatni.slice(0, 3).map((x) => (
                          <span key={x.id} className="w-[5px] h-[5px] rounded-full bg-[var(--gold)]" />
                        ))}
                        {ostatni.length > 3 && <span className="text-[9px] leading-none text-[var(--cream-35)]">+</span>}
                      </span>
                      {/* počítač: první tři akce */}
                      <span className="hidden md:flex flex-col gap-[3px] min-w-0">
                        {pin && (
                          <span className="flex flex-col gap-px pb-0.5 min-w-0">
                            <span className="font-headline text-[13px] leading-[1.15] text-[var(--cream)]">{pin.nazev}</span>
                            <span className="inline-flex items-center gap-1 text-[10px]" style={{ color: KORAL }}>
                              <Spendlik className="w-[9px] h-[9px]" />
                              {pin.cely ? "čas doplníme" : hodina(pin.od)}
                            </span>
                          </span>
                        )}
                        {ostatni.slice(0, videt).map((x) => (
                          <span key={x.id} className={`block truncate text-[11px] leading-[1.35] ${x.obsazeno ? "text-[var(--cream-35)]" : "text-[var(--cream-60)]"} group-hover:text-[var(--cream)]`}>
                            {!x.cely && prvniDen(x) === d && <span className="tabular-nums text-[var(--gold)]">{hodina(x.od)} </span>}
                            {x.nazev}
                          </span>
                        ))}
                        {ostatni.length > videt && <span className="text-[11px] text-[var(--cream-35)]">a {ostatni.length - videt} další</span>}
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
      <section ref={seznamRef} aria-label="Seznam akcí" className="flex flex-col gap-6 scroll-mt-[136px]">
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
            const maPin = skupiny.get(d)!.some((a) => a.pripichnuto);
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
                    <span className="relative font-headline text-[22px] leading-none text-[var(--cream)] tabular-nums">
                      {maPin && <Jmeli className="absolute -top-[19px] left-[12px] w-[26px]" />}
                      {datum(d)}
                    </span>
                    <span className={`text-[12px] tracking-[1px] ${d === dnes ? "text-[#E8B4D8]" : maPin ? "text-[#F0A496]" : "text-[var(--cream-35)]"}`}>{d === dnes ? "dnes" : DNY_CELE[denTydne(d)]}</span>
                  </div>
                  <ul className="flex flex-col gap-4 list-none p-0 m-0">
                    {skupiny.get(d)!.map((a) => {
                      if (a.pripichnuto) return <PripichnutaPolozka key={a.id} a={a} dnes={dnes} />;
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
                              {zminky[a.id]?.map((h) => (
                                <Link key={h.slug} href={`/host/${h.slug}`} className="inline-flex items-center gap-1.5 text-[var(--cream)] hover:text-[var(--gold)]" title={`Medailonek: ${h.jmeno}`}>
                                  {h.foto && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={h.foto} alt="" width={20} height={20} className="rounded-full object-cover border border-[var(--gold)]" style={{ width: 20, height: 20 }} />
                                  )}
                                  {h.jmeno}
                                </Link>
                              ))}
                              {a.misto && a.misto !== p?.nazev && !a.misto.startsWith(p?.nazev ?? "~") && <span>{a.misto}</span>}
                              {a.mesto && <span>{a.mesto}</span>}
                              {a.cena && <span className="tabular-nums">{a.cena}</span>}
                              <span className="px-2 py-px rounded-full border border-[var(--gold-25)] text-[11px] text-[var(--gold)]">{DRUH[a.typ] ?? a.typ}</span>
                              {a.temata?.map((t) => (
                                <Link key={t} href={`/intimita/${t}`} className="text-[12px] text-[var(--gold)] hover:underline underline-offset-4" title="Co k tomu zaznělo v Šimrání">
                                  #{nazevTematu[t] ?? t}
                                </Link>
                              ))}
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

/* Připíchnutá akce Šimrání v seznamu: první v daném dni, s červeným podsvícením a Přidat do kalendáře. */
function PripichnutaPolozka({ a, dnes }: { a: Akce; dnes: string }) {
  const cas = casAkce(a) ?? "čas doplníme";
  const adresa = [a.adresa, a.mesto].filter(Boolean).join(", ");
  const zbyva = odpocet(prvniDen(a), dnes);
  return (
    <li
      className="grid grid-cols-1 md:grid-cols-[92px_minmax(0,1fr)_auto] gap-x-3 gap-y-3 md:items-center rounded-[4px] border border-[rgba(216,53,42,0.45)] px-4 md:px-[18px] py-4"
      style={{ background: ZARE }}
    >
      <span className="hidden md:block text-[13px] tabular-nums" style={{ color: KORAL }}>
        {cas}
      </span>
      <span className="flex flex-col gap-1.5 min-w-0">
        <span className="md:hidden inline-flex items-center gap-1.5 text-[12px]" style={{ color: KORAL }}>
          <Spendlik className="w-[11px] h-[11px]" />
          připíchnuto, {cas}
        </span>
        <span className="font-headline font-light text-[22px] md:text-[23px] leading-[1.15] text-[var(--cream)]">{a.nazev}</span>
        {a.veta && <span className="text-[14px] leading-[1.45] text-[var(--cream-60)]">{a.veta}</span>}
        {a.zmena && <ZmenaMista text={a.zmena} className="my-1 md:self-start" />}
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-[13px] text-[var(--cream-60)]">
          <span className="hidden md:inline-flex items-center gap-1" style={{ color: KORAL }}>
            <Spendlik className="w-[11px] h-[11px]" />
            připíchnuto
          </span>
          <span className="text-[var(--cream)]">Šimrání</span>
          <span>
            {a.misto ?? "místo doplníme"}
            {adresa && ", "}
            {adresa &&
              (a.mapa ? (
                <a href={a.mapa} target="_blank" rel="noopener noreferrer" className="underline decoration-[var(--gold-25)] underline-offset-4 hover:text-[var(--gold)] transition-colors">
                  {adresa}
                </a>
              ) : (
                adresa
              ))}
          </span>
          {zbyva && <span>{zbyva}</span>}
          <span className="px-2 py-px rounded-full border border-[var(--gold-25)] text-[11px] text-[var(--gold)]">{DRUH[a.typ] ?? a.typ}</span>
        </span>
      </span>
      <span className="flex flex-col items-center gap-1">
        {a.registrace && (
          <a
            href={a.registrace}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-full px-5 py-2.5 rounded-full bg-[var(--cream)] text-[14px] font-semibold text-[var(--deep)] hover:bg-[var(--gold)] transition-colors"
          >
            Zaregistrovat se
          </a>
        )}
        <a
          href={`/akce/ics/${a.id}`}
          className={`transition-colors ${
            a.registrace
              ? "py-1.5 font-normal text-[13px] text-[var(--cream-60)] underline decoration-[var(--gold-25)] underline-offset-4 hover:text-[var(--gold)]"
              : "inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-full border border-[rgba(245,230,208,0.4)] text-[13px] font-medium text-[var(--cream)] hover:bg-[var(--cream)] hover:text-[var(--deep)]"
          }`}
        >
          {!a.registrace && <KalendarPlus className="w-3.5 h-3.5" />}
          Přidat do kalendáře
        </a>
      </span>
    </li>
  );
}
