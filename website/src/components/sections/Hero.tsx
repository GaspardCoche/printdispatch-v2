"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PrinterAnimation } from "@/components/features/PrinterAnimation";
import { StatCounter } from "@/components/features/StatCounter";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid hex-pattern">
        {/* Ambient gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-amber/[0.03] via-transparent to-navy" />

        <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-12 px-4 pb-8 pt-20 sm:px-6 sm:pt-28 lg:flex-row lg:gap-16 lg:px-8 lg:pt-32">
          {/* Text */}
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
                Cebu, Philippines
              </p>
            </motion.div>

            <motion.h1
              className="mt-4 font-heading text-4xl font-bold leading-[1.1] tracking-tight text-ghost sm:text-5xl lg:text-6xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Your Part.{" "}
              <span className="text-gradient-amber">Printed Today.</span>
            </motion.h1>

            <motion.p
              className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground sm:text-xl lg:mx-0 mx-auto"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              The Philippines&apos; first automated precision 3D print farm
              &mdash; Maritime, Industrial, Auto. Engineering-grade parts
              delivered in 24-72 hours.
            </motion.p>

            <motion.div
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Link href="/quote">
                <Button
                  size="lg"
                  className="w-full bg-amber text-navy font-semibold text-base hover:bg-amber/90 sm:w-auto"
                >
                  Get a Quote
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-white/10 text-ghost hover:bg-white/5 sm:w-auto"
                >
                  How It Works
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </a>
            </motion.div>
          </div>

          {/* Animation */}
          <motion.div
            className="flex-1"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <PrinterAnimation />
          </motion.div>
        </div>
      </div>

      <StatCounter />
    </section>
  );
}
