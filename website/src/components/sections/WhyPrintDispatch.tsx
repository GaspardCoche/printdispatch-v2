"use client";

import { motion } from "framer-motion";
import { Cpu, Wrench, Zap } from "lucide-react";

const FEATURES = [
  {
    icon: Cpu,
    title: "Automated Dispatch",
    description:
      "AI assigns every job to the optimal printer. Real-time monitoring detects failures and reroutes automatically. Zero human bottleneck.",
  },
  {
    icon: Wrench,
    title: "Engineering Expertise",
    description:
      "Every Tier 2+ part is validated for mechanical properties, dimensional accuracy, and material suitability. Not just printing — engineering.",
  },
  {
    icon: Zap,
    title: "24-72h Delivery",
    description:
      "From order to doorstep in 24 hours for standard parts. 72 hours for validated mechanical. Same-day Cebu Metro via Lalamove.",
  },
];

export function WhyPrintDispatch() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-teal">
            Why Choose Us
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-4xl">
            Built Different
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-6 sm:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              className="group rounded-xl border border-white/5 bg-card p-8 transition-all hover:border-amber/20 hover:glow-amber"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber/10">
                <feature.icon className="h-6 w-6 text-amber" />
              </div>
              <h3 className="mt-5 font-heading text-xl font-semibold text-ghost">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
