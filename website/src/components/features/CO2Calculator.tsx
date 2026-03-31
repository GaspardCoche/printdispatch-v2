"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Leaf, Plane, Ship, Printer } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MATERIALS_DENSITY: Record<string, number> = {
  "PLA+": 1.24,
  PETG: 1.27,
  ASA: 1.07,
  "Nylon PA12": 1.01,
  "TPU 95A": 1.21,
  "PETG-CF": 1.36,
};

// kg CO2 per kg of part
const AIR_FREIGHT_CO2 = 6.8;
const SEA_FREIGHT_CO2 = 0.4;
const LOCAL_3D_CO2_PER_KG = 1.2; // includes electricity + filament production

export function CO2Calculator() {
  const [weight, setWeight] = useState(200);
  const [material, setMaterial] = useState("PETG");

  const weightKg = weight / 1000;
  const airCO2 = weightKg * AIR_FREIGHT_CO2;
  const seaCO2 = weightKg * SEA_FREIGHT_CO2;
  const localCO2 = weightKg * LOCAL_3D_CO2_PER_KG;
  const savedVsAir = airCO2 - localCO2;
  const percentSavedAir = airCO2 > 0 ? ((savedVsAir / airCO2) * 100).toFixed(0) : "0";

  return (
    <div className="rounded-xl border border-white/5 bg-card p-6 sm:p-8">
      <h3 className="font-heading text-xl font-semibold text-ghost">
        CO&#x2082; Savings Calculator
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        See how much carbon you save by printing locally instead of importing
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="weight" className="text-ghost">Part Weight (grams)</Label>
          <Input
            id="weight"
            type="number"
            min={1}
            max={50000}
            value={weight}
            onChange={(e) => setWeight(parseInt(e.target.value) || 0)}
            className="mt-1 border-white/10 bg-white/5"
          />
        </div>
        <div>
          <Label className="text-ghost">Material</Label>
          <div className="mt-1 flex flex-wrap gap-1">
            {Object.keys(MATERIALS_DENSITY).map((m) => (
              <button
                key={m}
                onClick={() => setMaterial(m)}
                className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                  material === m
                    ? "bg-amber text-navy"
                    : "bg-white/5 text-muted-foreground hover:text-ghost"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <motion.div
          className="rounded-lg border border-red-500/10 bg-red-500/[0.03] p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          key={`air-${weight}-${material}`}
        >
          <div className="flex items-center gap-2 text-red-400">
            <Plane className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase">Air Import</span>
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-red-400">
            {airCO2.toFixed(2)} kg
          </p>
          <p className="text-xs text-muted-foreground">CO&#x2082; emitted</p>
        </motion.div>

        <motion.div
          className="rounded-lg border border-blue-500/10 bg-blue-500/[0.03] p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          key={`sea-${weight}-${material}`}
          transition={{ delay: 0.05 }}
        >
          <div className="flex items-center gap-2 text-blue-400">
            <Ship className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase">Sea Import</span>
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-blue-400">
            {seaCO2.toFixed(2)} kg
          </p>
          <p className="text-xs text-muted-foreground">CO&#x2082; emitted</p>
        </motion.div>

        <motion.div
          className="rounded-lg border border-green-500/10 bg-green-500/[0.03] p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          key={`local-${weight}-${material}`}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-2 text-green-400">
            <Printer className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase">Local 3D Print</span>
          </div>
          <p className="mt-2 font-heading text-2xl font-bold text-green-400">
            {localCO2.toFixed(2)} kg
          </p>
          <p className="text-xs text-muted-foreground">CO&#x2082; emitted</p>
        </motion.div>
      </div>

      {savedVsAir > 0 && (
        <motion.div
          className="mt-6 flex items-center gap-3 rounded-lg border border-green-500/20 bg-green-500/[0.05] p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          key={`saved-${weight}`}
        >
          <Leaf className="h-5 w-5 shrink-0 text-green-400" />
          <p className="text-sm text-green-300">
            Printing locally saves{" "}
            <span className="font-bold">{savedVsAir.toFixed(2)} kg CO&#x2082;</span>{" "}
            ({percentSavedAir}% reduction) compared to air freight.
          </p>
        </motion.div>
      )}
    </div>
  );
}
