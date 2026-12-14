import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ShieldCheck, Compass, Layers, Award } from "lucide-react";
import { isValidLocale, localizedPath, type Locale } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { Reveal } from "@/components/shared/reveal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  return {
    title: locale === "en" ? "About Us" : "Giới thiệu",
    description:
      locale === "en"
        ? "Learn about Gia Chau Construction's vision, mission, core values, and engineering team."
        : "Tìm hiểu về tầm nhìn, sứ mệnh, giá trị cốt lõi và đội ngũ kỹ sư của Xây Dựng Gia Châu.",
    alternates: {
      canonical: localizedPath(locale, "/about"),
      languages: { "vi-VN": "/about", "en-US": "/en/about" },
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale: Locale = isValidLocale(lang) ? lang : "vi";
  const dict = getDictionary(locale);
  const isEn = locale === "en";

  const pillars = isEn
    ? [
        {
          icon: ShieldCheck,
          title: "Structural Integrity",
          body: "Every foundation, rebar cage, and concrete pour is inspected against national building standards before advancing.",
        },
        {
          icon: Compass,
          title: "Architectural Clarity",
          body: "Minimalist proportions, natural daylight, and cross-ventilation tailored to tropical urban living.",
        },
        {
          icon: Layers,
          title: "Cost & Material Transparency",
          body: "Clear itemized contracts, verified supplier batches, and zero unapproved markups.",
        },
        {
          icon: Award,
          title: "Enduring Craftsmanship",
          body: "Experienced site engineers and finishing trades committed to clean tolerances and 5-year structural warranty.",
        },
      ]
    : [
        {
          icon: ShieldCheck,
          title: "Kết Cấu Bền Vững",
          body: "Mọi hạng mục móng, cốt thép và bê tông đều được nghiệm thu chặt chẽ theo tiêu chuẩn kỹ thuật hiện hành.",
        },
        {
          icon: Compass,
          title: "Kiến Trúc Chuẩn Mực",
          body: "Tỷ lệ hình khối tối giản, tối ưu ánh sáng tự nhiên và thông gió phù hợp khí hậu nhiệt đới Việt Nam.",
        },
        {
          icon: Layers,
          title: "Minh Bạch Chi Phí",
          body: "Dự toán bóc tách chi tiết, cam kết đúng chủng loại vật tư ngay từ khi ký hợp đồng.",
        },
        {
          icon: Award,
          title: "Thi Công Tinh Xảo",
          body: "Đội ngũ kỹ sư và thợ lành nghề kiểm soát từng chi tiết hoàn thiện, bảo hành kết cấu 5 năm.",
        },
      ];

  const departments = isEn
    ? [
        {
          name: "Architecture & Interior Studio",
          desc: "Concept architects, 3D visualizers, and interior spatial designers.",
        },
        {
          name: "Structural & MEP Engineering",
          desc: "Licensed structural engineers, MEP coordinators, and quantity surveyors.",
        },
        {
          name: "Site Supervision & QA/QC",
          desc: "On-site project managers ensuring safety, schedule, and material compliance.",
        },
        {
          name: "Legal & Permitting Desk",
          desc: "Specialists handling construction permits, zoning checks, and completion dossiers.",
        },
      ]
    : [
        {
          name: "Khối Thiết Kế Kiến Trúc & Nội Thất",
          desc: "Kiến trúc sư chủ trì, chuyên viên diễn họa 3D và thiết kế không gian nội thất.",
        },
        {
          name: "Khối Kết Cấu & Kỹ Thuật M&E",
          desc: "Kỹ sư kết cấu, kỹ sư cơ điện và bộ phận bóc tách dự toán khối lượng.",
        },
        {
          name: "Khối Giám Sát & Quản Lý Công Trường",
          desc: "Chỉ huy trưởng và kỹ sư giám sát kiểm soát an toàn, tiến độ và chất lượng.",
        },
        {
          name: "Bộ Phận Pháp Lý & Hồ Sơ Xây Dựng",
          desc: "Chuyên viên xử lý giấy phép xây dựng, quy hoạch và hồ sơ hoàn công.",
        },
      ];

  return (
    <div className="bg-background">
      {/* Header */}
      <section className="border-b border-border bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            {dict.nav.about}
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight text-foreground sm:text-5xl">
            {isEn
              ? "Building Trust Through Engineering Precision"
              : "Kiến Tạo Niềm Tin Từ Chuẩn Mực Kỹ Thuật"}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {isEn
              ? "Gia Chau Construction is an integrated architecture, civil construction, and interior fit-out company serving residential and commercial clients."
              : "Xây Dựng Gia Châu là đơn vị thiết kế kiến trúc, thi công xây dựng và hoàn thiện nội thất đồng bộ cho công trình nhà ở và thương mại."}
          </p>
        </div>
      </section>

      {/* Studio Visual & Vision/Mission */}
      <section className="border-b border-border py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <Reveal className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden border border-border bg-surface">
              <Image
                src="/images/about-studio.jpg"
                alt={dict.brand.name}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="space-y-8 lg:col-span-6">
            <div className="space-y-2 border-l-2 border-accent pl-5">
              <h2 className="font-serif text-2xl font-medium text-foreground">
                {isEn ? "Vision" : "Tầm Nhìn"}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {isEn
                  ? "To become a benchmark design-and-build contractor recognized for structural reliability, architectural restraint, and transparent project management."
                  : "Trở thành thương hiệu tổng thầu thiết kế & thi công chuẩn mực, được khách hàng tin chọn nhờ chất lượng kết cấu, thẩm mỹ bền vững và sự minh bạch."}
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-foreground pl-5">
              <h2 className="font-serif text-2xl font-medium text-foreground">
                {isEn ? "Mission" : "Sứ Mệnh"}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {isEn
                  ? "Simplify the entire building journey—from legal paperwork and design to turnkey handover—so clients experience clarity instead of construction stress."
                  : "Đơn giản hóa hành trình xây dựng tổ ấm và công trình doanh nghiệp bằng quy trình trọn gói, kiểm soát chặt chẽ chi phí, tiến độ và pháp lý."}
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-border pl-5">
              <h2 className="font-serif text-2xl font-medium text-foreground">
                {isEn ? "Development Orientation" : "Định Hướng Phát Triển"}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {isEn
                  ? "Standardizing digital site reporting, BIM-coordinated technical drawings, and sustainable material sourcing across every project."
                  : "Chuẩn hóa số hóa nhật ký công trường, đồng bộ bản vẽ kỹ thuật đa bộ môn và ưu tiên giải pháp vật liệu bền vững."}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Core Values & Strengths */}
      <section className="border-b border-border bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-medium text-foreground">
            {isEn ? "Core Values & Strengths" : "Giá Trị Cốt Lõi & Thế Mạnh"}
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal
                  key={item.title}
                  delay={idx * 0.05}
                  className="border border-border bg-card p-6"
                >
                  <Icon className="h-5 w-5 text-accent" />
                  <h3 className="mt-4 font-serif text-lg font-medium text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Organization / Team */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-3xl font-medium text-foreground">
                {isEn ? "Specialized Divisions" : "Cơ Cấu Chuyên Môn"}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                {isEn
                  ? "Four integrated divisions collaborate seamlessly on every commission."
                  : "Bốn bộ phận chuyên môn phối hợp khép kín trong suốt vòng đời dự án."}
              </p>
            </div>
            <Link
              href={localizedPath(locale, "/careers")}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground hover:text-accent"
            >
              {dict.nav.careers}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {departments.map((dept, idx) => (
              <Reveal
                key={dept.name}
                delay={idx * 0.05}
                className="border border-border bg-card p-7"
              >
                <span className="text-xs font-semibold uppercase tracking-widest text-accent">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 font-serif text-xl font-medium text-foreground">
                  {dept.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {dept.desc}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
