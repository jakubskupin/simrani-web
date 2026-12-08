"use client";

/* Skin dárkového předplatného (návrh 64, 8. 12. 2026). Pravidla a data v ./skiny.ts, vzhled v ./darek-skin.css.
   Režimy podle šířky okna: od 1380 px celý skin (pevné pozadí, boky, pás nad obsahem, obsah se zúží),
   1024–1379 jen pás nad obsahem, pod 1024 čtverec v obsahu (DarekSkinCtverec na místě, které určí stránka). */

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Lic, ArrowUpRight } from "@/app/poukaz/Lic";
import { frauncesKurziva, greatVibes } from "@/app/poukaz/fonty";
import { CENY_KC, vazby, type Poukaz } from "@/data/poukazy";
import { NAPOVEDA_TEXT, kartaSkinu, nastavSkin, odebirejSkin, odkazSkinu, snimekSkinu, vyberSkin, type Skin } from "./skiny";
import "./darek-skin.css";

const FONTY = `${frauncesKurziva.variable} ${greatVibes.variable}`;
const kc = (n: number) => n.toLocaleString("cs-CZ").replace(/\s/g, " ") + " Kč";

function useSkin() {
  return useSyncExternalStore(odebirejSkin, snimekSkinu, () => null);
}

/* ---------- Hrdinové kreativ (levý bok, pás na tabletu, čtverec) ---------- */

type Rezim = "bok" | "pas" | "ctverec";

function KartaPapir({ p, className = "" }: { p: Poukaz; className?: string }) {
  return (
    <span className={`ds-karta ${className}`}>
      <Lic p={p} />
    </span>
  );
}

function Kalendar() {
  return (
    <span className="ds-kalendar" aria-hidden>
      <span className="ds-kalendar-mesic">Prosinec</span>
      <span className="ds-kalendar-den">24</span>
      <span className="ds-kalendar-pod">Štědrý den</span>
    </span>
  );
}

function Bubliny({ karta }: { karta?: Poukaz }) {
  return (
    <span className="ds-bubliny" aria-hidden>
      <span className="ds-bublina">{NAPOVEDA_TEXT}</span>
      <span className="ds-bublina ds-bublina-odkaz">
        {karta && (
          <span className="ds-bublina-nahled">
            <Lic p={karta} />
          </span>
        )}
        <span className="ds-bublina-adresa">
          <strong>Dárkové předplatné Šimrání</strong>
          <span>simrani.cz/poukaz</span>
        </span>
      </span>
      <span className="ds-bublina-stav">Doručeno</span>
    </span>
  );
}

const HERO_SRCSET = [960, 1440, 1920, 2560, 3840].map((w) => `/poukaz/hero/foto-${w}.webp ${w}w`).join(", ");

function Hrdina({ s, rezim, karta, karta2 }: { s: Skin; rezim: Rezim; karta?: Poukaz; karta2?: Poukaz }) {
  const tr = `ds-hrdina ds-hrdina-${s.id} ds-r-${rezim}`;
  switch (s.id) {
    case "naslouchas":
      return (
        <span className={tr} aria-hidden>
          {rezim === "ctverec" ? (
            <img className="ds-foto" src="/poukaz/hero/foto-mobil-1080.webp" srcSet="/poukaz/hero/foto-mobil-720.webp 720w, /poukaz/hero/foto-mobil-1080.webp 1080w" sizes="420px" alt="" loading="lazy" />
          ) : (
            <img className="ds-foto" src="/poukaz/hero/foto-1920.webp" srcSet={HERO_SRCSET} sizes={rezim === "bok" ? "178vh" : "720px"} alt="" />
          )}
        </span>
      );
    case "tema":
      return (
        <span className={tr} aria-hidden>
          {karta2 && <KartaPapir p={karta2} className="ds-karta-zadni" />}
          {karta && <KartaPapir p={karta} className="ds-karta-predni" />}
        </span>
      );
    case "stedry":
      return (
        <span className={tr} aria-hidden>
          {karta && <KartaPapir p={karta} className="ds-karta-predni" />}
          <Kalendar />
        </span>
      );
    case "spolu":
      return (
        <span className={tr} aria-hidden>
          <img className="ds-foto" src={rezim === "ctverec" ? "/darek-skin/spolu-ctverec.webp" : "/darek-skin/spolu-bok.webp"} alt="" loading={rezim === "bok" ? undefined : "lazy"} />
        </span>
      );
    case "napoveda":
      return (
        <span className={tr} aria-hidden>
          <Bubliny karta={karta} />
        </span>
      );
    case "clawdering":
      return (
        <span className={tr} aria-hidden>
          <img className="ds-foto" src="/poukaz/clawdering-drapy-ze-tmy.jpg" alt="" loading={rezim === "bok" ? undefined : "lazy"} />
        </span>
      );
  }
  return null;
}

/* ---------- Texty a tlačítko ---------- */

function Headline({ s, bezTematu }: { s: Skin; bezTematu: boolean }) {
  // „Tohle téma“ na stránce bez pojmu (katalog, hosté) zní jako „Každé téma“
  const pred = s.id === "tema" && bezTematu ? "Každé téma se dá" : s.pred;
  return (
    <span className="ds-headline">
      {vazby(pred)} <em>{vazby(s.kurziva)}</em>
      {s.po ? ` ${vazby(s.po)}` : ""}
    </span>
  );
}

function Tlacitko({ s, href, sdiletUrl, className = "" }: { s: Skin; href: string; sdiletUrl?: string; className?: string }) {
  const [stav, setStav] = useState<"" | "zkopirovano">("");
  if (s.sdilet && sdiletUrl) {
    const sdilej = async () => {
      // Celá adresa až při kliknutí (na lokálu localhost, na webu simrani.cz)
      const url = new URL(sdiletUrl, window.location.origin).toString();
      const data = { title: "Nápověda k dárku", text: NAPOVEDA_TEXT, url };
      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share(data);
        } catch {}
        return;
      }
      try {
        await navigator.clipboard.writeText(`${NAPOVEDA_TEXT} ${url}`);
        setStav("zkopirovano");
        setTimeout(() => setStav(""), 3200);
      } catch {
        window.location.href = href;
      }
    };
    return (
      <button type="button" onClick={sdilej} className={`ds-tlacitko ${className}`}>
        {stav === "zkopirovano" ? "Odkaz je ve schránce" : s.cta}
        <ArrowUpRight className="ds-sipka" />
      </button>
    );
  }
  return (
    <a href={href} className={`ds-tlacitko ${className}`}>
      {s.cta}
      <ArrowUpRight className="ds-sipka" />
    </a>
  );
}

function Text({ s, bezTematu, children }: { s: Skin; bezTematu: boolean; children?: ReactNode }) {
  return (
    <span className="ds-text">
      <span className="ds-kicker">{vazby(s.kicker)}</span>
      <Headline s={s} bezTematu={bezTematu} />
      {s.plain && (
        <span className="ds-pivot">
          {vazby(s.plain)} <strong>{vazby(s.bold ?? "")}</strong>
        </span>
      )}
      {children}
    </span>
  );
}

/* ---------- Skin (desktop a tablet) ---------- */

function odkazy(s: Skin | null, pojem?: string) {
  if (!s) return { href: "/poukaz", karta: undefined, sdiletUrl: undefined };
  const karta = kartaSkinu(s, pojem);
  const href = odkazSkinu(s, pojem);
  const sdiletUrl = s.sdilet && karta ? `/poukaz?tema=${karta.id}&od=napoveda#temata` : undefined;
  return { href, karta, sdiletUrl };
}

export function DarekSkin({ pojem }: { pojem?: string }) {
  const pathname = usePathname();
  const s = useSkin();

  useEffect(() => {
    nastavSkin(vyberSkin(new URLSearchParams(window.location.search).get("skin")));
  }, [pathname]);

  // Výška připnuté hlavičky (proužek Zkušební provoz + lišta): od ní začíná pravý bok
  useEffect(() => {
    const h = document.querySelector("header.sticky");
    if (!h) return;
    const nastav = () => document.documentElement.style.setProperty("--ds-hlavicka", `${Math.round(h.getBoundingClientRect().height)}px`);
    nastav();
    const ro = new ResizeObserver(nastav);
    ro.observe(h);
    return () => ro.disconnect();
  }, []);

  const { href, karta, sdiletUrl } = odkazy(s, pojem);
  const bezTematu = !pojem || !karta || karta.slug !== pojem;
  // Druhá karta za přední (kreativa B): jiné téma, ať je vidět, že témat je víc
  const karta2 = s?.id === "tema" ? kartaSkinu({ ...s, tema: karta?.id === "06" ? "08" : "06" }) : undefined;
  // Kalendář (C) drží vánoční kartu masáže
  const kartaC = s?.id === "stedry" ? kartaSkinu({ ...s, tema: "08" }) : undefined;

  return (
    <div className={`ds ${FONTY} ds-m-${s?.motiv ?? "vino"}`} data-skin={s?.id} data-pripraveno={s ? "" : undefined}>
      {/* Pevná vrstva pod obsahem (jen celý skin): podklad a hrdina, který zajede pod obsah */}
      <div className="ds-vrstva" aria-hidden>
        {s && <Hrdina s={s} rezim="bok" karta={s.id === "stedry" ? kartaC : karta} karta2={karta2} />}
      </div>

      {/* Klik do levého boku vede na /poukaz (přístupný odkaz je v pásu) */}
      {s && <a className="ds-bok-l" href={href} tabIndex={-1} aria-hidden />}

      {/* Pravý bok: stálá nabídka, zůstává i po scrollu */}
      <aside className="ds-bok-p" aria-label="Dárkové předplatné Šimrání">
        {s && (
          <span className="ds-panel">
            <span className="ds-znak">Šimrání</span>
            <span className="ds-panel-kicker">Dárkové předplatné podcastu</span>
            <span className="ds-ceny">
              {CENY_KC.map((c) => (
                <span key={c.id} className="ds-cena">
                  <span>{c.nazev}</span>
                  <strong>{kc(c.kc)}</strong>
                </span>
              ))}
            </span>
            <span className="ds-poznamka">Kód nemá datum spotřeby.</span>
            <a href={href} className="ds-tlacitko ds-tlacitko-panel">
              Vybrat dárek
              <ArrowUpRight className="ds-sipka" />
            </a>
          </span>
        )}
      </aside>

      {/* Horní pás nad obsahem: při scrollu odjede */}
      <aside className="ds-pas" aria-label="Dárkové předplatné Šimrání">
        {s && (
          <>
            <a className="ds-pas-odkaz" href={href} tabIndex={-1} aria-hidden />
            <span className="ds-pas-hrdina">
              <Hrdina s={s} rezim="pas" karta={s.id === "stedry" ? kartaC : karta} karta2={karta2} />
            </span>
            <span className="ds-pas-vnitrek">
              <Text s={s} bezTematu={bezTematu} />
              <Tlacitko s={s} href={href} sdiletUrl={sdiletUrl} />
            </span>
          </>
        )}
      </aside>
    </div>
  );
}

/* ---------- Čtverec v obsahu (pod 1024 px) ---------- */

export function DarekSkinCtverec({ pojem }: { pojem?: string }) {
  const s = useSkin();
  const { href, karta, sdiletUrl } = odkazy(s, pojem);
  const bezTematu = !pojem || !karta || karta.slug !== pojem;
  const karta2 = s?.id === "tema" ? kartaSkinu({ ...s, tema: karta?.id === "06" ? "08" : "06" }) : undefined;
  const kartaC = s?.id === "stedry" ? kartaSkinu({ ...s, tema: "08" }) : undefined;
  return (
    <aside className={`ds-ctverec ${FONTY} ds-m-${s?.motiv ?? "vino"}`} data-skin={s?.id} data-pripraveno={s ? "" : undefined} aria-label="Dárkové předplatné Šimrání">
      {s && (
        <>
          <a className="ds-pas-odkaz" href={href} tabIndex={-1} aria-hidden />
          <Hrdina s={s} rezim="ctverec" karta={s.id === "stedry" ? kartaC : karta} karta2={karta2} />
          <span className="ds-ctverec-text">
            <Text s={s} bezTematu={bezTematu} />
            <Tlacitko s={s} href={href} sdiletUrl={sdiletUrl} />
          </span>
        </>
      )}
    </aside>
  );
}
