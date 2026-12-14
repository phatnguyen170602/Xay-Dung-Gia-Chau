import type { Metadata } from "next";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getJobs } from "@/modules/public/catalog";
import { CareersPortal } from "@/components/public/careers-portal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  return {
    title: locale === "en" ? "Careers" : "Tuyển dụng",
    description:
      locale === "en"
        ? "Join Gia Chau Construction's architecture, structural engineering, and site supervision teams."
        : "Gia nhập đội ngũ kiến trúc sư, kỹ sư kết cấu và giám sát thi công tại Xây Dựng Gia Châu.",
    alternates: {
      canonical: localizedPath(locale, "/careers"),
      languages: { "vi-VN": "/careers", "en-US": "/en/careers" },
    },
  };
}

export default async function CareersPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const jobs = getJobs(locale);
  const isEn = locale === "en";

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {dict.nav.careers}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium text-foreground sm:text-5xl">
            {isEn
              ? "Build Your Career With Gia Chau"
              : "Đồng Hành Kiến Tạo Công Trình Bền Vững"}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {isEn
              ? "We welcome disciplined engineers, architects, and project managers who take pride in structural quality."
              : "Chúng tôi tìm kiếm các kỹ sư, kiến trúc sư và quản lý dự án tận tâm với chất lượng công trình."}
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CareersPortal locale={locale} jobs={jobs} />
        </div>
      </section>
    </div>
  );
}
