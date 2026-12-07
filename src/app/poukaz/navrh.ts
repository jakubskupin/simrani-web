/* Společné míry a barvy líce dárkového předplatného (komponenta Lic i PDF k tisku).
   Rozměry jsou v procentech šířky líce (na webu cqw, v PDF násobek šířky vínového pole),
   takže obě verze drží stejné proporce. Vzhled podle exportů 29A v3 (Jakub 5. 12. 2026). */

export const BARVY = {
  claret: "#6B1A33",
  zare: "#8A2A45",
  vineta: "#3D0F1F",
  ivory: "#F3E6D2",
  zlata: "#C59B68",
  deep: "#1A0A14",
  lom: "#B8B0A8",
} as const;

export const MIRY = {
  padX: 4.6,
  padY: 4.4,
  wordmark: 2.4,
  kicker: 0.95,
  kickerTracking: 0.26,
  headline: 5.4,
  headlineDlouhy: 4.8,
  /** Od kolika znaků headlinu (s akcentem) se písmo zmenší. */
  dlouhy: 42,
  tema: 1.2,
  /** Kaligrafický akcent vůči základnímu písmu headlinu. */
  akcent: 0.68,
  radek: 1.08,
  pivot: 1.4,
  adresa: 1.9,
  mezeraKicker: 1.5,
  mezeraPivot: 2.2,
  sirkaTextu: 52,
  /** Citace hosta pod pivotem: text Fraunces kurzívou, za ním drobně jméno (Bricolage, zlatě). */
  citace: 1.2,
  citaceKdo: 0.95,
  citaceAlfa: 0.85,
  mezeraCitace: 1.5,
  /** Nejvyšší šířka řádku citace (od levého okraje textu), ať nesáhne na velké Š vpravo. */
  sirkaCitace: 62,
  /** Velké dekorativní Š vpravo (tón v tónu, ořízlé pravou hranou). */
  s: 62,
  sOpacita: 0.5,
} as const;

/* Obsah QR a texty skrytého panelu: sdílí PDF (pdf.ts) i náhled rubu na webu (Karta.tsx). */
export const QR_ZAKLAD = "https://www.forendors.cz/darovat-predplatne?code=";
export const QR_BEZ_KODU = "https://simrani.cz/poukaz/mam";
export const obsahQr = (kod: string) => (kod ? QR_ZAKLAD + encodeURIComponent(kod) : QR_BEZ_KODU);
export const krokySkryte = (kod: string) => [
  kod
    ? "Naskenuj QR, kód se vyplní sám. Nebo otevři forendors.cz/mamkod."
    : "Naskenuj QR, ukáže ti, jak kód uplatnit. Nebo otevři forendors.cz/mamkod.",
  "Přihlas se na Forendors a kód odešli.",
  "Pusť si první díl a začni u svého tématu.",
];
export const POZNAMKY_KODU = ["Kód nemá datum spotřeby.", "Běžící předplatné prodlouží."];
