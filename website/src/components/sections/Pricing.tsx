"use client";

import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const PLANS = [
  {
    name: "Standard",
    tier: "Tier 1",
    price: "\u20AC8-25",
    unit: "per part",
    description: "Quick-turn everyday parts in PLA+ and PETG",
    features: [
      "24-hour turnaround",
      "PLA+ & PETG materials",
      "Basic quality check",
      "Local Metro Cebu delivery",
      "WhatsApp support",
    ],
    popular: false,
  },
  {
    name: "Validated Mechanical",
    tier: "Tier 2",
    price: "\u20AC20-120",
    unit: "per part",
    description: "Engineering-grade parts with mechanical validation",
    features: [
      "72-hour turnaround",
      "ASA / Nylon / PETG-CF",
      "Dimensional QC report",
      "UV & salt resistance",
      "Priority support",
      "Nationwide delivery",
    ],
    popular: true,
  },
  {
    name: "B2B Contract",
    tier: "Tier 4",
    price: "\u20AC300-3K",
    unit: "per month",
    description: "Dedicated capacity with SLA guarantee",
    features: [
      "Priority queue access",
      "Dedicated print capacity",
      "Monthly usage reports",
      "Volume discounts (up to 20%)",
      "NET30 payment terms",
      "Account manager",
    ],
    popular: false,
  },
];

export function Pricing() {
  return (
    <section className="py-20 sm:py-28 bg-[#060E1A]" id="pricing">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
            Pricing
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-4xl">
            Transparent Pricing
          </h2>
          <p className="mt-4 text-muted-foreground">
            From single parts to monthly contracts. Volume discounts available.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              className={`relative flex flex-col rounded-xl border p-8 ${
                plan.popular
                  ? "border-amber/30 bg-amber/[0.03] ring-1 ring-amber/10"
                  : "border-white/5 bg-card"
              }`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-6 rounded-full bg-amber px-3 py-0.5 text-xs font-bold text-navy">
                  Most Popular
                </span>
              )}

              <span className="font-mono text-xs text-muted-foreground">
                {plan.tier}
              </span>
              <h3 className="mt-1 font-heading text-xl font-semibold text-ghost">
                {plan.name}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {plan.description}
              </p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-heading text-4xl font-bold text-ghost">
                  {plan.price}
                </span>
                <span className="text-sm text-muted-foreground">
                  {plan.unit}
                </span>
              </div>

              <ul className="mt-8 flex-1 space-y-3">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-sm text-muted-foreground"
                  >
                    <Check className="h-4 w-4 shrink-0 text-amber" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link href="/quote" className="mt-8">
                <Button
                  className={`w-full ${
                    plan.popular
                      ? "bg-amber text-navy hover:bg-amber/90"
                      : "bg-white/5 text-ghost hover:bg-white/10"
                  }`}
                >
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
