import HeroSection from "@/components/home/HeroSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import OpenHarvestBatchesSection from "@/components/home/OpenHarvestBatchesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <OpenHarvestBatchesSection />
      <HowItWorksSection />
      <TestimonialsSection />
    </>
  );
}
