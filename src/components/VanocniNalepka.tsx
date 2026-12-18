import Link from "next/link";

/* Vánoční nálepka „Svetr“ v heru homepage (Jakub 18. 12. 2026, pen.dev rám 83-3). Celá nálepka je odkaz na /vanoce,
   kde jsou slevové odkazy z Forendors. Úplet je v public/vanoce/nalepka-svetr.svg, texty jsou živé.
   Všechny míry se počítají z průměru --d, na telefonu se nálepka zmenšuje se šířkou displeje.
   Na telefonu leží menu (52 px) přes hero, proto top 65 px. Termín je jen od md (Jakub 18. 12. 2026). Po 24. 12. zmizí sama (homepage se
   přegenerovává po hodinách); slevové odkazy na Forendors je potřeba vypnout ručně. */

const KONEC = Date.parse("2026-12-25T00:00:00+01:00");
const NB = "\u00A0";

export function VanocniNalepka() {
  // eslint-disable-next-line react-hooks/purity
  if (Date.now() >= KONEC) return null;
  return (
    <Link
      href="/vanoce"
      className="absolute z-[3] left-[9px] top-[65px] md:left-auto md:right-10 lg:right-14 md:top-11 [--d:clamp(128px,37.4vw,146px)] md:[--d:200px] lg:[--d:236px] w-[var(--d)] h-[var(--d)] -rotate-[8deg] hover:rotate-0 motion-safe:transition-transform duration-300 overflow-hidden rounded-full bg-[var(--cream)] shadow-[0_12px_32px_rgba(0,0,0,0.44)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--cream)]"
    >
      <span aria-hidden className="absolute inset-0 bg-[url('/vanoce/nalepka-svetr.svg')] bg-cover" />
      <span className="relative flex h-[69%] flex-col items-center justify-center pt-[12%] text-center md:pt-[8%]">
        <span className="whitespace-nowrap font-semibold uppercase leading-[1.2] text-[#A8121C] text-[calc(var(--d)*0.066)] tracking-[0.03em] md:text-[calc(var(--d)*0.051)] md:tracking-[0.167em]">
          Dárek pro tebe{" "}
        </span>
        <span className="mt-[2%] whitespace-nowrap font-headline font-normal leading-none text-[#A8121C] text-[calc(var(--d)*0.24)] md:text-[calc(var(--d)*0.254)]">
          −33{NB}%{" "}
        </span>
        <span className="mt-[2%] font-semibold leading-[1.15] text-[var(--deep)] text-[calc(var(--d)*0.086)] md:text-[calc(var(--d)*0.068)]">
          na{NB}roční <br className="md:hidden" />
          předplatné{" "}
        </span>
        <span className="mt-[2.5%] hidden leading-[1.2] text-[var(--deep)] text-[calc(var(--d)*0.064)] md:block">do{NB}24.{NB}12.{NB}→</span>
      </span>
    </Link>
  );
}
