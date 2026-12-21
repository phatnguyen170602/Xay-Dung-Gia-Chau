import { revalidatePath } from "next/cache";

export function revalidatePublicProjects(slug?: string) {
  revalidatePath("/vi");
  revalidatePath("/en");
  revalidatePath("/vi/projects");
  revalidatePath("/en/projects");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/projects");
  if (slug) {
    revalidatePath(`/vi/projects/${slug}`);
    revalidatePath(`/en/projects/${slug}`);
  }
}
