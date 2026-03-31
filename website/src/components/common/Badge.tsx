import { cn } from "@/lib/utils";

const SECTOR_COLORS: Record<string, string> = {
  Maritime: "bg-teal/10 text-teal border-teal/20",
  Auto: "bg-amber/10 text-amber border-amber/20",
  Industrial: "bg-coral/10 text-coral border-coral/20",
  Expat: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Maker: "bg-green-500/10 text-green-400 border-green-500/20",
};

interface SectorBadgeProps {
  sector: string;
  className?: string;
}

export function SectorBadge({ sector, className }: SectorBadgeProps) {
  const colors = SECTOR_COLORS[sector] ?? "bg-white/5 text-ghost/70 border-white/10";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold font-heading uppercase tracking-wider",
        colors,
        className
      )}
    >
      {sector}
    </span>
  );
}
