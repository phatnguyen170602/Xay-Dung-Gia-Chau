"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ClientLoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const formData = new FormData(form);
    const username = String(formData.get("username") || "").trim();
    const password = String(formData.get("password") || "");

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Đăng nhập thành công: chuyển hướng đến /admin (theo yêu cầu).
        router.push("/admin");
      } else {
        setError(data.error || "Tên đăng nhập hoặc mật khẩu không chính xác.");
      }
    } catch {
      setError("Không thể kết nối đến máy chủ. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="admin-username"
          className="block text-xs font-medium uppercase tracking-wider text-foreground"
        >
          Tên đăng nhập
        </label>
        <input
          id="admin-username"
          name="username"
          type="text"
          autoComplete="username"
          placeholder="superadmin"
          className="w-full border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground"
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
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          className="w-full border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground"
        />
      </div>

      {error && (
        <p className="mb-4 p-3 rounded bg-destructive text-destructive-foreground text-xs text-center">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className={`w-full bg-foreground px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-background ${loading ? "opacity-70 cursor-not-allowed" : "opacity-100"}`}
      >
        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}
