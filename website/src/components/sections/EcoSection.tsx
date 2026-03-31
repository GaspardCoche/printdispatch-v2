"use client";

import { motion } from "framer-motion";
import { Leaf, Sun, Recycle, Award } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const ECO_STATS = [
  { value: "2-8x", label: "Less CO\u2082 vs air import" },
  { value: "50%", label: "Solar-powered operations" },
  { value: "100%", label: "Recyclable materials" },
  { value: "1%", label: "Revenue to coastal cleanup" },
];

const ECO_FEATURES = [
  {
    icon: Sun,
    title: "Solar-Powered Workshop",
    description:
      "8-10 kWc rooftop solar array covers 50% of energy needs with 18-month ROI in the Philippine climate.",
  },
  {
    icon: Recycle,
    title: "Filament Recycling Loop",
    description:
      "Failed prints and support material are recycled into new filament via ProtoCycler. Zero waste to landfill.",
  },
  {
    icon: Leaf,
    title: "Eco-Friendly Packaging",
    description:
      "Recycled cardboard, kraft paper, biodegradable bubble wrap. Zero single-use plastic in our packaging.",
  },
  {
    icon: Award,
    title: "PrintGreen Certification",
    description:
      "Every order includes a carbon footprint certificate. The first eco-certified print farm in the Philippines.",
  },
];

export function EcoSection() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      {/* Split background */}
      <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy to-[#0A2818]" />
      <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-green-900/20 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Left - stats */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-green-400">
                Sustainability
              </p>
              <h2 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-4xl">
                Print Local. Save the Planet.
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Every part printed locally instead of air-shipped saves kilograms of CO&#x2082;.
                We go further with solar power, filament recycling, and eco packaging.
              </p>
            </motion.div>

            <div className="mt-10 grid grid-cols-2 gap-4">
              {ECO_STATS.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="rounded-lg border border-green-500/10 bg-green-500/[0.03] p-4"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <p className="font-heading text-2xl font-bold text-green-400">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.div
              className="mt-8"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              <Link href="/ecology">
                <Button
                  variant="outline"
                  className="border-green-500/20 text-green-400 hover:bg-green-500/10"
                >
                  Learn About Our Eco Strategy
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Right - features */}
          <div className="space-y-4">
            {ECO_FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                className="flex gap-4 rounded-lg border border-white/5 bg-card/50 p-5"
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-500/10">
                  <feature.icon className="h-5 w-5 text-green-400" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-semibold text-ghost">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
