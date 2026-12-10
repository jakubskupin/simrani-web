"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { vekovaBrana } from "@/lib/vekova-brana";

const DEN = 24 * 60 * 60 * 1000;

function maSouhlas() {
  try {
    const kdy = Number(localStorage.getItem(vekovaBrana.klic));
    return kdy > 0 && Date.now() - kdy < vekovaBrana.platnostDni * DEN;
  } catch {
    return false;
  }
}

function ulozSouhlas() {
  try {
    localStorage.setItem(vekovaBrana.klic, String(Date.now()));
  } catch {
    return;
  }
}

function jeVyjimka(cesta: string) {
  return vekovaBrana.vyjimky.some((v) => cesta === v || cesta.startsWith(`${v}/`));
}

export function VekovaBrana() {
  const dialog = useRef<HTMLDialogElement>(null);
  const odsouhlaseno = useRef(false);
  const cesta = usePathname();
  const [stav, setStav] = useState<"otazka" | "ne">("otazka");

  useEffect(() => {
    const d = dialog.current;
    if (!d || !vekovaBrana.zapnuto || d.open) return;
    if (jeVyjimka(cesta) || maSouhlas()) return;
    d.showModal();
  }, [cesta]);

  function ano() {
    odsouhlaseno.current = true;
    ulozSouhlas();
    dialog.current?.close();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="vekova-brana-nadpis"
      onCancel={(e) => e.preventDefault()}
      onClose={() => {
        if (!odsouhlaseno.current) dialog.current?.showModal();
      }}
      className="m-auto w-[min(92vw,440px)] max-h-[92dvh] overflow-y-auto p-0 border border-[var(--gold-25)] text-[var(--cream)] bg-[radial-gradient(120%_90%_at_0%_0%,var(--wine)_0%,var(--wine-bg)_55%,var(--deep)_100%)] shadow-[0_30px_90px_rgba(74,25,66,0.55)] backdrop:bg-[rgba(26,10,20,0.94)] backdrop:backdrop-blur-md motion-safe:open:animate-[brana-in_0.5s_cubic-bezier(0.2,0.7,0.2,1)]"
    >
      <div className="px-7 pt-7 pb-8 md:px-10 md:pt-9 md:pb-10">
        <p className="m-0 text-[11px] uppercase tracking-[0.22em] font-medium text-[var(--gold)]">
          Šimrání
        </p>
        <p
          aria-hidden
          className="m-0 mt-3 -ml-1 font-headline text-[88px] md:text-[104px] leading-[0.85] text-[var(--cream)]"
          style={{ fontVariationSettings: "'WONK' 1, 'SOFT' 50, 'opsz' 144" }}
        >
          18+
        </p>

        {stav === "otazka" ? (
          <>
            <h2 id="vekova-brana-nadpis" className="m-0 mt-6 font-headline text-[26px] md:text-[30px] leading-[1.15] font-normal">
              Je vám už 18 let?
            </h2>
            <p className="m-0 mt-3 text-[15px] leading-[1.55] text-[var(--cream-60)]">
              Mluvíme otevřeně o sexu, intimitě a BDSM, proto je obsah jen pro dospělé.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="button"
                onClick={ano}
                autoFocus
                className="rounded-full bg-[var(--cream)] px-6 py-3 text-[15px] font-semibold text-[var(--deep)] transition-all hover:scale-[1.03] hover:bg-white hover:shadow-[0_10px_30px_rgba(245,230,208,0.25)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]"
              >
                Ano, je mi 18
              </button>
              <button
                type="button"
                onClick={() => setStav("ne")}
                className="text-[15px] font-medium text-[var(--cream-60)] underline underline-offset-4 decoration-[var(--gold-25)] transition-colors hover:text-[var(--cream)] hover:decoration-[var(--gold)]"
              >
                Ještě ne
              </button>
            </div>
            <p className="m-0 mt-7 text-[12px] leading-[1.5] text-[var(--cream-35)]">
              Odpověď si tento prohlížeč zapamatuje na {vekovaBrana.platnostDni} dní.
            </p>
          </>
        ) : (
          <>
            <h2 id="vekova-brana-nadpis" className="m-0 mt-6 font-headline text-[26px] md:text-[30px] leading-[1.15] font-normal">
              Tak zase za pár let
            </h2>
            <p className="m-0 mt-3 text-[15px] leading-[1.55] text-[var(--cream-60)]">
              Šimrání tu na vás počká.
            </p>
          </>
        )}
      </div>
    </dialog>
  );
}
