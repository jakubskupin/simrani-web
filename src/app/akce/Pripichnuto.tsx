import { type Akce, denTydne, mistoCas, prvniDen } from "@/lib/akce";
import { Jmeli, KORAL, KalendarPlus, Spendlik, ZARE_PRUH } from "@/components/pripichnuto";
import { Odpocet } from "@/components/Odpocet";

/* Pruh s připíchnutou akcí Šimrání nad filtrem kalendáře (návrh 27K, Jakub 3. 12. 2026).
   Velké datum s háčkem z jmelí na niti, štítek, název, místo a čas s odpočtem, Přidat do kalendáře. */
const MESICE_KOHO = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"];
const DNY_CELE = ["pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota", "neděle"];

export function PripichnutyPruh({ a, dnes }: { a: Akce; dnes: string }) {
  const d = prvniDen(a);
  return (
    <section
      aria-label="Připíchnutá akce"
      className="relative overflow-hidden rounded-[4px] border border-[rgba(216,53,42,0.42)] flex flex-col md:flex-row md:items-center gap-4 md:gap-8 px-6 md:px-9 pt-[58px] pb-6 md:pb-8"
      style={{ background: ZARE_PRUH }}
    >
      {/* jmelí visí na niti od horní hrany nad číslem dne */}
      <span aria-hidden className="absolute top-0 left-[68px] md:left-[96px] h-[22px] w-px bg-[rgba(245,230,208,0.35)]" />
      <Jmeli className="absolute top-[18px] left-[68px] md:left-[96px] -translate-x-1/2 w-[44px]" />
      <div className="flex md:flex-col items-end md:items-center gap-3 md:gap-0.5 md:w-[120px] shrink-0">
        <span className="inline-block w-[88px] md:w-auto text-center font-headline font-light text-[76px] md:text-[84px] leading-[0.95] text-[var(--cream)] tabular-nums">{+d.slice(8, 10)}</span>
        <span className="flex flex-col md:items-center pb-2 md:pb-0">
          <span className="font-headline italic font-light text-[20px] md:text-[22px] leading-tight text-[var(--cream)]">{MESICE_KOHO[+d.slice(5, 7) - 1]}</span>
          <span className="text-[10px] md:text-[11px] tracking-[3px] uppercase text-[var(--cream-60)]">{DNY_CELE[denTydne(d)]}</span>
        </span>
      </div>
      <span aria-hidden className="hidden md:block w-px self-stretch bg-[rgba(245,230,208,0.15)]" />
      <div className="flex flex-col gap-2.5 min-w-0 flex-1">
        <span className="inline-flex items-center gap-2 text-[10px] md:text-[11px] tracking-[3px] uppercase" style={{ color: KORAL }}>
          <Spendlik className="w-3 h-3 md:w-[13px] md:h-[13px]" />
          Připíchnuto · pořádá Šimrání
        </span>
        <h2 className="m-0 font-headline font-light text-[30px] md:text-[36px] leading-[1.08] text-[var(--cream)]">{a.nazev}</h2>
        <span className="text-[14px] text-[var(--cream-60)]">
          {mistoCas(a)}
          {" · "}
          <Odpocet den={d} dnes={dnes} />
        </span>
      </div>
      <a
        href={`/akce/ics/${a.id}`}
        className="shrink-0 inline-flex items-center justify-center gap-2 w-full md:w-auto px-6 py-3.5 md:py-3 rounded-full bg-[var(--cream)] text-[var(--deep)] text-[14px] md:text-[15px] font-semibold hover:bg-[var(--gold)] transition-colors"
      >
        <KalendarPlus className="w-4 h-4" />
        Přidat do kalendáře
      </a>
    </section>
  );
}
