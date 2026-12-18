import { Suspense } from "react";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { YouTube } from "@/components/YouTube";
import { Testimonials } from "@/components/Testimonials";
import { StartHere } from "@/components/StartHere";
import { Forendors } from "@/components/Forendors";
import { About } from "@/components/About";
import { Events } from "@/components/Events";
import { CTAMarquee } from "@/components/CTAMarquee";
import { Footer } from "@/components/Footer";
import { AnimatedSection } from "@/components/AnimatedSection";
import { ArchivTeaser } from "@/components/ArchivTeaser";
import { DarekSekce } from "@/components/DarekSekce";

export default function Home() {
  return (
    <>
      {/* Horní lišta o výpadku Instagramu (AnnouncementBarIG) sundaná 18. 12. 2026, na /ig vede dál patička */}
      <Nav />
      <main>
        <Hero />
        {/* Dárkové předplatné hned pod heroem, barvou navazuje na jeho spodní hranu (Jakub 7. 12. 2026, rám 58 A) */}
        <DarekSekce />
        <AnimatedSection>
          <Suspense fallback={null}>
            <YouTube />
          </Suspense>
        </AnimatedSection>
        <AnimatedSection>
          <ArchivTeaser />
        </AnimatedSection>
        <AnimatedSection>
          <Events />
        </AnimatedSection>
        {/* StartHere — temporarily hidden, content TBD */}
        {/* <AnimatedSection>
          <StartHere />
        </AnimatedSection> */}
        <AnimatedSection>
          <Testimonials />
        </AnimatedSection>
        <AnimatedSection>
          <Forendors />
        </AnimatedSection>
        <AnimatedSection>
          <About />
        </AnimatedSection>
        <CTAMarquee />
      </main>
      <Footer />
    </>
  );
}
