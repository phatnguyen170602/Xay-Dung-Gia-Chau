import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { hasAnyAdminPermission, requireAdminSession } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/access-denied";
import { AdminModulePlaceholder } from "@/components/admin/module-placeholder";

export const metadata: Metadata = { title: "Activity Logs" };
const REQUIRED = ["activity:read"];

export default async function AdminActivityLogsPage() {
  const session = await requireAdminSession();
  if (!hasAnyAdminPermission(session, REQUIRED)) {
    return <AdminAccessDenied moduleName="Activity Logs" requiredPermissions={REQUIRED} />;
  }

  const totalLogs = await prisma.activityLog.count();

  return (
    <AdminModulePlaceholder
      title="Activity Logs"
      description="Theo dõi lịch sử đăng nhập, tạo/sửa/xóa/xuất bản nội dung và thay đổi phân quyền."
      grantedPermissions={session.user.isSuperAdmin ? ["Super Admin (*)"] : session.user.permissions.filter((p) => p.startsWith("activity:"))}
      stats={[{ label: "Tổng bản ghi nhật ký", value: totalLogs }]}
    />
  );
}
