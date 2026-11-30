import Link from "next/link";

/* Dočasná lišta od 30. 11. 2026: Meta zablokovala profily @simrani_podcast na Instagramu a Facebooku.
   Vzhled je 1:1 lišta Konzultace (AnnouncementBarB), po obnovení účtů vrátit AnnouncementBarB v page.tsx. */
export function AnnouncementBarIG() {
  return (
    <Link
      href="/ig"
      className="group relative flex items-center justify-center overflow-hidden px-5 md:px-12 py-3 bg-gradient-to-r from-[var(--wine)] via-[var(--gold)] to-[var(--wine)] hover:brightness-110 transition-all"
    >
      <div className="flex items-center justify-center gap-x-3 sm:gap-x-4 gap-y-1.5 flex-wrap text-center">
        <span className="text-[10px] font-bold tracking-[2px] uppercase text-[var(--deep)] px-2.5 py-[3px] rounded-full bg-[var(--cream)] whitespace-nowrap">
          Dočasně
        </span>
        <span className="text-[12px] sm:text-[14px] font-medium text-[var(--deep)]">
          Instagram a&nbsp;Facebook Šimrání jsou dočasně nedostupné.
          <span className="hidden sm:inline font-bold"> Podcast běží dál.</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-semibold text-[var(--deep)] underline underline-offset-2 decoration-[var(--deep)] group-hover:decoration-transparent transition-all">
          Kde nás najdete
          <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
        </span>
      </div>
    </Link>
  );
}
