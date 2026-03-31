"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SERVICES, MATERIALS } from "@/lib/constants";
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  Check,
  Loader2,
} from "lucide-react";

const STEPS = ["Service", "Material", "Details", "Contact"] as const;

export function QuoteWizard() {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    tier: 2,
    material: "PETG",
    color: "Black",
    quantity: 1,
    description: "",
    urgency: "standard",
    name: "",
    contact: "",
    contactMethod: "whatsapp",
  });

  function update(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit() {
    setSubmitting(true);
    // Simulate submission (would POST to Supabase)
    await new Promise((r) => setTimeout(r, 1500));
    setSubmitting(false);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-xl border border-green-500/20 bg-green-500/[0.03] p-8 text-center"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
          <Check className="h-8 w-8 text-green-400" />
        </div>
        <h3 className="mt-4 font-heading text-2xl font-bold text-ghost">
          Quote Request Received
        </h3>
        <p className="mt-2 text-muted-foreground">
          We&apos;ll get back to you within 2 hours during business hours.
          Check your {form.contactMethod === "whatsapp" ? "WhatsApp" : "email"} for our
          response.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="rounded-xl border border-white/5 bg-card p-6 sm:p-8">
      {/* Progress bar */}
      <div className="mb-8 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                i <= step
                  ? "bg-amber text-navy"
                  : "bg-white/5 text-muted-foreground"
              }`}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={`hidden text-xs font-medium sm:block ${
                i <= step ? "text-ghost" : "text-muted-foreground"
              }`}
            >
              {s}
            </span>
            {i < STEPS.length - 1 && (
              <div
                className={`h-px flex-1 ${
                  i < step ? "bg-amber" : "bg-white/10"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="step-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <h3 className="font-heading text-xl font-semibold text-ghost">
              Select Service Type
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {SERVICES.filter((s) => s.tier <= 4).map((service) => (
                <button
                  key={service.tier}
                  onClick={() => update("tier", service.tier)}
                  className={`rounded-lg border p-4 text-left transition-all ${
                    form.tier === service.tier
                      ? "border-amber/30 bg-amber/[0.05]"
                      : "border-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-heading text-sm font-semibold text-ghost">
                      {service.name}
                    </span>
                    <span className="font-mono text-xs text-amber">
                      {service.priceRange}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {service.delay} turnaround
                  </p>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <h3 className="font-heading text-xl font-semibold text-ghost">
              Material & Quantity
            </h3>
            <div className="grid gap-2 sm:grid-cols-3">
              {MATERIALS.map((material) => (
                <button
                  key={material.code}
                  onClick={() => update("material", material.code)}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-all ${
                    form.material === material.code
                      ? "border-amber/30 bg-amber/[0.05]"
                      : "border-white/5 hover:border-white/10"
                  }`}
                >
                  <div
                    className="h-4 w-4 rounded-full"
                    style={{ backgroundColor: material.color }}
                  />
                  <div>
                    <span className="text-sm font-medium text-ghost">
                      {material.name}
                    </span>
                    <p className="text-[10px] text-muted-foreground">
                      {material.strength} / {material.temperature}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="color" className="text-ghost">Color</Label>
                <Input
                  id="color"
                  value={form.color}
                  onChange={(e) => update("color", e.target.value)}
                  placeholder="e.g., Black, White, Natural"
                  className="mt-1 border-white/10 bg-white/5"
                />
              </div>
              <div>
                <Label htmlFor="quantity" className="text-ghost">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min={1}
                  value={form.quantity}
                  onChange={(e) =>
                    update("quantity", parseInt(e.target.value) || 1)
                  }
                  className="mt-1 border-white/10 bg-white/5"
                />
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <h3 className="font-heading text-xl font-semibold text-ghost">
              Part Details
            </h3>

            {/* Upload area */}
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-white/10 p-8 text-center transition-colors hover:border-amber/20">
              <Upload className="h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                Drag & drop your STL file here, or click to browse
              </p>
              <p className="mt-1 text-xs text-muted-foreground/50">
                STL, OBJ, STEP, or 3MF (max 50MB)
              </p>
              <input type="file" className="hidden" accept=".stl,.obj,.step,.3mf" />
            </div>

            <div>
              <Label htmlFor="description" className="text-ghost">
                Description (or paste a link to photos)
              </Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Describe the part you need, its application, dimensions, or any special requirements..."
                className="mt-1 min-h-[100px] border-white/10 bg-white/5"
              />
            </div>

            <div>
              <Label className="text-ghost">Urgency</Label>
              <div className="mt-2 flex gap-2">
                {[
                  { value: "standard", label: "Standard" },
                  { value: "rush", label: "Rush (+30%)" },
                  { value: "flexible", label: "Flexible (-10%)" },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => update("urgency", option.value)}
                    className={`rounded-lg border px-4 py-2 text-sm transition-all ${
                      form.urgency === option.value
                        ? "border-amber/30 bg-amber/[0.05] text-ghost"
                        : "border-white/5 text-muted-foreground hover:border-white/10"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <h3 className="font-heading text-xl font-semibold text-ghost">
              Contact Information
            </h3>

            <div>
              <Label htmlFor="name" className="text-ghost">Name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Your name"
                className="mt-1 border-white/10 bg-white/5"
              />
            </div>

            <div>
              <Label className="text-ghost">Preferred Contact Method</Label>
              <div className="mt-2 flex gap-2">
                {[
                  { value: "whatsapp", label: "WhatsApp" },
                  { value: "email", label: "Email" },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => update("contactMethod", option.value)}
                    className={`rounded-lg border px-4 py-2 text-sm transition-all ${
                      form.contactMethod === option.value
                        ? "border-amber/30 bg-amber/[0.05] text-ghost"
                        : "border-white/5 text-muted-foreground hover:border-white/10"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="contact" className="text-ghost">
                {form.contactMethod === "whatsapp"
                  ? "WhatsApp Number"
                  : "Email Address"}
              </Label>
              <Input
                id="contact"
                value={form.contact}
                onChange={(e) => update("contact", e.target.value)}
                placeholder={
                  form.contactMethod === "whatsapp"
                    ? "+63 9XX XXX XXXX"
                    : "you@email.com"
                }
                className="mt-1 border-white/10 bg-white/5"
              />
            </div>

            {/* Summary */}
            <div className="rounded-lg border border-white/5 bg-white/[0.02] p-4">
              <h4 className="text-sm font-semibold text-ghost">
                Quote Summary
              </h4>
              <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                <p>
                  Service:{" "}
                  <span className="text-ghost">
                    {SERVICES.find((s) => s.tier === form.tier)?.name}
                  </span>
                </p>
                <p>
                  Material:{" "}
                  <span className="text-ghost">{form.material}</span>
                </p>
                <p>
                  Quantity:{" "}
                  <span className="text-ghost">{form.quantity}</span>
                </p>
                <p>
                  Urgency:{" "}
                  <span className="text-ghost capitalize">{form.urgency}</span>
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="mt-8 flex justify-between">
        <Button
          variant="outline"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 0}
          className="border-white/10 text-ghost hover:bg-white/5"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        {step < STEPS.length - 1 ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            className="bg-amber text-navy hover:bg-amber/90"
          >
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={submitting || !form.name || !form.contact}
            className="bg-amber text-navy hover:bg-amber/90"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                Submit Quote Request
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
