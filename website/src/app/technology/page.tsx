import type { Metadata } from "next";
import { TechStack } from "@/components/features/TechStack";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { ContactCTA } from "@/components/sections/ContactCTA";

export const metadata: Metadata = {
  title: "Technology",
  description:
    "Our automated dispatch system and 6 AI agents handle everything from order intake to quality control and delivery.",
};

const TIMELINE = [
  {
    phase: "Phase 1",
    period: "M1-6",
    title: "FDM Foundation",
    items: [
      "6 Bambu Lab printers (A1 Mini + P1S)",
      "Make.com automation core",
      "WhatsApp SalesBot MVP",
      "Basic QC with Obico",
    ],
  },
  {
    phase: "Phase 2",
    period: "M7-12",
    title: "Precision Expansion",
    items: [
      "12 machines total (+ X1 Carbon)",
      "SLA resin printing (Elegoo Saturn 4)",
      "Revopoint 3D scanner",
      "Full 6-agent AI stack online",
    ],
  },
  {
    phase: "Phase 3",
    period: "M13-18",
    title: "Multi-Material",
    items: [
      "18+ machines",
      "Advanced engineering materials",
      "Computer vision QC (YOLOv8)",
      "Automated conveyor prototype",
    ],
  },
  {
    phase: "Phase 4",
    period: "M19-24",
    title: "Certification",
    items: [
      "ISO 9001 certification",
      "Maritime BV/DNV agrements",
      "Metal FDM (Markforged)",
      "Developer hired for Dispatch SaaS",
    ],
  },
  {
    phase: "Phase 5",
    period: "M25-36",
    title: "Scale & License",
    items: [
      "30+ machines",
      "Franchise model launch",
      "White-label Dispatch SaaS",
      "Regional expansion SE Asia",
    ],
  },
];

export default function TechnologyPage() {
  return (
    <>
      <div className="bg-grid py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-teal">
            Technology
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-5xl">
            Automated Dispatch System
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground text-lg">
            6 AI agents working 24/7 to handle orders, printing, quality control,
            logistics, finance, and marketing.
          </p>
        </div>
      </div>

      {/* AI Agents */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
              AI Agents
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold text-ghost">
              The Brain of the Operation
            </h2>
          </div>
          <TechStack />
        </div>
      </section>

      <HowItWorks />

      {/* Innovation Timeline */}
      <section className="py-16 sm:py-20 bg-[#060E1A]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
              Roadmap
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold text-ghost">
              36-Month Innovation Timeline
            </h2>
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-amber via-teal to-green-400 sm:left-1/2" />

            <div className="space-y-8">
              {TIMELINE.map((phase, i) => (
                <div
                  key={phase.phase}
                  className={`relative flex gap-6 sm:gap-10 ${
                    i % 2 === 0
                      ? "sm:flex-row"
                      : "sm:flex-row-reverse sm:text-right"
                  }`}
                >
                  {/* Dot */}
                  <div className="absolute left-4 top-0 -translate-x-1/2 sm:left-1/2">
                    <div className="h-3 w-3 rounded-full bg-amber ring-4 ring-navy" />
                  </div>

                  {/* Content */}
                  <div className="ml-10 flex-1 sm:ml-0 sm:w-1/2">
                    <div className="rounded-lg border border-white/5 bg-card p-5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-amber">
                          {phase.phase}
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {phase.period}
                        </span>
                      </div>
                      <h3 className="mt-1 font-heading text-lg font-semibold text-ghost">
                        {phase.title}
                      </h3>
                      <ul className="mt-3 space-y-1">
                        {phase.items.map((item) => (
                          <li
                            key={item}
                            className="text-sm text-muted-foreground"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Spacer for alternating layout */}
                  <div className="hidden flex-1 sm:block" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ContactCTA />
    </>
  );
}
