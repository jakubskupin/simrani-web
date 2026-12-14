"use client";

import { useState } from "react";

const PILULKA = "rounded-full px-5 py-[14px] text-[15px] font-semibold whitespace-nowrap transition-colors cursor-pointer";

/** Text zprávy do schránky: HTML (nadpisy, tučné, odkazy přežijí vložení do Gmailu) i prostý text, bez obrázků a tříd. */
async function zkopiruj() {
  const puvodni = document.getElementById("zprava");
  if (!puvodni) return false;
  const a = puvodni.cloneNode(true) as HTMLElement;
  a.querySelectorAll("img").forEach((i) => i.remove());
  a.querySelectorAll("*").forEach((e) => e.removeAttribute("class"));
  const html = a.innerHTML;
  const text = [...puvodni.children]
    .filter((e) => !(e instanceof HTMLImageElement))
    .map((e) => (e.tagName === "HR" ? "---" : (e as HTMLElement).innerText))
    .join("\n\n")
    .replace(/ /g, " ");
  try {
    await navigator.clipboard.write([
      new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) }),
    ]);
    return true;
  } catch {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
}

export function Tlacitka() {
  const [stav, setStav] = useState("Zkopírovat text");
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center gap-3 border-t border-[var(--gold-25)] bg-[var(--deep)] px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
      <button
        type="button"
        aria-live="polite"
        className={`${PILULKA} bg-[var(--gold)] text-[var(--deep)] hover:bg-[var(--cream)]`}
        onClick={async () => {
          setStav((await zkopiruj()) ? "Zkopírováno" : "Nešlo to, označte text");
          setTimeout(() => setStav("Zkopírovat text"), 2200);
        }}
      >
        {stav}
      </button>
      <a href="/pro-media/simrani-abeceda-obrazky.zip" download className={`${PILULKA} border border-[var(--gold)] text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[var(--deep)]`}>
        Stáhnout obrázky
      </a>
    </div>
  );
}
