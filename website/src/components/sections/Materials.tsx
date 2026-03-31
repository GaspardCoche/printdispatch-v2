"use client";

import { motion } from "framer-motion";
import { MATERIALS } from "@/lib/constants";
import { MaterialCard } from "@/components/features/MaterialCard";

export function Materials() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
            Materials
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-4xl">
            Engineering-Grade Filaments
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            Each material selected for specific industrial applications. UV-resistant ASA for
            marine, high-strength Nylon for mechanical, flexible TPU for seals.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MATERIALS.map((material, i) => (
            <motion.div
              key={material.code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <MaterialCard material={material} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
