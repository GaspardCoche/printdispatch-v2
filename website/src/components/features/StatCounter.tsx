"use client";

import { AnimatedNumber } from "@/components/common/AnimatedNumber";
import { STATS } from "@/lib/constants";
import { motion } from "framer-motion";

export function StatCounter() {
  return (
    <div className="border-y border-white/5 bg-navy/50">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-white/5 sm:grid-cols-4">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="bg-navy px-4 py-6 text-center sm:px-6 sm:py-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <AnimatedNumber
              value={stat.value}
              suffix={stat.suffix}
              className="font-heading text-3xl font-bold text-amber sm:text-4xl"
            />
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
