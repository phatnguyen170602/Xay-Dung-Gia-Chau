import { revalidatePath } from "next/cache";

export function revalidatePublicNews(slug?: string) {
  revalidatePath("/vi");
  revalidatePath("/en");
  revalidatePath("/vi/news");
  revalidatePath("/en/news");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/news");
  if (slug) {
    revalidatePath(`/vi/news/${slug}`);
    revalidatePath(`/en/news/${slug}`);
  }
}
