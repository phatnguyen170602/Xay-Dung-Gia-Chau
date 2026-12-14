import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getProcessSteps } from "@/modules/public/catalog";
import { Reveal } from "@/components/shared/reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  return {
    title: locale === "en" ? "Construction Process" : "Quy trình thi công",
    description:
      locale === "en"
        ? "Gia Chau Construction's 6-step workflow from site consultation to handover and warranty."
        : "Quy trình 6 bước chuẩn hóa từ khảo sát, thiết kế, xin phép đến thi công và bàn giao bảo hành.",
    alternates: {
      canonical: localizedPath(locale, "/process"),
      languages: { "vi-VN": "/process", "en-US": "/en/process" },
    },
  };
}

export default async function ProcessPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const steps = getProcessSteps(locale);

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {dict.home.processEyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium text-foreground sm:text-5xl">
            {dict.home.processTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {dict.home.processSubtitle}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
          {steps.map((item, idx) => (
            <Reveal
              key={item.step}
              delay={idx * 0.05}
              className="grid gap-6 border border-border bg-card p-8 md:grid-cols-12"
            >
              <div className="md:col-span-2">
                <span className="font-serif text-4xl font-light text-accent">
                  {item.step}
                </span>
              </div>
              <div className="space-y-4 md:col-span-10">
                <h2 className="font-serif text-2xl font-medium text-foreground">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {item.summary}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  {item.deliverables.map((del) => (
                    <span
                      key={del}
                      className="inline-flex items-center gap-1.5 border border-border bg-surface px-3 py-1.5 text-xs text-foreground"
                    >
                      <Check className="h-3.5 w-3.5 text-accent" />
                      {del}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}

          <div className="pt-8 text-center">
            <Link
              href={localizedPath(locale, "/contact")}
              className="inline-flex items-center gap-2 bg-foreground px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-background hover:bg-accent hover:text-accent-foreground"
            >
              {dict.home.ctaButton}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
