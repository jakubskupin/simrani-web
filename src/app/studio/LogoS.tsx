"use client";

import { CARON_PATH, S_PATH } from "../sol/SolMark";

/* Š ze značky Šimrání (stejné tvary jako na /sol), plná zlatá na tmavém čtverci. */
export function LogoS({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="22.3 -1897.1 1108.3 2067.8" className={className}>
      <path d={S_PATH} fill="#F5E6D0" />
      <path d={CARON_PATH} fill="#C59B68" />
    </svg>
  );
}
