import type { MetadataRoute } from "next";
import { getNews } from "@/modules/public/catalog";
import { getPublishedProjectSlugs } from "@/modules/public/projects";
import { getPublishedServiceSlugs } from "@/modules/public/services";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://giachauconstruction.vn";

  const staticPaths = [
    "",
    "/about",
    "/services",
    "/projects",
    "/process",
    "/news",
    "/careers",
    "/contact",
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    entries.push({
      url: `${baseUrl}${path || "/"}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: path === "" ? 1.0 : 0.8,
    });
    entries.push({
      url: `${baseUrl}/en${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: path === "" ? 0.9 : 0.7,
    });
  }

  const [serviceSlugs, projectSlugs] = await Promise.all([
    getPublishedServiceSlugs(),
    getPublishedProjectSlugs(),
  ]);

  for (const slug of serviceSlugs) {
    entries.push({
      url: `${baseUrl}/services/${slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    });
    entries.push({
      url: `${baseUrl}/en/services/${slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const slug of projectSlugs) {
    entries.push({
      url: `${baseUrl}/projects/${slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    });
    entries.push({
      url: `${baseUrl}/en/projects/${slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const article of getNews("vi")) {
    entries.push({
      url: `${baseUrl}/news/${article.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  for (const article of getNews("en")) {
    entries.push({
      url: `${baseUrl}/en/news/${article.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }

  return entries;
}
