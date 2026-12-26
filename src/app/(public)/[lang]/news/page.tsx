import type { Metadata } from "next";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublishedNews } from "@/modules/public/news";
import { NewsBrowser } from "@/components/public/news-browser";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  return {
    title: locale === "en" ? "News & Insights" : "Tin tức & Kiến thức",
    description:
      locale === "en"
        ? "Construction guides, architectural insights, and legal permitting articles from Gia Chau Construction."
        : "Cẩm nang kỹ thuật thi công, xu hướng kiến trúc và tư vấn pháp lý xây dựng từ Xây Dựng Gia Châu.",
    alternates: {
      canonical: localizedPath(locale, "/news"),
      languages: { "vi-VN": "/news", "en-US": "/en/news" },
    },
  };
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const articles = await getPublishedNews(locale);

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {dict.home.newsEyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium text-foreground sm:text-5xl">
            {dict.home.newsTitle}
          </h1>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <NewsBrowser locale={locale} dict={dict} articles={articles} />
        </div>
      </section>
    </div>
  );
}
