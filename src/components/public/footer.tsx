import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { localizedPath, type Locale } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { PublicServiceItem } from "@/modules/public/services";

export function PublicFooter({
  locale,
  dict,
  services,
}: {
  locale: Locale;
  dict: Dictionary;
  services: Pick<PublicServiceItem, "slug" | "title">[];
}) {

  return (
    <footer className="border-t border-border bg-surface text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <svg
                width="26"
                height="26"
                viewBox="0 0 32 32"
                fill="none"
                className="text-foreground"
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
              <div>
                <p className="font-serif text-base font-semibold tracking-wide">
                  {dict.brand.name}
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
                  {dict.brand.englishName}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {dict.footer.description}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              {dict.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link
                  href={localizedPath(locale, "/about")}
                  className="transition-colors hover:text-foreground"
                >
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link
                  href={localizedPath(locale, "/projects")}
                  className="transition-colors hover:text-foreground"
                >
                  {dict.nav.projects}
                </Link>
              </li>
              <li>
                <Link
                  href={localizedPath(locale, "/process")}
                  className="transition-colors hover:text-foreground"
                >
                  {dict.nav.process}
                </Link>
              </li>
              <li>
                <Link
                  href={localizedPath(locale, "/news")}
                  className="transition-colors hover:text-foreground"
                >
                  {dict.nav.news}
                </Link>
              </li>
              <li>
                <Link
                  href={localizedPath(locale, "/careers")}
                  className="transition-colors hover:text-foreground"
                >
                  {dict.nav.careers}
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              {dict.footer.servicesTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={localizedPath(locale, `/services/${service.slug}`)}
                    className="transition-colors hover:text-foreground"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              {dict.footer.contactTitle}
            </h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{dict.footer.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent" />
                <span>{dict.footer.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-accent" />
                <span>{dict.footer.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-accent" />
                <span>{dict.footer.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-xs text-muted sm:flex-row">
          <p>{dict.footer.copyright}</p>
          <Link
            href="/admin/login"
            className="uppercase tracking-wider transition-colors hover:text-foreground"
          >
            {dict.footer.adminPortal}
          </Link>
        </div>
      </div>
    </footer>
  );
}
