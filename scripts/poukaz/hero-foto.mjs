// Fotka heroa /poukaz (rám 50-5 a 50-4 v pen.dev, Jakub 6. 12. 2026) z 4K zdroje do responzivních variant.
// Desktop a tablet: celý záběr 16:9. Telefon: výřez na výšku podle rámu 50-4 (x 42,9 až 81,0 % šířky, celá výška),
// ať telefon nestahuje dvě třetiny obrazu, které stejně nevidí. AVIF, WebP a JPEG jako záloha.
//   node scripts/poukaz/hero-foto.mjs <zdroj-3840x2160.png>
import sharp from "sharp";
import { mkdirSync, statSync } from "node:fs";

const zdroj = process.argv[2];
if (!zdroj) throw new Error("chybí cesta ke zdroji");
const CIL = new URL("../../public/poukaz/hero/", import.meta.url).pathname;
mkdirSync(CIL, { recursive: true });

const meta = await sharp(zdroj).metadata();
if (meta.width !== 3840 || meta.height !== 2160) throw new Error(`zdroj má ${meta.width}×${meta.height}, čekám 3840×2160`);
const vyrez = { left: Math.round(0.42857 * 3840), top: 0, width: Math.round((0.81018 - 0.42857) * 3840), height: 2160 };

const sady = [
  { jmeno: "foto", sirky: [960, 1440, 1920, 2560, 3840], uprava: (s) => s, avif: { quality: 62, effort: 6, chromaSubsampling: "4:2:0" } },
  // Telefon (8. 12. 2026): vyšší kvalita a barvy bez podvzorkování, ať je text na kartě a stuha ostrá i na displeji 3×.
  // 1440 px vyjde na 122 kB místo 75 kB, věrnost vůči zdroji 38,9 dB místo 38,0 dB.
  { jmeno: "foto-mobil", sirky: [480, 720, 1080, 1440], uprava: (s) => s.extract(vyrez), avif: { quality: 66, effort: 9, chromaSubsampling: "4:4:4" } },
];
const formaty = [
  ["avif", (s, sada) => s.avif(sada.avif)],
  ["webp", (s) => s.webp({ quality: 76, effort: 6 })],
  ["jpg", (s) => s.jpeg({ quality: 80, mozjpeg: true, progressive: true })],
];

for (const sada of sady) {
  const { jmeno, sirky, uprava } = sada;
  for (const w of sirky) {
    for (const [pripona, kodek] of formaty) {
      const soubor = `${CIL}${jmeno}-${w}.${pripona}`;
      await kodek(uprava(sharp(zdroj)).resize({ width: w, kernel: "lanczos3" }), sada).withMetadata({}).toFile(soubor);
      console.log(`${jmeno}-${w}.${pripona}`.padEnd(24), `${Math.round(statSync(soubor).size / 1024)} kB`);
    }
  }
}
console.log("výřez telefonu", vyrez);
