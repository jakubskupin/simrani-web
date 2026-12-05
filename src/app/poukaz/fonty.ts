import { Fraunces, Great_Vibes } from "next/font/google";

/* Písma jen pro stránku /poukaz. Layout načítá Fraunces jen v řezu normal, kurzívu by prohlížeč dopočítal
   šikmým zkosením; líc i PDF potřebují skutečnou kurzívu, proto vlastní načtení. Great Vibes je kaligrafický
   akcent („pro nás dva“) a jména na rubu PDF. */
export const frauncesKurziva = Fraunces({
  style: "italic",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  variable: "--font-fraunces-it",
  display: "swap",
});

export const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-great-vibes",
  display: "swap",
});
