"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { frauncesKurziva } from "@/app/poukaz/fonty";

/* Menu na telefonu (Jakub 7. 12. 2026, rám 58 v pen.dev): dřív žádné nebylo, Konzultace tak na telefonu chyběly.
   Lišta „Šimrání / Menu“ leží přes horní okraj heroa (záporný spodní okraj), menu se otevře přes celou obrazovku. */

export const POLOZKY_MENU = [
  { href: "/intimita", text: "Abeceda intimity", nove: true },
  { href: "/konzultace", text: "Konzultace" },
  { href: "/#komunita", text: "Komunita" },
  { href: "/#marketa", text: "O mně" },
];

const KURZIVA_NOVE = { fontFamily: "var(--font-fraunces-it), var(--font-fraunces), serif", fontStyle: "italic" } as const;
const ZNAK = { fontVariationSettings: "'WONK' 1, 'SOFT' 50, 'opsz' 144" } as const;

function Ikona({ zavrit }: { zavrit: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 text-[var(--gold)]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      {zavrit ? (
        <>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </>
      ) : (
        <>
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </>
      )}
    </svg>
  );
}

export function MobileNav() {
  const [otevreno, setOtevreno] = useState(false);
  const otevrit = useRef<HTMLButtonElement>(null);
  const zavrit = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!otevreno) return;
    const puvodni = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    zavrit.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOtevreno(false);
    window.addEventListener("keydown", esc);
    const tlacitko = otevrit.current;
    return () => {
      document.body.style.overflow = puvodni;
      window.removeEventListener("keydown", esc);
      tlacitko?.focus();
    };
  }, [otevreno]);

  const lista = (tlacitko: React.ReactNode) => (
    <div className="flex items-center justify-between h-[52px] px-[18px] bg-[var(--deep)] border-b border-[var(--gold-10)]">
      <Link href="/" className="font-headline text-[20px] font-normal text-[var(--cream)]" style={ZNAK} onClick={() => setOtevreno(false)}>
        Šimrání
      </Link>
      {tlacitko}
    </div>
  );

  return (
    <div className={`${frauncesKurziva.variable} md:hidden sticky top-0 z-50 -mb-[52px]`}>
      {lista(
        <button
          ref={otevrit}
          type="button"
          aria-expanded={otevreno}
          aria-controls="mobilni-menu"
          onClick={() => setOtevreno(true)}
          className="inline-flex items-center gap-2 min-h-[44px] -mr-2 px-2 text-[14px] tracking-[1px] text-[var(--cream)]"
        >
          Menu
          <Ikona zavrit={false} />
        </button>,
      )}
      {otevreno && (
        <div id="mobilni-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[60] flex flex-col bg-[var(--deep)]">
          {lista(
            <button
              ref={zavrit}
              type="button"
              onClick={() => setOtevreno(false)}
              className="inline-flex items-center gap-2 min-h-[44px] -mr-2 px-2 text-[14px] tracking-[1px] text-[var(--cream)]"
            >
              Zavřít
              <Ikona zavrit />
            </button>,
          )}
          <nav aria-label="Hlavní menu" className="flex-1 overflow-y-auto px-[22px] py-6">
            <ul className="list-none m-0 p-0">
              {POLOZKY_MENU.map((p) => (
                <li key={p.href} className="border-b border-[var(--gold-10)]">
                  <Link href={p.href} onClick={() => setOtevreno(false)} className="flex items-start gap-1.5 py-4 font-headline text-[26px] leading-[1.15] font-normal text-[var(--cream)]">
                    {p.text}
                    {p.nove && (
                      <span className="text-[15px] leading-none text-[var(--gold)]" style={KURZIVA_NOVE}>
                        nové
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            <a
              href="https://www.forendors.cz/simrani.cz"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center px-[22px] py-3 rounded-full border border-[var(--gold)] text-[14px] font-medium tracking-[1px] text-[var(--gold)]"
            >
              Forendors
            </a>
          </nav>
        </div>
      )}
    </div>
  );
}
