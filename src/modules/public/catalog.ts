import type { Locale } from "@/lib/utils";

export interface ServiceItem {
  slug: string;
  code: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  timeline: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  location: string;
  investor: string;
  scale: string;
  startDate: string;
  completionDate: string;
  status: "COMPLETED" | "IN_PROGRESS" | "CONCEPT";
  featured: boolean;
  summary: string;
  description: string;
  architecturalHighlights: string[];
}

export interface ProcessStep {
  step: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export interface NewsItem {
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  publishedAt: string;
  readTime: number;
  excerpt: string;
  content: string[];
  tags: string[];
}

export interface JobItem {
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  deadline: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
}

export function getServices(locale: Locale): ServiceItem[] {
  if (locale === "en") {
    return [
      {
        slug: "rough-construction",
        code: "01",
        title: "Rough & Shell Construction",
        shortDescription:
          "Structural foundation, reinforced concrete frame, masonry, and MEP rough-in built to strict engineering tolerances.",
        fullDescription:
          "The structural shell determines the safety and lifespan of the entire building. Gia Chau executes foundations, columns, beams, slabs, brickwork, and concealed MEP conduits with verified steel, cement, and concrete batching.",
        deliverables: [
          "Pile & foundation engineering execution",
          "Reinforced concrete structural frame",
          "Brick masonry & waterproofing layers",
          "Concealed electrical & plumbing rough-in",
        ],
        timeline: "3 – 5 months",
      },
      {
        slug: "finishing-construction",
        code: "02",
        title: "Finishing Construction",
        shortDescription:
          "Plastering, stone cladding, flooring, aluminum glazing, painting, and sanitary/lighting installation with refined craftsmanship.",
        fullDescription:
          "Our finishing teams transform raw structure into a durable, refined living environment with tight alignment, moisture protection, and inspected material batches.",
        deliverables: [
          "Precision plastering & ceiling systems",
          "Natural stone, tile & timber flooring",
          "Facade glazing, railings & exterior coatings",
          "MEP fixtures & commissioning tests",
        ],
        timeline: "2 – 4 months",
      },
      {
        slug: "architectural-design",
        code: "03",
        title: "Architectural Design",
        shortDescription:
          "Site-responsive concept architecture, spatial planning, 3D visualization, and full technical construction drawings.",
        fullDescription:
          "We craft contemporary, climate-responsive architecture tailored to Vietnam's tropical light, ventilation, and urban plot conditions, backed by complete structural and MEP blueprints.",
        deliverables: [
          "Concept massing & spatial zoning",
          "3D exterior architectural renders",
          "Complete architectural, structural & MEP drawings",
          "Bill of quantities (BOQ) & cost estimation",
        ],
        timeline: "30 – 45 days",
      },
      {
        slug: "interior-design",
        code: "04",
        title: "Interior Design",
        shortDescription:
          "Minimalist, functional interior concepts harmonizing natural stone, timber, lighting, and custom millwork.",
        fullDescription:
          "Every interior space is designed around daily rituals, ergonomic flow, and material longevity—avoiding short-lived trends in favor of calm, enduring proportions.",
        deliverables: [
          "Moodboard & material palette curation",
          "3D interior visualization per room",
          "Custom cabinetry & lighting layout drawings",
          "Furniture & fixture specification schedule",
        ],
        timeline: "25 – 40 days",
      },
      {
        slug: "interior-construction",
        code: "05",
        title: "Interior Construction",
        shortDescription:
          "Turnkey interior fit-out, precision joinery, stone fabrication, and site installation matching approved 3D designs.",
        fullDescription:
          "From workshop fabrication to on-site installation, our fit-out division ensures millwork tolerances, hardware durability, and seamless coordination with MEP systems.",
        deliverables: [
          "Custom millwork & wardrobe fabrication",
          "Kitchen stone & cabinetry installation",
          "Architectural lighting & smart home integration",
          "Final deep cleaning & handover inspection",
        ],
        timeline: "45 – 75 days",
      },
      {
        slug: "construction-permits",
        code: "06",
        title: "Construction Permits & Legal Paperwork",
        shortDescription:
          "Complete preparation and submission of building permits, design appraisal, and completion certification.",
        fullDescription:
          "Navigating municipal regulations and zoning setbacks can delay projects. Gia Chau prepares compliant permit drawings and handles submissions through final completion certification.",
        deliverables: [
          "Zoning & setback compliance check",
          "Permit drawing package preparation",
          "Municipal submission & follow-up",
          "As-built & completion (hoàn công) dossier",
        ],
        timeline: "15 – 30 working days",
      },
    ];
  }

  return [
    {
      slug: "xay-dung-phan-tho",
      code: "01",
      title: "Xây Dựng Phần Thô",
      shortDescription:
        "Thi công móng, khung bê tông cốt thép, tường bao che và hệ thống M&E âm tường chuẩn kỹ thuật kết cấu.",
      fullDescription:
        "Phần thô là bộ khung quyết định độ bền vững và tuổi thọ của toàn bộ công trình. Gia Châu kiểm soát nghiêm ngặt từ thép, xi măng, bê tông thương phẩm đến công tác chống thấm và nghiệm thu từng sàn.",
      deliverables: [
        "Thi công ép cọc, móng băng / móng đơn / móng cọc",
        "Hệ khung cột, dầm, sàn bê tông cốt thép",
        "Xây tô tường bao, tường ngăn và chống thấm",
        "Đi âm hệ thống điện, cấp thoát nước chuẩn",
      ],
      timeline: "3 – 5 tháng",
    },
    {
      slug: "xay-dung-hoan-thien",
      code: "02",
      title: "Xây Dựng Hoàn Thiện",
      shortDescription:
        "Ốp lát gạch đá, trần thạch cao, sơn nước, cửa nhôm kính và lắp đặt thiết bị vệ sinh – chiếu sáng.",
      fullDescription:
        "Đội ngũ thợ lành nghề kết hợp kỹ sư giám sát đảm bảo độ phẳng, đường ron sắc nét, khả năng chống thấm và tính đồng bộ thẩm mỹ cho từng không gian sử dụng.",
      deliverables: [
        "Đóng trần thạch cao & bả matit, sơn hoàn thiện",
        "Ốp lát gạch, đá tự nhiên và sàn gỗ",
        "Lắp đặt cửa kính, lan can, mặt dựng ngoại thất",
        "Lắp đặt thiết bị điện, nước & chạy thử nghiệm thu",
      ],
      timeline: "2 – 4 tháng",
    },
    {
      slug: "thiet-ke-kien-truc",
      code: "03",
      title: "Thiết Kế Kiến Trúc",
      shortDescription:
        "Lập phương án mặt bằng công năng, phối cảnh 3D kiến trúc và bộ hồ sơ bản vẽ kỹ thuật thi công chi tiết.",
      fullDescription:
        "Chúng tôi thiết kế công trình hài hòa với khí hậu nhiệt đới, tối ưu thông gió – ánh sáng tự nhiên và công năng sinh hoạt, đi kèm đầy đủ bản vẽ kết cấu và điện nước.",
      deliverables: [
        "Khảo sát hiện trạng & bố trí mặt bằng công năng",
        "Phối cảnh 3D ngoại thất đa góc nhìn",
        "Hồ sơ thiết kế kiến trúc, kết cấu & M&E",
        "Bảng dự toán khối lượng chi tiết (BOQ)",
      ],
      timeline: "30 – 45 ngày",
    },
    {
      slug: "thiet-ke-noi-that",
      code: "04",
      title: "Thiết Kế Nội Thất",
      shortDescription:
        "Định hình phong cách tối giản sang trọng, cân bằng vật liệu đá – gỗ – ánh sáng và công năng sử dụng.",
      fullDescription:
        "Mỗi không gian nội thất được nghiên cứu kỹ về thói quen sinh hoạt, tỷ lệ hình khối và độ bền vật liệu nhằm tạo nên trải nghiệm sống thư thái và bền vững theo thời gian.",
      deliverables: [
        "Concept vật liệu, màu sắc & ánh sáng",
        "Phối cảnh 3D chi tiết từng phòng chức năng",
        "Bản vẽ triển khai đồ gỗ & trần đèn",
        "Bảng chỉ định vật tư, thiết bị nội thất",
      ],
      timeline: "25 – 40 ngày",
    },
    {
      slug: "thi-cong-noi-that",
      code: "05",
      title: "Thi Công Nội Thất",
      shortDescription:
        "Sản xuất đồ gỗ tại xưởng và lắp đặt hoàn thiện đồng bộ tại công trình đúng theo bản vẽ 3D đã duyệt.",
      fullDescription:
        "Quy trình sản xuất kiểm soát sai số chặt chẽ kết hợp lắp đặt trực tiếp giúp sản phẩm nội thất đạt độ hoàn thiện cao, phụ kiện bền bỉ và đồng bộ với hệ thống kỹ thuật.",
      deliverables: [
        "Gia công hệ tủ bếp, tủ áo, vách trang trí",
        "Thi công mặt đá bếp, lavabo & phụ kiện",
        "Lắp đặt đèn trang trí & thiết bị thông minh",
        "Vệ sinh công nghiệp & bàn giao chìa khóa trao tay",
      ],
      timeline: "45 – 75 ngày",
    },
    {
      slug: "xin-phep-xay-dung",
      code: "06",
      title: "Xin Phép Xây Dựng & Pháp Lý",
      shortDescription:
        "Tư vấn quy chuẩn xây dựng, lập hồ sơ xin phép và hoàn thiện thủ tục hoàn công đúng quy định.",
      fullDescription:
        "Gia Châu đại diện hoặc đồng hành cùng chủ đầu tư xử lý hồ sơ pháp lý xây dựng, đảm bảo đúng mật độ, chỉ giới, chiều cao tầng và tiến độ cấp phép.",
      deliverables: [
        "Kiểm tra quy hoạch, chỉ giới & mật độ xây dựng",
        "Lập bản vẽ xin phép xây dựng chuẩn quy định",
        "Nộp hồ sơ & theo dõi cấp phép tại cơ quan chức năng",
        "Hỗ trợ lập hồ sơ hoàn công sau xây dựng",
      ],
      timeline: "15 – 30 ngày làm việc",
    },
  ];
}

export function getProjects(locale: Locale): ProjectItem[] {
  if (locale === "en") {
    return [
      {
        slug: "thao-dien-courtyard-villa",
        title: "Thao Dien Courtyard Villa",
        categorySlug: "villa",
        categoryName: "Villa",
        location: "Thu Duc City, Ho Chi Minh City",
        investor: "Private Client",
        scale: "1 Basement, 3 Floors · 480 m²",
        startDate: "2026-01",
        completionDate: "2026-10",
        status: "IN_PROGRESS",
        featured: true,
        summary:
          "A tropical modernist villa organized around an internal reflecting courtyard for natural cross-ventilation.",
        description:
          "Designed with exposed architectural concrete, travertine stone cladding, and deep timber louvers to shield living spaces from western sun while framing views of the central garden.",
        architecturalHighlights: [
          "Double-height living gallery with natural skylight",
          "Passive cooling courtyard and rainwater harvesting",
          "Full structural & MEP BIM coordination",
        ],
      },
      {
        slug: "phu-nhuan-modern-townhouse",
        title: "Phu Nhuan Modern Townhouse",
        categorySlug: "townhouse",
        categoryName: "Townhouse",
        location: "Phu Nhuan District, Ho Chi Minh City",
        investor: "Private Client",
        scale: "4 Floors + Terrace · 290 m²",
        startDate: "2025-08",
        completionDate: "2026-03",
        status: "COMPLETED",
        featured: true,
        summary:
          "A narrow urban plot transformed with an atrium lightwell and perforated brick screen facade.",
        description:
          "Balancing privacy and daylight on a 4.5m-wide urban lot, the residence integrates a vertical void with greenery and clean minimalist interiors.",
        architecturalHighlights: [
          "Central atrium staircase bringing daylight to all floors",
          "Acoustic glazing for urban noise reduction",
          "Integrated turnkey rough, finishing & interior package",
        ],
      },
      {
        slug: "binh-thanh-boutique-office",
        title: "Binh Thanh Boutique Office",
        categorySlug: "commercial",
        categoryName: "Commercial & Office",
        location: "Binh Thanh District, Ho Chi Minh City",
        investor: "Corporate Client",
        scale: "1 Basement, 6 Floors · 860 m²",
        startDate: "2026-03",
        completionDate: "2026-12",
        status: "CONCEPT",
        featured: true,
        summary:
          "Flexible commercial workspace featuring post-tensioned slabs and a minimalist stone-and-glass curtain wall.",
        description:
          "Engineered for column-free office floorplates, high MEP serviceability, and fire-safety compliance for mid-sized enterprises.",
        architecturalHighlights: [
          "Column-free open floorplates for flexible leasing",
          "Low-E double-glazed facade system",
          "Full fire protection & municipal permitting dossier",
        ],
      },
      {
        slug: "district-7-duplex-interior",
        title: "District 7 Duplex Interior",
        categorySlug: "interior",
        categoryName: "Interior Fit-Out",
        location: "District 7, Ho Chi Minh City",
        investor: "Private Client",
        scale: "2-Level Duplex · 210 m²",
        startDate: "2026-04",
        completionDate: "2026-07",
        status: "COMPLETED",
        featured: false,
        summary:
          "Warm minimalist interior fit-out pairing oak veneer, honed limestone, and concealed architectural lighting.",
        description:
          "Executed as a turnkey interior design and build commission with custom joinery fabricated to millimeter tolerances.",
        architecturalHighlights: [
          "Bespoke oak & stone kitchen island",
          "Concealed linear LED cove lighting",
          "Smart climate & curtain automation",
        ],
      },
    ];
  }

  return [
    {
      slug: "thao-dien-courtyard-villa",
      title: "Biệt Thự Sân Trong Thảo Điền",
      categorySlug: "villa",
      categoryName: "Biệt thự",
      location: "TP. Thủ Đức, TP. Hồ Chí Minh",
      investor: "Chủ đầu tư tư nhân",
      scale: "1 Hầm, 3 Tầng · 480 m²",
      startDate: "01/2026",
      completionDate: "10/2026",
      status: "IN_PROGRESS",
      featured: true,
      summary:
        "Biệt thự hiện đại tổ chức quanh khoảng sân nước trung tâm giúp thông gió tự nhiên xuyên suốt.",
      description:
        "Sử dụng bê tông kiến trúc kết hợp đá travertine và lam gỗ chắn nắng hướng Tây, mang lại không gian sống tĩnh tại và bền vững.",
      architecturalHighlights: [
        "Phòng khách thông tầng đón sáng tự nhiên",
        "Giải pháp vi khí hậu với hồ nước & cây xanh",
        "Đồng bộ bản vẽ kết cấu và M&E không xung đột",
      ],
    },
    {
      slug: "phu-nhuan-modern-townhouse",
      title: "Nhà Phố Hiện Đại Phú Nhuận",
      categorySlug: "townhouse",
      categoryName: "Nhà phố",
      location: "Quận Phú Nhuận, TP. Hồ Chí Minh",
      investor: "Chủ đầu tư tư nhân",
      scale: "4 Tầng + Sân thượng · 290 m²",
      startDate: "08/2025",
      completionDate: "03/2026",
      status: "COMPLETED",
      featured: true,
      summary:
        "Giải pháp giếng trời trung tâm và mặt đứng gạch thông gió cho lô đất đô thị bề ngang 4,5m.",
      description:
        "Tối ưu ánh sáng và sự riêng tư giữa khu dân cư đông đúc thông qua khoảng thông tầng kết hợp cầu thang tối giản.",
      architecturalHighlights: [
        "Giếng trời trung tâm lấy sáng đến mọi tầng",
        "Hệ cửa kính cách âm chống ồn đô thị",
        "Thi công trọn gói phần thô, hoàn thiện và nội thất",
      ],
    },
    {
      slug: "binh-thanh-boutique-office",
      title: "Tòa Nhà Văn Phòng Bình Thạnh",
      categorySlug: "commercial",
      categoryName: "Thương mại & Văn phòng",
      location: "Quận Bình Thạnh, TP. Hồ Chí Minh",
      investor: "Khách hàng doanh nghiệp",
      scale: "1 Hầm, 6 Tầng · 860 m²",
      startDate: "03/2026",
      completionDate: "12/2026",
      status: "CONCEPT",
      featured: true,
      summary:
        "Không gian văn phòng linh hoạt với sàn vượt nhịp lớn và mặt dựng đá – kính tối giản.",
      description:
        "Thiết kế tối ưu mặt bằng không cột giữa tầng, dễ dàng chia tách công năng và đáp ứng đầy đủ tiêu chuẩn PCCC.",
      architecturalHighlights: [
        "Sàn vượt nhịp lớn tối ưu diện tích khai thác",
        "Mặt dựng kính Low-E cách nhiệt",
        "Hồ sơ pháp lý & thẩm duyệt đồng bộ",
      ],
    },
    {
      slug: "district-7-duplex-interior",
      title: "Nội Thất Căn Hộ Duplex Quận 7",
      categorySlug: "interior",
      categoryName: "Nội thất",
      location: "Quận 7, TP. Hồ Chí Minh",
      investor: "Chủ đầu tư tư nhân",
      scale: "Duplex 2 Tầng · 210 m²",
      startDate: "04/2026",
      completionDate: "07/2026",
      status: "COMPLETED",
      featured: false,
      summary:
        "Không gian nội thất tối giản ấm áp kết hợp gỗ sồi, đá tự nhiên và hệ chiếu sáng gián tiếp.",
      description:
        "Dự án thiết kế và thi công nội thất trọn gói với hệ tủ gỗ may đo chính xác từng milimet.",
      architecturalHighlights: [
        "Đảo bếp đá tự nhiên kết hợp gỗ sồi",
        "Hệ đèn LED hắt trần kiến trúc",
        "Tích hợp điều khiển rèm và điều hòa thông minh",
      ],
    },
  ];
}

export function getProcessSteps(locale: Locale): ProcessStep[] {
  if (locale === "en") {
    return [
      {
        step: "01",
        title: "Consultation & Site Survey",
        summary:
          "Assess plot conditions, zoning rules, functional needs, and target budget.",
        deliverables: ["Site measurement", "Preliminary budget range", "Legal feasibility check"],
      },
      {
        step: "02",
        title: "Concept & Technical Design",
        summary:
          "Develop architectural layouts, 3D visuals, structural & MEP drawings, and BOQ.",
        deliverables: ["3D exterior/interior visuals", "Construction blueprints", "Itemized BOQ"],
      },
      {
        step: "03",
        title: "Permitting & Contract",
        summary:
          "Finalize transparent fixed-price contract, schedule, and construction permits.",
        deliverables: ["Building permit", "Signed material schedule", "Master timeline"],
      },
      {
        step: "04",
        title: "Shell Construction",
        summary:
          "Execute foundation, concrete structure, masonry, and concealed MEP with daily QA.",
        deliverables: ["Concrete & steel test reports", "Waterproofing checks", "Stage sign-offs"],
      },
      {
        step: "05",
        title: "Finishing & Interior Fit-Out",
        summary:
          "Install stonework, glazing, coatings, MEP fixtures, and custom joinery.",
        deliverables: ["Material batch verification", "MEP commissioning", "Punch-list audit"],
      },
      {
        step: "06",
        title: "Handover & Warranty",
        summary:
          "Deliver as-built drawings, completion dossier, and 5-year structural warranty.",
        deliverables: ["As-built dossier", "Warranty certificate", "Scheduled maintenance"],
      },
    ];
  }

  return [
    {
      step: "01",
      title: "Tư Vấn & Khảo Sát Hiện Trạng",
      summary:
        "Lắng nghe nhu cầu, đo đạc thực tế, kiểm tra quy hoạch và tư vấn ngân sách sơ bộ.",
      deliverables: ["Biên bản khảo sát địa chất/hiện trạng", "Khái toán ngân sách", "Tư vấn chỉ giới xây dựng"],
    },
    {
      step: "02",
      title: "Thiết Kế Kiến Trúc & Kỹ Thuật",
      summary:
        "Triển khai mặt bằng công năng, phối cảnh 3D, hồ sơ kết cấu – M&E và bảng dự toán.",
      deliverables: ["Phối cảnh 3D ngoại/nội thất", "Bộ bản vẽ thi công", "Bảng bóc tách khối lượng"],
    },
    {
      step: "03",
      title: "Xin Phép & Ký Hợp Đồng",
      summary:
        "Hoàn tất giấy phép xây dựng, chốt chủng loại vật tư minh bạch và tiến độ thi công.",
      deliverables: ["Giấy phép xây dựng", "Phụ lục vật tư cam kết", "Biểu đồ tiến độ chi tiết"],
    },
    {
      step: "04",
      title: "Thi Công Phần Thô",
      summary:
        "Thực hiện móng, khung bê tông cốt thép, xây tô và M&E âm tường dưới giám sát kỹ sư.",
      deliverables: ["Phiếu nén mẫu bê tông & thép", "Nghiệm thu chống thấm", "Nhật ký công trường"],
    },
    {
      step: "05",
      title: "Hoàn Thiện & Nội Thất",
      summary:
        "Ốp lát, sơn nước, lắp đặt cửa kính, thiết bị vệ sinh, chiếu sáng và đồ gỗ nội thất.",
      deliverables: ["Kiểm tra vật tư đầu vào", "Chạy thử hệ thống M&E", "Rà soát lỗi kỹ thuật"],
    },
    {
      step: "06",
      title: "Bàn Giao & Bảo Hành 5 Năm",
      summary:
        "Bàn giao chìa khóa trao tay, hồ sơ hoàn công và kích hoạt chế độ bảo hành dài hạn.",
      deliverables: ["Hồ sơ hoàn công", "Phiếu bảo hành kết cấu 5 năm", "Lịch bảo trì định kỳ"],
    },
  ];
}

export function getNews(locale: Locale): NewsItem[] {
  if (locale === "en") {
    return [
      {
        slug: "checklist-before-shell-construction",
        title: "7 Technical Checks Before Starting Shell Construction",
        categorySlug: "technical-guide",
        categoryName: "Technical Guide",
        publishedAt: "2026-11-28",
        readTime: 5,
        excerpt:
          "How proper soil investigation, rebar inspection, and waterproofing preparation prevent costly structural repairs later.",
        content: [
          "Before pouring the first cubic meter of concrete, verifying foundation bearing capacity and neighboring building conditions protects both your site and adjacent properties.",
          "At Gia Chau Construction, every rebar cage, concrete slump test, and formwork alignment is documented and signed off before pouring begins.",
          "Early planning of concealed electrical conduits and plumbing sleeves also eliminates unnecessary chiseling of structural walls later in the finishing phase.",
        ],
        tags: ["Shell Construction", "Quality Control", "Engineering"],
      },
      {
        slug: "natural-ventilation-in-tropical-townhouses",
        title: "Designing Natural Cross-Ventilation for Urban Townhouses",
        categorySlug: "architecture",
        categoryName: "Architecture",
        publishedAt: "2026-11-14",
        readTime: 4,
        excerpt:
          "Using lightwells, operable louvers, and thermal mass to reduce indoor heat in narrow Vietnamese city plots.",
        content: [
          "Narrow urban plots often trap heat and lack natural daylight in central rooms. A well-proportioned atrium acts as a thermal chimney, drawing warm air upward and out.",
          "Pairing shaded west-facing facades with breathable interior partitions cuts daytime cooling loads significantly.",
        ],
        tags: ["Architecture", "Townhouse", "Tropical Design"],
      },
      {
        slug: "understanding-construction-permits-hcmc",
        title: "Understanding Building Permit Requirements in Ho Chi Minh City",
        categorySlug: "legal",
        categoryName: "Legal & Permits",
        publishedAt: "2026-10-30",
        readTime: 6,
        excerpt:
          "Key documents, setback rules, and common mistakes that delay residential construction permits.",
        content: [
          "Preparing an accurate permit dossier starts with verifying land-use certificates, boundary setbacks, and maximum allowable floor-area ratios.",
          "Consistent alignment between your permit drawings and actual construction avoids complications during the final completion (hoàn công) inspection.",
        ],
        tags: ["Permits", "Legal", "Compliance"],
      },
    ];
  }

  return [
    {
      slug: "checklist-before-shell-construction",
      title: "7 Kiểm Tra Kỹ Thuật Quan Trọng Trước Khi Thi Công Phần Thô",
      categorySlug: "technical-guide",
      categoryName: "Kỹ thuật thi công",
      publishedAt: "28/11/2026",
      readTime: 5,
      excerpt:
        "Từ khảo sát địa chất, nghiệm thu cốt thép đến chuẩn bị chống thấm cổ ống giúp công trình bền vững lâu dài.",
      content: [
        "Trước khi đổ mẻ bê tông đầu tiên, việc kiểm tra khả năng chịu tải nền đất và lập biên bản hiện trạng nhà liền kề giúp hạn chế tối đa rủi ro nứt lún.",
        "Tại Xây Dựng Gia Châu, mọi lồng thép, độ sụt bê tông và hệ cốp pha đều được kỹ sư nghiệm thu và lưu hồ sơ trước khi đổ.",
        "Ngoài ra, định vị sớm đường ống điện nước âm sàn giúp tránh đục phá kết cấu trong giai đoạn hoàn thiện.",
      ],
      tags: ["Phần thô", "Nghiệm thu", "Kỹ thuật"],
    },
    {
      slug: "natural-ventilation-in-tropical-townhouses",
      title: "Giải Pháp Thông Gió & Lấy Sáng Tự Nhiên Cho Nhà Phố Đô Thị",
      categorySlug: "architecture",
      categoryName: "Kiến trúc",
      publishedAt: "14/11/2026",
      readTime: 4,
      excerpt:
        "Ứng dụng giếng trời, lam chắn nắng và vật liệu cách nhiệt để giảm bức xạ nhiệt cho nhà phố hẹp ngang.",
      content: [
        "Nhà phố có chiều sâu lớn thường bị bí khí và thiếu sáng ở khu vực giữa nhà. Giếng trời kết hợp cầu thang hở đóng vai trò như ống dẫn đối lưu tự nhiên.",
        "Khi kết hợp cùng lam chắn nắng mặt tiền hướng Tây và kính cách nhiệt, nhiệt độ trong nhà giảm đáng kể vào mùa nắng.",
      ],
      tags: ["Kiến trúc", "Nhà phố", "Thông gió"],
    },
    {
      slug: "understanding-construction-permits-hcmc",
      title: "Lưu Ý Quan Trọng Khi Xin Giấy Phép Xây Dựng Nhà Ở Riêng Lẻ",
      categorySlug: "legal",
      categoryName: "Pháp lý xây dựng",
      publishedAt: "30/10/2026",
      readTime: 6,
      excerpt:
        "Tổng hợp hồ sơ cần chuẩn bị, quy định mật độ xây dựng và những lỗi thường gặp khiến hồ sơ bị trả lại.",
      content: [
        "Hồ sơ xin phép xây dựng chuẩn xác bắt đầu từ việc đối chiếu sổ hồng, chỉ giới đường đỏ, khoảng lùi và mật độ xây dựng tối đa theo khu vực.",
        "Thi công đúng theo bản vẽ được cấp phép là điều kiện tiên quyết để quá trình hoàn công diễn ra thuận lợi sau này.",
      ],
      tags: ["Pháp lý", "Xin phép", "Hoàn công"],
    },
  ];
}

export function getJobs(locale: Locale): JobItem[] {
  if (locale === "en") {
    return [
      {
        slug: "site-structural-engineer",
        title: "Site Civil & Structural Engineer",
        department: "Construction Operations",
        location: "Ho Chi Minh City",
        employmentType: "Full-time",
        deadline: "2027-01-31",
        summary:
          "Supervise daily site execution, rebar/concrete QA, subcontractor coordination, and stage inspections.",
        responsibilities: [
          "Monitor daily construction progress against master schedule",
          "Inspect formwork, reinforcement steel, and concrete pouring",
          "Prepare site logs, quantity take-offs, and inspection dossiers",
        ],
        requirements: [
          "Bachelor's degree in Civil Engineering",
          "2+ years of residential or commercial site supervision experience",
          "Proficient in AutoCAD, MS Project, and reading structural drawings",
        ],
      },
      {
        slug: "architect-concept-technical",
        title: "Project Architect (Concept & Technical)",
        department: "Architecture & Design",
        location: "Ho Chi Minh City",
        employmentType: "Full-time",
        deadline: "2027-01-31",
        summary:
          "Lead residential and boutique commercial architectural concepts through detailed construction documentation.",
        responsibilities: [
          "Develop spatial concepts, 3D models, and client presentations",
          "Coordinate architectural drawings with structural and MEP engineers",
          "Conduct periodic design-intent site reviews",
        ],
        requirements: [
          "Bachelor's degree in Architecture",
          "2+ years experience in townhouse/villa design",
          "Strong command of Revit/AutoCAD, SketchUp, and rendering tools",
        ],
      },
    ];
  }

  return [
    {
      slug: "site-structural-engineer",
      title: "Kỹ Sư Giám Sát Thi Công Hiện Trường",
      department: "Khối Thi Công",
      location: "TP. Hồ Chí Minh",
      employmentType: "Toàn thời gian",
      deadline: "31/01/2027",
      summary:
        "Trực tiếp giám sát chất lượng thi công phần thô và hoàn thiện, nghiệm thu vật tư và điều phối tổ đội.",
      responsibilities: [
        "Theo dõi tiến độ thi công hằng ngày theo kế hoạch tổng thể",
        "Kiểm tra, nghiệm thu cốt thép, cốp pha, bê tông và công tác hoàn thiện",
        "Lập nhật ký công trường, bóc tách khối lượng và hồ sơ nghiệm thu",
      ],
      requirements: [
        "Tốt nghiệp Đại học chuyên ngành Xây dựng Dân dụng & Công nghiệp",
        "Từ 2 năm kinh nghiệm giám sát nhà phố, biệt thự hoặc văn phòng",
        "Thành thạo AutoCAD, đọc hiểu bản vẽ kết cấu và M&E",
      ],
    },
    {
      slug: "architect-concept-technical",
      title: "Kiến Trúc Sư Chủ Trì Thiết Kế",
      department: "Khối Thiết Kế Kiến Trúc",
      location: "TP. Hồ Chí Minh",
      employmentType: "Toàn thời gian",
      deadline: "31/01/2027",
      summary:
        "Lên phương án mặt bằng công năng, phối cảnh 3D và triển khai hồ sơ kỹ thuật thi công cho dự án dân dụng.",
      responsibilities: [
        "Tư vấn phương án kiến trúc, làm việc trực tiếp với chủ đầu tư",
        "Phối hợp bộ môn kết cấu và M&E để hoàn thiện hồ sơ kỹ thuật",
        "Giám sát tác giả định kỳ tại công trường",
      ],
      requirements: [
        "Tốt nghiệp Đại học chuyên ngành Kiến trúc",
        "Từ 2 năm kinh nghiệm thiết kế nhà phố, biệt thự hiện đại",
        "Sử dụng thành thạo AutoCAD/Revit, SketchUp và phần mềm diễn họa",
      ],
    },
  ];
}
