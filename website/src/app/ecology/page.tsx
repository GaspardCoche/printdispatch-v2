import type { Metadata } from "next";
import { EcoSection } from "@/components/sections/EcoSection";
import { CO2Calculator } from "@/components/features/CO2Calculator";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { Leaf, Sun, Recycle, Award, TreePine, Droplets } from "lucide-react";

export const metadata: Metadata = {
  title: "Ecology",
  description:
    "Our commitment to sustainability: solar power, filament recycling, eco packaging, and the PrintGreen certification program.",
};

const RSE_GOALS = [
  { label: "Solar energy coverage", target: "50%", current: 35, icon: Sun },
  { label: "Filament waste recycled", target: "90%", current: 65, icon: Recycle },
  { label: "Eco-certified orders", target: "100%", current: 80, icon: Award },
  { label: "Coastal cleanup contribution", target: "1% revenue", current: 100, icon: Droplets },
  { label: "Carbon offset goal", target: "Net Zero by 2028", current: 40, icon: TreePine },
  { label: "Plastic-free packaging", target: "100%", current: 95, icon: Leaf },
];

export default function EcologyPage() {
  return (
    <>
      <div className="bg-grid py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-green-400">
            Sustainability
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-5xl">
            Print Local. Save the Planet.
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground text-lg">
            Every part printed locally instead of air-shipped saves kilograms of CO&#x2082;.
            We go further with solar power, filament recycling, and eco packaging.
          </p>
        </div>
      </div>

      {/* CO2 Calculator */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
              Calculator
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold text-ghost">
              Calculate Your CO&#x2082; Savings
            </h2>
          </div>
          <CO2Calculator />
        </div>
      </section>

      <EcoSection />

      {/* RSE Progress */}
      <section className="py-16 sm:py-20 bg-[#060E1A]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-green-400">
              CSR Goals
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold text-ghost">
              Our Sustainability Targets
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {RSE_GOALS.map((goal) => (
              <div
                key={goal.label}
                className="rounded-lg border border-white/5 bg-card p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-500/10">
                    <goal.icon className="h-4 w-4 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-ghost">
                      {goal.label}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Target: {goal.target}
                    </p>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-mono text-green-400">
                      {goal.current}%
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-1000"
                      style={{ width: `${goal.current}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partnerships */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
            Partners
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-ghost">
            Environmental Partnerships
          </h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            We allocate 1% of revenue to coastal cleanup organizations in Cebu and partner
            with local recycling initiatives to close the plastic loop.
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              {
                title: "Coastal Cleanup Cebu",
                description:
                  "Monthly beach cleanup events with local NGOs. 1% of revenue contributed directly.",
              },
              {
                title: "Cebu Recyclers Network",
                description:
                  "Partnership for PET bottle collection and PETG filament production from recycled plastic.",
              },
              {
                title: "Gold Standard Carbon Credits",
                description:
                  "Offsetting incompressible emissions through verified carbon credit projects in Southeast Asia.",
              },
            ].map((partner) => (
              <div
                key={partner.title}
                className="rounded-lg border border-white/5 bg-card p-5 text-left"
              >
                <h3 className="font-heading text-base font-semibold text-ghost">
                  {partner.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {partner.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ContactCTA />
    </>
  );
}
