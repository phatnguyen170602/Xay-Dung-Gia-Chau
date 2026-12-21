import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const MEDIA_BUCKET = process.env.SUPABASE_MEDIA_BUCKET || "media";

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    throw new Error(
      "Thiếu cấu hình NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong .env."
    );
  }

  if (url.includes("[") || url.includes("]")) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL trong .env đang chứa dấu ngoặc vuông [ ]. Vui lòng bỏ dấu ngoặc vuông."
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
