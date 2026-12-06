import type { Metadata } from "next";
import { PoukazStranka } from "./PoukazStranka";

const TITULEK = "Dárkové předplatné Šimrání: daruj péči o vztah";
const POPIS =
  "Vyber téma z Abecedy intimity, vytiskni si dárkové předplatné podcastu Šimrání doma na A4 a přelož. Platba na Forendors, kód a QR uvnitř.";

// OG obrázek zatím výchozí (og-simrani.png), titulek a popis vlastní, ať sdílený odkaz neříká jen „Podcast o intimitě“.
export const metadata: Metadata = {
  title: TITULEK,
  description: POPIS,
  alternates: { canonical: "/poukaz" },
  openGraph: {
    title: TITULEK,
    description: POPIS,
    url: "/poukaz",
    type: "website",
    locale: "cs_CZ",
    siteName: "Šimrání",
    images: [{ url: "/og-simrani.png", width: 1200, height: 630, alt: "Šimrání, podcast o intimitě" }],
  },
  twitter: { card: "summary_large_image", title: TITULEK, description: POPIS, images: ["/og-simrani.png"] },
};

export default function PoukazPage() {
  return <PoukazStranka />;
}
