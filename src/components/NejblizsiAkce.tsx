import Link from "next/link";
import { type Akce, ZDROJE, DNY, datumKratce, denTydne, kdy, prvniDen } from "@/lib/akce";

/* Nejbližší akce z kalendáře /akce v medailonku hosta a na stránce pojmu (Jakub 29. 11. 2026).
   Patří POD díly: stránka je hlavně o tom, co zaznělo v Šimrání, akce jsou až „kde to zažít naživo“.
   Akce vede ven na stránku pořadatele, spodní odkaz do kalendáře. */
export function NejblizsiAkce({ akce, kalendar, nadpis = "Nejbližší akce", max = 4 }: { akce: Akce[]; kalendar: string; nadpis?: string; max?: number }) {
  if (!akce.length) return null;
  return (
    <section id="akce" className="flex flex-col gap-3 scroll-mt-24">
      <h2 className="m-0 text-[11px] tracking-[3px] uppercase text-[var(--cream-35)] font-normal">{nadpis}</h2>
      <ul className="list-none p-0 m-0 border-t border-[var(--gold-10)]">
        {akce.slice(0, max).map((a) => {
          const poradatel = ZDROJE.find((z) => z.id === a.zdroj)?.nazev;
          const kde = [a.misto && a.misto !== poradatel ? a.misto : null, a.mesto].filter(Boolean);
          return (
            <li key={a.id} className="grid grid-cols-[72px_minmax(0,1fr)] md:grid-cols-[96px_minmax(0,1fr)] gap-x-4 py-4 border-b border-[var(--gold-10)] items-baseline">
              <span className="flex flex-col">
                <span className="font-headline text-[22px] leading-none text-[var(--gold)] tabular-nums">{datumKratce(prvniDen(a))}</span>
                <span className="text-[12px] text-[var(--cream-35)]">{DNY[denTydne(prvniDen(a))]}</span>
              </span>
              <span className="flex flex-col gap-1 min-w-0">
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="font-headline text-[18px] md:text-[21px] leading-[1.3] text-[var(--cream)] underline decoration-[var(--gold-25)] underline-offset-4 hover:text-[var(--gold)]">
                  {a.nazev}
                  {a.podtitul ? `: ${a.podtitul}` : ""}
                </a>
                <span className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[13px] text-[var(--cream-60)]">
                  {kdy(a) && <span className="tabular-nums">{kdy(a)}</span>}
                  {poradatel && <span>{poradatel}</span>}
                  {kde.map((x) => (
                    <span key={x}>{x}</span>
                  ))}
                  {a.cena && <span className="tabular-nums">{a.cena}</span>}
                  {a.obsazeno && <span className="text-[var(--cream-35)]">obsazeno</span>}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <Link href={kalendar} className="self-start text-[14px] text-[var(--gold)] hover:underline">
        {akce.length > max ? "Další akce v kalendáři →" : "Kalendář akcí →"}
      </Link>
    </section>
  );
}
