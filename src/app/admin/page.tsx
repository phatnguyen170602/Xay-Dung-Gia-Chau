import { redirect } from "next/navigation";
import { getCurrentAdminSession } from "@/lib/admin-auth";

export default async function AdminIndexPage() {
  const session = await getCurrentAdminSession();
  if (session) {
    redirect("/admin/dashboard");
  }
  redirect("/admin/login");
}
