"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { cn, localizedPath, type Locale } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { PublicNewsItem } from "@/modules/public/news";

export function NewsBrowser({
  locale,
  dict,
  articles,
}: {
  locale: Locale;
  dict: Dictionary;
  articles: PublicNewsItem[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    articles.forEach((a) => map.set(a.categorySlug, a.categoryName));
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [articles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const matchCat =
        selectedCategory === "all" || a.categorySlug === selectedCategory;
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [articles, selectedCategory, query]);

  return (
    <div className="space-y-8">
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

      {filtered.length === 0 ? (
        <div className="border border-border bg-surface p-12 text-center text-sm text-muted-foreground">
          {dict.common.noResults}
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-3">
          {filtered.map((article) => (
            <Link
              key={article.slug}
              href={localizedPath(locale, `/news/${article.slug}`)}
              className="group flex flex-col justify-between border border-border bg-card p-7 transition-colors hover:border-accent"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-muted">
                  <span className="text-accent">{article.categoryName}</span>
                  <span>{article.publishedAt}</span>
                </div>
                <h2 className="font-serif text-xl font-medium leading-snug text-foreground group-hover:text-accent">
                  {article.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {article.excerpt}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <span>
                  {article.readTime} {dict.common.readTime}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
