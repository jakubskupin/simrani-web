"use client";

import { useState } from "react";

/* Easter egg: světlo nahrávání. Po najetí nebo klepnutí se z „NAHRÁVÁ SE“ stane „ŠIMRÁ SE“
   (Ondřej v dílu 256, [05:15]: „při pondělku se tady šimrá“). */
export function NaVzduchu({ className = "" }: { className?: string }) {
  const [simra, setSimra] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setSimra((s) => !s)}
      onMouseEnter={() => setSimra(true)}
      onMouseLeave={() => setSimra(false)}
      aria-label="Světlo nahrávání"
      className={`group inline-flex items-center rounded-[6px] border px-3.5 py-2 md:px-4 md:py-2.5 transition-all duration-300 ${
        simra
          ? "border-[#E8B4D8] bg-[#E8B4D8]/15 shadow-[0_0_28px_rgba(232,180,216,0.55)]"
          : "border-[#D8352A] bg-[#D8352A]/15 shadow-[0_0_28px_rgba(216,53,42,0.55)]"
      } ${className}`}
    >
      <span
        className={`text-[11px] md:text-[12px] font-semibold tracking-[3px] transition-colors duration-300 ${
          simra ? "text-[#F7D6EC]" : "text-[#FF8A7A]"
        }`}
      >
        {simra ? "ŠIMRÁ SE" : "NAHRÁVÁ SE"}
      </span>
    </button>
  );
}
