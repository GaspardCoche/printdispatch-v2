"use client";

import { motion } from "framer-motion";
import { WORKFLOW_STEPS } from "@/lib/constants";
import {
  MessageSquare,
  Cpu,
  CreditCard,
  Workflow,
  Printer,
  ScanLine,
  Package,
  Truck,
  ThumbsUp,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  MessageSquare,
  Cpu,
  CreditCard,
  Workflow,
  Printer,
  ScanLine,
  Package,
  Truck,
  ThumbsUp,
};

export function HowItWorks() {
  return (
    <section className="py-20 sm:py-28 bg-grid" id="how-it-works">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-teal">
            Process
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-4 text-muted-foreground">
            From your request to your doorstep in 9 automated steps
          </p>
        </motion.div>

        {/* Desktop horizontal stepper */}
        <div className="mt-14 hidden lg:block">
          <div className="relative">
            {/* Connection line */}
            <div className="absolute left-0 right-0 top-6 h-px bg-gradient-to-r from-transparent via-amber/30 to-transparent" />

            <div className="grid grid-cols-9 gap-2">
              {WORKFLOW_STEPS.map((step, i) => {
                const Icon = ICON_MAP[step.icon];
                return (
                  <motion.div
                    key={step.step}
                    className="relative flex flex-col items-center text-center"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-amber/20 bg-navy">
                      {Icon && <Icon className="h-5 w-5 text-amber" />}
                    </div>
                    <h4 className="mt-3 text-xs font-semibold text-ghost">
                      {step.title}
                    </h4>
                    <p className="mt-1 text-[10px] leading-tight text-muted-foreground">
                      {step.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile vertical stepper */}
        <div className="mt-10 space-y-4 lg:hidden">
          {WORKFLOW_STEPS.map((step, i) => {
            const Icon = ICON_MAP[step.icon];
            return (
              <motion.div
                key={step.step}
                className="flex items-start gap-4"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber/20 bg-navy">
                  {Icon && <Icon className="h-4 w-4 text-amber" />}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-ghost">
                    {step.step}. {step.title}
                  </h4>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
