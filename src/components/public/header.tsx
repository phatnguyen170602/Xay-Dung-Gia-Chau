"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/shared/theme-provider";
import { Menu, X, Sun, Moon, Globe } from "lucide-react";
import { cn, localizedPath, type Locale } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries";

function getSwitchedLocalePath(pathname: string, currentLocale: Locale): string {
  if (currentLocale === "vi") {
    return pathname === "/" ? "/en" : `/en${pathname}`;
  }
  const stripped = pathname.replace(/^\/en/, "") || "/";
  return stripped;
}

export function PublicHeader({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const pathname = usePathname() || "/";
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: dict.nav.home },
    { href: "/about", label: dict.nav.about },
    { href: "/services", label: dict.nav.services },
    { href: "/projects", label: dict.nav.projects },
    { href: "/process", label: dict.nav.process },
    { href: "/news", label: dict.nav.news },
    { href: "/careers", label: dict.nav.careers },
    { href: "/contact", label: dict.nav.contact },
  ];

  const switchHref = getSwitchedLocalePath(pathname, locale);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <Link
          href={localizedPath(locale, "/")}
          className="group flex items-center gap-3"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            className="text-foreground transition-colors group-hover:text-accent"
            aria-hidden="true"
          >
            <path
              d="M4 15L16 4L28 15M8 12V28H24V12M13 28V20H19V28"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="flex flex-col">
            <span className="font-serif text-base font-semibold tracking-wide text-foreground">
              {dict.brand.shortName}
            </span>
            <span className="text-[10px] tracking-[0.2em] uppercase text-muted">
              Construction
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {navItems.map((item) => {
            const target = localizedPath(locale, item.href);
            const active =
              item.href === "/"
                ? pathname === "/" || pathname === "/en"
                : pathname === target || pathname.startsWith(`${target}/`);
            return (
              <Link
                key={item.href}
                href={target}
                className={cn(
                  "text-xs font-medium uppercase tracking-[0.12em] transition-colors",
                  active
                    ? "text-accent"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            href={switchHref}
            aria-label="Switch language"
            className="inline-flex h-9 items-center gap-1.5 border border-border px-2.5 text-xs font-medium uppercase tracking-wider text-foreground transition-colors hover:bg-surface"
          >
            <Globe className="h-3.5 w-3.5 text-muted" />
            <span>{dict.common.switchLang}</span>
          </Link>

          <button
            type="button"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            aria-label={`${dict.common.lightMode} / ${dict.common.darkMode}`}
            className="inline-flex h-9 w-9 items-center justify-center border border-border text-foreground transition-colors hover:bg-surface"
          >
            <Sun className="hidden h-4 w-4 dark:block" />
            <Moon className="block h-4 w-4 dark:hidden" />
          </button>

          <Link
            href={localizedPath(locale, "/contact")}
            className="hidden bg-foreground px-4 py-2 text-xs font-medium uppercase tracking-wider text-background transition-colors hover:bg-accent hover:text-accent-foreground sm:inline-flex"
          >
            {dict.nav.getQuote}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center border border-border text-foreground lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-5 lg:hidden">
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => {
              const target = localizedPath(locale, item.href);
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname === "/en"
                  : pathname === target || pathname.startsWith(`${target}/`);
              return (
                <Link
                  key={item.href}
                  href={target}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "py-1.5 text-sm font-medium uppercase tracking-wider",
                    active ? "text-accent" : "text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={localizedPath(locale, "/contact")}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex justify-center bg-foreground px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-background"
            >
              {dict.nav.getQuote}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
