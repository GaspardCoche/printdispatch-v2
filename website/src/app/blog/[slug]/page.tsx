import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SectorBadge } from "@/components/common/Badge";
import { ContactCTA } from "@/components/sections/ContactCTA";
import { notFound } from "next/navigation";

interface ArticleData {
  title: string;
  sector: string;
  readTime: string;
  date: string;
  content: string;
}

const ARTICLES: Record<string, ArticleData> = {
  "maritime-3d-printing": {
    title: "Why 3D Printing is Revolutionizing Philippine Maritime Industry",
    sector: "Maritime",
    readTime: "8 min read",
    date: "March 2026",
    content: `The Philippines is an archipelago of 7,641 islands connected by one of the largest domestic ferry networks in the world. Over 60,000 registered fishing vessels and 3,000+ inter-island ferries keep the nation's economy moving. But there's a persistent problem that costs the maritime industry millions of euros annually: spare parts.

## The Spare Parts Crisis

When a pump housing cracks on a ferry operating between Cebu and Bohol, the traditional supply chain looks like this: identify the part, contact the OEM (usually in Japan, Korea, or Europe), wait 2-8 weeks for manufacturing and shipping, pay premium prices for expedited freight, and lose revenue every day the vessel sits idle.

For fishing boats, the economics are even more brutal. A broken bracket or valve adapter can sideline a vessel that supports an entire family's livelihood. OEM parts for older engines are often discontinued entirely.

## Enter Local 3D Printing

3D printing fundamentally changes this equation. Instead of waiting weeks for a part to arrive from overseas, a maritime operator can now:

1. **Send a photo** of the broken part via WhatsApp
2. **Receive a quote** within 2 hours
3. **Get the printed part** in 24-72 hours
4. **Pay 35-65% less** than OEM import prices

The materials available today are genuinely suitable for marine applications. ASA (Acrylonitrile Styrene Acrylate) offers excellent UV resistance and can withstand saltwater exposure. Nylon PA12 provides the mechanical strength needed for load-bearing components. PETG-CF (carbon fiber reinforced) delivers exceptional stiffness-to-weight ratios for structural brackets.

## Real Numbers

Consider a typical scenario: a ferry operator needs to replace a seawater pump impeller housing. Through traditional channels:

- **OEM price**: EUR 180-350
- **Shipping (air freight)**: EUR 45-80
- **Lead time**: 3-6 weeks
- **Downtime cost**: EUR 2,500/day

With local 3D printing:

- **Print cost (ASA)**: EUR 45-85
- **Delivery**: 48 hours
- **Downtime cost**: EUR 5,000 (2 days vs 21+ days)

The total savings on a single part replacement can exceed EUR 50,000 when factoring in avoided downtime.

## MARINA Regulations and Certification

The Maritime Industry Authority (MARINA) of the Philippines doesn't yet have specific regulations for 3D printed marine parts. This is both an opportunity and a responsibility. At PrintDispatch, we're proactively working toward:

- ISO 9001 quality management certification
- Bureau Veritas (BV) and DNV material testing
- Documented mechanical testing for every Tier 2+ marine part
- Traceability from filament batch to installed part

By establishing these standards early, we're positioning both ourselves and the industry for the regulatory framework that will inevitably come.

## The Broader Impact

Beyond the direct economic benefits, local 3D printing for maritime reduces carbon emissions (no air freight), supports the local economy (jobs, skills development), and enables a circular economy where failed prints are recycled into new filament.

The Philippines' maritime industry is ripe for this transformation. The question isn't whether 3D printing will become standard for marine spare parts — it's how quickly operators will adopt it.`,
  },
  "material-comparison": {
    title: "PETG vs ASA vs Nylon: Which Material for Your Boat Part?",
    sector: "Industrial",
    readTime: "6 min read",
    date: "March 2026",
    content: `Choosing the right material for a 3D printed part is the single most important decision in the manufacturing process. Get it wrong, and you have a part that warps in the sun, dissolves in saltwater, or snaps under load. Get it right, and you have a functional replacement that outlasts the original.

Here's a practical comparison of the three engineering filaments most relevant to maritime, automotive, and industrial applications in the Philippines.

## PETG: The Versatile Workhorse

**Best for**: General mechanical parts, enclosures, brackets, non-UV-critical outdoor use

PETG (Polyethylene Terephthalate Glycol) is the default recommendation for most applications. It offers a strong balance of properties:

- **Heat resistance**: Up to 80 degrees C (above PLA's 60C, below ASA's 95C)
- **Chemical resistance**: Good against oils, greases, and many solvents
- **Water absorption**: Very low (0.1%) — suitable for humid Philippine conditions
- **Impact strength**: Excellent, much better than PLA
- **UV resistance**: Moderate — will degrade over 2-3 years of direct sun exposure

**Limitations**: Not the best choice for parts in permanent direct sunlight. For those, upgrade to ASA.

**Typical price**: EUR 6-8 per part (200g)

## ASA: The Marine Champion

**Best for**: Anything exposed to sun, salt, or weather — boat parts, outdoor fixtures, automotive exterior

ASA (Acrylonitrile Styrene Acrylate) was literally developed as an outdoor-grade alternative to ABS. For Philippine maritime applications, it's the gold standard:

- **Heat resistance**: Up to 95 degrees C
- **UV resistance**: Excellent — designed for years of outdoor exposure without yellowing or becoming brittle
- **Chemical resistance**: Good against oils, fuels, and saltwater
- **Mechanical strength**: High, comparable to ABS
- **Water absorption**: Low (0.2%)

**Limitations**: Requires an enclosed printer with temperature control. Slightly more expensive than PETG. Can warp on large flat surfaces without proper bed adhesion.

**Typical price**: EUR 8-12 per part (200g)

## Nylon PA12: The Mechanical Beast

**Best for**: Gears, bearings, high-stress brackets, snap-fits, anything that needs to flex without breaking

Nylon PA12 is the choice when mechanical performance is the top priority:

- **Heat resistance**: Up to 110 degrees C — the highest of the three
- **Impact strength**: Exceptional — nearly impossible to break by hand
- **Abrasion resistance**: Excellent — ideal for sliding or rotating parts
- **Fatigue resistance**: Superior — can flex thousands of cycles without failure
- **Chemical resistance**: Excellent against oils, fuels, and most industrial chemicals

**Limitations**: Hygroscopic — absorbs moisture from air, which affects print quality and part properties. Must be stored in sealed containers with desiccant. Requires a high-temperature enclosed printer. Most expensive of the three.

**Typical price**: EUR 15-25 per part (200g)

## Quick Decision Matrix

| Property | PETG | ASA | Nylon PA12 |
|----------|------|-----|------------|
| UV Resistance | Moderate | Excellent | Poor |
| Mechanical Strength | Good | Good | Excellent |
| Heat Resistance | 80C | 95C | 110C |
| Water/Salt Resistance | Excellent | Good | Good (if sealed) |
| Flexibility | Low | Low | High |
| Cost | Low | Medium | High |
| Best for | General | Outdoor/Marine | High-stress |

## Our Recommendation

For most Philippine maritime and automotive applications, **start with ASA**. It handles sun, salt, and heat — the three biggest material challenges in this climate. Only upgrade to Nylon PA12 when you need superior mechanical properties (gears, bearings, snap-fits). Use PETG for indoor or semi-protected parts where cost matters.

Not sure? Send us a photo and description of your application. We'll recommend the optimal material for free.`,
  },
  "sustainable-print-farm": {
    title: "From Cebu to the World: Building a Sustainable Print Farm",
    sector: "Maker",
    readTime: "10 min read",
    date: "February 2026",
    content: `When we set out to build PrintDispatch Philippines, sustainability wasn't an afterthought — it was a founding principle. Here's the blueprint for how we built the Philippines' first eco-certified 3D print farm.

## The Carbon Paradox

3D printing has an interesting carbon profile. The printing process itself consumes electricity — in the Philippines, where the grid is still heavily coal-dependent, that's not negligible. But the *alternative* to local printing is importing parts via air freight, which produces 6.8 kg of CO2 per kilogram of cargo.

Even with the Philippine electricity grid's carbon intensity (~0.7 kg CO2/kWh), local 3D printing produces 2-8x less CO2 than air-importing the same part. The math is clear: **local manufacturing wins on carbon, even in a coal-heavy grid**.

## Solar-Powered Operations

Our workshop roof (approximately 40 square meters of usable space) hosts an 8-10 kWc solar array. At Cebu's latitude (10 degrees North), solar panels generate an average of 4.5-5 peak sun hours per day, yielding roughly 35-45 kWh daily.

Our daily electricity consumption for 12 printers running at 75% utilization is approximately 25-30 kWh. This means solar covers 50% or more of our electricity needs on sunny days.

**ROI breakdown**:
- Installation cost: EUR 2,500-3,500 (Philippine pricing, dramatically lower than Europe)
- Monthly electricity savings: EUR 60-80
- Payback period: 18-24 months
- Panel lifespan: 25+ years

After the payback period, every kilowatt-hour is essentially free.

## The Recycling Loop

Every 3D print farm generates waste: failed prints, support structures, test prints, and filament scraps. In a traditional shop, this goes to landfill. We built a closed-loop system:

1. **Collection**: All waste is sorted by material type (PLA, PETG, ASA, etc.)
2. **Grinding**: A filament shredder breaks waste into granules
3. **Extrusion**: A ProtoCycler (desktop filament maker) converts granules back to printable filament
4. **Reuse**: Recycled filament is used for non-critical parts (Tier 0 and Tier 1 orders) at a discounted eco-price

Current recycling rate: 65% of waste material. Target: 90% by end of Year 1.

## "Bring Your Waste" Program

We extended the recycling loop to our customers and community. Anyone can bring plastic waste (specifically identified plastics: PET bottles, HDPE containers) to our workshop. In exchange:

- 500g of plastic waste = 10% discount on next order
- 1kg of plastic waste = 15% discount on next order

This creates a virtuous cycle: community members clean up plastic waste, we convert it to usable material, and customers get cheaper prints. The local government unit (LGU) of Mandaue has expressed interest in formalizing this as a municipal recycling initiative.

## Eco-Friendly Packaging

Every shipment from PrintDispatch uses:
- Recycled cardboard boxes (sourced from local corrugator)
- Kraft paper padding (no styrofoam)
- Biodegradable bubble wrap (cornstarch-based)
- Paper tape (no plastic tape)

Cost premium versus conventional packaging: approximately 15%. Worth every centavo.

## PrintGreen Certification

Every order from PrintDispatch includes a digital carbon footprint certificate showing:
- Weight of the part
- Material used
- Electricity consumed
- CO2 emitted
- CO2 saved versus air import equivalent

This gives our customers (especially B2B clients with ESG reporting requirements) concrete data for their sustainability reports.

## The Bigger Picture

We're not just building a print farm. We're proving that digital manufacturing can be done sustainably in Southeast Asia — and that sustainability is a competitive advantage, not a cost center.

The blueprint is open. If you're building a print farm anywhere in the world, adopt these practices from day one. The ROI is real, the impact is measurable, and customers increasingly demand it.`,
  },
};

export async function generateStaticParams() {
  return Object.keys(ARTICLES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = ARTICLES[slug];
  if (!article) return { title: "Article Not Found" };
  return {
    title: article.title,
    description: article.content.slice(0, 160),
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = ARTICLES[slug];

  if (!article) notFound();

  return (
    <>
      <article className="py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-amber transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Blog
          </Link>

          <div className="mt-6 flex items-center gap-3">
            <SectorBadge sector={article.sector} />
            <span className="text-xs text-muted-foreground">
              {article.readTime}
            </span>
            <span className="text-xs text-muted-foreground">
              {article.date}
            </span>
          </div>

          <h1 className="mt-4 font-heading text-3xl font-bold text-ghost sm:text-4xl leading-tight">
            {article.title}
          </h1>

          <div className="mt-10 prose prose-invert prose-amber max-w-none [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ghost [&_h2]:mt-10 [&_h2]:mb-4 [&_p]:text-muted-foreground [&_p]:leading-relaxed [&_p]:mb-4 [&_li]:text-muted-foreground [&_strong]:text-ghost [&_table]:text-sm [&_th]:text-ghost [&_th]:font-semibold [&_th]:text-left [&_th]:pb-2 [&_th]:pr-4 [&_td]:text-muted-foreground [&_td]:pb-1 [&_td]:pr-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1">
            {article.content.split("\n\n").map((paragraph, i) => {
              if (paragraph.startsWith("## ")) {
                return (
                  <h2 key={i}>{paragraph.replace("## ", "")}</h2>
                );
              }
              if (paragraph.startsWith("| ")) {
                const rows = paragraph.split("\n").filter((r) => !r.startsWith("|-"));
                const headers = rows[0]?.split("|").filter(Boolean).map((h) => h.trim());
                const body = rows.slice(1).map((r) =>
                  r.split("|").filter(Boolean).map((c) => c.trim())
                );
                return (
                  <table key={i} className="w-full my-6">
                    <thead>
                      <tr>
                        {headers?.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {body.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                );
              }
              if (paragraph.match(/^\d\.\s/)) {
                const items = paragraph.split("\n");
                return (
                  <ol key={i}>
                    {items.map((item, li) => (
                      <li key={li}>{item.replace(/^\d+\.\s\*\*(.+?)\*\*\s*/, "$1: ").replace(/\*\*/g, "")}</li>
                    ))}
                  </ol>
                );
              }
              if (paragraph.startsWith("- ")) {
                const items = paragraph.split("\n");
                return (
                  <ul key={i}>
                    {items.map((item, li) => (
                      <li key={li}>{item.replace(/^-\s\*\*(.+?)\*\*:\s*/, "$1: ").replace(/\*\*/g, "")}</li>
                    ))}
                  </ul>
                );
              }
              return <p key={i} dangerouslySetInnerHTML={{ __html: paragraph.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>") }} />;
            })}
          </div>
        </div>
      </article>
      <ContactCTA />
    </>
  );
}
