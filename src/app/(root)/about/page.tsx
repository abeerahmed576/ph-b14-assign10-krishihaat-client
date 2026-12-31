import type { Metadata } from "next";
import AboutCtaSection from "@/components/about/AboutCtaSection";
import AboutHeroSection from "@/components/about/AboutHeroSection";
import BenefitsSection from "@/components/about/BenefitsSection";
import CropsSection from "@/components/about/CropsSection";
import ProblemSection from "@/components/about/ProblemSection";
import ValuesSection from "@/components/about/ValuesSection";

export const metadata: Metadata = {
  title: "About | KrishiHaat",
  description:
    "KrishiHaat shortens the journey from Bangladesh's farms to city homes — verified farmer groups sell upcoming harvests directly to buyers, cutting out three to four middlemen.",
};

export default function AboutPage() {
  return (
    <>
      <AboutHeroSection />
      <ProblemSection />
      <BenefitsSection />
      <ValuesSection />
      <CropsSection />
      <AboutCtaSection />
    </>
  );
}
