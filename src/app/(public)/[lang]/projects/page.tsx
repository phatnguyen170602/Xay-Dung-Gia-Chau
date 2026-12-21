import type { Metadata } from "next";
import { Info } from "lucide-react";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublishedProjects } from "@/modules/public/projects";
import { ProjectsBrowser } from "@/components/public/projects-browser";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  return {
    title: locale === "en" ? "Projects" : "Dự án",
    description:
      locale === "en"
        ? "Residential villas, urban townhouses, commercial offices, and interior commissions by Gia Chau Construction."
        : "Danh mục dự án biệt thự, nhà phố, văn phòng thương mại và nội thất thực hiện bởi Xây Dựng Gia Châu.",
    alternates: {
      canonical: localizedPath(locale, "/projects"),
      languages: { "vi-VN": "/projects", "en-US": "/en/projects" },
    },
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const projects = await getPublishedProjects(locale);

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {dict.home.projectsEyebrow}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium text-foreground sm:text-5xl">
            {dict.home.projectsTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {dict.home.projectsSubtitle}
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-start gap-2.5 border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <p>{dict.home.projectNotice}</p>
          </div>
          <ProjectsBrowser locale={locale} dict={dict} projects={projects} />
        </div>
      </section>
    </div>
  );
}
