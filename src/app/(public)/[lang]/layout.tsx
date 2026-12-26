import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isValidLocale, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { HouseLoader } from "@/components/shared/house-loader";
import { PublicHeader } from "@/components/public/header";
import { PublicFooter } from "@/components/public/footer";
import { FloatingSocial } from "@/components/public/floating-social";
import { getPublishedServices } from "@/modules/public/services";

export async function generateStaticParams() {
  return [{ lang: "vi" }, { lang: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);

  return {
    title: {
      default: `${dict.brand.name} | ${dict.brand.tagline}`,
      template: `%s | ${dict.brand.name}`,
    },
    description: dict.footer.description,
    alternates: {
      canonical: locale === "vi" ? "/" : "/en",
      languages: {
        "vi-VN": "/",
        "en-US": "/en",
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "vi" ? "vi_VN" : "en_US",
      siteName: dict.brand.name,
      images: [
        {
          url: "/images/hero-architecture.jpg",
          width: 1200,
          height: 630,
          alt: dict.brand.name,
        },
      ],
    },
  };
}

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) {
    notFound();
  }

  const dict = getDictionary(lang);
  const footerServices = await getPublishedServices(lang);

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: dict.brand.name,
    alternateName: dict.brand.englishName,
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://giachauconstruction.vn",
    description: dict.footer.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ho Chi Minh City",
      addressCountry: "VN",
    },
  };

  return (
    <div lang={lang} className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <HouseLoader />
      <PublicHeader locale={lang} dict={dict} />
      <main className="flex-1">{children}</main>
      <PublicFooter locale={lang} dict={dict} services={footerServices} />
      <FloatingSocial locale={lang} dict={dict} />
    </div>
  );
}
