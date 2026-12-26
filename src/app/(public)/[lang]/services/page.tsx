import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublishedServices } from "@/modules/public/services";
import { Reveal } from "@/components/shared/reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  return {
    title: locale === "en" ? "Services" : "Dịch vụ",
    description:
      locale === "en"
        ? "Rough construction, finishing, architectural design, interior design, interior fit-out, and construction permits."
        : "Dịch vụ xây dựng phần thô, hoàn thiện, thiết kế kiến trúc, thiết kế nội thất, thi công nội thất và xin phép xây dựng.",
    alternates: {
      canonical: localizedPath(locale, "/services"),
      languages: { "vi-VN": "/services", "en-US": "/en/services" },
    },
  };
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const services = await getPublishedServices(locale);

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {dict.home.servicesEyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium text-foreground sm:text-5xl">
            {dict.home.servicesTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {dict.home.servicesSubtitle}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {services.map((service, idx) => (
              <Reveal
                key={service.slug}
                delay={idx * 0.05}
                className="flex flex-col justify-between border border-border bg-card p-8"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-lg text-accent">
                      {service.code}
                    </span>
                    <span className="text-xs uppercase tracking-wider text-muted">
                      {service.timeline}
                    </span>
                  </div>
                  <h2 className="mt-3 font-serif text-2xl font-medium text-foreground">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {service.fullDescription}
                  </p>
                  <ul className="mt-6 space-y-2 border-t border-border pt-5">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-foreground"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
                  <Link
                    href={localizedPath(locale, `/services/${service.slug}`)}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground hover:text-accent"
                  >
                    {dict.common.viewDetails}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={localizedPath(locale, "/contact")}
                    className="text-xs font-medium uppercase tracking-wider text-accent hover:underline"
                  >
                    {dict.nav.getQuote}
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
