/* PDF k tisku dárkového předplatného: jedna A4 na výšku, přeloží se na třetiny do karty 210 × 99 mm.
   Vzniká jen v prohlížeči (dynamický import), nic se neposílá na server.
   Pásy: nahoře rub (otočený o 180°), uprostřed líc, dole skrytý panel s kódem a QR (otočený o 180°).
   Skládání: nejdřív spodní třetina dozadu, pak horní třetina dozadu. Plátno 2480 × 3508 px = 300 dpi. */

import { PDFDocument } from "pdf-lib";
import QRCode from "qrcode";
import { DISKRETNI, kickerLice, mezeraPo, vazby, type Delka, type Poukaz } from "@/data/poukazy";
import { BARVY, MIRY, POZNAMKY_KODU, krokySkryte, obsahQr as obsahQrKodu } from "./navrh";
import { S_GLYF, S_SLEPOTISK } from "./sGlyf";

const W = 2480;
const H = 3508;
const LOM1 = 1169;
const LOM2 = 2339;
/** Vínové pole líce v bílé paspartě (asi 8 mm od boků i lomů). */
const POLE = { x: 94, y: 1263, w: 2386 - 94, h: 2245 - 1263 };
const QR_PX = 331;

export type ZadaniPdf = {
  /** Karta už v rodové podobě zvolené v generátoru (podobaPodleRodu). */
  p: Poukaz;
  pro: string;
  od: string;
  kod: string;
  delka: Delka;
  diskretni: boolean;
  /** Prvek uvnitř stránky /poukaz (kvůli proměnným písem z next/font). */
  koren: HTMLElement;
};

type Pisma = { fraunces: string; kurziva: string; bric: string; kaligrafie: string };
type Ctx = CanvasRenderingContext2D;

/* Optická velikost: Fraunces má osu opsz, kterou prohlížeč nastaví podle velikosti písma. Na plátně by
   120px headline dostal úzký displejový řez, kdežto líc na webu (asi 620 px široký) má řez pro ~33 px.
   Proto se všechen text kreslí zmenšený o OPT a zvětší transformací: tvar písmen sedí s webem. */
const OPT = 620 / POLE.w;
const pf = (styl: string, vaha: number, px: number, rodina: string) => `${styl} ${vaha} ${px * OPT}px ${rodina}`;

function zmer(ctx: Ctx, font: string, t: string) {
  ctx.font = font;
  return ctx.measureText(t).width / OPT;
}

function pis(ctx: Ctx, font: string, t: string, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 / OPT, 1 / OPT);
  ctx.font = font;
  ctx.fillText(t, 0, 0);
  ctx.restore();
}

/* ---------- písma ---------- */

/** Skutečné jméno rodiny písma z next/font: zjistí se z vypočteného stylu dočasného prvku. */
function rodina(koren: HTMLElement, nastav: (s: HTMLSpanElement) => void) {
  const s = document.createElement("span");
  s.setAttribute("aria-hidden", "true");
  s.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;left:-9999px";
  nastav(s);
  s.textContent = "Š";
  koren.appendChild(s);
  const f = getComputedStyle(s).fontFamily;
  s.remove();
  return f;
}

async function pripravPisma(koren: HTMLElement): Promise<Pisma> {
  const pisma: Pisma = {
    fraunces: rodina(koren, (s) => (s.className = "font-headline")),
    kurziva: rodina(koren, (s) => (s.style.fontFamily = "var(--font-fraunces-it), var(--font-fraunces), serif")),
    bric: rodina(koren, (s) => (s.className = "font-body")),
    kaligrafie: rodina(koren, (s) => (s.style.fontFamily = "var(--font-great-vibes), cursive")),
  };
  // Vzorek s diakritikou, jinak by se načetla jen latinská podmnožina (latin-ext má vlastní soubor).
  const vzorek = "ŠšěčřžýáíéůúťďňĚČŘŽÝÁÍÉŮÚŤĎŇ Aa09:·„“";
  await document.fonts.ready;
  await Promise.all(
    [
      pf("normal", 400, 100, pisma.fraunces),
      pf("italic", 400, 100, pisma.kurziva),
      pf("normal", 300, 100, pisma.bric),
      pf("normal", 400, 100, pisma.bric),
      pf("normal", 500, 100, pisma.bric),
      pf("normal", 600, 100, pisma.bric),
      pf("normal", 400, 100, pisma.kaligrafie),
    ].map((f) => document.fonts.load(f, vzorek).catch(() => [])),
  );
  return pisma;
}

/* ---------- pomocníci pro text ---------- */

type Slovo = { t: string; font: string; barva: string; px: number; mezera: boolean; akcent?: boolean; alfa?: number };

function slova(text: string, styl: Omit<Slovo, "t" | "mezera">, prvniMezera: boolean): Slovo[] {
  return text
    .split(" ")
    .filter(Boolean)
    .map((t, i) => ({ ...styl, t, mezera: i > 0 || prvniMezera }));
}

const sirka = (ctx: Ctx, s: Pick<Slovo, "t" | "font">) => zmer(ctx, s.font, s.t);
const mezeraSirka = (ctx: Ctx, font: string) => zmer(ctx, font, " ");

/** Zalomí bohatý text do řádků; slova bez mezery před sebou (dvojtečka za tématem) drží s předchozím. */
function zalomit(ctx: Ctx, vstup: Slovo[], maxW: number): Slovo[][] {
  const shluky: Slovo[][] = [];
  for (const s of vstup) {
    if (!s.mezera && shluky.length) shluky[shluky.length - 1].push(s);
    else shluky.push([s]);
  }
  const radky: Slovo[][] = [];
  let radek: Slovo[] = [];
  let w = 0;
  for (const sh of shluky) {
    const shW = sh.reduce((a, s) => a + sirka(ctx, s), 0);
    const mz = radek.length ? mezeraSirka(ctx, sh[0].font) : 0;
    if (radek.length && w + mz + shW > maxW) {
      radky.push(radek);
      radek = [];
      w = 0;
    }
    w += (radek.length ? mz : 0) + shW;
    radek.push(...sh);
  }
  if (radek.length) radky.push(radek);
  return radky;
}

function vyskaRadku(radek: Slovo[], proklad: number) {
  return Math.max(...radek.filter((s) => !s.akcent).map((s) => s.px), radek[0]?.px ?? 0) * proklad;
}

/** Vykreslí řádek bohatého textu od x na účaří y. */
function kresliRadek(ctx: Ctx, radek: Slovo[], x: number, y: number) {
  radek.forEach((s, i) => {
    if (i > 0 && s.mezera) x += mezeraSirka(ctx, s.font);
    ctx.fillStyle = s.barva;
    ctx.globalAlpha = s.alfa ?? 1;
    const w = zmer(ctx, s.font, s.t);
    if (s.akcent) {
      ctx.save();
      ctx.translate(x + s.px * 0.2, y - s.px * 0.15);
      ctx.rotate((-6 * Math.PI) / 180);
      pis(ctx, s.font, s.t, 0, 0);
      ctx.restore();
      x += s.px * 0.2;
    } else {
      pis(ctx, s.font, s.t, x, y);
    }
    x += w;
  });
  ctx.globalAlpha = 1;
}

function prostrkanaSirka(ctx: Ctx, font: string, t: string, tr: number) {
  let w = 0;
  for (const ch of t) w += zmer(ctx, font, ch) + tr;
  return w - tr;
}

/** Prostrkaný text po znacích (letterSpacing na plátně neumí všechny prohlížeče). */
function prostrkany(ctx: Ctx, font: string, t: string, x: number, y: number, tr: number, zarovnani: "left" | "center" = "left") {
  const puvodni = ctx.textAlign;
  ctx.textAlign = "left";
  if (zarovnani === "center") x -= prostrkanaSirka(ctx, font, t, tr) / 2;
  for (const ch of t) {
    pis(ctx, font, ch, x, y);
    x += zmer(ctx, font, ch) + tr;
  }
  ctx.textAlign = puvodni;
}

/** Jednoduché zalomení prostého textu do šířky. */
function zalomProsty(ctx: Ctx, font: string, t: string, maxW: number) {
  const radky: string[] = [];
  let r = "";
  for (const s of t.split(" ")) {
    const zkus = r ? `${r} ${s}` : s;
    if (r && zmer(ctx, font, zkus) > maxW) {
      radky.push(r);
      r = s;
    } else r = zkus;
  }
  if (r) radky.push(r);
  return radky;
}

/** Šipka vpravo nahoru (stejná jako na webu), čtverec o hraně a s levým horním rohem v x, y. */
function sipka(ctx: Ctx, x: number, y: number, a: number, barva: string) {
  const k = a / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.strokeStyle = barva;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(7, 17);
  ctx.lineTo(17, 7);
  ctx.moveTo(8, 7);
  ctx.lineTo(17, 7);
  ctx.lineTo(17, 16);
  ctx.stroke();
  ctx.restore();
}

function zaoblenyObdelnik(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Eliptický radiální přechod přes obdélník (jako CSS radial-gradient ellipse). */
function elipsa(ctx: Ctx, rect: typeof POLE, cx: number, cy: number, rx: number, ry: number, zastavky: [number, string][]) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  for (const [o, c] of zastavky) g.addColorStop(o, c);
  ctx.fillStyle = g;
  const k = rx / ry;
  ctx.fillRect(rect.x - cx, (rect.y - cy) * k, rect.w, rect.h * k);
  ctx.restore();
}

/** Pás otočený o 180°: lokální souřadnice x 0..W, y y0..y1; lokální y0 leží fyzicky u y1. */
function otocenyPas(ctx: Ctx, y0: number, y1: number, kresli: () => void) {
  ctx.save();
  ctx.setTransform(-1, 0, 0, -1, W, y0 + y1);
  kresli();
  ctx.restore();
}

function nactiObrazek(src: string) {
  return new Promise<HTMLImageElement>((ok, chyba) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => chyba(new Error(`Obrázek ${src} se nenačetl`));
    img.src = src;
  });
}

/* ---------- líc ---------- */

function kresliLic(ctx: Ctx, z: ZadaniPdf, pisma: Pisma, zrno: HTMLImageElement | null) {
  const { x: fx, y: fy, w: fw, h: fh } = POLE;
  const u = fw / 100;
  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();

  ctx.fillStyle = BARVY.claret;
  ctx.fillRect(fx, fy, fw, fh);
  elipsa(ctx, POLE, fx + 0.12 * fw, fy + 0.08 * fh, 0.75 * fw, 0.95 * fh, [
    [0, BARVY.zare],
    [0.35, "rgba(138,42,69,0.55)"],
    [0.7, "rgba(138,42,69,0)"],
    [1, "rgba(138,42,69,0)"],
  ]);
  elipsa(ctx, POLE, fx + 0.38 * fw, fy + 0.45 * fh, 1.1 * fw, 1.3 * fh, [
    [0, "rgba(61,15,31,0)"],
    [0.5, "rgba(61,15,31,0)"],
    [1, "rgba(61,15,31,0.85)"],
  ]);

  // Velké vytlačené Š (varianta 32-1): stín vpravo dole, světlo vlevo nahoře, plocha navrch, pod zrnem
  const S = S_SLEPOTISK;
  const meritko = (S.vyska * u) / S_GLYF.h;
  const glyf = new Path2D(S_GLYF.d);
  const vrstva = (dx: number, dy: number, barva: string, alfa: number) => {
    ctx.save();
    ctx.translate(fx + (S.x + dx) * u, fy + (S.y + dy) * u);
    ctx.scale(meritko, meritko);
    ctx.globalAlpha = alfa;
    ctx.fillStyle = barva;
    ctx.fill(glyf);
    ctx.restore();
  };
  vrstva(S.posun, S.posun, S.stin.barva, S.stin.alfa);
  vrstva(-S.posun, -S.posun, S.svetlo.barva, S.svetlo.alfa);
  vrstva(0, 0, S.plocha, 1);

  if (zrno) {
    // background-size: cover
    const k = Math.max(fw / zrno.width, fh / zrno.height);
    const zw = zrno.width * k;
    const zh = zrno.height * k;
    ctx.globalAlpha = 0.35;
    ctx.drawImage(zrno, fx + (fw - zw) / 2, fy + (fh - zh) / 2, zw, zh);
    ctx.globalAlpha = 1;
  }

  const x = fx + MIRY.padX * u;
  const horni = fy + MIRY.padY * u;
  const dolni = fy + fh - MIRY.padY * u;

  // wordmark
  const wm = MIRY.wordmark * u;
  ctx.fillStyle = BARVY.ivory;
  pis(ctx, pf("normal", 400, wm, pisma.fraunces), "Šimrání", x, horni + 0.86 * wm);

  // adresa dole
  const ad = MIRY.adresa * u;
  if (!z.diskretni) {
    const ikona = 0.85 * ad;
    sipka(ctx, x, dolni - ad / 2 - ikona / 2, ikona, BARVY.zlata);
    ctx.fillStyle = BARVY.ivory;
    pis(ctx, pf("normal", 500, ad, pisma.bric), z.p.url, x + ikona + 1.1 * u, dolni - 0.2 * ad);
  }

  // střední blok: kicker, headline, pivot
  const h = z.diskretni ? { pred: DISKRETNI.pred, tema: DISKRETNI.tema, po: "" } : { pred: z.p.pred, tema: z.p.tema, po: z.p.po };
  const akcent = z.diskretni ? undefined : z.p.akcent;
  const delka = `${h.pred ? h.pred + " " : ""}${h.tema}${mezeraPo(h.po)}${h.po}`.length + (akcent?.length ?? 0);
  const B = (delka > MIRY.dlouhy ? MIRY.headlineDlouhy : MIRY.headline) * u;
  const vstup: Slovo[] = [
    ...slova(vazby(h.pred), { font: pf("normal", 400, B, pisma.fraunces), barva: BARVY.ivory, px: B }, false),
    ...slova(vazby(h.tema), { font: pf("italic", 400, B * MIRY.tema, pisma.kurziva), barva: BARVY.zlata, px: B * MIRY.tema }, !!h.pred),
    ...slova(vazby(h.po), { font: pf("normal", 400, B, pisma.fraunces), barva: BARVY.ivory, px: B }, mezeraPo(h.po) === " "),
    ...(akcent ? [{ t: akcent, font: pf("normal", 400, B * MIRY.akcent, pisma.kaligrafie), barva: BARVY.zlata, px: B * MIRY.akcent, mezera: true, akcent: true }] : []),
  ];
  const radky = zalomit(ctx, vstup, MIRY.sirkaTextu * u);
  const vysky = radky.map((r) => vyskaRadku(r, MIRY.radek));
  const kk = MIRY.kicker * u;
  const pv = MIRY.pivot * u;

  // Citace hosta pod pivotem (jen když líc téma ukazuje): text kurzívou, za ním drobně jméno zlatě
  const citace = z.diskretni ? undefined : z.p.citace;
  const ci = MIRY.citace * u;
  const ciKdo = MIRY.citaceKdo * u;
  const citRadky = citace
    ? zalomit(
        ctx,
        [
          ...slova(`„${vazby(citace.text)}“`, { font: pf("italic", 400, ci, pisma.kurziva), barva: BARVY.ivory, px: ci, alfa: MIRY.citaceAlfa }, false),
          { t: `· ${citace.kdo}`, font: pf("normal", 500, ciKdo, pisma.bric), barva: BARVY.zlata, px: ci, mezera: true },
        ],
        MIRY.sirkaCitace * u,
      )
    : [];
  const citVyska = citRadky.length ? MIRY.mezeraCitace * u + citRadky.length * ci * 1.375 : 0;

  const blok = kk + MIRY.mezeraKicker * u + vysky.reduce((a, b) => a + b, 0) + MIRY.mezeraPivot * u + pv * 1.25 + citVyska;
  const volno = dolni - ad - (horni + wm);
  let y = horni + wm + (volno - blok) / 2;

  ctx.fillStyle = BARVY.zlata;
  prostrkany(ctx, pf("normal", 500, kk, pisma.bric), kickerLice(z.delka).toLocaleUpperCase("cs"), x, y + 0.8 * kk, MIRY.kickerTracking * u);
  y += kk + MIRY.mezeraKicker * u;

  radky.forEach((r, i) => {
    const vr = vysky[i];
    kresliRadek(ctx, r, x, y + vr * 0.78);
    y += vr;
  });
  y += MIRY.mezeraPivot * u;

  const pivot: Slovo[] = z.diskretni
    ? slova(DISKRETNI.text, { font: pf("normal", 300, pv, pisma.bric), barva: BARVY.ivory, px: pv, alfa: 0.8 }, false)
    : [
        ...slova(vazby(z.p.plain), { font: pf("normal", 300, pv, pisma.bric), barva: BARVY.ivory, px: pv, alfa: 0.8 }, false),
        ...slova(vazby(z.p.bold), { font: pf("normal", 600, pv, pisma.bric), barva: BARVY.ivory, px: pv }, true),
      ];
  kresliRadek(ctx, pivot, x, y + pv * 0.95);
  y += pv * 1.25;

  if (citRadky.length) {
    y += MIRY.mezeraCitace * u;
    for (const r of citRadky) {
      kresliRadek(ctx, r, x, y + ci * 1.05);
      y += ci * 1.375;
    }
  }

  ctx.restore();
}

/* ---------- rub (horní pás, otočený) ---------- */

function kresliRub(ctx: Ctx, z: ZadaniPdf, pisma: Pisma) {
  otocenyPas(ctx, 0, LOM1, () => {
    const cx = W / 2;
    ctx.fillStyle = BARVY.claret;
    ctx.textAlign = "center";
    pis(ctx, pf("normal", 400, 88, pisma.fraunces), "Šimrání", cx, 330);
    ctx.globalAlpha = 0.78;
    pis(ctx, pf("normal", 400, 32, pisma.bric), "dárkové předplatné podcastu Šimrání", cx, 396);
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";

    const radek = (popis: string, jmeno: string, y: number) => {
      const x0 = 560;
      const x1 = 680;
      const x2 = 1920;
      ctx.fillStyle = BARVY.claret;
      pis(ctx, pf("normal", 500, 36, pisma.bric), popis, x0, y);
      ctx.strokeStyle = "rgba(107,26,51,0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, y + 14);
      ctx.lineTo(x2, y + 14);
      ctx.stroke();
      if (jmeno) {
        let px = 128;
        const max = x2 - x1 - 80;
        const w = zmer(ctx, pf("normal", 400, px, pisma.kaligrafie), jmeno);
        if (w > max) px = Math.max(56, (px * max) / w);
        pis(ctx, pf("normal", 400, px, pisma.kaligrafie), jmeno, x1 + 40, y - 2);
      }
    };
    radek("Pro", z.pro, 650);
    radek("Od", z.od, 860);
  });
}

/* ---------- skrytý panel (dolní pás, otočený) ---------- */

async function kresliSkryty(ctx: Ctx, z: ZadaniPdf, pisma: Pisma) {
  const obsahQr = obsahQrKodu(z.kod);
  const qr = QRCode.create(obsahQr, { errorCorrectionLevel: "M" });

  otocenyPas(ctx, LOM2, H, () => {
    // ly = 0 je fyzicky dolní hrana listu, ly = 1169 je lom
    const Y = (ly: number) => LOM2 + ly;
    const L = 190;
    const R = W - 190;
    let ly = 230;

    if (z.diskretni) {
      const B = 72;
      const vstup: Slovo[] = [
        ...slova(vazby(z.p.pred), { font: pf("normal", 400, B, pisma.fraunces), barva: BARVY.claret, px: B }, false),
        ...slova(vazby(z.p.tema), { font: pf("italic", 400, B * MIRY.tema, pisma.kurziva), barva: "#9A6F3E", px: B * MIRY.tema }, !!z.p.pred),
        ...slova(vazby(z.p.po), { font: pf("normal", 400, B, pisma.fraunces), barva: BARVY.claret, px: B }, mezeraPo(z.p.po) === " "),
        ...(z.p.akcent ? [{ t: z.p.akcent, font: pf("normal", 400, B * MIRY.akcent, pisma.kaligrafie), barva: "#9A6F3E", px: B * MIRY.akcent, mezera: true, akcent: true }] : []),
      ];
      for (const r of zalomit(ctx, vstup, R - L)) {
        const vr = vyskaRadku(r, 1.08);
        kresliRadek(ctx, r, L, Y(ly + vr * 0.8));
        ly += vr;
      }
      ly += 40;
    }

    ctx.fillStyle = BARVY.claret;
    ctx.globalAlpha = 0.8;
    pis(ctx, pf("normal", 500, 40, pisma.bric), "Začni tady", L, Y(ly + 36));
    ctx.globalAlpha = 1;
    ly += 56;

    const ad = z.diskretni ? 70 : 84;
    sipka(ctx, L, Y(ly + ad * 0.12), ad * 0.8, BARVY.zlata);
    ctx.fillStyle = BARVY.claret;
    pis(ctx, pf("normal", 600, ad, pisma.bric), z.p.url, L + ad * 0.95, Y(ly + ad * 0.82));
    ly += ad + 44;

    ctx.strokeStyle = "rgba(107,26,51,0.22)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(L, Y(ly));
    ctx.lineTo(R, Y(ly));
    ctx.stroke();
    ly += 70;

    const radaY = ly;

    // Aktivační kód
    ctx.fillStyle = BARVY.claret;
    pis(ctx, pf("normal", 500, 36, pisma.bric), "Aktivační kód", L, Y(radaY + 30));
    const box = { x: L, y: Y(radaY + 60), w: 620, h: 170 };
    zaoblenyObdelnik(ctx, box.x, box.y, box.w, box.h, 18);
    ctx.fillStyle = "#FBF6EF";
    ctx.fill();
    ctx.strokeStyle = BARVY.claret;
    ctx.lineWidth = 4;
    ctx.stroke();
    if (z.kod) {
      let px = 88;
      let tr = px * 0.3;
      const max = box.w - 70;
      const sw = prostrkanaSirka(ctx, pf("normal", 600, px, pisma.bric), z.kod, tr);
      if (sw > max) {
        px = (px * max) / sw;
        tr = px * 0.3;
      }
      ctx.fillStyle = BARVY.claret;
      prostrkany(ctx, pf("normal", 600, px, pisma.bric), z.kod, box.x + box.w / 2, box.y + box.h / 2 + px * 0.36, tr, "center");
    }
    ctx.fillStyle = BARVY.claret;
    ctx.globalAlpha = 0.78;
    pis(ctx, pf("normal", 400, 28, pisma.bric), POZNAMKY_KODU[0], L, Y(radaY + 60 + 170 + 56));
    pis(ctx, pf("normal", 400, 28, pisma.bric), POZNAMKY_KODU[1], L, Y(radaY + 60 + 170 + 94));
    ctx.globalAlpha = 1;

    // Tři kroky
    const kroky = krokySkryte(z.kod);
    const kx = 930;
    const kmax = 1830 - (kx + 76);
    let ky = radaY + 30;
    kroky.forEach((t, i) => {
      ctx.fillStyle = BARVY.claret;
      pis(ctx, pf("italic", 400, 64, pisma.kurziva), String(i + 1), kx, Y(ky + 14));
      const fk = pf("normal", 400, 34, pisma.bric);
      const radky = zalomProsty(ctx, fk, vazby(t), kmax);
      radky.forEach((r, j) => pis(ctx, fk, r, kx + 76, Y(ky + j * 46)));
      ky += radky.length * 46 + 52;
    });

    // QR: tmavé moduly na bílém, tichá zóna 4 moduly zůstává bílá
    const n = qr.modules.size;
    const m = QR_PX / n;
    const qx = R - QR_PX;
    const qy = Y(radaY);
    ctx.fillStyle = BARVY.deep;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!qr.modules.data[r * n + c]) continue;
        const x0 = Math.round(qx + c * m);
        const y0 = Math.round(qy + r * m);
        ctx.fillRect(x0, y0, Math.round(qx + (c + 1) * m) - x0, Math.round(qy + (r + 1) * m) - y0);
      }
    }
  });
}

/* ---------- celý list ---------- */

export async function vykreslitList(z: ZadaniPdf) {
  const pisma = await pripravPisma(z.koren);
  const zrno = await nactiObrazek("/poukaz/zrno-svetle.png").catch(() => null);

  const platno = document.createElement("canvas");
  platno.width = W;
  platno.height = H;
  const ctx = platno.getContext("2d");
  if (!ctx) throw new Error("Plátno není k dispozici");
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);

  kresliRub(ctx, z, pisma);
  kresliLic(ctx, z, pisma, zrno);
  await kresliSkryty(ctx, z, pisma);

  // Značky lomu na bocích
  ctx.strokeStyle = BARVY.lom;
  ctx.lineWidth = 3;
  for (const y of [LOM1, LOM2]) {
    ctx.beginPath();
    ctx.moveTo(71, y);
    ctx.lineTo(142, y);
    ctx.moveTo(2338, y);
    ctx.lineTo(2409, y);
    ctx.stroke();
  }

  // Návod k tisku dole, nepřevrácený (čte ho ten, kdo tiskne)
  ctx.fillStyle = "#9A918A";
  ctx.textAlign = "center";
  pis(ctx, pf("normal", 400, 28, pisma.bric), "Tiskni na A4 na výšku, měřítko 100 %. Nejdřív přelož spodní třetinu dozadu, pak horní.", W / 2, H - 170);
  ctx.textAlign = "left";

  return platno;
}

export async function vytvoritPdf(z: ZadaniPdf) {
  const platno = await vykreslitList(z);
  const jpeg = await new Promise<Blob>((ok, chyba) =>
    platno.toBlob((b) => (b ? ok(b) : chyba(new Error("JPEG se nepodařilo vytvořit"))), "image/jpeg", 0.92),
  );
  // Safari na iPhonu plátno sám včas neuvolní: po dvou až třech PDF by narazil na strop paměti plátek
  // a getContext vrátil null („Plátno není k dispozici“). Proto plátno hned vynulovat.
  platno.width = 0;
  platno.height = 0;
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Dárkové předplatné Šimrání: ${z.p.url}`);
  pdf.setAuthor("Šimrání");
  pdf.setCreator("simrani.cz/poukaz");
  pdf.setLanguage("cs-CZ");
  const obr = await pdf.embedJpg(await jpeg.arrayBuffer());
  const strana = pdf.addPage([595.28, 841.89]);
  strana.drawImage(obr, { x: 0, y: 0, width: 595.28, height: 841.89 });
  const bajty = await pdf.save();
  return new Blob([bajty as BlobPart], { type: "application/pdf" });
}

/** Název nese id i slug (dvě karty mohou mít stejný slug). */
export const nazevSouboru = (p: Poukaz) => `simrani-darkove-predplatne-${p.id}-${p.slug}.pdf`;

/** Stáhne PDF a vrátí adresu souboru pro záložní odkaz (Safari na iPhonu stažení po čekání občas sám nespustí). */
/** okno: záložka otevřená už při klepnutí (iPhone, iPad), PDF se načte do ní a stránka zůstane. Bez okna klasické stažení. */
export async function stahnoutPdf(z: ZadaniPdf, okno?: Window | null) {
  const blob = await vytvoritPdf(z);
  const url = URL.createObjectURL(blob);
  const nazev = nazevSouboru(z.p);
  if (okno && !okno.closed) {
    if (/CriOS/.test(navigator.userAgent)) {
      // Chrome na iOS blob z jiné záložky neotevře, data URL ano (stejný obchvat jako FileSaver.js)
      okno.location.href = await new Promise<string>((ok, chyba) => {
        const r = new FileReader();
        r.onload = () => ok(String(r.result));
        r.onerror = () => chyba(r.error);
        r.readAsDataURL(blob);
      });
    } else {
      okno.location.href = url;
    }
  } else {
    const a = document.createElement("a");
    a.href = url;
    a.download = nazev;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  setTimeout(() => URL.revokeObjectURL(url), 10 * 60_000);
  return { url, nazev };
}
