"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { Material } from "@/lib/constants";

export function MaterialCard({ material }: { material: Material }) {
  return (
    <motion.div
      className="group relative overflow-hidden rounded-xl border border-white/5 bg-card p-5 transition-all hover:border-amber/20 hover:glow-amber"
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className="flex items-center gap-3">
        <div
          className="h-4 w-4 rounded-full ring-2 ring-white/10"
          style={{ backgroundColor: material.color }}
        />
        <h3 className="font-heading text-lg font-semibold text-ghost">
          {material.name}
        </h3>
        <span className="ml-auto font-mono text-xs text-muted-foreground">
          {material.code}
        </span>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Temperature</span>
          <span className="font-mono text-ghost">{material.temperature}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Strength</span>
          <span className="font-mono text-ghost">{material.strength}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">UV Resistant</span>
          {material.uvResistant ? (
            <Check className="h-4 w-4 text-green-400" />
          ) : (
            <X className="h-4 w-4 text-muted-foreground/50" />
          )}
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Water Resistant</span>
          {material.waterResistant ? (
            <Check className="h-4 w-4 text-green-400" />
          ) : (
            <X className="h-4 w-4 text-muted-foreground/50" />
          )}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-xs text-muted-foreground">Applications</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {material.applications.map((app) => (
            <span
              key={app}
              className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-ghost/70"
            >
              {app}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
