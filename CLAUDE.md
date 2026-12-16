# simrani-web

Next.js (App Router, Tailwind, TypeScript) web pro podcast Šimrání — https://simrani.cz

## Deploy a workflow

- **Produkce jede z `main`** přes Vercel — merge do `main` + push = nasazení na ostro. Jediná workflow je denní sběr akcí (`.github/workflows/akce.yml`), build nekontroluje.
- **`main` dostává až dvakrát denně commit od automatu** („Kalendář akcí: denní aktualizace“, jen `src/data/akce.json`). Před pushem proto vždy `git pull --rebase origin main`.
- **Pro drobné obsahové změny nezakládej PR.** Commitni, mergni do `main` (fast-forward) a pushni — Jakub chce, aby se to propsalo rovnou do ostré verze.
- Feature branch po mergnutí smaž (lokálně i na GitHubu).
- Před pushem vždy `npm run build` — je to jediná kontrola, kterou tu máme.

## Obsah webu

- Texty a data akcí jsou **hardcoded v komponentách**, žádné CMS ani datové soubory.
- Eventy: `src/components/Events.tsx` — sekce `#eventy`, nadpis „Kde to šimrá“. Každá akce je jeden `<EventCard>`.
- **Proběhlé akce se z Events.tsx mažou** (nearchivují se). Grid je na desktopu tříslupcový (`w-[calc((100%-48px)/3)]`), na mobilu horizontální scroll — počet karet neřeš, layout sedí sám.
- Další sekce: `Hero`, `About`, `Stats`, `Festival`, `Testimonials`, `B2BStrip`/`B2BGateway`, `Footer`. Podstránky: `/konzultace`, `/pro-firmy`, `/sol`.

## Kalendář akcí /akce

- Stránka `src/app/akce/` (měsíc s vyznačeným týdnem, listování, filtry, seznam) čte `src/data/akce.json`. Ten soubor ručně neupravuj, přepisuje ho sběrač.
- Sběrač: `node scripts/akce/sber.mjs` (bez závislostí, Node 20+). `--nanecisto` jen vypíše změny, `AKCE_ROZBIT=tartaros` (nebo `vse`) zkouší výpadek. Běží dvakrát denně v GitHub Actions (`.github/workflows/akce.yml`), ručně přes Actions → Kalendář akcí → Run workflow.
- Zdroje jsou v `scripts/akce/zdroje.mjs`: jedna položka v `ZDROJE` + funkce `nacti()`. Bereme jen veřejně vypsaný název, termín, místo a odkaz; popisy ne. Když web pořadatele změní stavbu, `nacti()` má vyhodit chybu, ne vrátit prázdné pole: sběrač pak nechá poslední známé termíny, zapíše stav „chyba“ s datem `vypadekOd` a další běh to zkusí znovu. **Výpadek jednoho webu běh neshazuje a návštěvníkům se neukazuje** (Jakub 16. 12. 2026), e-mail z GitHubu přijde, jen když se nenačte ani jeden zdroj. Při práci na kalendáři proto mrkni na `vypadekOd` v `akce.json`: zdroj mimo déle než dva týdny opravit nebo pozastavit.
- BDSM klub adresu nezveřejňuje a prosí, aby ji nikdo neuváděl. Do dat ani na web ji nepsat.
- Jediný filtr na stránce jsou témata = pojmy Abecedy intimity (`temata` u akce, slugy jako v `archiv.json`). Výchozí téma má každý zdroj v `ZDROJE`, další se přidávají podle slov v názvu (`TEMATA` v `zdroje.mjs`). Štítek u akce vede na `/intimita/<pojem>`.
- Web, který roboty odmítá (Cloudflare výzva, 403), se neobchází: zdroj dostane `pozastaveno: "důvod"` a jeho známé akce doběhnou. Tak jsou vedená BDSM Písklata; Kinky Fridays (Shotgun, RA) ze stejného důvodu ve zdrojích nejsou.
- Odkaz na akci vede vždy ven na stránku pořadatele, pořadatel dovnitř na medailonek (`/host/…`) nebo místo (`/intimita/mista#…`).
- **Vlastní akce Šimrání** (Markétiny, sběrač je nenačte) se píšou ručně do `src/data/akce-vlastni.json`, sběrač ten soubor nepřepisuje; `src/lib/akce.ts` je slučuje do `AKCE`. Čas zatím neznáme = `"cely": true` a `od` s `T00:00`, web pak píše „Místo a čas doplníme“; po doplnění vyplnit `misto`, `adresa`, `mesto`, `mapa` a `od`/`do` s časem a `cely` smazat. `registrace` (odkaz na formulář) = jediné tlačítko „Zaregistrovat se“ v pruhu, v seznamu i v kartě na homepage, Přidat do kalendáře je pak jen tichý textový odkaz pod ním. Změna místa až po zveřejnění: přepsat místo a do `zmena` dát jednu větu s omluvou, ukáže se plnou korálovou pod nápisem Změna místa v pruhu, v seznamu, na homepage a v .ics. `"pripichnuto": true` = akce svítí nahoře v kartě Kalendáře na homepage, v pruhu nad filtrem /akce, červeně v mřížce i v seznamu (drží se v každém filtru témat) a den po skončení zmizí sama. „Přidat do kalendáře“ = `/akce/ics/<id>`. Odkaz `/akce?den=2026-12-16` otevře měsíc s vybraným dnem.
- Kalendář se propisuje zpět: medailonek hosta má blok Nejbližší akce (`src/components/NejblizsiAkce.tsx`, `akceHosta` v `src/lib/akce.ts`: akce z jeho zdroje + akce, kde je jmenovaný v názvu), karta místa v průvodci taky (`akceMista`). Odkaz `/akce?kdo=<zdroj>` ukáže akce jednoho pořadatele. Stránky hostů a pojmů se kvůli tomu přegenerovávají každou hodinu.

## Stránka /sol

- Trvalá adresa a QR pro ŠOL (`public/sol-qr.png`, `.svg`). Na každý ŠOL se mění jen údaje a slovo z dílu, odkaz na Meet se pošle až po správném slově.
- Změna údajů: `/sol/zmena?klic=…` (klíč v `SOL_ADMIN_KEY`, bez něj 404). Vloží se text pozvánky z kalendáře, zbytek se vyplní sám.
- Data: na Vercelu soukromý Blob store `simrani-sol` (`BLOB_READ_WRITE_TOKEN`, platí jen pro tenhle store), na lokálu `.data/sol.json`.
- Ve vývojovém režimu je odkaz v HTML kvůli ladicím datům Reactu. Ochranu ověřuj jen na produkčním buildu.

## Prostředí (Claude Code on the web)

- `node_modules` v čerstvém kontejneru chybí → před buildem `npm ci`.
- **simrani.cz je blokované egress proxy** — živý web odsud nejde načíst, takže nasazení nelze ověřit z tohoto prostředí. Netvrď, že je změna na ostro ověřená; ověření je na Jakubovi.
- `git push --delete` remote branche vrací 403 (proxy) — smazání remote branche musí Jakub udělat v GitHub UI.
