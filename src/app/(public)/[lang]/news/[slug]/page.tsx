import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublishedNewsBySlug } from "@/modules/public/news";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const result = await getPublishedNewsBySlug(locale, slug);
  if (!result) return {};

  const { article } = result;
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    openGraph: article.ogImageUrl
      ? { images: [{ url: article.ogImageUrl }] }
      : article.thumbnailUrl
      ? { images: [{ url: article.thumbnailUrl }] }
      : undefined,
    alternates: {
      canonical: localizedPath(locale, `/news/${slug}`),
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const result = await getPublishedNewsBySlug(locale, slug);

  if (!result) {
    notFound();
  }

  const { article, related } = result;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    publisher: {
      "@type": "Organization",
      name: dict.brand.name,
    },
  };

  return (
    <article className="bg-background py-14 lg:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href={localizedPath(locale, "/news")}
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {dict.common.backToList}
        </Link>

        <header className="mt-8 border-b border-border pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-wider text-muted">
            <span className="text-accent">{article.categoryName}</span>
            <span>·</span>
            <span>{article.publishedAt}</span>
            <span>·</span>
            <span>
              {article.readTime} {dict.common.readTime}
            </span>
            {article.authorName && (
              <>
                <span>·</span>
                <span>{article.authorName}</span>
              </>
            )}
          </div>
          <h1 className="mt-4 font-display text-3xl font-medium leading-tight text-foreground sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>
        </header>

        {article.thumbnailUrl && (
          <div className="mt-8 overflow-hidden border border-border bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.thumbnailUrl}
              alt={article.title}
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        )}

        <div
          className="prose prose-neutral dark:prose-invert mt-10 max-w-none text-base leading-relaxed text-foreground/90 [&_h2]:mt-6 [&_h2]:font-serif [&_h2]:text-2xl [&_h3]:mt-4 [&_h3]:font-serif [&_h3]:text-xl [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_img]:my-4 [&_img]:border [&_img]:border-border [&_a]:text-accent [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: article.contentHtml }}
        />

        {article.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2 border-t border-border pt-6">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="border border-border bg-surface px-3 py-1 text-xs text-muted-foreground"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="font-serif text-2xl font-medium text-foreground">
              {locale === "en" ? "Related Articles" : "Bài Viết Liên Quan"}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={localizedPath(locale, `/news/${item.slug}`)}
                  className="group border border-border bg-card p-6 transition-colors hover:border-accent"
                >
                  <p className="text-[11px] uppercase tracking-wider text-accent">
                    {item.categoryName}
                  </p>
                  <h3 className="mt-2 font-serif text-lg font-medium text-foreground group-hover:text-accent">
                    {item.title}
                  </h3>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted-foreground">
                    <span>{dict.common.learnMore}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
