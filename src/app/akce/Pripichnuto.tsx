import { type Akce, casAkce, denTydne, prvniDen } from "@/lib/akce";
import { Hodiny, Jmeli, KORAL, KalendarPlus, MistoNaMape, Spendlik, ZARE_PRUH, ZmenaMista } from "@/components/pripichnuto";
import { Odpocet } from "@/components/Odpocet";

/* Pruh s připíchnutou akcí Šimrání nad filtrem kalendáře (návrh 27K, Jakub 3. 12. 2026).
   Velké datum s háčkem z jmelí na niti, štítek, název, čas s odpočtem, místo s adresou (odkaz na mapu).
   Když má akce registraci, je to jediné tlačítko; Přidat do kalendáře je pod ní jen tichý textový odkaz. */
const MESICE_KOHO = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"];
const DNY_CELE = ["pondělí", "úterý", "středa", "čtvrtek", "pátek", "sobota", "neděle"];

export function PripichnutyPruh({ a, dnes }: { a: Akce; dnes: string }) {
  const d = prvniDen(a);
  const adresa = [a.adresa, a.mesto].filter(Boolean).join(", ");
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
        {a.zmena && <ZmenaMista text={a.zmena} className="mt-1 md:self-start md:text-[15px]" />}
        <ul className="list-none m-0 p-0 pt-1 flex flex-col gap-2 text-[15px] md:text-[16px] leading-[1.4]">
          <li className="flex items-start gap-2.5">
            <span className="shrink-0 mt-[3px]" style={{ color: KORAL }}><Hodiny className="w-4 h-4" /></span>
            <span className="text-[var(--cream-60)]">
              <strong className="font-medium text-[var(--cream)]">{casAkce(a) ?? "čas doplníme"}</strong>, <Odpocet den={d} dnes={dnes} />
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="shrink-0 mt-[3px]" style={{ color: KORAL }}><MistoNaMape className="w-4 h-4" /></span>
            <span className="flex flex-col text-[var(--cream-60)]">
              <strong className="font-medium text-[var(--cream)]">{a.misto ?? "místo doplníme"}</strong>
              {adresa &&
                (a.mapa ? (
                  <a href={a.mapa} target="_blank" rel="noopener noreferrer" className="underline decoration-[var(--gold-25)] underline-offset-4 hover:text-[var(--gold)] transition-colors">
                    {adresa}
                  </a>
                ) : (
                  <span>{adresa}</span>
                ))}
            </span>
          </li>
        </ul>
      </div>
      <div className="shrink-0 flex flex-col items-center gap-1.5 w-full md:w-auto">
        {a.registrace && (
          <a
            href={a.registrace}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-full px-7 py-3.5 rounded-full bg-[var(--cream)] text-[var(--deep)] text-[15px] md:text-[16px] font-semibold hover:bg-[var(--gold)] transition-colors"
          >
            Zaregistrovat se
          </a>
        )}
        <a
          href={`/akce/ics/${a.id}`}
          className={`transition-colors ${
            a.registrace
              ? "py-1.5 font-normal text-[13px] text-[var(--cream-60)] underline decoration-[var(--gold-25)] underline-offset-4 hover:text-[var(--gold)]"
              : "inline-flex items-center justify-center gap-2 w-full px-6 py-3 rounded-full text-[14px] bg-[var(--cream)] font-semibold text-[var(--deep)] hover:bg-[var(--gold)]"
          }`}
        >
          {!a.registrace && <KalendarPlus className="w-4 h-4" />}
          Přidat do kalendáře
        </a>
      </div>
    </section>
  );
}
