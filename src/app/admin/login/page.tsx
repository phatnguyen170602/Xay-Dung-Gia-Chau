import Link from "next/link";
import type { Metadata } from "next";
import { Lock, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Login | Gia Chau Construction",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md border border-border bg-card p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center bg-foreground text-background">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
              GIA CHAU · ADMIN PORTAL
            </p>
            <h1 className="font-serif text-xl font-medium text-foreground">
              Đăng nhập quản trị
            </h1>
          </div>
        </div>

        <p className="mb-6 border border-border bg-surface p-3.5 text-xs leading-relaxed text-muted-foreground">
          Cổng quản trị và xác thực RBAC sẽ được kích hoạt sau khi kết nối cơ sở dữ liệu Supabase PostgreSQL (Giai đoạn 2 &amp; 4).
        </p>

        <form className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-username"
              className="block text-xs font-medium uppercase tracking-wider text-foreground"
            >
              Tên đăng nhập
            </label>
            <input
              id="admin-username"
              type="text"
              disabled
              placeholder="superadmin"
              className="w-full border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground opacity-70"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium uppercase tracking-wider text-foreground"
            >
              Mật khẩu
            </label>
            <input
              id="admin-password"
              type="password"
              disabled
              placeholder="••••••••"
              className="w-full border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground opacity-70"
            />
          </div>

          <button
            type="button"
            disabled
            className="w-full bg-foreground px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-background opacity-50"
          >
            Đăng nhập (Chờ kết nối DB)
          </button>
        </form>

        <div className="mt-6 border-t border-border pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
