"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/* Lupa nad náhledem líce (podle lupy na jakubskupin.cz/foto, Jakub 5. 12. 2026).
   Myš: nad náhledem se kurzor změní v kulatou lupu, uvnitř je tentýž líc vykreslený 3× větší
   (líc škáluje podle šířky, takže písmo zůstává ostré). Dotyk: klepnutí otevře lupu v místě prstu,
   další klepnutí ji posune, klepnutí mimo náhled ji zavře. Scroll se nikdy neblokuje. */

type Bod = { x: number; y: number; w: number };

export function Lupa({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [bod, setBod] = useState<Bod | null>(null);
  // Na serveru se počítá s myší; dokud lupa není otevřená, značky se neliší, takže hydratace sedí
  const [mys] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia("(hover: hover) and (pointer: fine)").matches,
  );

  // Dotyk: klepnutí mimo náhled lupu zavře
  useEffect(() => {
    if (mys || !bod) return;
    const zavri = (e: TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setBod(null);
    };
    document.addEventListener("touchstart", zavri, { passive: true });
    return () => document.removeEventListener("touchstart", zavri);
  }, [mys, bod]);

  const Z = mys ? 3 : 2.6;
  const D = mys ? 220 : 170;

  const nastav = (cx: number, cy: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setBod({ x: Math.min(Math.max(cx - r.left, 0), r.width), y: Math.min(Math.max(cy - r.top, 0), r.height), w: r.width });
  };

  // Na dotyku drží lupu celou uvnitř náhledu; bod pod prstem pak není přesně uprostřed, ale na svém místě v lupě
  const lx = bod ? (mys ? bod.x - D / 2 : Math.min(Math.max(bod.x - D / 2, 0), bod.w - D)) : 0;
  const ly = bod ? bod.y - D / 2 : 0;

  return (
    <div
      ref={ref}
      className={`relative ${bod && mys ? "cursor-none" : ""}`}
      onMouseEnter={mys ? (e) => nastav(e.clientX, e.clientY) : undefined}
      onMouseMove={mys ? (e) => nastav(e.clientX, e.clientY) : undefined}
      onMouseLeave={mys ? () => setBod(null) : undefined}
      onClick={mys ? undefined : (e) => nastav(e.clientX, e.clientY)}
    >
      {children}
      {bod && (
        <div
          aria-hidden
          className="absolute z-10 pointer-events-none rounded-full overflow-hidden bg-[var(--deep)] border-[1.5px] border-[rgba(243,230,210,0.9)] shadow-[0_18px_50px_rgba(0,0,0,0.55)] motion-safe:animate-[lupa_.18s_ease-out]"
          style={{ width: D, height: D, left: lx, top: ly }}
        >
          <div
            className="absolute left-0 top-0"
            style={{ width: bod.w * Z, transform: `translate(${bod.x - lx - bod.x * Z}px, ${bod.y - ly - bod.y * Z}px)` }}
          >
            {children}
          </div>
        </div>
      )}
      <style>{`@keyframes lupa{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
