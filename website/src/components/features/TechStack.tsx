"use client";

import { motion } from "framer-motion";
import {
  Bot,
  Printer,
  ScanLine,
  Truck,
  BarChart3,
  Megaphone,
} from "lucide-react";

const AGENTS = [
  {
    name: "SalesBot",
    icon: Bot,
    color: "#F59E0B",
    description: "WhatsApp AI assistant that handles first contact, qualification, and preliminary quotes 24/7.",
    autonomy: "80%",
    tech: "Claude API + WhatsApp Business",
  },
  {
    name: "PrintMaster",
    icon: Printer,
    color: "#0DCAF0",
    description: "Assigns jobs to optimal printers, monitors progress, and reschedules on failure automatically.",
    autonomy: "100%",
    tech: "Make.com + Bambu Cloud API",
  },
  {
    name: "QualityGuard",
    icon: ScanLine,
    color: "#4ADE80",
    description: "Real-time AI-powered camera surveillance detecting print failures and anomalies at 15 FPS.",
    autonomy: "100%",
    tech: "Obico + YOLOv8",
  },
  {
    name: "LogisticsBot",
    icon: Truck,
    color: "#A78BFA",
    description: "Books deliveries, tracks shipments, sends client notifications, and handles return logistics.",
    autonomy: "100%",
    tech: "Lalamove API + WhatsApp",
  },
  {
    name: "FinanceAgent",
    icon: BarChart3,
    color: "#FF6B6B",
    description: "Tracks real margins vs projections, flags deviations, and auto-generates monthly investor reports.",
    autonomy: "100%",
    tech: "Airtable + Make.com",
  },
  {
    name: "MarketingBot",
    icon: Megaphone,
    color: "#F472B6",
    description: "Generates social media content, responds to Google reviews, and manages daily posting schedule.",
    autonomy: "70%",
    tech: "n8n + Claude API",
  },
];

export function TechStack() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {AGENTS.map((agent, i) => (
        <motion.div
          key={agent.name}
          className="group rounded-xl border border-white/5 bg-card p-6 transition-all hover:border-amber/20 hover:glow-amber"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          whileHover={{ y: -4 }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${agent.color}15` }}
            >
              <agent.icon
                className="h-5 w-5"
                style={{ color: agent.color }}
              />
            </div>
            <div>
              <h3 className="font-heading text-base font-semibold text-ghost">
                {agent.name}
              </h3>
              <p className="font-mono text-[10px] text-muted-foreground">
                {agent.tech}
              </p>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {agent.description}
          </p>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Autonomy</span>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/5">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: agent.color }}
                  initial={{ width: 0 }}
                  whileInView={{ width: agent.autonomy }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5 + i * 0.1, duration: 1 }}
                />
              </div>
              <span
                className="font-mono text-xs font-bold"
                style={{ color: agent.color }}
              >
                {agent.autonomy}
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
