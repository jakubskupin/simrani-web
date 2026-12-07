import Link from "next/link";

/* Abeceda intimity, hosté a akce jsou ve zkušebním provozu (Jakub 7. 12. 2026): proužek nad hlavičkou všech podstránek
   s odkazem rovnou do zpráv na Markétině Instagramu (@simrani_podcast je od 29. 11. zablokovaný). */
export function ZkusebniProvoz() {
  // Barvy jako oznámení na homepage (víno, zlatá, víno), ať je proužek na očích; leží uvnitř připnuté hlavičky.
  return (
    <div className="bg-gradient-to-r from-[var(--wine)] via-[var(--gold)] to-[var(--wine)]">
      <p className="m-0 max-w-[1280px] mx-auto px-3 md:px-12 py-2 text-center text-[11.5px] md:text-[13px] leading-[1.4] font-medium text-[var(--deep)]">
        <span className="font-bold">Zkušební provoz.</span> Něco nesedí? Napište mi<span className="hidden sm:inline"> na{"\u00A0"}Instagram</span>{" "}
        <a
          href="https://ig.me/m/marketa_faberova"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline underline-offset-2 decoration-[var(--deep)] hover:decoration-transparent transition-all"
        >
          @marketa_faberova
        </a>
      </p>
    </div>
  );
}

/* Logo se zlatou šipkou zpět na úvod (Jakub 7. 12. 2026: „přišlo mi to návodné“, vzor z /poukaz/smery). */
export function LogoZpet() {
  return (
    <Link
      href="/"
      aria-label="Šimrání, zpět na úvodní stránku"
      className="group inline-flex items-center gap-1.5 md:gap-2 font-headline text-[20px] md:text-[22px] text-[var(--cream)] hover:text-[var(--gold)] transition-colors"
      style={{ fontVariationSettings: "'WONK' 1, 'SOFT' 50, 'opsz' 144" }}
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4 text-[var(--gold)] transition-transform group-hover:-translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M15 18l-6-6 6-6" />
      </svg>
      Šimrání
    </Link>
  );
}
