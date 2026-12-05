"use client";

import { motion, useReducedMotion } from "framer-motion";
import { poukazPodleId } from "@/data/poukazy";
import { Lic } from "./Lic";

/* Vějíř tří líců v hero (18 tantra vpředu, 11 shibari, 08 rande vzadu). Při načtení se rozevře ze stohu. */
const KARTY = [
  { id: "08", left: "0%", top: "4%", rotate: -9 },
  { id: "11", left: "9%", top: "24%", rotate: -2.5 },
  { id: "18", left: "17%", top: "45%", rotate: 4.5 },
];

export function Vejir() {
  const klid = useReducedMotion();
  return (
    <div aria-hidden className="relative w-full max-w-[620px] mx-auto aspect-[1.22/1]">
      {KARTY.map((k, i) => {
        const p = poukazPodleId(k.id)!;
        return (
          <motion.div
            key={k.id}
            className="absolute w-[82%] rounded-[2px] shadow-[0_30px_70px_rgba(10,2,8,0.65)]"
            style={{ left: k.left, top: k.top }}
            initial={klid ? false : { opacity: 0, rotate: 0, y: 40 }}
            animate={{ opacity: 1, rotate: k.rotate, y: 0 }}
            whileHover={klid ? undefined : { rotate: k.rotate * 1.35, y: -8 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 + i * 0.12 }}
          >
            <Lic p={p} />
          </motion.div>
        );
      })}
    </div>
  );
}
