"use client";

import { motion } from "framer-motion";
import { MessageCircle, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/lib/constants";
import Link from "next/link";

export function ContactCTA() {
  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
              Get Started
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-4xl">
              Ready to Print?
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Send us your part request via WhatsApp, email, or our online quote
              form. We respond within 2 hours during business hours.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={SITE_CONFIG.whatsapp} target="_blank" rel="noopener noreferrer">
                <Button
                  size="lg"
                  className="w-full bg-[#25D366] text-white hover:bg-[#25D366]/90 sm:w-auto"
                >
                  <MessageCircle className="mr-2 h-5 w-5" />
                  WhatsApp Us
                </Button>
              </a>
              <Link href="/quote">
                <Button
                  size="lg"
                  className="w-full bg-amber text-navy hover:bg-amber/90 sm:w-auto"
                >
                  Online Quote Form
                </Button>
              </Link>
              <a href={`mailto:${SITE_CONFIG.email}`}>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full border-white/10 text-ghost hover:bg-white/5 sm:w-auto"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Email
                </Button>
              </a>
            </div>

            <div className="mt-8 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber" />
                {SITE_CONFIG.address}
              </div>
              <p>
                <span className="text-ghost font-medium">Hours:</span>{" "}
                {SITE_CONFIG.hours}
              </p>
              <p>
                <span className="text-ghost font-medium">Languages:</span>{" "}
                {SITE_CONFIG.languages.join(", ")}
              </p>
            </div>
          </motion.div>

          {/* Map */}
          <motion.div
            className="overflow-hidden rounded-xl border border-white/5"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <iframe
              src={SITE_CONFIG.mapEmbed}
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="PrintDispatch Philippines Location"
              className="h-full min-h-[300px] w-full grayscale invert-[0.85] lg:min-h-[400px]"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
