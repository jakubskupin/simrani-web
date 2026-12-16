/* Pomocné funkce sběrače akcí. Bez závislostí, stačí Node 20+.
   Všechny časy držíme jako pražský čas „na hodinách“ ve tvaru 2026-12-05T18:00 (bez posunu),
   protože akce se konají v Česku a stránka je ukazuje přesně tak, jak je uvádí pořadatel. */

import net from "node:net";

/* Node dává při více adresách (IPv4 i IPv6) každé jen 250 ms na spojení. Ze serverů GitHubu na západě USA
   to do Evropy nestačí a web, který běží, vypadá jako nedostupný (ETIMEDOUT, Diana Vera 14. a 15. 12. 2026). */
net.setDefaultAutoSelectFamilyAttemptTimeout(4000);

export const UA = "Mozilla/5.0 (compatible; kalendar-akci/1.0)";

const pockej = (ms) => new Promise((r) => setTimeout(r, ms));

/** Stáhne stránku nebo JSON. Chvilkový výpadek (spojení, čas, 5xx, 429) zkusí ještě dvakrát;
    odmítnutí (403 a spol.) neopakuje, to je rozhodnutí webu, ne náhoda. */
export async function stahni(url, { json = false, timeout = 30000, pokusy = 3 } = {}) {
  let chyba;
  for (let i = 0; i < pokusy; i++) {
    if (i) await pockej(4000 * i);
    let r;
    try {
      r = await fetch(url, {
        headers: { "user-agent": UA, "accept-language": "cs,en;q=0.8", accept: json ? "application/json" : "text/html,text/calendar,*/*" },
        signal: AbortSignal.timeout(timeout),
        redirect: "follow",
      });
    } catch (e) {
      // Node hlásí jen „fetch failed“, příčina (DNS, TLS, odmítnuté spojení, čas) je schovaná v cause.
      const pricina = e.name === "TimeoutError" ? "vypršel čas" : (e.cause?.code ?? e.cause?.message ?? e.message);
      chyba = new Error(`spojení selhalo: ${pricina} (${url})`);
      continue;
    }
    if (r.ok) return json ? r.json() : r.text();
    const telo = (await r.text().catch(() => "")).replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 90);
    chyba = new Error(`HTTP ${r.status}, server ${r.headers.get("server") ?? "?"} (${url}) ${telo}`);
    if (r.status < 500 && r.status !== 429) break;
  }
  throw chyba;
}

const ENTITY = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", bdquo: "„", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", laquo: "«", raquo: "»" };
export const entity = (s) =>
  String(s ?? "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITY[n.toLowerCase()] ?? m);

/** HTML → prostý text na jednom řádku. */
export const text = (html) =>
  entity(
    String(html ?? "")
      .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();

const p2 = (n) => String(n).padStart(2, "0");

/** Okamžik → pražský čas na hodinách „YYYY-MM-DDTHH:MM“. */
export function praha(date) {
  const d = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  return d.replace(" ", "T").replace(/T24:/, "T00:");
}
export const dnesPraha = (ted = new Date()) => praha(ted).slice(0, 10);

/** „7. 12. 2026“ → „2026-12-07“ (jinak null). */
export function datumCz(s) {
  const m = String(s).match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/);
  return m ? `${m[3]}-${p2(m[2])}-${p2(m[1])}` : null;
}
const MESICE = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"];
/** „Čtvrtek 10. prosince“ nebo „6. února 2027“ → { den, mesic, rok? } (jinak null). */
export function datumSlovy(s) {
  const m = String(s).match(new RegExp(`(\\d{1,2})\\.\\s*(${MESICE.join("|")})(?:\\s*(\\d{4}))?`, "i"));
  return m ? { den: +m[1], mesic: MESICE.indexOf(m[2].toLowerCase()) + 1, rok: m[3] ? +m[3] : undefined } : null;
}
/** „20:00“ nebo „9“ → „20:00“. */
export function cas(s) {
  const m = String(s).match(/(\d{1,2})(?:[:.](\d{2}))?/);
  return m ? `${p2(m[1])}:${m[2] ?? "00"}` : null;
}

/** Počítání s daty bez časových pásem (den = UTC půlnoc). */
export const den = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
export const zDne = (ms) => new Date(ms).toISOString().slice(0, 10);
export const posunDne = (iso, dni) => zDne(den(iso) + dni * 864e5);
const minuty = (w) => den(w) / 6e4 + +w.slice(11, 13) * 60 + +w.slice(14, 16);
export const posunCasu = (w, min) => {
  const t = minuty(w) + min;
  const d = Math.floor(t / 1440);
  return `${zDne(d * 864e5)}T${p2(Math.floor((t - d * 1440) / 60))}:${p2((t - d * 1440) % 60)}`;
};
export const rozdilMinut = (a, b) => minuty(b) - minuty(a);

/* ───────── ICS (Google kalendář a další) ───────── */

/** Hodnota DTSTART/DTEND → { w: pražský čas na hodinách, celodenni }. */
function icsCas(param, hodnota) {
  const v = hodnota.trim();
  if (/VALUE=DATE(?!-)/.test(param) || /^\d{8}$/.test(v)) return { w: `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}T00:00`, celodenni: true };
  const m = v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/);
  if (!m) return null;
  if (m[7] === "Z") return { w: praha(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]))), celodenni: false };
  return { w: `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`, celodenni: false };
}
const icsText = (s) => s.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").trim();

export function parseIcs(ics) {
  const rozbalene = ics.replace(/\r?\n[ \t]/g, "");
  return rozbalene
    .split("BEGIN:VEVENT")
    .slice(1)
    .map((blok) => {
      const e = { exdate: [] };
      for (const radek of blok.split(/\r?\n/)) {
        const m = radek.match(/^([A-Z-]+)((?:;[^:]*)?):(.*)$/);
        if (!m) continue;
        const [, klic, param, hodnota] = m;
        if (klic === "END") break;
        if (klic === "DTSTART") e.od = icsCas(param, hodnota);
        else if (klic === "DTEND") e.do = icsCas(param, hodnota);
        else if (klic === "RECURRENCE-ID") e.nahrazuje = icsCas(param, hodnota);
        else if (klic === "EXDATE") for (const h of hodnota.split(",")) e.exdate.push(icsCas(param, h));
        else if (klic === "SUMMARY") e.nazev = icsText(hodnota);
        else if (klic === "LOCATION") e.misto = icsText(hodnota);
        else if (klic === "URL") e.url = hodnota.trim();
        else if (klic === "UID") e.uid = hodnota.trim();
        else if (klic === "RRULE") e.rrule = Object.fromEntries(hodnota.split(";").map((x) => x.split("=")));
        else if (klic === "STATUS") e.stav = hodnota.trim();
      }
      return e;
    })
    .filter((e) => e.od && e.nazev);
}

const DNY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

/** Rozvine události z ICS do jednotlivých výskytů v okně <odDne, doDne>. Umí týdenní opakování
    (BYDAY, INTERVAL, UNTIL, COUNT), výjimky EXDATE a přepsané výskyty (RECURRENCE-ID). Jiné opakování hlásí.
    Opakované výskyty nesou pořadí (poradi) a rozvíjejí se jen do dne opakovaneDo. */
export function rozvinIcs(udalosti, odDne, doDne, opakovaneDo = doDne) {
  const prepsane = new Map(); // uid → množina dnů, které nahrazuje samostatná událost
  for (const e of udalosti) if (e.nahrazuje && e.uid) (prepsane.get(e.uid) ?? prepsane.set(e.uid, new Set()).get(e.uid)).add(e.nahrazuje.w.slice(0, 10));
  const ven = [];
  const neumim = new Set();
  for (const e of udalosti) {
    if (e.stav === "CANCELLED") continue;
    const delka = e.do ? rozdilMinut(e.od.w, e.do.w) : 0;
    const pridej = (od, poradi) => {
      const d = od.slice(0, 10);
      if (d < odDne || d > (poradi ? opakovaneDo : doDne)) return;
      ven.push({ uid: e.uid, nazev: e.nazev, misto: e.misto, url: e.url, od, do: delka > 0 ? posunCasu(od, delka) : null, celodenni: e.od.celodenni, poradi, pocet: e.rrule?.COUNT ? +e.rrule.COUNT : undefined });
    };
    if (!e.rrule) {
      pridej(e.od.w);
      continue;
    }
    if (e.rrule.FREQ !== "WEEKLY") {
      neumim.add(`${e.rrule.FREQ}: ${e.nazev}`);
      continue;
    }
    const interval = +(e.rrule.INTERVAL ?? 1);
    const dny = (e.rrule.BYDAY ? e.rrule.BYDAY.split(",") : [DNY[new Date(den(e.od.w)).getUTCDay()]]).map((x) => DNY.indexOf(x.slice(-2)));
    const zacatekTydne = DNY.indexOf(e.rrule.WKST ?? "MO");
    const start = e.od.w.slice(0, 10);
    const tydenStartu = den(start) - ((new Date(den(start)).getUTCDay() - zacatekTydne + 7) % 7) * 864e5;
    const until = e.rrule.UNTIL ? icsCas("", e.rrule.UNTIL)?.w.slice(0, 10) : null;
    const pocet = e.rrule.COUNT ? +e.rrule.COUNT : Infinity;
    const vynechat = new Set([...e.exdate.filter(Boolean).map((x) => x.w.slice(0, 10)), ...(prepsane.get(e.uid) ?? [])]);
    let n = 0;
    for (let t = den(start); zDne(t) <= doDne && n < pocet; t += 864e5) {
      const d = zDne(t);
      if (until && d > until) break;
      if (Math.floor((t - tydenStartu) / (7 * 864e5)) % interval !== 0) continue;
      if (!dny.includes(new Date(t).getUTCDay())) continue;
      n++;
      if (!vynechat.has(d)) pridej(`${d}T${e.od.w.slice(11)}`, n);
    }
  }
  return { vyskyty: ven, neumim: [...neumim] };
}
