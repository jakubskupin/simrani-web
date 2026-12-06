import type { Metadata } from "next";
import { PoukazStranka } from "./PoukazStranka";

const TITULEK = "Dárkové předplatné Šimrání: daruj péči o vztah";
const POPIS =
  "Vyber téma z Abecedy intimity, vytiskni si dárkové předplatné podcastu Šimrání doma na A4 a přelož. Platba na Forendors, kód a QR uvnitř.";

// Titulek a popis vlastní, ať sdílený odkaz neříká jen „Podcast o intimitě“. OG obrázek 54-5 z pen.dev „Šimrá to i po Vánocích“
// (Jakub 6. 12. 2026 večer), fotka z heroa; zdroj navrhy-poukazy/52-og/og-54-5.png.
const OG = { url: "/og-poukaz.jpg", width: 1200, height: 630, alt: "Šimrá to i po Vánocích. Dárkové předplatné Šimrání" };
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
    images: [OG],
  },
  twitter: { card: "summary_large_image", title: TITULEK, description: POPIS, images: [OG.url] },
};

export default function PoukazPage() {
  return <PoukazStranka />;
}
