import Link from "next/link";
import { Mail, MapPin, Clock, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";

const FOOTER_LINKS = {
  Services: [
    { href: "/services#standard", label: "Standard Parts" },
    { href: "/services#mechanical", label: "Validated Mechanical" },
    { href: "/services#reverse", label: "Reverse Engineering" },
    { href: "/services#b2b", label: "B2B Contracts" },
    { href: "/services#training", label: "Training" },
  ],
  Company: [
    { href: "/technology", label: "Technology" },
    { href: "/ecology", label: "Ecology" },
    { href: "/b2b", label: "B2B Partners" },
    { href: "/blog", label: "Blog" },
    { href: "/quote", label: "Get a Quote" },
  ],
  Resources: [
    { href: "/blog/maritime-3d-printing", label: "Maritime Guide" },
    { href: "/blog/material-comparison", label: "Material Guide" },
    { href: "#faq", label: "FAQ" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#060E1A]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber text-navy font-heading font-bold text-lg">
                P
              </div>
              <span className="font-heading text-xl font-semibold tracking-tight text-ghost">
                Print<span className="text-amber">Dispatch</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              The Philippines&apos; first automated precision 3D print farm.
              Maritime, industrial, and automotive parts delivered in 24-72h.
            </p>
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-amber" />
                <span>{SITE_CONFIG.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-amber" />
                <span>{SITE_CONFIG.hours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-amber" />
                <a href={`mailto:${SITE_CONFIG.email}`} className="hover:text-amber transition-colors">
                  {SITE_CONFIG.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-amber" />
                <span>{SITE_CONFIG.phone}</span>
              </div>
            </div>
          </div>

          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-ghost">
                {title}
              </h3>
              <ul className="mt-4 space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-amber"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-white/5 pt-8 text-center text-xs text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} PrintDispatch Philippines. All
            rights reserved.
          </p>
          <p className="mt-1">
            Registered One Person Corporation (OPC) &mdash; SEC Philippines
          </p>
        </div>
      </div>
    </footer>
  );
}
