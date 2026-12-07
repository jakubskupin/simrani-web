import Link from "next/link";
import { frauncesKurziva } from "@/app/poukaz/fonty";
import { MobileNav } from "./MobileNav";

/* Menu (Jakub 7. 12. 2026, rám 58 v pen.dev): Podcast a Hosté pryč, Konzultace dovnitř, u Abecedy intimity štítek
   „nové“ kurzívou jako horní index (verze V1). Na telefonu vlastní lišta s menu (MobileNav). */
const NOVE = { fontFamily: "var(--font-fraunces-it), var(--font-fraunces), serif", fontStyle: "italic" } as const;

export function Nav() {
  return (
    <>
    <MobileNav />
    <nav className={`${frauncesKurziva.variable} hidden md:flex sticky top-0 z-50 items-center justify-between px-12 py-5 bg-[var(--deep)]/90 backdrop-blur-lg border-b border-[var(--gold-06)]`}>
      <Link
        href="/"
        className="font-headline text-[20px] md:text-[22px] font-normal text-[var(--cream)]"
        style={{ fontVariationSettings: "'WONK' 1, 'SOFT' 50, 'opsz' 144" }}
      >
        Šimrání
      </Link>
      <div className="hidden md:flex items-center gap-8">
        <ul className="flex gap-8 list-none text-[13px] font-normal tracking-[1px]">
          <li>
            <Link href="/intimita" className="text-[var(--cream-60)] hover:text-[var(--gold)] transition-colors">
              Abeceda intimity
              <span className="relative -top-[6px] ml-[3px] text-[12px] tracking-normal text-[var(--gold)]" style={NOVE}>
                nové
              </span>
            </Link>
          </li>
          <li><Link href="/konzultace" className="text-[var(--cream-60)] hover:text-[var(--gold)] transition-colors">Konzultace</Link></li>
          <li><a href="#komunita" className="text-[var(--cream-60)] hover:text-[var(--gold)] transition-colors">Komunita</a></li>
          <li><a href="#marketa" className="text-[var(--cream-60)] hover:text-[var(--gold)] transition-colors">O mně</a></li>
        </ul>
        <a
          href="https://www.forendors.cz/simrani.cz"
          target="_blank"
          rel="noopener noreferrer"
          className="ml-2 px-5 py-2 rounded-full border border-[var(--gold)] text-[var(--gold)] text-[13px] font-medium tracking-[1px] hover:bg-[var(--gold)] hover:text-[var(--deep)] transition-all duration-300"
        >
          Forendors
        </a>
      </div>
    </nav>
    </>
  );
}
