"use client";

import { motion } from "framer-motion";

export function PrinterAnimation() {
  const layers = Array.from({ length: 12 }, (_, i) => i);

  return (
    <div className="relative mx-auto h-64 w-64 sm:h-80 sm:w-80">
      {/* Printer frame */}
      <div className="absolute inset-0 rounded-lg border border-white/10 bg-white/[0.02]">
        {/* Top bar / gantry */}
        <div className="absolute left-4 right-4 top-4 h-1 rounded bg-steel/50" />
        {/* Nozzle */}
        <motion.div
          className="absolute top-3 left-1/2 z-10 h-3 w-3 -translate-x-1/2 rounded-full bg-amber"
          animate={{
            x: [0, 40, 0, -40, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <div className="absolute left-1/2 top-full h-1 w-0.5 -translate-x-1/2 bg-amber/60" />
        </motion.div>

        {/* Print bed */}
        <div className="absolute bottom-4 left-4 right-4">
          <motion.div
            className="h-1 rounded bg-coral/30"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>

        {/* Printed layers (gear shape) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
          <svg
            viewBox="0 0 100 100"
            className="h-32 w-32 sm:h-40 sm:w-40"
            fill="none"
          >
            {layers.map((i) => (
              <motion.rect
                key={i}
                x={20 + (i % 3) * 5}
                y={85 - i * 6}
                width={60 - (i % 3) * 10}
                height={5}
                rx={1}
                fill="#F59E0B"
                fillOpacity={0.6 + i * 0.03}
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{
                  delay: i * 0.3,
                  duration: 0.5,
                  repeat: Infinity,
                  repeatDelay: layers.length * 0.3,
                }}
              />
            ))}
            {/* Gear teeth suggestions */}
            <motion.path
              d="M25 40 L20 35 L25 30 M75 40 L80 35 L75 30 M45 15 L50 10 L55 15"
              stroke="#F59E0B"
              strokeWidth={2}
              strokeOpacity={0.4}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 2, duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
            />
          </svg>
        </div>
      </div>

      {/* Ambient glow */}
      <div className="absolute -inset-4 -z-10 rounded-2xl bg-amber/5 blur-2xl" />
    </div>
  );
}
