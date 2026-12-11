"use client";

/*
 * Přehrávač dole na stránce (Jakub 11. 12. 2026, podle webu Věrozvěstů): odkaz na minutu dílu (YouTube nebo Spotify)
 * se pustí tady a čtenář neodchází od textu. Hrají jen odkazy označené `data-prehravac` (čipy a citace),
 * Forendors zůstává odkazem, protože tam přehrávač nemáme. Ctrl, Cmd nebo prostřední tlačítko otevřou odkaz jako dřív.
 * Lišta žije v kořenovém layoutu, takže hraje dál i při přechodu na jinou stránku webu.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Hraje = { typ: "yt" | "sp"; id: string; od: number; url: string; popis: string };

type SpController = {
  loadUri: (uri: string, preferVideo?: boolean, startAt?: number) => void;
  play: () => void;
  seek: (s: number) => void;
  destroy?: () => void;
  addListener: (ev: string, cb: (e: { data: { position: number; isPaused: boolean } }) => void) => void;
};
type SpApi = { createController: (el: HTMLElement, o: object, cb: (c: SpController) => void) => void };
type YtPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (s: number, allow: boolean) => void;
  loadVideoById: (o: { videoId: string; startSeconds: number }) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
};
type YtApi = { Player: new (el: HTMLElement, o: object) => YtPlayer };
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpApi) => void;
    __simSpotifyApi?: SpApi;
    YT?: YtApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** „227“, „3m47s“ i „1h2m3s“ na vteřiny. */
const naSekundy = (t: string | null) => {
  if (!t) return 0;
  if (/^\d+$/.test(t)) return Number(t);
  const c = (r: RegExp) => Number(t.match(r)?.[1] || 0);
  return c(/(\d+)h/) * 3600 + c(/(\d+)m/) * 60 + c(/(\d+)s/);
};

/** Odkaz na YouTube nebo epizodu na Spotify → co a od kdy pustit; jiné odkazy (Forendors) nechá být. */
function rozeber(href: string): Omit<Hraje, "url" | "popis"> | null {
  let u: URL;
  try {
    u = new URL(href);
  } catch {
    return null;
  }
  const od = naSekundy(u.searchParams.get("t") || u.searchParams.get("start"));
  if (u.hostname === "youtu.be") return { typ: "yt", id: u.pathname.slice(1), od };
  if (/(^|\.)youtube\.com$/.test(u.hostname)) {
    const id = u.searchParams.get("v") || u.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1];
    return id ? { typ: "yt", id, od } : null;
  }
  const sp = u.hostname === "open.spotify.com" && u.pathname.match(/\/episode\/([A-Za-z0-9]+)/)?.[1];
  return sp ? { typ: "sp", id: sp, od } : null;
}

const cas = (s: number) => {
  const x = Math.max(0, Math.floor(s));
  const h = Math.floor(x / 3600), m = Math.floor((x % 3600) / 60), v = x % 60;
  return (h ? `${h}:${String(m).padStart(2, "0")}` : `${m}`) + `:${String(v).padStart(2, "0")}`;
};

/** Přehrávač si svůj prvek nahradí iframem: dostane vlastní dítě mimo React, ať React neuklízí cizí uzel. */
function novePlatno(obal: HTMLElement | null) {
  if (!obal) return null;
  obal.replaceChildren();
  const el = document.createElement("div");
  obal.appendChild(el);
  return el;
}

function nactiSkript(id: string, src: string) {
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.id = id;
  s.src = src;
  s.async = true;
  document.body.appendChild(s);
}

export function PrehravacLista() {
  const [hraje, setHraje] = useState<Hraje | null>(null);
  const [velky, setVelky] = useState(false);
  const [ytHraje, setYtHraje] = useState(false);
  const [ytCas, setYtCas] = useState<[number, number]>([0, 0]);
  const listaRef = useRef<HTMLDivElement>(null);
  const spHostRef = useRef<HTMLDivElement>(null);
  const ytHostRef = useRef<HTMLDivElement>(null);
  const spRef = useRef<SpController | null>(null);
  const ytRef = useRef<YtPlayer | null>(null);
  const cilRef = useRef(0);

  const pustSpotify = useCallback((h: Hraje) => {
    const uri = `spotify:episode:${h.id}`;
    cilRef.current = h.od;
    const start = (c: SpController) => {
      c.loadUri(uri, false, h.od);
      c.play();
    };
    if (spRef.current) return start(spRef.current);
    const vytvor = (api: SpApi) => {
      const el = novePlatno(spHostRef.current);
      if (!el) return;
      api.createController(el, { uri, width: "100%", height: 80 }, (c) => {
        spRef.current = c;
        // Pojistka jako u Věrozvěstů: když startAt nezabere, jednou přeskočit na cílovou vteřinu.
        c.addListener("playback_update", (e) => {
          const cil = cilRef.current;
          if (cil > 5 && !e.data.isPaused && Math.abs(e.data.position / 1000 - cil) > 10) {
            cilRef.current = 0;
            c.seek(cil);
          }
        });
        start(c);
      });
    };
    if (window.__simSpotifyApi) return vytvor(window.__simSpotifyApi);
    window.onSpotifyIframeApiReady = (api) => {
      window.__simSpotifyApi = api;
      vytvor(api);
    };
    nactiSkript("spotify-iframe-api", "https://open.spotify.com/embed/iframe-api/v1");
  }, []);

  const pustYoutube = useCallback((h: Hraje) => {
    if (ytRef.current) return ytRef.current.loadVideoById({ videoId: h.id, startSeconds: h.od });
    const vytvor = () => {
      const el = novePlatno(ytHostRef.current);
      if (!el || !window.YT) return;
      ytRef.current = new window.YT.Player(el, {
        host: "https://www.youtube-nocookie.com",
        videoId: h.id,
        width: "100%",
        height: "100%",
        playerVars: { start: h.od, autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: (e: { target: YtPlayer }) => e.target.playVideo(),
          onStateChange: (e: { data: number }) => setYtHraje(e.data === 1),
        },
      });
    };
    if (window.YT?.Player) return vytvor();
    const predtim = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      predtim?.();
      vytvor();
    };
    nactiSkript("youtube-iframe-api", "https://www.youtube.com/iframe_api");
  }, []);

  const zavri = useCallback(() => {
    ytRef.current?.destroy();
    ytRef.current = null;
    spRef.current?.destroy?.();
    spRef.current = null;
    setHraje(null);
    setVelky(false);
    setYtHraje(false);
  }, []);

  const pust = useCallback(
    (h: Hraje) => {
      // Jiný zdroj, než co právě hraje: starý přehrávač pryč, ať nehrají dva naráz.
      if (h.typ === "yt") {
        spRef.current?.destroy?.();
        spRef.current = null;
      } else {
        ytRef.current?.destroy();
        ytRef.current = null;
        setYtHraje(false);
      }
      setHraje(h);
      // Kontejner pro přehrávač musí existovat, než ho YouTube nebo Spotify převezme.
      requestAnimationFrame(() => (h.typ === "yt" ? pustYoutube(h) : pustSpotify(h)));
    },
    [pustSpotify, pustYoutube],
  );

  // Kliknutí na označený odkaz na minutu dílu: pustit tady místo odchodu na YouTube nebo Spotify.
  useEffect(() => {
    const klik = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[data-prehravac]") as HTMLAnchorElement | null;
      if (!a) return;
      const z = rozeber(a.href);
      if (!z) return;
      e.preventDefault();
      pust({ ...z, url: a.href, popis: a.dataset.prehravac || "" });
    };
    document.addEventListener("click", klik);
    return () => document.removeEventListener("click", klik);
  }, [pust]);

  // Čas u YouTube (vlastní ovládání vedle malého videa).
  useEffect(() => {
    if (hraje?.typ !== "yt") return;
    const t = window.setInterval(() => {
      const p = ytRef.current;
      if (p?.getCurrentTime) setYtCas([p.getCurrentTime() || 0, p.getDuration() || 0]);
    }, 1000);
    return () => window.clearInterval(t);
  }, [hraje?.typ]);

  // Konec stránky nesmí zůstat schovaný pod lištou.
  useEffect(() => {
    const el = listaRef.current;
    if (!hraje || !el) return;
    const ro = new ResizeObserver(() => (document.body.style.paddingBottom = `${el.offsetHeight}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.body.style.paddingBottom = "";
    };
  }, [hraje]);

  const skok = (o: number) => {
    const p = ytRef.current;
    if (p) p.seekTo(Math.max(0, (p.getCurrentTime() || 0) + o), true);
  };

  const tlacitko = "grid place-items-center rounded-full bg-[var(--gold-10)] text-[var(--cream)] hover:bg-[var(--gold-25)] transition-colors";

  return (
    <AnimatePresence>
      {hraje && (
        <motion.div
          key="prehravac"
          ref={listaRef}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          role="region"
          aria-label="Přehrávač dílu"
          className="fixed inset-x-0 bottom-0 z-[60] border-t border-[var(--gold-10)] bg-[var(--deep)]/95 backdrop-blur-lg shadow-[0_-12px_32px_rgba(0,0,0,0.45)] px-3 md:px-4 pt-2.5 [padding-bottom:calc(env(safe-area-inset-bottom,0px)+10px)] font-body"
        >
          <div className="mx-auto max-w-[760px] flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3 text-[12px] leading-none">
              <span className="flex min-w-0 items-center gap-2">
                <span className="shrink-0 tracking-[2px] uppercase text-[10px] text-[var(--gold)]">Poslech</span>
                <span className="truncate text-[var(--cream-60)]">{hraje.popis}</span>
                {hraje.od > 0 && <span className="shrink-0 tabular-nums text-[var(--cream-35)] max-[420px]:hidden">od {cas(hraje.od)}</span>}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <a href={hraje.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-[var(--gold-25)] px-2.5 py-1.5 text-[var(--gold)] hover:border-[var(--gold)]">
                  {hraje.typ === "yt" ? "YouTube" : "Spotify"} ↗
                </a>
                <button type="button" onClick={zavri} className={`${tlacitko} h-7 w-7 text-[13px]`} aria-label="Zavřít přehrávač">
                  ✕
                </button>
              </span>
            </div>

            {hraje.typ === "sp" ? (
              <div className="overflow-hidden rounded-[12px] h-[80px]">
                <div ref={spHostRef} />
              </div>
            ) : (
              <div className={velky ? "flex flex-col gap-2" : "flex items-center gap-3"}>
                <div className={`overflow-hidden rounded-[6px] bg-black aspect-video ${velky ? "w-full max-w-[520px] self-center" : "w-[128px] md:w-[160px] shrink-0"}`}>
                  <div ref={ytHostRef} className="h-full w-full [&_iframe]:h-full [&_iframe]:w-full" />
                </div>
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <button type="button" onClick={() => skok(-15)} className={`${tlacitko} h-8 w-8 text-[11px] max-[360px]:hidden`} aria-label="O 15 vteřin zpět">
                    −15
                  </button>
                  <button
                    type="button"
                    onClick={() => (ytHraje ? ytRef.current?.pauseVideo() : ytRef.current?.playVideo())}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--gold)] text-[var(--deep)] hover:brightness-110"
                    aria-label={ytHraje ? "Pozastavit" : "Přehrát"}
                  >
                    {ytHraje ? (
                      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><rect x="2" y="1" width="3.5" height="12" rx="1" fill="currentColor" /><rect x="8.5" y="1" width="3.5" height="12" rx="1" fill="currentColor" /></svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M3 1.5v11l9.5-5.5z" fill="currentColor" /></svg>
                    )}
                  </button>
                  <button type="button" onClick={() => skok(15)} className={`${tlacitko} h-8 w-8 text-[11px] max-[360px]:hidden`} aria-label="O 15 vteřin dopředu">
                    +15
                  </button>
                  <span className="ml-1 tabular-nums text-[12px] text-[var(--cream-60)] whitespace-nowrap">
                    {cas(ytCas[0])}
                    {ytCas[1] > 0 && <span className="text-[var(--cream-35)]"> / {cas(ytCas[1])}</span>}
                  </span>
                  <button type="button" onClick={() => setVelky((v) => !v)} className="ml-auto shrink-0 text-[12px] text-[var(--gold)] underline decoration-[var(--gold-25)] underline-offset-4 hover:decoration-[var(--gold)]">
                    {velky ? "Zmenšit" : "Zvětšit"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
