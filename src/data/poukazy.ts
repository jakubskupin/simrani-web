/* Dárkové předplatné Šimrání: 30 předních stran (líců) pro stránku /poukaz a generátor PDF k tisku.
   Texty jsou doslova podle tabule 31 (Jakub 5. 12. 2026), nepřepisovat.
   Headline = pred + mezera + tema (kurzívou) + po; když po začíná interpunkcí, bez mezery.
   url je bez https, vede na stránku tématu v Abecedě intimity. */

export type Oblast = "Vztahy" | "Kink" | "Rozkoš a tělo" | "Pomoc a identita" | "Kam jít";

export type Poukaz = {
  id: string;
  slug: string;
  oblast: Oblast;
  kdo: string;
  pred: string;
  tema: string;
  po: string;
  plain: string;
  bold: string;
  url: string;
  vanoce?: boolean;
  /** Kaligrafický akcent za tématem (Great Vibes). */
  akcent?: string;
};

export const OBLASTI: Oblast[] = ["Vztahy", "Kink", "Rozkoš a tělo", "Pomoc a identita", "Kam jít"];

export const POUKAZY: Poukaz[] = [
  { id: "01", slug: "komunikace", oblast: "Vztahy", kdo: "pár", pred: "Konečně si řekneme,", tema: "co chceme", po: "", plain: "Začít bývá nejtěžší.", bold: "Začni tady.", url: "simrani.cz/intimita/komunikace" },
  { id: "02", slug: "zarlivost", oblast: "Vztahy", kdo: "pár", pred: "", tema: "Žárlivost", po: "se dá pochopit", plain: "Není to slabost.", bold: "Je to signál.", url: "simrani.cz/intimita/zarlivost" },
  { id: "03", slug: "nevera", oblast: "Vztahy", kdo: "pár po krizi", pred: "", tema: "Nevěra", po: ": a co teď?", plain: "Bez soudů a bez rad do větru.", bold: "Jen zkušenosti.", url: "simrani.cz/intimita/nevera" },
  { id: "04", slug: "enm", oblast: "Vztahy", kdo: "pár, který se ptá", pred: "Monogamie, nebo", tema: "ENM?", po: "", plain: "Forma vztahu je na domluvě.", bold: "Tak se domluvme.", url: "simrani.cz/intimita/enm" },
  { id: "05", slug: "polyamorie", oblast: "Vztahy", kdo: "zvědaví", pred: "", tema: "Polyamorie", po: ": milovat dva najednou?", plain: "Otázka na dlouhý večer.", bold: "Odpovědi máš tady.", url: "simrani.cz/intimita/polyamorie" },
  { id: "06", slug: "swingers", oblast: "Vztahy", kdo: "pár", pred: "", tema: "Swingers", po: ": o čem se jinde jen šeptá", plain: "Bez drbů a předsudků.", bold: "Z první ruky.", url: "simrani.cz/intimita/swingers" },
  { id: "07", slug: "trojka", oblast: "Vztahy", kdo: "pár", pred: "", tema: "Trojka", po: ": fantazie, nebo plán?", plain: "Nejdřív si to poslechni.", bold: "Pak se rozhodni.", url: "simrani.cz/intimita/trojka" },
  { id: "08", slug: "randeni", oblast: "Vztahy", kdo: "single kamarádi", pred: "Na rande", tema: "s jistotou", po: "", plain: "Půjdeš tam ty.", bold: "Slova máš tady.", url: "simrani.cz/intimita/randeni" },
  { id: "09", slug: "rozvod", oblast: "Vztahy", kdo: "kamarádka po rozchodu", pred: "Začít znova", tema: "po rozchodu", po: "", plain: "Je to v pořádku.", bold: "A dá se to naučit.", url: "simrani.cz/intimita/rozvod" },
  { id: "10", slug: "bdsm", oblast: "Kink", kdo: "zvědavý pár", pred: "", tema: "BDSM", po: "bez předsudků, zato s pravidly", plain: "Zvědavost je dobrý začátek.", bold: "Pravidla taky.", url: "simrani.cz/intimita/bdsm" },
  { id: "11", slug: "shibari", oblast: "Kink", kdo: "zvědavý pár", pred: "Letos to zavážeme jinak:", tema: "shibari", po: "", plain: "Nejdřív slova.", bold: "Pak provazy.", url: "simrani.cz/intimita/shibari", vanoce: true },
  { id: "12", slug: "dominance", oblast: "Kink", kdo: "pár", pred: "Kdo dnes vede?", tema: "Dominance a submise", po: "", plain: "Role se dají vyzkoušet.", bold: "I vyměnit.", url: "simrani.cz/intimita/dominance" },
  { id: "13", slug: "spanking", oblast: "Kink", kdo: "pár", pred: "", tema: "Spanking", po: "s rozmyslem a po domluvě", plain: "Lehce, nebo pevně?", bold: "Řekni si.", url: "simrani.cz/intimita/spanking" },
  { id: "14", slug: "konsent", oblast: "Kink", kdo: "pro chlapy", pred: "", tema: "Konsent?", po: "Stačí se zeptat", plain: "Ptát se je sexy.", bold: "Odpověď taky.", url: "simrani.cz/intimita/konsent" },
  { id: "15", slug: "stopka", oblast: "Kink", kdo: "kdo začíná s kinkem", pred: "", tema: "Stopka", po: "chrání každou hru", plain: "Hraj si odvážně.", bold: "Zastav kdykoli.", url: "simrani.cz/intimita/stopka" },
  { id: "16", slug: "latex", oblast: "Kink", kdo: "fanoušci", pred: "", tema: "Latex", po: "pro každé tělo", plain: "Druhá kůže.", bold: "Sedne i tobě.", url: "simrani.cz/intimita/latex" },
  { id: "17", slug: "dresscode", oblast: "Kink", kdo: "kamarádi na akci", pred: "Latex, krajka, nebo nic?", tema: "Dresscode", po: "", plain: "Oblečení mění hru.", bold: "Vyber si svoje.", url: "simrani.cz/intimita/dresscode" },
  { id: "18", slug: "tantra", oblast: "Rozkoš a tělo", kdo: "pár", pred: "Milý Ježíšku, letos chceme", tema: "tantru", po: "", plain: "Rozbalovat budeme pomalu.", bold: "Ve dvou.", url: "simrani.cz/intimita/tantra", vanoce: true, akcent: "pro nás dva" },
  { id: "19", slug: "masaz", oblast: "Rozkoš a tělo", kdo: "partner, partnerka", pred: "Letos pod stromeček", tema: "masáž,", po: "která nikam nespěchá", plain: "Žádný rozvrh, žádný cíl.", bold: "Jen dotek.", url: "simrani.cz/intimita/masaz", vanoce: true },
  { id: "20", slug: "orgasmus", oblast: "Rozkoš a tělo", kdo: "pro sebe", pred: "", tema: "Orgasmus", po: "začíná u sebe", plain: "Žádný výkon.", bold: "Jen zvědavost.", url: "simrani.cz/intimita/orgasmus" },
  { id: "21", slug: "nahota", oblast: "Rozkoš a tělo", kdo: "pro sebe", pred: "", tema: "Nahota", po: "bez studu", plain: "Tělo, jaké je.", bold: "A je v pořádku.", url: "simrani.cz/intimita/nahota" },
  { id: "22", slug: "dirtytalk", oblast: "Rozkoš a tělo", kdo: "pár", pred: "", tema: "Dirty talk", po: "poprvé bez červenání", plain: "Řekni to nahlas.", bold: "Klidně šeptem.", url: "simrani.cz/intimita/dirtytalk" },
  { id: "23", slug: "pomucky", oblast: "Rozkoš a tělo", kdo: "s humorem", pred: "", tema: "Pomůcky", po: ": návod k použití", plain: "Krabice v šuplíku.", bold: "Konečně s návodem.", url: "simrani.cz/intimita/pomucky" },
  { id: "24", slug: "terapie", oblast: "Pomoc a identita", kdo: "pár", pred: "", tema: "Terapie", po: "není prohra", plain: "Je to péče.", bold: "O nás dva.", url: "simrani.cz/intimita/terapie" },
  { id: "25", slug: "lgbtq", oblast: "Pomoc a identita", kdo: "kdokoli", pred: "Každá láska má svou abecedu:", tema: "LGBTQ+", po: "", plain: "Tady se nikdo nesoudí.", bold: "Tady se poslouchá.", url: "simrani.cz/intimita/lgbtq" },
  { id: "26", slug: "feminismus", oblast: "Pomoc a identita", kdo: "kamarádka", pred: "", tema: "Feminismus", po: "i pod peřinou", plain: "Rovnost platí všude.", bold: "I tady.", url: "simrani.cz/intimita/feminismus" },
  { id: "27", slug: "playparty", oblast: "Kam jít", kdo: "k výročí", pred: "K výročí poprvé na", tema: "play party?", po: "", plain: "Jen se dívat je v pořádku.", bold: "Fakt.", url: "simrani.cz/intimita/playparty" },
  { id: "28", slug: "mista", oblast: "Kam jít", kdo: "kamarádi", pred: "Šimrací gang:", tema: "kam spolu vyrazit", po: "", plain: "Workshopy, festivaly, play party.", bold: "Mapa je tady.", url: "simrani.cz/intimita/mista" },
  { id: "29", slug: "abeceda", oblast: "Kam jít", kdo: "kdokoli", pred: "", tema: "Abeceda intimity", po: "od A do Ž", plain: "Začni u písmene, které tě láká.", bold: "Třeba u Š.", url: "simrani.cz/intimita" },
  { id: "30", slug: "hoste", oblast: "Kam jít", kdo: "kdokoli", pred: "Přes 40 hostů", tema: "u jednoho stolu", po: "", plain: "Terapeutky, riggeři, masérky.", bold: "A ty.", url: "simrani.cz/host" },
];

export const poukazPodleId = (id: string | null | undefined) => POUKAZY.find((p) => p.id === id);

/* Délka předplatného na líci (volitelná, výchozí neuvádět). */
export type Delka = "" | "mesic" | "pulrok" | "rok";
export const DELKY: { id: Delka; label: string; kicker: string }[] = [
  { id: "", label: "Neuvádět", kicker: "" },
  { id: "mesic", label: "Měsíc", kicker: "na měsíc" },
  { id: "pulrok", label: "Půl roku", kicker: "na půl roku" },
  { id: "rok", label: "Rok", kicker: "na rok" },
];

export const KICKER_LIC = "Dárkové předplatné podcastu";
export const kickerLice = (delka: Delka) => {
  const d = DELKY.find((x) => x.id === delka)?.kicker;
  return d ? `${KICKER_LIC} · ${d}` : KICKER_LIC;
};

/* Diskrétní líc: téma schované dovnitř přeloženého listu. */
export const DISKRETNI = { pred: "Rozbal", tema: "pomalu", text: "Uvnitř je téma jen pro tebe." };

/** Pevné mezery za jednopísmennými předložkami a spojkami (česká sazba). Data zůstávají doslova, tohle je jen sazba. */
export const vazby = (t: string) => t.replace(/(^|[\s(„])([AaIiKkOoSsUuVvZz])\s+/g, "$1$2 ");

/** Mezera mezi tématem a pokračováním: když po začíná interpunkcí, bez mezery. */
export const mezeraPo = (po: string) => (po && !/^[:;,.!?]/.test(po) ? " " : "");

/** Celý headline jako prostý text (pro aria-label, PDF a skrytý panel). */
export const headlineText = (p: Pick<Poukaz, "pred" | "tema" | "po">) =>
  `${p.pred ? p.pred + " " : ""}${p.tema}${mezeraPo(p.po)}${p.po}`;
