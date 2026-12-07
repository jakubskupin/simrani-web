import Link from "next/link";

/* Abeceda intimity, hosté a akce jsou ve zkušebním provozu (Jakub 7. 12. 2026): proužek nad hlavičkou všech podstránek
   s odkazem rovnou do zpráv na Markétině Instagramu (@simrani_podcast je od 29. 11. zablokovaný). */
export function ZkusebniProvoz() {
  return (
    <div className="bg-[#140910] border-b border-[var(--gold-06)]">
      <p className="m-0 max-w-[1280px] mx-auto px-5 md:px-12 py-2.5 text-center text-[12.5px] md:text-[13px] leading-[1.5] text-[var(--cream-60)]">
        <span className="font-semibold text-[var(--cream)]">Zkušební provoz.</span> Něco nesedí? Napište mi na{" "}Instagram{" "}
        <a
          href="https://ig.me/m/marketa_faberova"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)] transition-colors"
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
