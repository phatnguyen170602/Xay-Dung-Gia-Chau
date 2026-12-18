import Link from "next/link";
import type { Metadata } from "next";
import { Lock, ArrowLeft } from "lucide-react";
import { ClientLoginForm } from "./ClientLoginForm";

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
          Nhập tên đăng nhập và mật khẩu để truy cập cổng quản trị.
        </p>

        <ClientLoginForm />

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
