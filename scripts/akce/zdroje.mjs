/* Zdroje kalendáře akcí: odkud a jak se čtou. Každý zdroj vrací pole akcí
   { klic, nazev, od, do?, cely?, misto?, mesto?, url?, cena?, stitky?, podtitul?, obsazeno?, pozn?, typ? }.
   Čteme jen to, co pořadatel sám zveřejňuje bez přihlášení: název, termín, místo a odkaz. Popisy nepřebíráme.

   Nový zdroj = nová položka v ZDROJE s funkcí nacti(). Když web pořadatele změní stavbu, nacti() musí
   vyhodit chybu (ne vrátit prázdné pole), aby sběrač nechal poslední známé akce a ohlásil to. */

import { stahni, text, entity, datumCz, datumSlovy, cas, parseIcs, rozvinIcs, posunDne, rozdilMinut } from "./nastroje.mjs";

const cena = (s) => {
  const m = text(s).match(/(\d[\d  ]*)(?:[,.]\d{2})?\s*(Kč|CZK|€|EUR)/i);
  return m ? `${m[1].replace(/[  ]/g, "")} ${/k|c/i.test(m[2][0]) ? "Kč" : "€"}` : undefined;
};
const mestoZ = (s) => (/^praha/i.test(s.trim()) ? "Praha" : s.trim());

/* ── Subspace studio: WordPress s Event Espresso, veřejné REST API ── */
async function subspace({ odDne }) {
  const q = `where[Datetime.DTT_EVT_end][]=>&where[Datetime.DTT_EVT_end][]=${odDne}T00:00:00&include=Datetime.*&limit=200`;
  const data = await stahni(`https://subspacestudio.cz/wp-json/ee/v4.8.36/events?${q}`, { json: true, timeout: 60000 });
  if (!Array.isArray(data)) throw new Error("API nevrátilo seznam akcí");
  const ven = [];
  for (const e of data) {
    const stav = e.status?.raw;
    if (stav && !["publish", "sold_out"].includes(stav)) continue;
    const terminy = (e.datetimes ?? [])
      .filter((d) => !d.DTT_deleted && d.DTT_EVT_start && d.DTT_EVT_end.slice(0, 10) >= odDne)
      .map((d) => ({ id: d.DTT_ID, od: d.DTT_EVT_start.slice(0, 16), do: d.DTT_EVT_end.slice(0, 16), jmeno: (d.DTT_name ?? "").trim(), plno: d.DTT_reg_limit > 0 && d.DTT_sold >= d.DTT_reg_limit }))
      .sort((a, b) => a.od.localeCompare(b.od));
    if (!terminy.length) continue;
    const dlouhy = (t) => t.do.slice(0, 10) > posunDne(t.od.slice(0, 10), 6);
    const kratke = terminy.filter((t) => !dlouhy(t));
    const slug = e.EVT_slug ?? "";
    const typ = /shibari-night|prednask/.test(slug) ? "scena" : /psf|festival/.test(slug) ? "festival" : /rope-jam/.test(slug) ? "sraz" : undefined;
    const zaklad = { nazev: entity(e.EVT_name), url: e.link, misto: "Subspace studio", typ, obsazeno: stav === "sold_out" || undefined };
    if (/^s[ée]rie\b/i.test(zaklad.nazev) && kratke.length >= 3) {
      // Uzavřená série: přihlašuje se na celou, proto jen první večer.
      const t = kratke[0];
      ven.push({ ...zaklad, klic: `${e.EVT_ID}`, od: t.od, do: t.do, pozn: `série, ${kratke.length} setkání`, obsazeno: zaklad.obsazeno || t.plno || undefined });
    } else if (kratke.length) {
      for (const t of kratke) {
        const podtitul = t.jmeno && !/^workshop$/i.test(t.jmeno) && kratke.length > 1 ? t.jmeno.replace(/\s*-\s*\d{1,2}\.\s*\d{1,2}\.\s*\d{4}$/, "") : undefined;
        ven.push({ ...zaklad, klic: `${e.EVT_ID}-${t.id}`, od: t.od, do: t.do, podtitul, obsazeno: zaklad.obsazeno || t.plno || undefined });
      }
    } else {
      // Jen dlouhé rozpětí (akademie na několik měsíců): ukážeme začátek.
      ven.push({ ...zaklad, klic: `${e.EVT_ID}`, od: terminy[0].od, do: terminy[0].do });
    }
  }
  return ven;
}

/* ── Alive Kinbaku Dojo: dva prameny. Stránka /akce nese vypsané akce s vlastní adresou a cenou,
      veřejný Google kalendář (ICS) drží časy všeho včetně pravidelných jamů. V kalendáři je i obsazenost
      sálu (pronájmy, soukromé akce), tu vynecháváme. Kde se oba prameny sejdou, platí vypsaná akce. ── */
const AKD_SOUKROME = /obsazeno|soukrom|pron[aá]j[eií]m|narozk|dovolen|pr[aá]zdnin|zav[rř]eno|\?\s*$/i;
async function akdVypsane({ odDne }) {
  const html = entity(await stahni("https://alivedojo.cz/akce"));
  const ven = [];
  for (const kus of html.split('"type":[0,"blog"]').slice(1)) {
    const k = kus.split('"type":[0,')[0];
    const pole = (jmeno) => k.match(new RegExp(`"${jmeno}":\\[0,"((?:[^"\\\\]|\\\\.)*)"`))?.[1]?.replace(/\\(.)/g, "$1");
    const slug = pole("slug");
    const popis = k.match(/"description":\[0,"((?:[^"\\]|\\.)*)"/)?.[1] ?? "";
    const nazev = k.match(/"meta":\[0,\{"title":\[0,"((?:[^"\\]|\\.)*)"/)?.[1]?.replace(/\\(.)/g, "$1");
    if (!slug || !nazev || /"isDraft":\[0,true\]/.test(k)) continue;
    const obal = pole("coverImagePath")?.match(/^(\d{4})_(\d{2})_(\d{2})_/);
    const slovy = datumSlovy(popis);
    let d = null;
    if (slovy?.rok) d = `${slovy.rok}-${String(slovy.mesic).padStart(2, "0")}-${String(slovy.den).padStart(2, "0")}`;
    else if (obal && (!slovy || (+obal[2] === slovy.mesic && +obal[3] === slovy.den))) d = `${obal[1]}-${obal[2]}-${obal[3]}`;
    else if (slovy) {
      const letos = `${odDne.slice(0, 4)}-${String(slovy.mesic).padStart(2, "0")}-${String(slovy.den).padStart(2, "0")}`;
      d = letos >= odDne ? letos : `${+odDne.slice(0, 4) + 1}${letos.slice(4)}`;
    }
    if (!d) continue;
    const c = popis.match(/(\d{1,2}[:.]\d{2})\s*[-–]\s*(\d{1,2}[:.]\d{2})/);
    const [c1, c2] = c ? [cas(c[1]), cas(c[2])] : [];
    ven.push({ klic: slug, nazev: nazev.trim(), od: `${d}T${c1 ?? "00:00"}`, do: c2 ? `${c2 < c1 ? posunDne(d, 1) : d}T${c2}` : undefined, cely: !c1 || undefined, misto: "Alive Kinbaku Dojo", url: `https://alivedojo.cz/${slug}`, cena: cena(popis) });
  }
  return ven;
}
async function akd({ dnes, odDne, doDne }) {
  const ics = await stahni("https://calendar.google.com/calendar/ical/alivekinbakudojo%40gmail.com/public/basic.ics", { timeout: 60000 });
  if (!ics.includes("BEGIN:VCALENDAR")) throw new Error("místo kalendáře přišlo něco jiného");
  const { vyskyty, neumim } = rozvinIcs(parseIcs(ics), odDne, doDne, posunDne(dnes, 90));
  const verejne = neumim.filter((n) => !AKD_SOUKROME.test(n));
  if (verejne.length) console.warn(`  akd: opakování, které neumím rozvinout: ${verejne.join("; ")}`);
  // Bez stránky /akce by tytéž akce dostaly jiný název i odkaz z kalendáře a druhý den se přehodily zpátky.
  // Když nejde přečíst, ať spadne celý zdroj: sběrač nechá poslední známý stav.
  const vypsane = await akdVypsane({ odDne });
  if (!vypsane.length) throw new Error("na stránce /akce jsem nenašel žádnou vypsanou akci");
  const zKalendare = vyskyty
    .filter((v) => !AKD_SOUKROME.test(v.nazev))
    // Uzavřené série a kurzy: jen první setkání, pokračování se nedá navštívit samostatně.
    .filter((v) => !(v.poradi > 1 && /s[ée]rie|kurz/i.test(v.nazev)) && !/bound bodies architect.*\bC[2-9]\b/i.test(v.nazev))
    // Stejný den a začátek do hodiny od vypsané akce = tatáž akce.
    .filter((v) => !vypsane.some((a) => a.od.slice(0, 10) === v.od.slice(0, 10) && (a.cely || Math.abs(rozdilMinut(a.od, v.od)) <= 60)))
    .map((v) => ({
      klic: `${v.uid}-${v.od.slice(0, 10)}`,
      nazev: v.nazev,
      od: v.od,
      do: v.do,
      cely: v.celodenni || undefined,
      misto: "Alive Kinbaku Dojo",
      url: "https://alivedojo.cz/akce",
      pozn: v.poradi === 1 && v.pocet ? `série, ${v.pocet} setkání` : /bound bodies architect.*\bC1\b/i.test(v.nazev) ? "začátek kurzu" : undefined,
    }));
  return [...vypsane, ...zKalendare];
}

/* ── Diana Vera: WordPress s The Events Calendar, veřejné REST API ── */
async function dianavera({ odDne }) {
  const ven = [];
  let url = `https://dianavera.com/wp-json/tribe/events/v1/events?per_page=50&start_date=${odDne}`;
  for (let i = 0; url && i < 5; i++) {
    const data = await stahni(url, { json: true });
    if (!Array.isArray(data.events)) throw new Error("API nevrátilo seznam akcí");
    for (const e of data.events) {
      const nazev = entity(e.title).replace(/^\s*\d{1,2}\.\s*\d{1,2}\.(?:\s*\d{4})?\s*(?:\d{1,2}(?:[:.]\d{2})?\s*[-–]\s*\d{1,2}(?:[:.]\d{2})?\s*)?[:–-]?\s*/, "");
      const v = e.venue && !Array.isArray(e.venue) ? e.venue : null;
      ven.push({
        klic: `${e.id}`,
        nazev,
        od: e.start_date.replace(" ", "T").slice(0, 16),
        do: e.end_date.replace(" ", "T").slice(0, 16),
        cely: e.all_day || undefined,
        misto: v?.venue ? entity(v.venue) : undefined,
        mesto: v?.city ? entity(v.city) : undefined,
        url: e.url,
        cena: cena(e.cost ?? ""),
        stitky: (e.categories ?? []).map((c) => entity(c.name)),
      });
    }
    url = data.next_rest_url;
  }
  return ven;
}

/* ── Ardent: ručně psaný seznam na stránce Kalendář akcí ── */
async function ardent() {
  const html = await stahni("https://www.ardentshibari.com/kalendar-akci/");
  const obsah = html.split(/class="[^"]*entry-content[^"]*"\s*>/)[1]?.split(/<!--\s*\.entry-content\s*-->|<\/article>/)[0];
  if (obsah == null) throw new Error("obsah stránky Kalendář akcí nenalezen");
  const ven = [];
  for (const blok of obsah.split(/(?:<br\s*\/?>\s*){2,}|<\/p>/)) {
    const radky = blok.split(/<br\s*\/?>/);
    const i = radky.findIndex((r) => datumCz(text(r)));
    if (i < 1) continue;
    const hlava = radky.slice(0, i).join(" ");
    const tucne = [...hlava.matchAll(/<strong>([\s\S]*?)<\/strong>/g)].map((m) => text(m[1])).filter(Boolean);
    const nazev = tucne.length ? tucne.join(" ") : text(hlava);
    const druh = text(hlava.slice(hlava.lastIndexOf("</strong>") + 9)).replace(/^[–—-]\s*/, "");
    const [, ...kde] = text(radky[i]).replace(/(\d{4})\s*,/, "$1|").split("|");
    const casti = (kde[0] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const od = datumCz(text(radky[i]));
    ven.push({
      klic: `${od}-${nazev}`,
      nazev,
      podtitul: tucne.length && druh ? druh : undefined,
      od: `${od}T00:00`,
      cely: true,
      misto: casti.length > 1 ? casti.slice(0, -1).join(", ") : undefined,
      mesto: casti.at(-1),
      url: blok.match(/href="([^"]+)"/)?.[1] ?? "https://www.ardentshibari.com/kalendar-akci/",
    });
  }
  return ven;
}

/* ── BDSM klub: akce jsou vepsané do kalendáře ve stránce. Bereme jen skupinu „Srazy“
      (pronájmy a soukromé akce ne). Adresu klub nezveřejňuje a prosí, aby ji nikdo neuváděl. ── */
async function bdsmklub() {
  const html = await stahni("https://www.bdsmklub.cz/");
  if (!html.includes("eventSources")) throw new Error("kalendář ve stránce nenalezen");
  const srazy = html.split(/\{\s*\/\/\s*Srazy\s*\n/)[1]?.split(/\n\{\s*\n?\s*\/\//)[0];
  if (srazy == null) throw new Error("skupina Srazy v kalendáři nenalezena");
  const ven = [];
  const re = /title\s*:\s*'((?:[^'\\]|\\.)*)'\s*,\s*start\s*:\s*'([^']*)'(?:\s*,\s*end\s*:\s*'([^']*)')?(?:\s*,\s*url\s*:\s*'([^']*)')?/g;
  for (const [, nazev, od, konec, odkaz] of srazy.matchAll(re)) {
    if (od > "2100") continue; // technická zarážka kalendáře
    ven.push({
      klic: odkaz?.match(/event=(\d+)/)?.[1] ?? `${od}-${nazev}`,
      nazev: entity(nazev.replace(/\\(.)/g, "$1")),
      od: od.slice(0, 16),
      do: konec ? konec.slice(0, 16) : undefined,
      misto: "Ateliér BDSM klubu",
      url: odkaz ? new URL(odkaz, "https://www.bdsmklub.cz/").href : "https://www.bdsmklub.cz/",
    });
  }
  return ven;
}

/* ── Tartaros: WordPress s Events Manager, výpis na stránce /akce/ (ICS vrací jen 50 nejstarších) ── */
async function tartaros() {
  const ven = [];
  for (let strana = 1; strana <= 4; strana++) {
    const html = await stahni(`https://tartarosclub.cz/akce/${strana > 1 ? `?pno=${strana}` : ""}`);
    if (!/em-events-list|em-event\b/.test(html)) {
      if (strana === 1) throw new Error("výpis akcí nenalezen");
      break;
    }
    const kusy = html.split(/<div class="em-event em-item[^"]*"/).slice(1);
    for (const k of kusy) {
      const url = k.match(/data-href="([^"]+)"/)?.[1];
      const nazev = text(k.match(/em-item-title[^>]*>([\s\S]*?)<\/h3>/)?.[1]);
      const pole = (trida) => text(k.match(new RegExp(`${trida}[^>]*>([\\s\\S]*?)</div>`))?.[1]);
      const [d1, d2] = pole("em-event-date").split(/\s+-\s+/).map(datumCz);
      const [c1, c2] = pole("em-event-time").split(/\s+-\s+/).map(cas);
      if (!nazev || !d1) continue;
      const konecDne = d2 ?? (c1 && c2 && c2 < c1 ? posunDne(d1, 1) : d1);
      ven.push({
        klic: url ?? `${d1}-${nazev}`,
        nazev,
        od: `${d1}T${c1 ?? "00:00"}`,
        do: c2 ? `${konecDne}T${c2}` : undefined,
        cely: !c1 || undefined,
        misto: pole("em-event-location") || "Tartaros Club",
        url: url ?? "https://tartarosclub.cz/akce/",
        cena: cena(pole("em-event-prices")),
      });
    }
    if (!new RegExp(`[?&]pno=${strana + 1}\\b`).test(html)) break;
  }
  return ven;
}

/* ── Hell Events: e-shop se vstupenkami. Termíny jsou jen v popiscích úvodního pásu,
      název akce je v obrázku, proto ho čteme z titulku stránky, na kterou pás vede. ── */
async function hellevents() {
  const html = await stahni("https://hellevents.cz/cs/");
  if (!html.includes("carousel")) throw new Error("úvodní pás s akcemi nenalezen");
  const ven = [];
  for (const [, odkaz, popisek] of html.matchAll(/<li class="carousel-item[^"]*"[^>]*>\s*<a href="([^"]+)"[^>]*>[\s\S]*?<div class="caption-description"[^>]*>([\s\S]*?)<\/div>/g)) {
    const radky = popisek.split(/<\/(?:p|h\d)>/).map(text).filter(Boolean);
    if (!radky.some(datumCz)) continue;
    let jmeno;
    try {
      jmeno = text((await stahni(odkaz, { timeout: 20000 })).match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);
    } catch {
      /* stránka akce nejde načíst: použijeme adresu */
    }
    jmeno ||= new URL(odkaz).hostname.replace(/^www\./, "");
    if (jmeno === jmeno.toUpperCase()) jmeno = jmeno.toLowerCase().replace(/(^|\s)\p{L}/gu, (z) => z.toUpperCase());
    let stitek;
    for (const r of radky) {
      const d = datumCz(r);
      if (!d) {
        stitek = r.length <= 30 ? r : undefined;
        continue;
      }
      const casti = r.split("|").map((s) => s.trim()).slice(1);
      const c = casti[0] && /^\d{1,2}[:.]\d{2}$/.test(casti[0]) ? cas(casti.shift()) : null;
      ven.push({
        klic: `${d}-${jmeno}-${stitek ?? ""}`,
        nazev: jmeno,
        podtitul: stitek,
        od: `${d}T${c ?? "00:00"}`,
        cely: !c || undefined,
        misto: casti[0],
        mesto: casti.length > 1 ? mestoZ(casti.at(-1)) : undefined,
        url: odkaz,
      });
      stitek = undefined;
    }
  }
  return ven;
}

/* ── BDSM Písklata: WordPress, události jako příspěvky s datem akce ── */
async function pisklata() {
  const html = await stahni("https://pisklata.cz/udalosti/");
  if (!html.includes("fusion-date-box")) throw new Error("výpis událostí nenalezen");
  const ven = [];
  for (const clanek of html.split(/<article\b/).slice(1)) {
    const mesto = clanek.match(/category-udalosti-([a-z]+)/)?.[1];
    const d = clanek.match(/class="fusion-date">(\d{1,2})<\/span>\s*<span class="fusion-month-year">(\d{1,2}),\s*(\d{4})</);
    const a = clanek.match(/<h2[^>]*>\s*<a href="([^"]+)">([\s\S]*?)<\/a>/);
    if (!d || !a) continue;
    const od = `${d[3]}-${d[2].padStart(2, "0")}-${d[1].padStart(2, "0")}`;
    ven.push({ klic: a[1], nazev: text(a[2]), od: `${od}T00:00`, cely: true, mesto: mesto ? mesto[0].toUpperCase() + mesto.slice(1) : undefined, url: a[1] });
  }
  return ven;
}

/* ── Škola Umění milování (Jan Komeda): výpis kurzů na stránce Kalendář akcí.
      Každý kurz má název s odkazem a řádky Kdy, Kde, Typ. Časy web neuvádí. ── */
async function umenimilovani() {
  const html = await stahni("https://www.umenimilovani.cz/kalendar-akci/");
  if (!html.includes("vypis-data")) throw new Error("výpis kurzů nenalezen");
  const ven = [];
  let minuly; // kurz s dlouhým popisem má termín až pod odkazem „Více“, název je o blok výš
  for (const kus of html.split(/<h2[^>]*>\s*<a\s/).slice(1)) {
    let a = kus.match(/^[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (a && /^v[ií]ce$/i.test(text(a[2])) && minuly) a = minuly;
    else minuly = a;
    const pole = (jmeno) => text(kus.match(new RegExp(`<b>${jmeno}:</b>([\\s\\S]*?)</p>`))?.[1]);
    const kdy = pole("Kdy").match(/(\d{1,2})\.\s*(\d{1,2})\.(?:\s*(\d{4}))?\s*[-–]\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/);
    const nazev = text(a?.[2]);
    if (!a || !kdy || /poukaz/i.test(nazev)) continue;
    const p2 = (n) => String(n).padStart(2, "0");
    const konec = `${kdy[6]}-${p2(kdy[5])}-${p2(kdy[4])}`;
    const rokOd = kdy[3] ?? (+kdy[2] > +kdy[5] ? +kdy[6] - 1 : kdy[6]);
    const od = `${rokOd}-${p2(kdy[2])}-${p2(kdy[1])}`;
    const kde = pole("Kde").split(",").map((x) => x.trim()).filter(Boolean);
    const mesto = kde.find((x) => /^praha/i.test(x)) ? "Praha" : kde.at(-1)?.replace(/^česká republika\s*-\s*/i, "");
    ven.push({
      klic: `${od}-${a[1]}`,
      nazev: nazev.replace(/\s*\([^()]*\)\s*$/, ""), // kód kurzu na konci: (M2), (TS1, Play Party a TS2)
      od: `${od}T00:00`,
      do: konec > od ? `${konec}T23:59` : undefined,
      cely: true,
      misto: kde.length > 1 ? kde.filter((x) => !/^praha(\s*\d+)?$/i.test(x))[0] : undefined,
      mesto,
      url: a[1],
      pozn: pole("Typ") || undefined,
    });
  }
  return ven;
}

/* ── K.PSYCHO (Zdeňka Pospíšilová): doplněk Eventin, výpis na stránce Kalendář akcí.
      Bereme jen akce pro veřejnost, intervize pro odborníky ne. ── */
async function kpsycho() {
  const html = await stahni("https://www.kpsycho.cz/kalendar-akci/");
  if (!html.includes("etn-event-item")) throw new Error("výpis akcí nenalezen");
  const ven = [];
  for (const k of html.split(/class="etn-event-item"/).slice(1)) {
    const a = k.match(/etn-event-title[^>]*>\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    const d = k.match(/etn-event-date[\s\S]*?(\d{2})\.(\d{2})\.(\d{4})/);
    const druhAkce = text(k.match(/etn-event-category[^>]*>([\s\S]*?)<\/div>/)?.[1]);
    const kde = text(k.match(/etn-event-location[^>]*>([\s\S]*?)<\/div>/)?.[1]);
    if (!a || !d || !/veřejnost/i.test(druhAkce)) continue;
    const nazev = text(a[2]).replace(/\s*[–-]\s*online setkání pro veřejnost\s*$/i, "");
    ven.push({ klic: a[1], nazev, od: `${d[3]}-${d[2]}-${d[1]}T00:00`, cely: true, mesto: /online/i.test(kde) ? "online" : kde || undefined, url: a[1], pozn: druhAkce.toLowerCase() });
  }
  return ven;
}

/* ── Spiritual Kink (Eva): ručně psané bloky s řadou termínů bez roku
      („Upcoming dates: 30.01. / 27.02.“, pod tím čas). Rok dopočítáme jako nejbližší budoucí. ── */
async function spiritualkink({ dnes }) {
  const html = await stahni("https://www.spiritualkink.com/events");
  if (!/View Event/i.test(html)) throw new Error("bloky s akcemi nenalezeny");
  const ven = [];
  const kusy = html.split(/<h4[^>]*>/).slice(1);
  for (const k of kusy) {
    const nazev = text(k.split("</h4>")[0]);
    const terminy = text(k.match(/Upcoming dates:([\s\S]*?)<br/i)?.[1]);
    const c = text(k).match(/(\d{1,2}[:.]\d{2})\s*[–-]\s*(\d{1,2}[:.]\d{2})/);
    const odkaz = k.match(/href="([^"]+)"[^>]*>\s*View Event/i)?.[1];
    if (!nazev || !terminy) continue;
    for (const [, den, mesic] of terminy.matchAll(/(\d{1,2})\.\s*(\d{1,2})\./g)) {
      const md = `${mesic.padStart(2, "0")}-${den.padStart(2, "0")}`;
      // termín bez roku: letos, pokud ještě nebyl (s měsíční rezervou), jinak příští rok
      const d = `${dnes.slice(0, 4)}-${md}` >= posunDne(dnes, -31) ? `${dnes.slice(0, 4)}-${md}` : `${+dnes.slice(0, 4) + 1}-${md}`;
      const [c1, c2] = c ? [cas(c[1]), cas(c[2])] : [];
      ven.push({ klic: `${d}-${nazev}`, nazev, od: `${d}T${c1 ?? "00:00"}`, do: c2 ? `${c2 < c1 ? posunDne(d, 1) : d}T${c2}` : undefined, cely: !c1 || undefined, url: odkaz ? new URL(odkaz, "https://www.spiritualkink.com/").href : "https://www.spiritualkink.com/events" });
    }
  }
  return ven;
}

/* host = medailonek na /host/<slug>, misto = kotva na /intimita/mista#<id>; obojí jen když na webu existuje.
   temata = pojmy Abecedy intimity, pod které akce zdroje patří (štítky filtru); jineTema = názvy akcí, které
   pod výchozí téma zdroje nepatří (waxplay ve studiu provazů). pozastaveno = zdroj se nečte, důvod v textu;
   jeho už známé budoucí akce v kalendáři doběhnou. */
export const ZDROJE = [
  { id: "subspace", nazev: "Subspace studio", web: "https://subspacestudio.cz/", mesto: "Praha", misto: "subspace", host: "joan-von-brook", typ: "workshop", temata: ["shibari"], jineTema: /waxplay|hypn[oó]z|waterboarding|rough body|d\/s dynamik|konsent/i, nacti: subspace },
  { id: "akd", nazev: "Alive Kinbaku Dojo", web: "https://alivedojo.cz/akce", mesto: "Praha", typ: "workshop", temata: ["shibari"], nacti: akd },
  { id: "dianavera", nazev: "Diana Vera", web: "https://dianavera.com/workshopy/", mesto: "Praha", host: "diana-vera", typ: "workshop", temata: ["shibari"], nacti: dianavera },
  { id: "ardent", nazev: "Ardent", web: "https://www.ardentshibari.com/kalendar-akci/", mesto: "Praha", host: "ardent", typ: "scena", temata: ["shibari"], jineTema: /bdsm/i, nacti: ardent },
  { id: "umenimilovani", nazev: "Umění milování", web: "https://www.umenimilovani.cz/kalendar-akci/", mesto: "Praha", host: "jan-komeda", typ: "workshop", temata: ["tantra"], jineTema: /st[ií]nu|play party|seznamka|silvestr/i, nacti: umenimilovani },
  { id: "bdsmklub", nazev: "BDSM klub", web: "https://www.bdsmklub.cz/", mesto: "Praha", typ: "sraz", temata: ["bdsm"], nacti: bdsmklub },
  { id: "tartaros", nazev: "Tartaros", web: "https://tartarosclub.cz/akce/", mesto: "Praha", misto: "tartaros", typ: "sraz", temata: ["bdsm"], nacti: tartaros },
  { id: "hellevents", nazev: "Hell Events", web: "https://hellevents.cz/", mesto: "Praha", host: "mila-bugtcher", typ: "party", temata: ["bdsm"], jineTema: /rope spirit/i, nacti: hellevents },
  { id: "spiritualkink", nazev: "Spiritual Kink", web: "https://www.spiritualkink.com/events", mesto: "Praha", host: "eva", typ: "party", temata: ["bdsm"], nacti: spiritualkink },
  { id: "kpsycho", nazev: "K.PSYCHO", web: "https://www.kpsycho.cz/kalendar-akci/", mesto: "online", host: "zdenka-pospisilova", typ: "scena", temata: ["bdsm", "terapie"], nacti: kpsycho },
  { id: "pisklata", nazev: "Písklata", web: "https://pisklata.cz/udalosti/", mesto: "Praha", misto: "pisklata", typ: "sraz", temata: ["bdsm"], pozastaveno: "web má ochranu proti robotům (Cloudflare), čeká na domluvu s pořadatelem", nacti: pisklata },
];

/* Témata podle slov v názvu (pojmy Abecedy intimity). Přidávají se k výchozímu tématu zdroje. */
const TEMATA = [
  ["shibari", /shibari|kinbaku|\brope|provaz|v[aá]z[aá]n[ií]/i],
  ["bdsm", /bdsm|\bkink|temn[ýé]\w* eros|st[ií]nu|waterboarding|rough body|d\/s|dominan|(?<!\p{L})bi[čc](?!\p{L})|fetish|munch/iu],
  ["dominance", /rough body|d\/s|dominan/i],
  ["tantra", /tantr/i],
  ["masaz", /mas[aá][zž]|vědom\w+ doteku/i],
  ["spanking", /spank|(?<!\p{L})bi[čc](?!\p{L})|v[ýy]prask/iu],
  ["waxplay", /wax\s?play|vosk/i],
  ["hypnoza", /hypn[oó]z/i],
  ["konsent", /konsent|consent|hranice/i],
  ["playparty", /play\s?party|play (?:&|and) pleasure|alterno/i],
  ["randeni", /seznamk|speed dating/i],
  ["orgasmus", /orgasm/i],
];
export function temata(zdroj, nazev) {
  const zNazvu = TEMATA.filter(([, re]) => re.test(nazev)).map(([t]) => t);
  const vychozi = zdroj.jineTema?.test(nazev) && zNazvu.length ? [] : (zdroj.temata ?? []);
  return [...new Set([...vychozi, ...zNazvu])];
}

/* Druh akce podle slov v názvu; když nic nesedí, platí výchozí druh zdroje. Pořadí rozhoduje. */
const DRUHY = [
  ["festival", /festival|market\b|fetish weekend|rope spirit|shnek/i],
  ["scena", /p[rř]edn[aá][sš]k|\bshow|vystoupen|open\s?stage|cabaret|burlesque|shibari night|performance|drag\b|p[rř][ií]b[eě]hy|divadl/i],
  ["workshop", /workshop|\bws\b|kurz|v[yý]cvik|lekce|seznamov[aá]k|ochutn[aá]vka|z[aá]klady|coaching|akademie|s[eé]rie|tying|v[aá]z[aá]n[ií]\s+pro/i],
  ["sraz", /munch|\bsraz|kecy|kecac[ií]|\bjam\b|brnkanie|speed dating|setk[aá]n[ií]|seznamovac[ií]/i],
  ["party", /party|\bples\b|silvestr|alterno/i],
];
export const druh = (nazev, vychozi) => DRUHY.find(([, re]) => re.test(nazev))?.[0] ?? vychozi;

/* Město poznané z názvu, když ho zdroj neuvádí zvlášť. */
const MESTA = [["Brno", /\bbrn[oaěu]|brnotour/i], ["Ostrava", /\bostrav/i], ["Vídeň", /v[ií]de[nň]|\bwien|vienna/i], ["Berlín", /berl[ií]n/i]];
export const mestoZNazvu = (nazev) => MESTA.find(([, re]) => re.test(nazev))?.[0];

/* Stejná akce ve dvou zdrojích: sál (AKD) ji má v kalendáři, lektorka ji vypisuje u sebe i s přihláškou.
   Platí záznam lektora; od sálu si vezme jen místo konání. [zdroj lektora, jak ho sál píše v názvu] */
export const SALY = ["akd"];
export const LEKTORI = [["dianavera", /diana\s+vera/i], ["ardent", /\bardent\b/i]];
