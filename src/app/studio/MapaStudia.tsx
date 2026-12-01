import { MAPA } from "./mapa-data";

/* Vlastní mapa okolí Myslíkovy z dat OpenStreetMap: bez Googlu a bez cookies, v barvách webu.
   Myslíkova zlatě (číslo domu zatím neznáme), značky tramvají, metra B a garáží. */

type Znacka = (typeof MAPA.znacky)[number];

function Ikona({ typ }: { typ: Znacka["typ"] }) {
  if (typ === "metro")
    return (
      <span className="flex h-6 w-6 md:h-7 md:w-7 items-center justify-center rounded-full bg-[#E8C15A] text-[12px] md:text-[13px] font-bold text-[var(--deep)] shadow-[0_4px_14px_rgba(26,10,20,0.6)]">
        M
      </span>
    );
  if (typ === "parking")
    return (
      <span className="flex h-6 w-6 md:h-7 md:w-7 items-center justify-center rounded-[6px] bg-[#3D6FB6] text-[12px] md:text-[13px] font-bold text-white shadow-[0_4px_14px_rgba(26,10,20,0.6)]">
        P
      </span>
    );
  return (
    <span className="flex h-6 w-6 md:h-7 md:w-7 items-center justify-center rounded-full bg-[var(--cream)] text-[var(--deep)] shadow-[0_4px_14px_rgba(26,10,20,0.6)]">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 md:h-4 md:w-4" aria-hidden>
        <rect width="16" height="16" x="4" y="3" rx="2" />
        <path d="M4 11h16M12 3v8M8 19l-2 3M18 22l-2-3M8 15h.01M16 15h.01" />
      </svg>
    </span>
  );
}

const STRANA: Record<string, string> = {
  vpravo: "left-full ml-2 top-1/2 -translate-y-1/2 text-left",
  vlevo: "right-full mr-2 top-1/2 -translate-y-1/2 text-right",
  nahoru: "bottom-full mb-1.5 left-1/2 -translate-x-1/2 text-center",
  dolu: "top-full mt-1.5 left-1/2 -translate-x-1/2 text-center",
};

export function MapaStudia() {
  const { W, H } = MAPA;
  return (
    <div
      className="relative w-full overflow-hidden rounded-[4px] border border-[var(--gold-10)] bg-[var(--wine-bg)]"
      style={{ aspectRatio: `${W} / ${H}` }}
      role="img"
      aria-label="Mapa okolí studia: ulice Myslíkova, tramvajové zastávky Myslíkova, Lazarská a Karlovo náměstí, metro B Karlovo náměstí a Národní třída, garáže na Karlově náměstí"
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        {MAPA.parks.map((d, i) => (
          <path key={`p${i}`} d={d} fill="rgba(197,155,104,0.07)" />
        ))}
        {MAPA.water.map((d, i) => (
          <path key={`w${i}`} d={d} fill="#1A0A14" />
        ))}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round" stroke="#F5E6D0">
          {MAPA.c.map((d, i) => (
            <path key={`c${i}`} d={d} strokeWidth={5} strokeOpacity={0.13} />
          ))}
          {MAPA.b.map((d, i) => (
            <path key={`b${i}`} d={d} strokeWidth={7} strokeOpacity={0.2} />
          ))}
          {MAPA.a.map((d, i) => (
            <path key={`a${i}`} d={d} strokeWidth={9} strokeOpacity={0.26} />
          ))}
          {MAPA.rails.map((d, i) => (
            <path key={`r${i}`} d={d} strokeWidth={1.6} strokeOpacity={0.45} strokeDasharray="7 5" />
          ))}
        </g>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {MAPA.mysl.map((d, i) => (
            <path key={`mg${i}`} d={d} stroke="#C59B68" strokeOpacity={0.25} strokeWidth={26} />
          ))}
          {MAPA.mysl.map((d, i) => (
            <path key={`m${i}`} d={d} stroke="#C59B68" strokeWidth={10} />
          ))}
        </g>
        {MAPA.popisky.map((p) => (
          <text
            key={p.t}
            x={p.x}
            y={p.y}
            transform={`rotate(${p.r} ${p.x} ${p.y})`}
            textAnchor="middle"
            fill="#F5E6D0"
            fillOpacity={0.42}
            fontSize={22}
            letterSpacing={3}
            style={{ textTransform: "uppercase" }}
          >
            {p.t}
          </text>
        ))}
      </svg>

      {MAPA.znacky.map((z) =>
        z.typ === "studio" ? (
          <div key={z.typ} className="absolute z-20" style={{ left: `${z.pos[0]}%`, top: `${z.pos[1]}%` }}>
            <span className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--gold)] ring-4 ring-[var(--gold)]/30" />
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--gold)] px-3 py-1 md:px-3.5 md:py-1.5 text-[11px] md:text-[12px] font-semibold text-[var(--deep)] shadow-[0_8px_24px_rgba(26,10,20,0.6)]">
              Studio · {z.popis}
            </span>
          </div>
        ) : (
          <div key={`${z.typ}-${z.nazev}`} className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${z.pos[0]}%`, top: `${z.pos[1]}%` }}>
            <div className="relative">
              <Ikona typ={z.typ} />
              <span className={`absolute hidden lg:block whitespace-nowrap rounded-[4px] bg-[var(--deep)]/85 px-2 py-1 leading-tight ${STRANA[z.strana]}`}>
                <span className="block text-[11px] font-semibold text-[var(--cream)]">{z.nazev}</span>
                <span className="block text-[10px] text-[var(--cream-60)]">{z.popis}</span>
              </span>
            </div>
          </div>
        ),
      )}

      <span className="absolute bottom-1.5 right-2 text-[9px] text-[var(--cream-35)]">© přispěvatelé OpenStreetMap</span>
    </div>
  );
}
