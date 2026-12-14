import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type Locale = "vi" | "en";

export function isValidLocale(value: string): value is Locale {
  return value === "vi" || value === "en";
}

export function localizedPath(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === "vi") {
    return normalized;
  }
  return normalized === "/" ? "/en" : `/en${normalized}`;
}
