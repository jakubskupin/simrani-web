"use client";

import { useEffect, useState } from "react";

/* Smyčka 16 s ze studia bez zvuku (střih ze záběrů Šimrání 256, Rychlojeskyňky a Hodně Někde E26).
   Na mobilu svislá verze 9:16. Bez tlačítka Přehrát; při omezení pohybu v systému zůstane jen první snímek. */
const DESKTOP = { video: "/studio/video/studio-smycka.mp4", poster: "/studio/video/studio-smycka.jpg" };
const MOBIL = { video: "/studio/video/studio-smycka-mobil.mp4", poster: "/studio/video/studio-smycka-mobil.jpg" };

export function HeroVideo() {
  const [zdroj, setZdroj] = useState<typeof DESKTOP | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setZdroj(window.matchMedia("(max-width: 767px)").matches ? MOBIL : DESKTOP);
  }, []);

  return (
    <div className="absolute inset-0" aria-hidden>
      <picture>
        <source media="(max-width: 767px)" srcSet={MOBIL.poster} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={DESKTOP.poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      {zdroj && (
        <video
          key={zdroj.video}
          src={zdroj.video}
          poster={zdroj.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}
