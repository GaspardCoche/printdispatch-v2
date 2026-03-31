"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SERVICES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";
import Link from "next/link";

const FILTERS = ["All", "Marine & Auto", "Business", "Makers"] as const;

function matchesFilter(segment: string, filter: string): boolean {
  if (filter === "All") return true;
  if (filter === "Marine & Auto")
    return segment.includes("Marine") || segment.includes("Auto") || segment.includes("Industries");
  if (filter === "Business")
    return segment.includes("Enterprise") || segment.includes("Print Farm") || segment.includes("Technician");
  if (filter === "Makers")
    return segment.includes("Maker") || segment.includes("Expat") || segment.includes("Hobby");
  return true;
}

export function Services() {
  const [filter, setFilter] = useState<string>("All");

  const filtered = SERVICES.filter((s) => matchesFilter(s.segment, filter));

  return (
    <section className="bg-[#060E1A] py-20 sm:py-28" id="services">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
            Services
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-4xl">
            7 Tiers of Service
          </h2>
          <p className="mt-4 text-muted-foreground">
            From instant digital files to white-label print farm software
          </p>
        </motion.div>

        <div className="mt-8 flex justify-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                filter === f
                  ? "bg-amber text-navy"
                  : "bg-white/5 text-muted-foreground hover:text-ghost"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((service) => (
              <motion.div
                key={service.tier}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className={`group relative flex flex-col rounded-xl border p-6 transition-all hover:glow-amber ${
                  service.popular
                    ? "border-amber/30 bg-amber/[0.03]"
                    : "border-white/5 bg-card"
                }`}
              >
                {service.popular && (
                  <span className="absolute -top-3 left-4 rounded-full bg-amber px-3 py-0.5 text-xs font-bold text-navy">
                    Most Popular
                  </span>
                )}

                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">
                    Tier {service.tier}
                  </span>
                  <span className="font-mono text-xs text-amber">
                    {service.margin} margin
                  </span>
                </div>

                <h3 className="mt-2 font-heading text-lg font-semibold text-ghost">
                  {service.name}
                </h3>

                <p className="mt-2 text-sm text-muted-foreground leading-relaxed flex-1">
                  {service.description}
                </p>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-heading text-2xl font-bold text-ghost">
                    {service.priceRange}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    / {service.delay}
                  </span>
                </div>

                <ul className="mt-4 space-y-2">
                  {service.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-amber" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link href="/quote" className="mt-6">
                  <Button
                    variant={service.popular ? "default" : "outline"}
                    className={`w-full ${
                      service.popular
                        ? "bg-amber text-navy hover:bg-amber/90"
                        : "border-white/10 text-ghost hover:bg-white/5"
                    }`}
                    size="sm"
                  >
                    Order Now
                    <ArrowRight className="ml-2 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
