// Úsporné varianty těžkých fotek (8. 12. 2026): homepage hero, portrét v sekci O Markétě, avatar u článků Abecedy
// a zrno na kartách dárkového předplatného. Zdroje v public/ zůstávají (PNG zrna dál bere generátor PDF).
//   node scripts/optimalizace-fotek.mjs
// Kvalita: AVIF 66 bez podvzorkování barev (4:4:4), WebP 82, JPEG 84 jako záloha. Nic se nezvětšuje nad zdroj.
import sharp from "sharp";
import { mkdirSync, statSync } from "node:fs";

const P = new URL("../public/", import.meta.url).pathname;
const kB = (f) => `${Math.round(statSync(f).size / 1024)} kB`;
const FORMATY = [
  ["avif", (s) => s.avif({ quality: 66, effort: 9, chromaSubsampling: "4:4:4" })],
  ["webp", (s) => s.webp({ quality: 82, effort: 6 })],
  ["jpg", (s) => s.jpeg({ quality: 84, mozjpeg: true, progressive: true })],
];
async function sada(zdroj, cil, jmeno, sirky, uprava = (s) => s) {
  mkdirSync(P + cil, { recursive: true });
  for (const w of sirky) for (const [pripona, kodek] of FORMATY) {
    const f = `${P}${cil}/${jmeno}-${w}.${pripona}`;
    await kodek(uprava(sharp(P + zdroj)).flatten({ background: "#1A0A14" }).resize({ width: w, kernel: "lanczos3", withoutEnlargement: true })).toFile(f);
    console.log(`${cil}/${jmeno}-${w}.${pripona}`.padEnd(46), kB(f));
  }
}

// 1) Homepage hero 2720 × 1792. Telefon do 480 px vidí jen střed (box 130,3 % × 824 px s object-cover),
//    proto vlastní výřez: prostřední polovina šířky, celá výška. Stejné CSS, stejný obraz, čtvrtina dat.
await sada("marketa-simrani.png", "hero-home", "marketa", [1280, 1920, 2720]);
await sada("marketa-simrani.png", "hero-home", "marketa-mobil", [1020, 1360], (s) => s.extract({ left: 680, top: 0, width: 1360, height: 1792 }));

// 2) Portrét v sekci O Markétě (933 × 845, bez průhlednosti).
await sada("market-foto/marketa-faberova-simrani.png", "market-foto", "marketa-faberova-simrani", [600, 933]);

// 3) Avatar autorky u článků Abecedy: na stránce 44 px, soubor 176 px (retina 3× s rezervou), průhlednost zůstává.
{
  const f = `${P}market-foto/marketa-usmev-176.webp`;
  await sharp(P + "market-foto/market-velkyusmev-square.png").resize({ width: 176, height: 176, fit: "cover", kernel: "lanczos3" }).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toFile(f);
  console.log("market-foto/marketa-usmev-176.webp".padEnd(46), kB(f));
}

// 4) Zrno na kartách: bílá s šumem v průhlednosti. Poloviční rozměr stačí i pro lupu, průhlednost bezztrátově.
{
  const f = `${P}poukaz/zrno-svetle.webp`;
  await sharp(P + "poukaz/zrno-svetle.png").resize({ width: 1240, kernel: "lanczos3" }).webp({ quality: 60, alphaQuality: Number(process.env.ZRNO_ALFA ?? 100), effort: 6 }).toFile(f);
  console.log("poukaz/zrno-svetle.webp".padEnd(46), kB(f));
}
