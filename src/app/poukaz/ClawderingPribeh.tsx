import Image from "next/image";
import Link from "next/link";
import { KURZIVA } from "./Lic";

/* Příběh ke clawderingu (Jakub 7. 12. 2026, rám 57 E3 „Psaníčko od Markéty“): rozbalí se v generátoru, jen když je
   vybrané téma clawdering. Koláž: dárek s rukavicí (čistá fotka bez textu) a rukavice na zádech. Scénka je Jakubova,
   zbytek Markétiným hlasem, čeká na její schválení. */

const NB = " ";
const ODKAZ = "text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)] transition-colors";
const ALZA = "https://www.alza.cz/hobby/mxm-zahradnicke-rukavice-s-drapy-d10868088.htm";
const DIL_109 = "https://www.forendors.cz/p/813521934510855588";

export function ClawderingPribeh({ zavrit }: { zavrit: () => void }) {
  return (
    <section
      aria-labelledby="clawdering-pribeh"
      className="relative flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-14 px-5 pt-12 pb-7 md:p-10 lg:p-12 rounded-[4px] bg-[#0C090A] border border-[rgba(197,155,104,0.2)]"
    >
      <button
        type="button"
        onClick={zavrit}
        aria-label="Zavřít příběh ke clawderingu"
        className="absolute top-1.5 right-1.5 inline-flex items-center justify-center w-11 h-11 text-[var(--cream-60)] hover:text-[var(--cream)] transition-colors"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>

      {/* Koláž 420 × 560: dárek vlevo nahoře, záda vpravo dole přes něj, tmavý okraj dělá mezeru */}
      {/* Obyčejný popisek prohlížeče při najetí myší (Jakub 7. 12. 2026) */}
      <div title="Maká to. Na zádech i zahrádce." className="relative w-full max-w-[420px] aspect-[420/560] shrink-0 mx-auto lg:mx-0">
        <div className="absolute left-0 top-0 w-[85.7%] h-[85.7%]">
          <Image src="/poukaz/clawdering-darek.jpg" alt="Zahradnická rukavice s drápy v dárkové krabičce" fill sizes="(min-width: 1024px) 360px, 80vw" className="object-cover" />
        </div>
        <div className="absolute left-1/2 top-[53.6%] w-1/2 h-[46.4%] ring-8 ring-[#0C090A]">
          <Image src="/poukaz/clawdering-na-zadech.jpg" alt="Rukavice s drápy škrábe po zádech" fill sizes="(min-width: 1024px) 210px, 45vw" className="object-cover" />
        </div>
      </div>

      <div className="flex flex-col gap-4 max-w-[600px]">
        <h3 id="clawdering-pribeh" className="m-0 font-headline font-normal text-[28px] md:text-[36px] leading-[1.15] text-[var(--cream)]">
          Psst, vybral sis{" "}
          <Link prefetch={false} href="/intimita/clawdering" className={ODKAZ}>
            clawdering
          </Link>
          .
        </h3>
        <p className="m-0 text-[16px] md:text-[17px] leading-[1.5] text-[var(--cream-60)]">Až rozbalí rukavice, nejspíš se zeptá:</p>
        <p className="m-0 text-[22px] md:text-[26px] leading-[1.2] text-[var(--cream)]" style={KURZIVA}>
          „Zahradnické rukavice? Zase mi dáváš práci?“
        </p>
        <p className="m-0 text-[16px] md:text-[17px] leading-[1.5] text-[var(--cream-60)]">Odpověz:</p>
        <p className="m-0 text-[22px] md:text-[26px] leading-[1.2] text-[var(--gold)]" style={KURZIVA}>
          „Drahá, to pochopíš později. Nech se překvapit.“
        </p>
        <p className="m-0 pt-2 text-[15px] md:text-[16px] leading-[1.55] text-[var(--cream-60)]">
          Rukavice s{NB}drápy seženeš{" "}
          <a href={ALZA} target="_blank" rel="noopener noreferrer" className={ODKAZ}>
            na Alze za 99{NB}Kč
          </a>
          . Poradil je{" "}
          <Link prefetch={false} href="/host/marvel" className={ODKAZ}>
            Marvel
          </Link>{" "}
          v{NB}
          <a href={DIL_109} target="_blank" rel="noopener noreferrer" className={ODKAZ}>
            dílu 109
          </a>{" "}
          z{NB}roku 2023 a{NB}ten díl platí dodnes. Témata Šimrání nestárnou.
        </p>
        <p className="m-0 text-[15px] md:text-[16px] leading-[1.55] font-semibold text-[var(--cream)]">
          A půl hodiny tvé pozornosti? Tu žádný drahý dárek nepřebije.
        </p>
      </div>
    </section>
  );
}
