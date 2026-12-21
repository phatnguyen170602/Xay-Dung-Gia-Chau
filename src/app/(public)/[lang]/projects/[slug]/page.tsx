import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublishedProjectBySlug } from "@/modules/public/projects";
import { BlueprintCard } from "@/components/public/blueprint-card";
import { ProjectImageGallery } from "@/components/public/project-image-gallery";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const project = await getPublishedProjectBySlug(locale, slug);
  if (!project) return {};

  return {
    title: project.seoTitle || project.title,
    description: project.seoDescription || project.summary,
    openGraph: project.ogImageUrl
      ? { images: [{ url: project.ogImageUrl }] }
      : undefined,
    alternates: {
      canonical: localizedPath(locale, `/projects/${slug}`),
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const project = await getPublishedProjectBySlug(locale, slug);

  if (!project) {
    notFound();
  }

  const isEn = locale === "en";

  return (
    <div className="bg-background py-14 lg:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link
          href={localizedPath(locale, "/projects")}
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {dict.common.backToList}
        </Link>

        <div className="mt-8 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            {project.categoryName}
          </p>
          <h1 className="font-display text-4xl font-medium text-foreground sm:text-5xl">
            {project.title}
          </h1>
          <p className="text-base text-muted-foreground">{project.summary}</p>
        </div>

        <div className="mt-10 border border-border">
          {project.thumbnailUrl ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.thumbnailUrl}
                alt={project.title}
                className="h-full w-full object-cover"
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
        </div>

        {project.images && project.images.length > 0 && (
          <ProjectImageGallery
            images={project.images}
            projectTitle={project.title}
          />
        )}

        {/* Technical Metadata Grid */}
        <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-card p-5">
            <p className="text-[11px] uppercase tracking-wider text-muted">
              {isEn ? "Location" : "Địa điểm"}
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {project.location}
            </p>
          </div>
          <div className="bg-card p-5">
            <p className="text-[11px] uppercase tracking-wider text-muted">
              {isEn ? "Investor" : "Chủ đầu tư"}
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {project.investor}
            </p>
          </div>
          <div className="bg-card p-5">
            <p className="text-[11px] uppercase tracking-wider text-muted">
              {isEn ? "Construction Scale" : "Quy mô"}
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {project.scale}
            </p>
          </div>
          <div className="bg-card p-5">
            <p className="text-[11px] uppercase tracking-wider text-muted">
              {isEn ? "Timeline" : "Thời gian"}
            </p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {project.startDate} – {project.completionDate}
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-serif text-2xl font-medium text-foreground">
              {isEn ? "Architectural Overview" : "Tổng Quan Kiến Trúc & Thi Công"}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              {project.description}
            </p>
          </div>
          <div className="border border-border bg-surface p-6 lg:col-span-5">
            <h3 className="font-serif text-lg font-medium text-foreground">
              {isEn ? "Technical Highlights" : "Điểm Nhấn Kỹ Thuật"}
            </h3>
            <ul className="mt-4 space-y-3">
              {project.architecturalHighlights.map((item) => (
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
        </div>

        <div className="mt-12 flex items-center justify-between border-t border-border pt-8">
          <p className="text-sm text-muted-foreground">
            {isEn
              ? "Interested in a similar residential or commercial project?"
              : "Bạn đang lên kế hoạch cho công trình tương tự?"}
          </p>
          <Link
            href={localizedPath(locale, "/contact")}
            className="inline-flex items-center gap-2 bg-foreground px-5 py-3 text-xs font-medium uppercase tracking-wider text-background hover:bg-accent hover:text-accent-foreground"
          >
            {dict.nav.getQuote}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
