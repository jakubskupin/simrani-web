import { B, clanky, clanekMarkdown } from "@/lib/llms";

export const dynamic = "force-static";

/** Plné texty schválených článků Abecedy intimity i s doslovnými citacemi (pro AI agenty, Jakub 11. 12. 2026). */
export function GET() {
  const cl = clanky();
  const hlava = [
    "# Šimrání: Abeceda intimity, plné texty článků",
    "",
    `> Syntézy Markéty Fáberové z podcastu Šimrání, každé tvrzení s doslovnou citací a odkazem na minutu v dílu. Přehled webu: ${B}/llms.txt`,
    "",
    `Článků: ${cl.length}. Čísla v hranatých závorkách odkazují na citace pod každým článkem.`,
  ].join("\n");
  const telo = cl.map(({ h, cl }) => clanekMarkdown(h, cl)).join("\n\n---\n\n");
  return new Response(`${hlava}\n\n---\n\n${telo}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
