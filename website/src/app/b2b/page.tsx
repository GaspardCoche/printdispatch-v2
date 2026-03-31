"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ContactCTA } from "@/components/sections/ContactCTA";
import {
  ArrowRight,
  Anchor,
  Wrench,
  Factory,
  TrendingDown,
  Clock,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

const CASE_STUDIES = [
  {
    icon: Anchor,
    sector: "Maritime",
    client: "Visayas Ferry Lines",
    problem:
      "6-week wait for pump housing replacements from Japan. Average downtime cost: \u20AC2,500/day per vessel.",
    solution:
      "ASA parts printed and delivered in 48 hours. Material validated for UV and saltwater resistance.",
    results: [
      "Downtime reduced by 40%",
      "\u20AC15,000 saved per quarter",
      "12 recurring part types on contract",
    ],
  },
  {
    icon: Wrench,
    sector: "Automotive",
    client: "AutoFix Cebu (12-bay garage)",
    problem:
      "Jeepney EV transition creating demand for custom brackets and adapters unavailable from OEM suppliers.",
    solution:
      "Nylon PA12 mounting brackets designed from photos and delivered within 5 days via reverse engineering.",
    results: [
      "20+ custom parts per month",
      "70% cost reduction vs machining",
      "B2B SLA contract at \u20AC800/month",
    ],
  },
  {
    icon: Factory,
    sector: "Industrial",
    client: "Cebu Industrial Manufacturing",
    problem:
      "Frequent machine jig breakdowns requiring 3-4 week replacement from mainland China suppliers.",
    solution:
      "PETG-CF jigs printed locally with 72-hour turnaround. Monthly contract with dedicated capacity.",
    results: [
      "Production downtime cut by 60%",
      "\u20AC1,500/month contract value",
      "Monthly reporting and analytics",
    ],
  },
];

function ROICalculator() {
  const [partsPerMonth, setPartsPerMonth] = useState(15);
  const [avgImportCost, setAvgImportCost] = useState(80);
  const [avgWaitWeeks, setAvgWaitWeeks] = useState(4);
  const [downtimeCostDay, setDowntimeCostDay] = useState(500);

  const avgPrintCost = avgImportCost * 0.35;
  const monthlySavingsParts = (avgImportCost - avgPrintCost) * partsPerMonth;
  const downtimeSaved = avgWaitWeeks * 5 * downtimeCostDay * 0.4;
  const totalMonthly = monthlySavingsParts + downtimeSaved;
  const totalAnnual = totalMonthly * 12;

  return (
    <div className="rounded-xl border border-white/5 bg-card p-6 sm:p-8">
      <h3 className="font-heading text-xl font-semibold text-ghost">
        ROI Calculator
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Estimate your savings from switching to local 3D printing
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="parts" className="text-ghost">Parts needed per month</Label>
          <Input
            id="parts"
            type="number"
            value={partsPerMonth}
            onChange={(e) => setPartsPerMonth(parseInt(e.target.value) || 0)}
            className="mt-1 border-white/10 bg-white/5"
          />
        </div>
        <div>
          <Label htmlFor="importCost" className="text-ghost">Avg import cost per part (\u20AC)</Label>
          <Input
            id="importCost"
            type="number"
            value={avgImportCost}
            onChange={(e) => setAvgImportCost(parseInt(e.target.value) || 0)}
            className="mt-1 border-white/10 bg-white/5"
          />
        </div>
        <div>
          <Label htmlFor="waitWeeks" className="text-ghost">Avg import wait (weeks)</Label>
          <Input
            id="waitWeeks"
            type="number"
            value={avgWaitWeeks}
            onChange={(e) => setAvgWaitWeeks(parseInt(e.target.value) || 0)}
            className="mt-1 border-white/10 bg-white/5"
          />
        </div>
        <div>
          <Label htmlFor="downtime" className="text-ghost">Downtime cost per day (\u20AC)</Label>
          <Input
            id="downtime"
            type="number"
            value={downtimeCostDay}
            onChange={(e) => setDowntimeCostDay(parseInt(e.target.value) || 0)}
            className="mt-1 border-white/10 bg-white/5"
          />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-amber/10 bg-amber/[0.03] p-4 text-center">
          <p className="text-xs text-muted-foreground">Parts Cost Savings</p>
          <p className="mt-1 font-heading text-2xl font-bold text-amber">
            \u20AC{monthlySavingsParts.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">per month</p>
        </div>
        <div className="rounded-lg border border-teal/10 bg-teal/[0.03] p-4 text-center">
          <p className="text-xs text-muted-foreground">Downtime Reduction</p>
          <p className="mt-1 font-heading text-2xl font-bold text-teal">
            \u20AC{downtimeSaved.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">per incident</p>
        </div>
        <div className="rounded-lg border border-green-500/10 bg-green-500/[0.03] p-4 text-center">
          <p className="text-xs text-muted-foreground">Annual Savings</p>
          <p className="mt-1 font-heading text-2xl font-bold text-green-400">
            \u20AC{totalAnnual.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">estimated</p>
        </div>
      </div>
    </div>
  );
}

export default function B2BPage() {
  return (
    <>
      <div className="bg-grid py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
            B2B Partnerships
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-5xl">
            Industrial-Grade 3D Printing
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground text-lg">
            Dedicated capacity, SLA guarantees, and monthly reporting for shipyards,
            garages, and factories.
          </p>
        </div>
      </div>

      {/* Value props */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: TrendingDown,
                title: "65% Cost Reduction",
                description:
                  "3D printed parts cost a fraction of imported OEM replacements, with no minimum order quantity.",
              },
              {
                icon: Clock,
                title: "24-72h vs 4-8 Weeks",
                description:
                  "Eliminate weeks of downtime waiting for imported parts. Local production means same-week delivery.",
              },
              {
                icon: ShieldCheck,
                title: "SLA Guarantee",
                description:
                  "Contractual delivery guarantees, priority queue, and dedicated account management for B2B clients.",
              },
            ].map((prop, i) => (
              <motion.div
                key={prop.title}
                className="rounded-xl border border-white/5 bg-card p-8"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber/10">
                  <prop.icon className="h-6 w-6 text-amber" />
                </div>
                <h3 className="mt-5 font-heading text-xl font-semibold text-ghost">
                  {prop.title}
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {prop.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Case Studies */}
      <section className="py-16 sm:py-20 bg-[#060E1A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-teal">
              Case Studies
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold text-ghost">
              Real Results, Real Savings
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {CASE_STUDIES.map((study, i) => (
              <motion.div
                key={study.client}
                className="rounded-xl border border-white/5 bg-card p-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10">
                    <study.icon className="h-5 w-5 text-teal" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase text-teal">
                      {study.sector}
                    </span>
                    <h3 className="font-heading text-base font-semibold text-ghost">
                      {study.client}
                    </h3>
                  </div>
                </div>

                <div className="mt-4 space-y-3 text-sm">
                  <div>
                    <span className="font-semibold text-coral">Problem:</span>
                    <p className="text-muted-foreground">{study.problem}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-amber">Solution:</span>
                    <p className="text-muted-foreground">{study.solution}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-green-400">Results:</span>
                    <ul className="mt-1 space-y-1">
                      {study.results.map((r) => (
                        <li key={r} className="text-muted-foreground">
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
              Calculate
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold text-ghost">
              Your Potential Savings
            </h2>
          </div>
          <ROICalculator />

          <div className="mt-8 text-center">
            <Link href="/quote">
              <Button
                size="lg"
                className="bg-amber text-navy font-semibold hover:bg-amber/90"
              >
                Request B2B Partnership
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <ContactCTA />
    </>
  );
}
