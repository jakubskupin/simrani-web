/* Hero /poukaz s fotkou místo smyčky (rámy 50-5 desktop a 50-4 telefon v pen.dev, Jakub 6. 12. 2026).
   Fotka leží pod hlavičkou i heroem. Od xl vyplní celou první obrazovku (cover, karta vpravo, text vlevo v tmavé
   části fotky); pod xl je to pás nahoře přes celou šířku a text heroa leží pod ním a přes jeho rozplynutý spodek.
   Telefon stahuje vlastní výřez na výšku (scripts/poukaz/hero-foto.mjs), tablet a desktop celý záběr 16:9.
   Ztmavení jsou přechody do barvy stránky, ať fotka nikde nekončí hranou. Je to obrázek LCP: eager a fetchPriority high. */

import { HeroVideo } from "./HeroPrehravani";

const CESTA = "/poukaz/hero/";
const SIRKY = [960, 1440, 1920, 2560, 3840];
const SIRKY_MOBIL = [480, 720, 1080, 1440];
const TELEFON = "(max-width: 639px)";

const sada = (jmeno: string, sirky: number[], pripona: string) => sirky.map((w) => `${CESTA}${jmeno}-${w}.${pripona} ${w}w`).join(", ");

const STYL = `
/* Smyčka po kliknutí na play (HeroPrehravani): telefon 4:3 mezi logem a nadpisem s rozplynutím, od 640 px přes celou plochu jako fotka. */
.hero-foto img { transition: opacity .5s ease; }
.hero-video { position: absolute; left: 0; width: 100%; height: 75vw; top: calc((min(147vw, 68svh) - 75vw) / 2 - 20px); object-fit: cover; opacity: 0; transition: opacity .5s ease;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 16%, #000 72%, transparent 100%); mask-image: linear-gradient(to bottom, transparent 0, #000 16%, #000 72%, transparent 100%); }
[data-stav="hraje"] .hero-video, [data-stav="pauza"] .hero-video, [data-stav="dozniva"] .hero-video { opacity: 1; }
[data-stav="hraje"] .hero-foto img, [data-stav="pauza"] .hero-foto img, [data-stav="dozniva"] .hero-foto img { opacity: 0; }
@media (min-width: 640px) { .hero-video { top: 0; height: 100%; object-position: 75% 50%; -webkit-mask-image: none; mask-image: none; } }
@media (min-width: 1280px) { .hero-video { width: max(100%, calc(113.6% - 23px)); max-width: none; object-position: 25% 50%; } }
.hero-foto { height: min(147vw, 68svh); }
.hero-foto img { object-position: 47% 47%; }
.hero-foto-tma {
  background:
    linear-gradient(to bottom, rgba(26,10,20,0.8) 0, rgba(26,10,20,0) 20%),
    linear-gradient(to top, #1A0A14 0, rgba(26,10,20,0) 35%);
}
@media (min-width: 640px) {
  .hero-foto img { object-position: 89% 47%; }
}
/* Od xl fotka vyplní celou šířku a na širších oknech se přiblíží: šířka obrázku roste o 1,136 × okno − 23 px,
   takže levý okraj karty (44 % šířky obrázku) zůstává vždy 60 px za koncem textového sloupce (max 1180 px na středu).
   Posun fotky doprava nechával vlevo pruh holé barvy stránky (Jakub 6. 12. večer: „proč je vlevo tmavý pruh“). */
@media (min-width: 1280px) {
  .hero-foto { height: auto; bottom: 0; }
  .hero-foto img { width: max(100%, calc(113.6% - 23px)); max-width: none; right: auto; object-position: 25% 50%; }
  .hero-foto-tma {
    background:
      linear-gradient(to right, rgba(26,10,20,0.9) 0, rgba(26,10,20,0) 55%),
      linear-gradient(to bottom, rgba(26,10,20,0.7) 0, rgba(26,10,20,0) 16%),
      linear-gradient(to top, #1A0A14 0, rgba(26,10,20,0) 14%);
  }
}`;

export function HeroFoto() {
  return (
    <div aria-hidden className="hero-foto pointer-events-none absolute inset-x-0 top-0 overflow-hidden">
      <style>{STYL}</style>
      <picture>
        <source media={TELEFON} type="image/avif" srcSet={sada("foto-mobil", SIRKY_MOBIL, "avif")} sizes="100vw" />
        <source media={TELEFON} type="image/webp" srcSet={sada("foto-mobil", SIRKY_MOBIL, "webp")} sizes="100vw" />
        <source media={TELEFON} srcSet={sada("foto-mobil", SIRKY_MOBIL, "jpg")} sizes="100vw" />
        <source type="image/avif" srcSet={sada("foto", SIRKY, "avif")} sizes="(min-width: 1280px) max(113.6vw, 177.8vh), max(100vw, 121vh)" />
        <source type="image/webp" srcSet={sada("foto", SIRKY, "webp")} sizes="(min-width: 1280px) max(113.6vw, 177.8vh), max(100vw, 121vh)" />
        <img
          src={`${CESTA}foto-1920.jpg`}
          srcSet={sada("foto", SIRKY, "jpg")}
          sizes="(min-width: 1280px) max(113.6vw, 177.8vh), max(100vw, 121vh)"
          alt=""
          width={3840}
          height={2160}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </picture>
      <HeroVideo />
      <div className="hero-foto-tma absolute inset-0" />
    </div>
  );
}
