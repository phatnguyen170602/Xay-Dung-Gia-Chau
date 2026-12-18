import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, getSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    const session = await getSession(token ?? null);
    if (!session) {
      return NextResponse.json({ error: "Chưa xác thực." }, { status: 401 });
    }

    return NextResponse.json({
      user: session.user,
      expiresAt: session.expiresAt,
    });
  } catch {
    return NextResponse.json({ error: "Lỗi xác thực." }, { status: 500 });
  }
}
