import type { Metadata } from "next";
import { Services } from "@/components/sections/Services";
import { Materials } from "@/components/sections/Materials";
import { Pricing } from "@/components/sections/Pricing";
import { ContactCTA } from "@/components/sections/ContactCTA";

export const metadata: Metadata = {
  title: "Services",
  description:
    "7 tiers of 3D printing service from instant digital files to white-label dispatch systems. Maritime, industrial, and automotive expertise.",
};

export default function ServicesPage() {
  return (
    <>
      <div className="bg-grid py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
            Full Catalogue
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-5xl">
            Our Services
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground text-lg">
            From quick hobby prints to certified industrial parts and white-label
            SaaS for other print farms.
          </p>
        </div>
      </div>
      <Services />
      <Materials />
      <Pricing />
      <ContactCTA />
    </>
  );
}
