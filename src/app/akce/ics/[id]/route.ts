import { VLASTNI, posledniDen, posun, prvniDen } from "@/lib/akce";
import { WEB } from "@/lib/strukturovana";

/* „Přidat do kalendáře“ u vlastních akcí Šimrání: soubor .ics pro Apple, Google i Outlook.
   Dokud neznáme čas, je to celodenní záznam; s časem jde o pražský čas. */
export const dynamic = "force-static";

export function generateStaticParams() {
  return VLASTNI.map((a) => ({ id: a.id }));
}

const esc = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
/* Řádky .ics nad 75 bajtů se lámou: zalomení a mezera (RFC 5545), znaky UTF-8 se nepůlí. */
const zlom = (radek: string) => {
  const kusy: string[] = [];
  let kus = "";
  for (const z of radek) {
    if (Buffer.byteLength(kus + z) > (kusy.length ? 74 : 75)) {
      kusy.push(kus);
      kus = "";
    }
    kus += z;
  }
  return [...kusy, kus].join("\r\n ");
};
const den = (iso: string) => iso.slice(0, 10).replace(/-/g, "");
const cas = (w: string) => `${den(w)}T${w.slice(11, 16).replace(":", "")}00`;

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = VLASTNI.find((x) => x.id === id);
  if (!a) return new Response("Akce nenalezena", { status: 404 });
  const url = a.url.startsWith("/") ? WEB + a.url : a.url;
  const kde = [a.misto, a.adresa, a.mesto].filter(Boolean).join(", ");
  const popis = [a.zmena ? `Změna místa. ${a.zmena}` : null, a.veta, kde ? null : "Místo a čas doplníme na simrani.cz/akce.", a.registrace ? `Registrace: ${a.registrace}` : null, url].filter(Boolean).join("\n");
  const kdy = a.cely
    ? [`DTSTART;VALUE=DATE:${den(prvniDen(a))}`, `DTEND;VALUE=DATE:${den(posun(posledniDen(a), 1))}`]
    : [`DTSTART;TZID=Europe/Prague:${cas(a.od)}`, ...(a.do ? [`DTEND;TZID=Europe/Prague:${cas(a.do)}`] : [])];
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Šimrání//Kalendář akcí//CS",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${a.id}@simrani.cz`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    ...kdy,
    `SUMMARY:${esc(a.nazev)}`,
    `DESCRIPTION:${esc(popis)}`,
    ...(kde ? [`LOCATION:${esc(kde)}`] : []),
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(zlom)
    .join("\r\n");
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${a.id}.ics"`,
    },
  });
}
