import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { SectorBadge } from "@/components/common/Badge";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Insights on 3D printing in the Philippines: maritime applications, material guides, and building a sustainable print farm.",
};

const ARTICLES = [
  {
    slug: "maritime-3d-printing",
    title: "Why 3D Printing is Revolutionizing Philippine Maritime Industry",
    excerpt:
      "With 60,000+ fishing boats and 3,000+ inter-island ferries, the Philippines maritime sector loses millions annually to spare part delays. Here's how local 3D printing changes the game.",
    sector: "Maritime",
    readTime: "8 min read",
    date: "March 2026",
  },
  {
    slug: "material-comparison",
    title: "PETG vs ASA vs Nylon: Which Material for Your Boat Part?",
    excerpt:
      "A practical guide to choosing the right engineering filament for marine, automotive, and industrial applications. UV resistance, salt tolerance, and mechanical strength compared.",
    sector: "Industrial",
    readTime: "6 min read",
    date: "March 2026",
  },
  {
    slug: "sustainable-print-farm",
    title: "From Cebu to the World: Building a Sustainable Print Farm",
    excerpt:
      "How we built the Philippines' first eco-certified 3D print farm with solar power, filament recycling, and AI-powered automation. The blueprint for sustainable digital manufacturing.",
    sector: "Maker",
    readTime: "10 min read",
    date: "February 2026",
  },
];

export default function BlogPage() {
  return (
    <div className="bg-grid py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber">
            Blog
          </p>
          <h1 className="mt-3 font-heading text-3xl font-bold text-ghost sm:text-5xl">
            Insights & Guides
          </h1>
          <p className="mt-4 text-muted-foreground text-lg">
            Technical deep dives into 3D printing for maritime, industrial, and
            automotive applications.
          </p>
        </div>

        <div className="mt-14 space-y-6">
          {ARTICLES.map((article) => (
            <Link
              key={article.slug}
              href={`/blog/${article.slug}`}
              className="group block rounded-xl border border-white/5 bg-card p-6 transition-all hover:border-amber/20 hover:glow-amber sm:p-8"
            >
              <div className="flex items-center gap-3">
                <SectorBadge sector={article.sector} />
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {article.readTime}
                </span>
                <span className="text-xs text-muted-foreground">
                  {article.date}
                </span>
              </div>

              <h2 className="mt-4 font-heading text-xl font-semibold text-ghost transition-colors group-hover:text-amber sm:text-2xl">
                {article.title}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {article.excerpt}
              </p>

              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-amber">
                Read article
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
