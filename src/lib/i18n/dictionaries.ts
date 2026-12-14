import type { Locale } from "@/lib/utils";

export interface Dictionary {
  brand: {
    name: string;
    shortName: string;
    englishName: string;
    tagline: string;
  };
  nav: {
    home: string;
    about: string;
    services: string;
    projects: string;
    process: string;
    news: string;
    careers: string;
    contact: string;
    getQuote: string;
  };
  common: {
    learnMore: string;
    viewAll: string;
    viewDetails: string;
    backToList: string;
    searchPlaceholder: string;
    allCategories: string;
    noResults: string;
    featured: string;
    publishedAt: string;
    readTime: string;
    lightMode: string;
    darkMode: string;
    switchLang: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    stats: { value: string; label: string }[];
  };
  home: {
    introEyebrow: string;
    introTitle: string;
    introBody: string;
    servicesEyebrow: string;
    servicesTitle: string;
    servicesSubtitle: string;
    projectsEyebrow: string;
    projectsTitle: string;
    projectsSubtitle: string;
    projectNotice: string;
    whyEyebrow: string;
    whyTitle: string;
    whyItems: { title: string; description: string }[];
    processEyebrow: string;
    processTitle: string;
    processSubtitle: string;
    newsEyebrow: string;
    newsTitle: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaButton: string;
  };
  footer: {
    description: string;
    quickLinks: string;
    servicesTitle: string;
    contactTitle: string;
    address: string;
    phone: string;
    email: string;
    hours: string;
    copyright: string;
    adminPortal: string;
  };
  socialPopup: {
    title: string;
    message: string;
    goToContact: string;
    close: string;
  };
}

const vi: Dictionary = {
  brand: {
    name: "Xây Dựng Gia Châu",
    shortName: "GIA CHAU",
    englishName: "Gia Chau Construction",
    tagline: "Kiến tạo không gian sống chuẩn mực & bền vững",
  },
  nav: {
    home: "Trang chủ",
    about: "Giới thiệu",
    services: "Dịch vụ",
    projects: "Dự án",
    process: "Quy trình",
    news: "Tin tức",
    careers: "Tuyển dụng",
    contact: "Liên hệ",
    getQuote: "Tư vấn báo giá",
  },
  common: {
    learnMore: "Tìm hiểu thêm",
    viewAll: "Xem tất cả",
    viewDetails: "Xem chi tiết",
    backToList: "Quay lại danh sách",
    searchPlaceholder: "Tìm kiếm...",
    allCategories: "Tất cả",
    noResults: "Không tìm thấy kết quả phù hợp.",
    featured: "Tiêu biểu",
    publishedAt: "Ngày đăng",
    readTime: "phút đọc",
    lightMode: "Chế độ sáng",
    darkMode: "Chế độ tối",
    switchLang: "EN",
  },
  hero: {
    eyebrow: "KIẾN TRÚC & XÂY DỰNG DÂN DỤNG",
    title: "Kiến Tạo Công Trình Vững Chắc Từ Nền Móng Đến Thẩm Mỹ",
    subtitle:
      "Xây Dựng Gia Châu đồng hành cùng gia chủ và doanh nghiệp từ khâu tư vấn pháp lý, thiết kế kiến trúc đến thi công phần thô, hoàn thiện và nội thất trọn gói.",
    primaryCta: "Nhận tư vấn dự án",
    secondaryCta: "Khám phá dịch vụ",
    stats: [
      { value: "100%", label: "Minh bạch vật tư & tiến độ" },
      { value: "6", label: "Lĩnh vực chuyên môn cốt lõi" },
      { value: "5 Năm", label: "Bảo hành kết cấu công trình" },
    ],
  },
  home: {
    introEyebrow: "VỀ XÂY DỰNG GIA CHÂU",
    introTitle: "Chuẩn Mực Kỹ Thuật Trong Từng Chi Tiết Thi Công",
    introBody:
      "Chúng tôi tin rằng một công trình đẹp phải bắt đầu từ kết cấu an toàn, vật liệu chuẩn xác và quy trình giám sát kỷ luật. Gia Châu đặt sự minh bạch và chất lượng thi công làm trọng tâm cho mọi dự án nhà phố, biệt thự và công trình thương mại.",
    servicesEyebrow: "LĨNH VỰC HOẠT ĐỘNG",
    servicesTitle: "Giải Pháp Thiết Kế & Thi Công Toàn Diện",
    servicesSubtitle:
      "Hệ sinh thái dịch vụ khép kín giúp kiểm soát chặt chẽ chất lượng, chi phí và tiến độ.",
    projectsEyebrow: "HỒ SƠ NĂNG LỰC & DỰ ÁN",
    projectsTitle: "Công Trình & Phương Án Kiến Trúc",
    projectsSubtitle:
      "Danh mục công trình được quản lý đồng bộ từ hồ sơ thiết kế đến nhật ký thi công thực tế.",
    projectNotice:
      "Hình ảnh minh họa dạng bản vẽ/mô hình kiến trúc. Ảnh thực tế từng công trình sẽ được cập nhật trực tiếp từ hệ thống quản trị khi hoàn thiện bàn giao.",
    whyEyebrow: "GIÁ TRỊ CỐT LÕI",
    whyTitle: "Vì Sao Khách Hàng Tin Chọn Gia Châu",
    whyItems: [
      {
        title: "Dự Toán Rõ Ràng, Không Phát Sinh",
        description:
          "Bảng khối lượng và chủng loại vật tư được bóc tách chi tiết ngay từ hợp đồng, cam kết không phát sinh chi phí bất hợp lý.",
      },
      {
        title: "Kỹ Sư Giám Sát Trực Tiếp",
        description:
          "Đội ngũ kỹ sư kết cấu và kiến trúc sư theo sát công trường hằng ngày, nghiệm thu từng giai đoạn trước khi chuyển bước.",
      },
      {
        title: "Pháp Lý & Xin Phép Trọn Gói",
        description:
          "Hỗ trợ hoàn thiện hồ sơ xin phép xây dựng, hoàn công và các thủ tục quy chuẩn đô thị nhanh chóng, đúng luật.",
      },
      {
        title: "Bảo Hành & Hậu Mãi Dài Hạn",
        description:
          "Chế độ bảo hành kết cấu 5 năm và bảo trì hoàn thiện định kỳ giúp gia chủ an tâm tuyệt đối trong quá trình sử dụng.",
      },
    ],
    processEyebrow: "QUY TRÌNH LÀM VIỆC",
    processTitle: "6 Bước Kiểm Soát Chất Lượng Chặt Chẽ",
    processSubtitle:
      "Mỗi công trình đều tuân thủ quy trình chuẩn hóa từ khảo sát hiện trạng đến bàn giao và bảo hành.",
    newsEyebrow: "KIẾN THỨC & TIN TỨC",
    newsTitle: "Cẩm Nang Xây Dựng & Kiến Trúc",
    ctaTitle: "Sẵn Sàng Khởi Tạo Công Trình Của Bạn?",
    ctaSubtitle:
      "Liên hệ đội ngũ kỹ sư và kiến trúc sư của Xây Dựng Gia Châu để được khảo sát mặt bằng và tư vấn phương án tối ưu.",
    ctaButton: "Đặt lịch tư vấn ngay",
  },
  footer: {
    description:
      "Đơn vị thiết kế kiến trúc và thi công xây dựng chuyên nghiệp, cam kết chất lượng kết cấu, thẩm mỹ bền vững và minh bạch chi phí.",
    quickLinks: "Liên kết nhanh",
    servicesTitle: "Dịch vụ chính",
    contactTitle: "Thông tin liên hệ",
    address: "TP. Hồ Chí Minh, Việt Nam",
    phone: "0900 000 000",
    email: "contact@giachauconstruction.vn",
    hours: "Thứ 2 – Thứ 7: 08:00 – 17:30",
    copyright: "© 2026 Xây Dựng Gia Châu (Gia Chau Construction). Bảo lưu mọi quyền.",
    adminPortal: "Cổng quản trị",
  },
  socialPopup: {
    title: "Hỗ trợ trực tuyến Gia Châu",
    message: "Vui lòng nhập form liên hệ để được hỗ trợ.",
    goToContact: "Đi đến form liên hệ",
    close: "Đóng",
  },
};

const en: Dictionary = {
  brand: {
    name: "Gia Chau Construction",
    shortName: "GIA CHAU",
    englishName: "Gia Chau Construction",
    tagline: "Crafting enduring architectural spaces with engineering precision",
  },
  nav: {
    home: "Home",
    about: "About",
    services: "Services",
    projects: "Projects",
    process: "Process",
    news: "News",
    careers: "Careers",
    contact: "Contact",
    getQuote: "Request Quote",
  },
  common: {
    learnMore: "Learn more",
    viewAll: "View all",
    viewDetails: "View details",
    backToList: "Back to list",
    searchPlaceholder: "Search...",
    allCategories: "All",
    noResults: "No matching results found.",
    featured: "Featured",
    publishedAt: "Published",
    readTime: "min read",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    switchLang: "VI",
  },
  hero: {
    eyebrow: "ARCHITECTURE & CIVIL CONSTRUCTION",
    title: "Building Enduring Structures From Solid Foundations to Refined Living",
    subtitle:
      "Gia Chau Construction partners with homeowners and businesses from legal permitting and architectural design to shell construction, finishing, and bespoke interiors.",
    primaryCta: "Consult on Your Project",
    secondaryCta: "Explore Services",
    stats: [
      { value: "100%", label: "Material & Schedule Transparency" },
      { value: "6", label: "Core Specialized Services" },
      { value: "5 Years", label: "Structural Warranty" },
    ],
  },
  home: {
    introEyebrow: "ABOUT GIA CHAU",
    introTitle: "Engineering Discipline in Every Architectural Detail",
    introBody:
      "We believe great architecture begins with sound structural engineering, verified materials, and disciplined site supervision. Gia Chau places transparency and build quality at the center of every townhouse, villa, and commercial project.",
    servicesEyebrow: "OUR EXPERTISE",
    servicesTitle: "Integrated Design & Build Solutions",
    servicesSubtitle:
      "An end-to-end service ecosystem designed to control quality, budget, and delivery timelines.",
    projectsEyebrow: "PORTFOLIO & PROJECTS",
    projectsTitle: "Selected Works & Architectural Studies",
    projectsSubtitle:
      "Projects managed seamlessly from technical blueprints to on-site construction logs.",
    projectNotice:
      "Displayed with architectural blueprint/concept placeholders. Real site photography is published directly from the Admin Media Library upon handover.",
    whyEyebrow: "CORE VALUES",
    whyTitle: "Why Clients Trust Gia Chau Construction",
    whyItems: [
      {
        title: "Transparent Cost Estimation",
        description:
          "Itemized bills of quantities and material specifications are locked into the contract with zero hidden markups.",
      },
      {
        title: "Dedicated Site Engineers",
        description:
          "Structural engineers and architects supervise daily progress and sign off on every technical milestone.",
      },
      {
        title: "End-to-End Legal Permitting",
        description:
          "Complete handling of construction permits, completion dossiers, and local regulatory compliance.",
      },
      {
        title: "Long-Term Structural Warranty",
        description:
          "A 5-year structural warranty and scheduled finishing maintenance give homeowners lasting peace of mind.",
      },
    ],
    processEyebrow: "OUR PROCESS",
    processTitle: "6 Disciplined Phases of Execution",
    processSubtitle:
      "Every build follows a standardized workflow from site survey to handover and aftercare.",
    newsEyebrow: "INSIGHTS & JOURNAL",
    newsTitle: "Construction & Architecture Insights",
    ctaTitle: "Ready to Begin Your Construction Project?",
    ctaSubtitle:
      "Speak with Gia Chau engineers and architects for a site assessment and tailored project proposal.",
    ctaButton: "Schedule a Consultation",
  },
  footer: {
    description:
      "A professional architecture and construction firm committed to structural integrity, timeless aesthetics, and transparent execution.",
    quickLinks: "Quick Links",
    servicesTitle: "Core Services",
    contactTitle: "Contact Information",
    address: "Ho Chi Minh City, Vietnam",
    phone: "0900 000 000",
    email: "contact@giachauconstruction.vn",
    hours: "Mon – Sat: 08:00 – 17:30",
    copyright: "© 2026 Gia Chau Construction. All rights reserved.",
    adminPortal: "Admin Portal",
  },
  socialPopup: {
    title: "Gia Chau Online Support",
    message: "Vui lòng nhập form liên hệ để được hỗ trợ.",
    goToContact: "Go to Contact Form",
    close: "Close",
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return locale === "en" ? en : vi;
}
