import type { Metadata } from "next";
import { QuoteWizard } from "@/components/features/QuoteWizard";

export const metadata: Metadata = {
  title: "Get a Quote",
  description:
    "Request a quote for 3D printed parts. Upload your STL file or describe your part. We respond within 2 hours.",
};

export default function QuotePage() {
  return (
    <div className="bg-grid py-16 sm:py-24">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
            Quote Request
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-4xl">
            Get Your Custom Quote
          </h1>
          <p className="mt-4 text-muted-foreground">
            Fill in the details below and we&apos;ll get back to you within 2 hours
            during business hours.
          </p>
        </div>

        <div className="mt-10">
          <QuoteWizard />
        </div>
      </div>
    </div>
  );
}
