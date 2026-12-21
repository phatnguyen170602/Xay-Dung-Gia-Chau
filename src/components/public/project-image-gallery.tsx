"use client";

import { useRef, useCallback } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface ProjectImage {
  id: string;
  url: string;
  altText?: string | null;
  caption?: string | null;
}

export function ProjectImageGallery({
  images,
  projectTitle,
}: {
  images: ProjectImage[];
  projectTitle: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const scroll = useCallback(
    (direction: "left" | "right") => {
      const container = containerRef.current;
      if (!container) return;
      const scrollAmount = container.clientWidth * 0.8;
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    },
    []
  );

  const canScrollLeft = (containerRef.current?.scrollLeft ?? 0) > 0;
  const container = containerRef.current;
  const canScrollRight =
    container &&
    container.scrollLeft + container.clientWidth >= container.scrollWidth - 1;

  return (
    <div className="mt-6 relative">
      <div
        ref={containerRef}
        className="flex overflow-x-auto gap-4 px-4 pb-4 scrollbar-hide sm:px-0"
      >
        {images.map((img) => (
          <figure
            key={img.id}
            className="group shrink-0 w-[280px] overflow-hidden border border-border bg-card rounded-md"
          >
            <img
              src={img.url}
              alt={img.altText || projectTitle}
              className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {img.caption && (
              <figcaption className="px-4 py-2.5 text-xs text-muted-foreground">
                {img.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      <button
        type="button"
        onClick={() => scroll("left")}
        disabled={!canScrollLeft}
        aria-label="Cuộn sang trái"
        className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 rounded-full bg-background/90 border border-border text-foreground hover:bg-accent hover:text-accent-foreground transition-colors z-10 sm:hidden opacity-70 disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => scroll("right")}
        disabled={!canScrollRight}
        aria-label="Cuộn sang phải"
        className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 rounded-full bg-background/90 border border-border text-foreground hover:bg-accent hover:text-accent-foreground transition-colors z-10 sm:hidden opacity-70 disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
