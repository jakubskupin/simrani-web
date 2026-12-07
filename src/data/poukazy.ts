/* Dárkové předplatné Šimrání: 30 předních stran (líců) pro stránku /poukaz a generátor PDF k tisku.
   Texty jsou doslova podle zadání 33 „sdělení jako péče“ a doplněné karty 30 clawdering (Jakub 5. 12. 2026), nepřepisovat.
   Pořadí v poli = pořadí v mřížce (30 stojí v Kinku hned za 21 swingers).
   Headline = pred + mezera + tema (kurzívou) + po; když po začíná interpunkcí, bez mezery.
   url je bez https, vede na stránku tématu v Abecedě intimity. Dvě karty mohou mít stejný slug (06 a 07 tantra, 11 a 12 dirty talk). */

export type Oblast = "Péče o vztah" | "Rozkoš a tělo" | "Kink" | "Pro kamarády";

/** Komu dárce text dává. Od 6. 12. 2026 večer (Jakub) jen pro ni: přepínač v generátoru zmizel, výchozí podoba „ona“. */
export type Rod = "ona" | "on";
type TextLice = { pred: string; tema: string; po: string; plain: string; bold: string };

export type Poukaz = TextLice & {
  id: string;
  slug: string;
  oblast: Oblast;
  /** Pro koho je sdělení míněné (interní, na stránce se nezobrazuje). */
  kdo: string;
  url: string;
  vanoce?: boolean;
  /** Kaligrafický akcent za tématem (Great Vibes). */
  akcent?: string;
  /** Citace hosta na líci pod pivotem. */
  citace?: { text: string; kdo: string };
  /** Rodová podoba textu: přepíše jen uvedená pole, výchozí podobu ukazují náhledy v mřížce. */
  rod?: { vychozi: Rod; ona: Partial<TextLice>; on: Partial<TextLice> };
};

export const OBLASTI: Oblast[] = ["Péče o vztah", "Rozkoš a tělo", "Kink", "Pro kamarády"];

/* Pořadí v mřížce podle Jeva (6. 12. 2026, `navrhy-poukazy/45-hero-mobil-cta/jev_grafiky.py`): nejuniverzálnější,
   nejzajímavější a nejvtipnější pro muže, který kupuje dárek partnerce, minus „trapné“. Jedna redakční výměna:
   03 žárlivost (riziko výčitky) dolů za vánoční 06 tantru. Prvních 6 se ukáže hned, zbytek za tlačítkem.
   Jakub 6. 12. večer: 06 tantra první (stejná karta jako na fotce v heroi), je tím i výchozí vybraná grafika.
   Telefon ukáže PRVNICH_MOBIL, pak polovinu zbytku, pak zbytek. */
/* Jakub 7. 12. (rám 55-A2): 30 clawdering je favorit Šimrání se štítkem, proto čtvrtý, ať je v první várce i na telefonu. */
export const PORADI = ["06", "02", "08", "30", "09", "01", "10", "03", "28", "04", "05", "22", "13", "11", "27", "29", "07", "18", "24", "12", "16", "14", "26", "20", "17", "15", "21", "19", "23", "25"];
/** Karta se štítkem „Favorit Šimrání“ v mřížce. */
export const FAVORIT = "30";
export const PRVNICH = 6;
export const PRVNICH_MOBIL = 4;
const poradi = (id: string) => { const i = PORADI.indexOf(id); return i < 0 ? 999 : i; };
export const podlePoradi = <T extends { id: string }>(a: T, b: T) => poradi(a.id) - poradi(b.id);

/** Výchozí téma bez ?tema v adrese: první v pořadí, v mřížce je rovnou označené zlatě. */
export const VYCHOZI_TEMA = PORADI[0];

export const POUKAZY: Poukaz[] = [
  { id: "01", slug: "komunikace", oblast: "Péče o vztah", kdo: "partner, partnerka", pred: "Chci ti to umět", tema: "říct", po: "", plain: "Zatím si to poslechni.", bold: "Pak si povíme.", url: "simrani.cz/intimita/komunikace" },
  { id: "02", slug: "konsent", oblast: "Péče o vztah", kdo: "partner, partnerka", pred: "Chci se tě vždycky umět", tema: "zeptat", po: "", plain: "Ptát se je sexy.", bold: "Odpověď taky.", url: "simrani.cz/intimita/konsent" },
  { id: "03", slug: "zarlivost", oblast: "Péče o vztah", kdo: "pár", pred: "", tema: "Žárlivost", po: ": pochopme ji spolu", plain: "Není to slabost.", bold: "Je to signál.", url: "simrani.cz/intimita/zarlivost" },
  { id: "04", slug: "enm", oblast: "Péče o vztah", kdo: "pár, který se ptá", pred: "Monogamie, nebo", tema: "ENM?", po: "Pojďme to probrat", plain: "Žádný tlak.", bold: "Jen zvědavost.", url: "simrani.cz/intimita/enm" },
  { id: "05", slug: "terapie", oblast: "Péče o vztah", kdo: "pár", pred: "Na", tema: "terapii", po: "spolu, protože nám na sobě záleží", plain: "Je to péče.", bold: "O nás dva.", url: "simrani.cz/intimita/terapie" },
  { id: "06", slug: "tantra", oblast: "Rozkoš a tělo", kdo: "pár", pred: "Milý Ježíšku, letos chceme", tema: "tantru", po: "", plain: "Rozbalovat budeme pomalu.", bold: "Ve dvou.", url: "simrani.cz/intimita/tantra", vanoce: true, akcent: "pro nás dva" },
  {
    id: "07", slug: "tantra", oblast: "Rozkoš a tělo", kdo: "pro ni", pred: "Dovol si", tema: "ženskou tantru", po: "", plain: "Poslechni si, jak to probíhá.", bold: "Rozhodneš se sama.", url: "simrani.cz/intimita/tantra",
    citace: { text: "Když někdo nechce povídat, tak nemusí.", kdo: "Monika, tantrická masérka" },
  },
  { id: "08", slug: "masaz", oblast: "Rozkoš a tělo", kdo: "partner, partnerka", pred: "Pod stromeček ti dávám", tema: "masáž,", po: "která nikam nespěchá", plain: "Žádný rozvrh, žádný cíl.", bold: "Jen dotek.", url: "simrani.cz/intimita/masaz", vanoce: true },
  { id: "09", slug: "orgasmus", oblast: "Rozkoš a tělo", kdo: "partner, partnerka", pred: "Tvoje", tema: "rozkoš", po: "je pro mě důležitá", plain: "Žádný výkon.", bold: "Jen zvědavost.", url: "simrani.cz/intimita/orgasmus" },
  { id: "10", slug: "nahota", oblast: "Rozkoš a tělo", kdo: "partner, partnerka", pred: "Tvoje tělo je v pořádku,", tema: "jaké je", po: "", plain: "Bez studu.", bold: "Bez filtru.", url: "simrani.cz/intimita/nahota" },
  { id: "11", slug: "dirtytalk", oblast: "Rozkoš a tělo", kdo: "partner, partnerka", pred: "", tema: "Dirty talk", po: ": chci tě slyšet", plain: "Klidně šeptem.", bold: "Začni tady.", url: "simrani.cz/intimita/dirtytalk" },
  {
    id: "12", slug: "dirtytalk", oblast: "Rozkoš a tělo", kdo: "pro něj, pro ni", pred: "", tema: "Dirty talk", po: ": chci, abys to v sobě probudil", plain: "Slova si najdeš tady.", bold: "Pak je řekni mně.", url: "simrani.cz/intimita/dirtytalk",
    rod: { vychozi: "ona", ona: { po: ": chci, abys to v sobě probudila" }, on: { po: ": chci, abys to v sobě probudil" } },
  },
  { id: "13", slug: "pomucky", oblast: "Rozkoš a tělo", kdo: "pár s humorem", pred: "", tema: "Pomůcky", po: ": vyzkoušíme spolu?", plain: "Krabice v šuplíku.", bold: "Konečně s návodem.", url: "simrani.cz/intimita/pomucky" },
  { id: "14", slug: "shibari", oblast: "Kink", kdo: "zvědavý pár", pred: "Letos to zavážeme jinak:", tema: "shibari", po: "", plain: "Nejdřív slova.", bold: "Pak provazy.", url: "simrani.cz/intimita/shibari", vanoce: true },
  { id: "15", slug: "bdsm", oblast: "Kink", kdo: "zvědavý pár", pred: "", tema: "BDSM", po: ": chci, abychom si hráli bezpečně", plain: "Zvědavost je dobrý začátek.", bold: "Pravidla taky.", url: "simrani.cz/intimita/bdsm" },
  { id: "16", slug: "dominance", oblast: "Kink", kdo: "pár", pred: "Dnes vedeš ty?", tema: "Dominance a submise", po: "", plain: "Role se dají vyzkoušet.", bold: "I vyměnit.", url: "simrani.cz/intimita/dominance" },
  { id: "17", slug: "spanking", oblast: "Kink", kdo: "pár", pred: "", tema: "Spanking", po: ": řekni mi, kolik je tak akorát", plain: "Lehce, nebo pevně?", bold: "Řekni si.", url: "simrani.cz/intimita/spanking" },
  { id: "18", slug: "stopka", oblast: "Kink", kdo: "kdo začíná s kinkem", pred: "", tema: "Stopka", po: ": s tebou si troufnu víc", plain: "Hraj si odvážně.", bold: "Zastav kdykoli.", url: "simrani.cz/intimita/stopka" },
  { id: "19", slug: "latex", oblast: "Kink", kdo: "partner, partnerka", pred: "", tema: "Latex", po: "pro každé tělo, i pro to tvoje", plain: "Druhá kůže.", bold: "Vyzkoušej ji.", url: "simrani.cz/intimita/latex" },
  { id: "20", slug: "dresscode", oblast: "Kink", kdo: "partner, partnerka", pred: "", tema: "Dresscode", po: ": oblékni si, co tě baví", plain: "Oblečení mění hru.", bold: "Vyber si svoje.", url: "simrani.cz/intimita/dresscode" },
  { id: "21", slug: "swingers", oblast: "Kink", kdo: "pár", pred: "", tema: "Swingers", po: ": jen se podíváme?", plain: "Bez drbů a předsudků.", bold: "Z první ruky.", url: "simrani.cz/intimita/swingers" },
  { id: "30", slug: "clawdering", oblast: "Kink", kdo: "pár", pred: "Nech se poškrábat:", tema: "clawdering", po: "", plain: "Zní to divně, já vím.", bold: "Prý je to relax.", url: "simrani.cz/intimita/clawdering" },
  { id: "22", slug: "randeni", oblast: "Pro kamarády", kdo: "single kamarádi", pred: "Na rande", tema: "s jistotou", po: "", plain: "Půjdeš tam ty.", bold: "Slova máš tady.", url: "simrani.cz/intimita/randeni" },
  { id: "23", slug: "rozvod", oblast: "Pro kamarády", kdo: "kamarád, kamarádka po rozchodu", pred: "Po", tema: "rozchodu", po: "ti přeju lehký začátek", plain: "Je to v pořádku.", bold: "A dá se to naučit.", url: "simrani.cz/intimita/rozvod" },
  { id: "24", slug: "mista", oblast: "Pro kamarády", kdo: "kamarádi", pred: "Šimrací gang:", tema: "vyrazíme spolu na workshop?", po: "", plain: "Vyber si, kam.", bold: "Půjdu s tebou.", url: "simrani.cz/intimita/mista" },
  { id: "25", slug: "playparty", oblast: "Pro kamarády", kdo: "k výročí", pred: "K výročí poprvé na", tema: "play party?", po: "", plain: "Jen se dívat je v pořádku.", bold: "Fakt.", url: "simrani.cz/intimita/playparty" },
  { id: "26", slug: "lgbtq", oblast: "Pro kamarády", kdo: "kdokoli", pred: "Každá láska má svou abecedu:", tema: "LGBTQ+", po: "", plain: "Tady se nikdo nesoudí.", bold: "Tady se poslouchá.", url: "simrani.cz/intimita/lgbtq" },
  { id: "27", slug: "feminismus", oblast: "Pro kamarády", kdo: "kamarádka", pred: "", tema: "Feminismus", po: "i pod peřinou", plain: "Rovnost platí všude.", bold: "I tady.", url: "simrani.cz/intimita/feminismus" },
  { id: "28", slug: "abeceda", oblast: "Pro kamarády", kdo: "kdokoli", pred: "Vyber si", tema: "písmeno,", po: "já ti ho daruju", plain: "Abeceda intimity od A do Ž.", bold: "Třeba Š.", url: "simrani.cz/intimita" },
  { id: "29", slug: "hoste", oblast: "Pro kamarády", kdo: "kdokoli", pred: "Přes 40 hostů", tema: "u jednoho stolu", po: "", plain: "Terapeutky, riggeři, masérky.", bold: "A ty.", url: "simrani.cz/host" },
];

export const poukazPodleId = (id: string | null | undefined) => POUKAZY.find((p) => p.id === id);

/** Platná volba rodu pro kartu: u karty bez rodové podoby nic, jinak volba, nebo výchozí. */
export const rodKarty = (p: Poukaz, rod?: Rod | null): Rod | undefined => (p.rod ? (rod ?? p.rod.vychozi) : undefined);

/** Karta v podobě pro zvolený rod (přepíše jen pole uvedená v rod.ona / rod.on). */
export const podobaPodleRodu = (p: Poukaz, rod?: Rod | null): Poukaz => {
  const r = rodKarty(p, rod);
  return r && p.rod ? { ...p, ...p.rod[r] } : p;
};

/* Délka předplatného na líci (volitelná, výchozí neuvádět). */
export type Delka = "" | "mesic" | "pulrok" | "rok";
export const DELKY: { id: Delka; label: string; kicker: string }[] = [
  { id: "", label: "Neuvádět", kicker: "" },
  { id: "mesic", label: "Měsíc", kicker: "na měsíc" },
  { id: "pulrok", label: "Půl roku", kicker: "na půl roku" },
  { id: "rok", label: "Rok", kicker: "na rok" },
];

/** Ceny dárkového předplatného na Forendors v Kč (stejné jako na stránce /poukaz), pro strukturovaná data a llms.txt.
    Měsíční dárek nenabízíme (Jakub 7. 12. 2026), proto jen půl roku a rok. */
export const CENY_KC: { id: Exclude<Delka, "">; nazev: string; kc: number }[] = [
  { id: "pulrok", nazev: "na půl roku", kc: 1488 },
  { id: "rok", nazev: "na rok", kc: 2976 },
];
/** Přímo dialog darování na Forendors (stejný odkaz jako tlačítko na stránce). */
export const FORENDORS_DAR = "https://www.forendors.cz/darovat-predplatne?handle=simrani.cz";
/** Celý headline karty včetně akcentu, pro vyhledávače a agenty. */
export const nazevTematu = (p: Poukaz) => headlineText(p) + (p.akcent ? ` ${p.akcent}` : "");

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
