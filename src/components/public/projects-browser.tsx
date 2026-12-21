"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { cn, localizedPath, type Locale } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { PublicProjectItem } from "@/modules/public/projects";
import { BlueprintCard } from "@/components/public/blueprint-card";

export function ProjectsBrowser({
  locale,
  dict,
  projects,
}: {
  locale: Locale;
  dict: Dictionary;
  projects: PublicProjectItem[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    projects.forEach((p) => map.set(p.categorySlug, p.categoryName));
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchCat =
        selectedCategory === "all" || p.categorySlug === selectedCategory;
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [projects, selectedCategory, query]);

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "border px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors",
              selectedCategory === "all"
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {dict.common.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={cn(
                "border px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors",
                selectedCategory === cat.slug
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.common.searchPlaceholder}
            aria-label={dict.common.searchPlaceholder}
            className="w-full border border-border bg-card py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="border border-border bg-surface p-12 text-center text-sm text-muted-foreground">
          {dict.common.noResults}
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {filtered.map((project) => (
            <Link
              key={project.slug}
              href={localizedPath(locale, `/projects/${project.slug}`)}
              className="group flex flex-col border border-border bg-card transition-colors hover:border-accent"
            >
              {project.thumbnailUrl ? (
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.thumbnailUrl}
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              ) : (
                <BlueprintCard
                  title={project.title}
                  category={project.categoryName}
                  scale={project.scale}
                  statusLabel={project.status}
                />
              )}
              <div className="flex flex-1 flex-col justify-between p-7">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted">
                    <span>{project.location}</span>
                    {project.featured && (
                      <span className="text-accent">{dict.common.featured}</span>
                    )}
                  </div>
                  <h2 className="font-serif text-2xl font-medium text-foreground group-hover:text-accent">
                    {project.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {project.summary}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-semibold uppercase tracking-wider text-foreground">
                  <span>{project.scale}</span>
                  <span className="inline-flex items-center gap-1.5">
                    {dict.common.viewDetails}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
