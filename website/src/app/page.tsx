import { Hero } from "@/components/sections/Hero";
import { WhyPrintDispatch } from "@/components/sections/WhyPrintDispatch";
import { Services } from "@/components/sections/Services";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Materials } from "@/components/sections/Materials";
import { EcoSection } from "@/components/sections/EcoSection";
import { Pricing } from "@/components/sections/Pricing";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQ } from "@/components/sections/FAQ";
import { ContactCTA } from "@/components/sections/ContactCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <WhyPrintDispatch />
      <Services />
      <HowItWorks />
      <Materials />
      <EcoSection />
      <Pricing />
      <Testimonials />
      <FAQ />
      <ContactCTA />
    </>
  );
}
