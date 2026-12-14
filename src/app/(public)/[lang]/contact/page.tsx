import type { Metadata } from "next";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ContactForm } from "@/components/public/contact-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  return {
    title: locale === "en" ? "Contact" : "Liên hệ",
    description:
      locale === "en"
        ? "Contact Gia Chau Construction for architectural design, construction quotation, and legal permitting consultation."
        : "Liên hệ Xây Dựng Gia Châu để được khảo sát, tư vấn thiết kế kiến trúc và báo giá thi công.",
    alternates: {
      canonical: localizedPath(locale, "/contact"),
      languages: { "vi-VN": "/contact", "en-US": "/en/contact" },
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {dict.nav.contact}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium text-foreground sm:text-5xl">
            {isEn
              ? "Consult With Our Engineering & Design Team"
              : "Kết Nối Với Đội Ngũ Kỹ Sư & Kiến Trúc Sư"}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {isEn
              ? "Share your project goals and site details. Our team will respond with an initial consultation schedule."
              : "Gửi thông tin khu đất và nhu cầu xây dựng để được tư vấn giải pháp kỹ thuật và khái toán chi phí."}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Info */}
          <div className="space-y-8 lg:col-span-4">
            <div className="border border-border bg-surface p-7 space-y-6">
              <h2 className="font-serif text-2xl font-medium text-foreground">
                {dict.footer.contactTitle}
              </h2>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted">
                      {isEn ? "Office Location" : "Địa chỉ"}
                    </p>
                    <p className="mt-1 text-foreground">{dict.footer.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted">
                      {isEn ? "Hotline" : "Điện thoại"}
                    </p>
                    <p className="mt-1 text-foreground">{dict.footer.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted">
                      Email
                    </p>
                    <p className="mt-1 text-foreground">{dict.footer.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted">
                      {isEn ? "Business Hours" : "Giờ làm việc"}
                    </p>
                    <p className="mt-1 text-foreground">{dict.footer.hours}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="border border-border bg-card p-8 lg:col-span-8">
            <h2 className="mb-6 font-serif text-2xl font-medium text-foreground">
              {isEn ? "Project Inquiry Form" : "Biểu Mẫu Yêu Cầu Tư Vấn"}
            </h2>
            <ContactForm locale={locale} />
          </div>
        </div>
      </section>
    </div>
  );
}
