import { Compass } from "lucide-react";

interface BlueprintCardProps {
  title: string;
  category: string;
  scale: string;
  statusLabel: string;
}

/**
 * Architectural blueprint/concept placeholder used when real completed project
 * photography has not yet been uploaded via the Admin Media Library.
 * Ensures stock photos are never misrepresented as real completed Gia Chau works.
 */
export function BlueprintCard({
  title,
  category,
  scale,
  statusLabel,
}: BlueprintCardProps) {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface p-5">
      {/* Subtle architectural grid */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full text-border/70"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="arch-grid"
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#arch-grid)" />
        {/* Architectural elevation lines */}
        <path
          d="M 48 160 L 48 75 L 155 42 L 262 75 L 262 160 M 90 160 L 90 105 L 145 105 L 145 160 M 175 95 L 230 95 L 230 135 L 175 135 Z"
          fill="none"
          stroke="var(--accent)"
          strokeOpacity="0.45"
          strokeWidth="1.25"
        />
      </svg>

      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 border border-border bg-background/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-foreground">
            <Compass className="h-3 w-3 text-accent" />
            {category}
          </span>
          <span className="border border-border bg-background/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {statusLabel}
          </span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="bg-background/90 px-3 py-1.5 backdrop-blur-xs">
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted">
              Architectural Dossier
            </p>
            <p className="text-xs font-medium text-foreground">{scale}</p>
          </div>
          <span className="font-serif text-xs italic text-muted">
            {title}
          </span>
        </div>
      </div>
    </div>
  );
}
