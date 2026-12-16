#!/usr/bin/env node
/* Sběrač kalendáře akcí: projde zdroje ze zdroje.mjs a zapíše src/data/akce.json.

   node scripts/akce/sber.mjs             načte zdroje; soubor přepíše jen při změně obsahu
   node scripts/akce/sber.mjs --nanecisto nic nezapíše, jen vypíše, co by se změnilo
   AKCE_ROZBIT=tartaros node scripts/akce/sber.mjs --nanecisto   zkouška výpadku (víc zdrojů čárkou, vse = všechny)

   Pojistky: zdroj, který spadne nebo najednou nevrátí nic, si nechá poslední známé budoucí akce,
   dostane stav „chyba“ a datum vypadekOd; další běh to zkusí znovu. Výpadek cizího webu je běžná věc, ne chyba
   sběrače, běh proto končí v pořádku a výpadek je jen v přehledu běhu. Chybou skončí, až když se nenačte
   ani jeden zdroj (pak je rozbitý sběrač nebo síť) a soubor zůstane, jak byl.
   Proběhlé akce se drží do začátku minulého měsíce, aby šlo listovat zpět. */

import { readFileSync, writeFileSync, appendFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ZDROJE, SALY, LEKTORI, druh, mestoZNazvu, temata } from "./zdroje.mjs";
import { dnesPraha, posunDne, praha } from "./nastroje.mjs";

const SOUBOR = fileURLToPath(new URL("../../src/data/akce.json", import.meta.url));
const args = new Set(process.argv.slice(2));
const stare = existsSync(SOUBOR) ? JSON.parse(readFileSync(SOUBOR, "utf8")) : { zdroje: [], akce: [] };

const rozbit = (process.env.AKCE_ROZBIT ?? "").split(",");

const dnes = dnesPraha();
const odDne = `${dnes.slice(0, 7)}-01`; // od začátku běžícího měsíce, ať je vidět i to, co už proběhlo
const doDne = posunDne(dnes, 365);
const drzetOd = posunDne(odDne, -1).slice(0, 7) + "-01"; // proběhlé akce držíme od začátku minulého měsíce

const OBSAZENO = /\s*\((?:sold out|pln[ěe] obsazen[ýáé]|obsazeno|vyprod[áa]no|waiting list|n[áa]hradn[íi]ci)\)\s*/i;
const klicDne = (a) => `${a.od.slice(0, 10)}|${a.nazev.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()}`;
const cisti = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== "" && v !== false && !(Array.isArray(v) && !v.length)));

function uprav(zdroj, a) {
  let nazev = a.nazev.replace(/\s+/g, " ").trim();
  // NÁZEV VELKÝMI → Název velkými (zkratky zůstanou)
  const pismena = nazev.replace(/[^\p{L}]/gu, "");
  if (pismena.length > 6 && pismena.replace(/[^\p{Lu}]/gu, "").length / pismena.length > 0.7)
    nazev = (nazev[0] + nazev.slice(1).toLowerCase()).replace(/\b(bdsm|enm|lgbtq?|ws|akd)\b/g, (z) => z.toUpperCase()).replace(/\bd\/s\b/g, "D/s");
  const obsazeno = a.obsazeno || OBSAZENO.test(nazev);
  nazev = nazev.replace(OBSAZENO, " ").trim();
  let konec = a.do && a.do > a.od ? a.do : undefined;
  let pozn = a.pozn;
  if (konec && konec.slice(0, 10) > posunDne(a.od.slice(0, 10), 6)) {
    pozn ??= `dlouhodobý kurz, do ${+konec.slice(8, 10)}. ${+konec.slice(5, 7)}. ${konec.slice(0, 4)}`;
    konec = undefined;
  }
  return cisti({
    id: `${zdroj.id}:${a.klic}`,
    zdroj: zdroj.id,
    nazev,
    podtitul: a.podtitul,
    od: a.od,
    do: konec,
    cely: a.cely,
    misto: a.misto,
    mesto: a.mesto ?? mestoZNazvu(nazev) ?? zdroj.mesto,
    url: a.url ?? zdroj.web,
    typ: a.typ ?? druh(`${nazev} ${a.podtitul ?? ""} ${a.pozn ?? ""}`, zdroj.typ),
    temata: temata(zdroj, `${nazev} ${a.podtitul ?? ""}`),
    cena: a.cena,
    stitky: a.stitky,
    obsazeno,
    pozn,
  });
}

const konecDne = (a) => (a.do ?? a.od).slice(0, 10);
const probehla = (a) => konecDne(a) < dnes;

const vysledky = await Promise.all(
  ZDROJE.map(async (zdroj) => {
    const minule = stare.akce.filter((a) => a.zdroj === zdroj.id && !probehla(a));
    if (zdroj.pozastaveno) return { zdroj, akce: minule, stav: "pozastaveno", chyba: zdroj.pozastaveno };
    try {
      if (rozbit.includes(zdroj.id) || rozbit.includes("vse")) throw new Error("zkouška výpadku (AKCE_ROZBIT)");
      const akce = (await zdroj.nacti({ dnes, odDne, doDne })).filter((a) => a.nazev && a.od).map((a) => uprav(zdroj, a)).filter((a) => konecDne(a) >= odDne && a.od.slice(0, 10) <= doDne);
      const budouci = akce.filter((a) => !probehla(a));
      if (!budouci.length && minule.length >= 5) throw new Error(`zdroj nevrátil žádnou budoucí akci, minule jich měl ${minule.length}`);
      return { zdroj, akce, stav: budouci.length ? "ok" : "prazdno" };
    } catch (e) {
      const vypadekOd = stare.zdroje.find((z) => z.id === zdroj.id)?.vypadekOd ?? dnes;
      return { zdroj, akce: minule, stav: "chyba", chyba: String(e.message ?? e).slice(0, 200), vypadekOd };
    }
  }),
);

if (vysledky.every((v) => v.stav === "chyba" || v.stav === "pozastaveno")) {
  for (const v of vysledky) console.error(`✗ ${v.zdroj.nazev}: ${v.chyba}`);
  console.error("\nNenačetl se ani jeden zdroj, soubor nechávám, jak byl.");
  process.exit(1);
}

// Sloučení: čerstvé akce + proběhlé z minula, které zdroje už neukazují.
const podleId = new Map();
for (const a of stare.akce) if (probehla(a) && a.od.slice(0, 10) >= drzetOd && ZDROJE.some((z) => z.id === a.zdroj)) podleId.set(a.id, a);
for (const v of vysledky) for (const a of v.akce) podleId.set(a.id, a);
let akce = [...podleId.values()];
// Akce převzaté z minula (proběhlé, pozastavený nebo spadlý zdroj) mohly vzniknout před zavedením témat.
for (const a of akce) a.temata ??= temata(ZDROJE.find((z) => z.id === a.zdroj), `${a.nazev} ${a.podtitul ?? ""}`);

// Stejná akce ve dvou zdrojích: platí záznam lektora, od sálu si vezme místo konání.
// Shodu bereme jen z názvu (jméno lektora, nebo stejný začátek názvu); blízký čas sám nestačí.
const jmenoSalu = Object.fromEntries(ZDROJE.map((z) => [z.id, z.nazev]));
const holy = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
akce = akce.filter((s) => {
  if (!SALY.includes(s.zdroj)) return true;
  const dvojnik = akce.find((l) => {
    const lektor = LEKTORI.find(([id]) => id === l.zdroj);
    if (!lektor || l.od.slice(0, 10) !== s.od.slice(0, 10)) return false;
    const [a, b] = [holy(s.nazev), holy(l.nazev)];
    return lektor[1].test(s.nazev) || (Math.min(a.length, b.length) >= 12 && (a.startsWith(b.slice(0, 15)) || b.startsWith(a.slice(0, 15))));
  });
  if (dvojnik && !dvojnik.misto) dvojnik.misto = jmenoSalu[s.zdroj];
  return !dvojnik;
});
const videne = new Set();
akce = akce
  .sort((a, b) => a.od.localeCompare(b.od) || ZDROJE.findIndex((z) => z.id === a.zdroj) - ZDROJE.findIndex((z) => z.id === b.zdroj) || a.nazev.localeCompare(b.nazev, "cs"))
  .filter((a) => (videne.has(klicDne(a)) ? false : videne.add(klicDne(a))));

const zdroje = vysledky.map(({ zdroj, stav, chyba, vypadekOd }) =>
  cisti({ id: zdroj.id, nazev: zdroj.nazev, web: zdroj.web, host: zdroj.host, misto: zdroj.misto, stav, chyba, vypadekOd, pocet: akce.filter((a) => a.zdroj === zdroj.id && !probehla(a)).length }),
);

// Zpráva o běhu.
const radky = zdroje.map((z) => `| ${z.stav === "chyba" ? "✗" : z.stav === "prazdno" ? "–" : z.stav === "pozastaveno" ? "‖" : "✓"} | ${z.nazev} | ${z.pocet} | ${z.vypadekOd ? `od ${z.vypadekOd}: ` : ""}${z.chyba ?? ""} |`);
const stareId = new Set(stare.akce.map((a) => a.id));
const noveId = new Set(akce.map((a) => a.id));
const pribylo = akce.filter((a) => !stareId.has(a.id));
const ubylo = stare.akce.filter((a) => !noveId.has(a.id) && !probehla(a));
const zprava = [
  `## Kalendář akcí ${dnes}`,
  "",
  "| | zdroj | budoucích akcí | poznámka |",
  "|---|---|---|---|",
  ...radky,
  "",
  `Celkem ${akce.filter((a) => !probehla(a)).length} budoucích akcí. Přibylo ${pribylo.length}, ubylo ${ubylo.length}.`,
  ...pribylo.slice(0, 40).map((a) => `- nově: ${a.od.slice(0, 10)} ${a.nazev} (${a.zdroj})`),
  ...ubylo.slice(0, 40).map((a) => `- pryč: ${a.od.slice(0, 10)} ${a.nazev} (${a.zdroj})`),
].join("\n");
console.log(zprava);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, zprava + "\n");

const obsah = (d) => JSON.stringify({ zdroje: d.zdroje, akce: d.akce });
if (obsah({ zdroje, akce }) === obsah(stare)) {
  console.log("\nBeze změny, soubor nechávám.");
} else if (args.has("--nanecisto")) {
  console.log("\nNanečisto: změny nezapisuji.");
} else {
  writeFileSync(SOUBOR, JSON.stringify({ aktualizovano: `${praha(new Date())}`, zdroje, akce }, null, 1) + "\n");
  console.log(`\nZapsáno: ${SOUBOR}`);
}
