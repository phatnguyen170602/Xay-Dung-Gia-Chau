import { NextResponse } from "next/server";
import { z } from "zod";

const contactPayloadSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  inquiryType: z.string().trim().min(1).max(120),
  message: z.string().trim().min(10).max(3000),
  locale: z.enum(["vi", "en"]).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu không hợp lệ / Invalid submission data." },
        { status: 400 }
      );
    }

    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          error:
            parsed.data.locale === "en"
              ? "Database connection (DATABASE_URL) is not configured yet. Please complete Phase 2 Supabase setup to persist inquiries."
              : "Hệ thống cơ sở dữ liệu (DATABASE_URL) chưa được cấu hình. Vui lòng hoàn tất kết nối Supabase ở Giai đoạn 2 để lưu yêu cầu.",
        },
        { status: 503 }
      );
    }

    // Phase 5 will persist directly via Prisma Client here.
    return NextResponse.json(
      {
        error:
          "Database schema migration has not been executed yet. Please run Prisma migrations first.",
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
