import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getProcessSteps } from "@/modules/public/catalog";
import { getPublishedProjects } from "@/modules/public/projects";
import { getPublishedServices } from "@/modules/public/services";
import { getPublishedNews } from "@/modules/public/news";
import { Reveal } from "@/components/shared/reveal";
import { BlueprintCard } from "@/components/public/blueprint-card";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const [services, projects, latestNews] = await Promise.all([
    getPublishedServices(locale),
    getPublishedProjects(locale, { featuredOnly: true }),
    getPublishedNews(locale, { limit: 3 }),
  ]);
  const processSteps = getProcessSteps(locale);

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
          <div className="space-y-8 lg:col-span-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
                {dict.hero.eyebrow}
              </p>
              <h1 className="font-display text-4xl font-medium leading-[1.12] tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]">
                {dict.hero.title}
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {dict.hero.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={localizedPath(locale, "/contact")}
                className="inline-flex items-center gap-2 bg-foreground px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-background transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {dict.hero.primaryCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={localizedPath(locale, "/services")}
                className="inline-flex items-center gap-2 border border-border bg-background px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground"
              >
                {dict.hero.secondaryCta}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6 border-t border-border pt-8">
              {dict.hero.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-2xl font-semibold text-foreground sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden border border-border bg-card shadow-lg">
              <Image
                src="/images/hero-architecture.jpg"
                alt={dict.brand.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between border border-white/20 bg-black/50 px-4 py-2.5 text-white backdrop-blur-sm">
                <span className="text-[11px] uppercase tracking-[0.18em]">
                  {dict.brand.shortName} · Architecture &amp; Build
                </span>
                <span className="text-[11px] text-white/80">
                  {locale === "vi" ? "Tiêu chuẩn hiện đại" : "Modern Standard"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COMPANY INTRODUCTION */}
      <section className="border-b border-border bg-background py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <Reveal className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden border border-border bg-surface">
              <Image
                src="/images/about-studio.jpg"
                alt={dict.home.introTitle}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="space-y-6 lg:col-span-7 lg:pl-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {dict.home.introEyebrow}
            </p>
            <h2 className="font-display text-3xl font-medium leading-tight text-foreground sm:text-4xl">
              {dict.home.introTitle}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              {dict.home.introBody}
            </p>
            <div>
              <Link
                href={localizedPath(locale, "/about")}
                className="inline-flex items-center gap-2 border-b border-foreground pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                {dict.common.learnMore}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. CORE SERVICES */}
      <section className="border-b border-border bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                {dict.home.servicesEyebrow}
              </p>
              <h2 className="font-display text-3xl font-medium text-foreground sm:text-4xl">
                {dict.home.servicesTitle}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {dict.home.servicesSubtitle}
              </p>
            </div>
            <Link
              href={localizedPath(locale, "/services")}
              className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:text-accent"
            >
              {dict.common.viewAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>

          <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, idx) => (
              <Reveal key={service.slug} delay={idx * 0.04}>
                <Link
                  href={localizedPath(locale, `/services/${service.slug}`)}
                  className="group flex h-full flex-col justify-between bg-card p-8 transition-colors hover:bg-surface-elevated"
                >
                  <div className="space-y-4">
                    <span className="font-serif text-sm text-accent">
                      {service.code}
                    </span>
                    <h3 className="font-serif text-xl font-medium text-foreground transition-colors group-hover:text-accent">
                      {service.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {service.shortDescription}
                    </p>
                  </div>
                  <div className="mt-8 flex items-center justify-between border-t border-border pt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground group-hover:text-foreground">
                    <span>{service.timeline}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PROJECTS */}
      <section className="border-b border-border bg-background py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                {dict.home.projectsEyebrow}
              </p>
              <h2 className="font-display text-3xl font-medium text-foreground sm:text-4xl">
                {dict.home.projectsTitle}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {dict.home.projectsSubtitle}
              </p>
            </div>
            <Link
              href={localizedPath(locale, "/projects")}
              className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:text-accent"
            >
              {dict.common.viewAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>

          <div className="mb-8 flex items-start gap-2.5 border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <p>{dict.home.projectNotice}</p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.length === 0 ? (
              <div className="col-span-full border border-dashed border-border bg-surface p-10 text-center text-sm text-muted-foreground">
                {locale === "en"
                  ? "Featured projects are being updated from the administration system."
                  : "Các dự án tiêu biểu đang được cập nhật từ hệ thống quản trị."}
              </div>
            ) : (
              projects.map((project, idx) => (
                <Reveal key={project.slug} delay={idx * 0.05}>
                  <Link
                    href={localizedPath(locale, `/projects/${project.slug}`)}
                    className="group flex h-full flex-col border border-border bg-card transition-colors hover:border-accent"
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
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div className="space-y-2">
                        <p className="text-xs uppercase tracking-wider text-muted">
                          {project.location}
                        </p>
                        <h3 className="font-serif text-xl font-medium text-foreground group-hover:text-accent">
                          {project.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {project.summary}
                        </p>
                      </div>
                      <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
                        <span>{dict.common.viewDetails}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE GIA CHAU */}
      <section className="border-b border-border bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-14 max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {dict.home.whyEyebrow}
            </p>
            <h2 className="font-display text-3xl font-medium text-foreground sm:text-4xl">
              {dict.home.whyTitle}
            </h2>
          </Reveal>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {dict.home.whyItems.map((item, idx) => (
              <Reveal
                key={item.title}
                delay={idx * 0.05}
                className="border-t-2 border-foreground pt-6"
              >
                <div className="mb-3 flex items-center gap-2 text-accent">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-xs font-semibold uppercase tracking-widest">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="mb-2 font-serif text-lg font-medium text-foreground">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CONSTRUCTION PROCESS OVERVIEW */}
      <section className="border-b border-border bg-background py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                {dict.home.processEyebrow}
              </p>
              <h2 className="font-display text-3xl font-medium text-foreground sm:text-4xl">
                {dict.home.processTitle}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {dict.home.processSubtitle}
              </p>
            </div>
            <Link
              href={localizedPath(locale, "/process")}
              className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:text-accent"
            >
              {dict.common.learnMore}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {processSteps.map((item, idx) => (
              <Reveal
                key={item.step}
                delay={idx * 0.04}
                className="border border-border bg-card p-6"
              >
                <span className="font-serif text-2xl font-light text-accent">
                  {item.step}
                </span>
                <h3 className="mt-3 font-serif text-lg font-medium text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.summary}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. LATEST NEWS */}
      <section className="border-b border-border bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                {dict.home.newsEyebrow}
              </p>
              <h2 className="font-display text-3xl font-medium text-foreground sm:text-4xl">
                {dict.home.newsTitle}
              </h2>
            </div>
            <Link
              href={localizedPath(locale, "/news")}
              className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:text-accent"
            >
              {dict.common.viewAll}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>

          <div className="grid gap-8 md:grid-cols-3">
            {latestNews.map((article, idx) => (
              <Reveal key={article.slug} delay={idx * 0.05}>
                <Link
                  href={localizedPath(locale, `/news/${article.slug}`)}
                  className="group flex h-full flex-col justify-between border border-border bg-card p-7 transition-colors hover:border-accent"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-muted">
                      <span className="text-accent">{article.categoryName}</span>
                      <span>{article.publishedAt}</span>
                    </div>
                    <h3 className="font-serif text-xl font-medium leading-snug text-foreground group-hover:text-accent">
                      {article.title}
                    </h3>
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
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CONTACT CTA */}
      <section className="bg-foreground py-20 text-background">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-3xl font-medium sm:text-4xl">
              {dict.home.ctaTitle}
            </h2>
            <p className="text-sm leading-relaxed text-background/75 sm:text-base">
              {dict.home.ctaSubtitle}
            </p>
          </div>
          <Link
            href={localizedPath(locale, "/contact")}
            className="inline-flex shrink-0 items-center gap-2 bg-background px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            {dict.home.ctaButton}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
