import { revalidatePath } from "next/cache";

export function revalidatePublicServices(slug?: string) {
  revalidatePath("/vi");
  revalidatePath("/en");
  revalidatePath("/vi/services");
  revalidatePath("/en/services");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/services");
  if (slug) {
    revalidatePath(`/vi/services/${slug}`);
    revalidatePath(`/en/services/${slug}`);
  }
}
