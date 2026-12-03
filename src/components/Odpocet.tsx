"use client";

import { useEffect, useState } from "react";
import { odpocet } from "./pripichnuto";

/* Odpočet do akce podle dnešního data v Praze. Stránka může být vygenerovaná dřív (homepage se
   přegenerovává po hodinách), proto se „dnes“ po načtení dopočítá v prohlížeči. */
export function Odpocet({ den, dnes: dnesServer }: { den: string; dnes: string }) {
  const [dnes, setDnes] = useState(dnesServer);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDnes(new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague" }).format(new Date()));
  }, []);
  return <>{odpocet(den, dnes)}</>;
}
