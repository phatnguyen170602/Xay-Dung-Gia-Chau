import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublishedServiceBySlug } from "@/modules/public/services";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const service = await getPublishedServiceBySlug(locale, slug);
  if (!service) return {};

  return {
    title: service.seoTitle || service.title,
    description: service.seoDescription || service.shortDescription,
    openGraph: service.ogImageUrl
      ? { images: [{ url: service.ogImageUrl }] }
      : undefined,
    alternates: {
      canonical: localizedPath(locale, `/services/${slug}`),
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const service = await getPublishedServiceBySlug(locale, slug);

  if (!service) {
    notFound();
  }

  return (
    <div className="bg-background py-14 lg:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href={localizedPath(locale, "/services")}
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {dict.common.backToList}
        </Link>

        <div className="mt-8 border-b border-border pb-8">
          <span className="font-serif text-sm text-accent">{service.code}</span>
          <h1 className="mt-2 font-display text-4xl font-medium text-foreground sm:text-5xl">
            {service.title}
          </h1>
          <div className="mt-4 inline-flex items-center gap-2 bg-surface px-3 py-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-accent" />
            <span>
              {locale === "en" ? "Estimated duration:" : "Thời gian dự kiến:"}{" "}
              <strong className="text-foreground">{service.timeline}</strong>
            </span>
          </div>
        </div>

        <div className="mt-10 space-y-8">
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {service.fullDescription}
          </p>

          <div className="border border-border bg-surface p-8">
            <h2 className="font-serif text-xl font-medium text-foreground">
              {locale === "en" ? "Scope & Deliverables" : "Hạng Mục Thực Hiện"}
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {service.deliverables.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-foreground"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-start justify-between gap-6 border border-border bg-card p-8 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-serif text-xl font-medium text-foreground">
                {locale === "en"
                  ? "Need a tailored quotation?"
                  : "Cần tư vấn báo giá chi tiết?"}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {locale === "en"
                  ? "Send us your plot size and requirements for a preliminary estimate."
                  : "Gửi thông tin diện tích và nhu cầu để kỹ sư Gia Châu tư vấn phương án phù hợp."}
              </p>
            </div>
            <Link
              href={localizedPath(locale, "/contact")}
              className="inline-flex shrink-0 items-center gap-2 bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-wider text-background hover:bg-accent hover:text-accent-foreground"
            >
              {dict.nav.getQuote}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
