"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, AlertCircle, Send } from "lucide-react";
import type { Locale } from "@/lib/utils";

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Vui lòng nhập họ tên / Full name required"),
  phone: z
    .string()
    .trim()
    .min(8, "Số điện thoại không hợp lệ / Invalid phone number")
    .max(20),
  email: z
    .string()
    .trim()
    .email("Email không hợp lệ / Invalid email")
    .optional()
    .or(z.literal("")),
  inquiryType: z.string().min(1),
  message: z
    .string()
    .trim()
    .min(10, "Vui lòng mô tả nhu cầu tối thiểu 10 ký tự / Min 10 characters"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm({ locale }: { locale: Locale }) {
  const isEn = locale === "en";
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      inquiryType: isEn ? "Architectural Design & Build" : "Thiết kế & Thi công trọn gói",
      message: "",
    },
  });

  const inquiryOptions = isEn
    ? [
        "Architectural Design & Build",
        "Rough & Shell Construction",
        "Finishing Construction",
        "Interior Design & Fit-Out",
        "Construction Permits & Legal",
        "Other Inquiry",
      ]
    : [
        "Thiết kế & Thi công trọn gói",
        "Xây dựng phần thô",
        "Xây dựng hoàn thiện",
        "Thiết kế & Thi công nội thất",
        "Xin phép xây dựng & Pháp lý",
        "Tư vấn khác",
      ];

  async function onSubmit(values: ContactFormValues) {
    setStatus({ type: "idle" });
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, locale }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message:
            data?.error ||
            (isEn
              ? "Unable to submit right now. Please try again later."
              : "Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau."),
        });
        return;
      }

      setStatus({
        type: "success",
        message: isEn
          ? "Thank you! Your inquiry has been recorded. Our engineering team will contact you shortly."
          : "Cảm ơn bạn! Yêu cầu tư vấn đã được ghi nhận. Đội ngũ kỹ sư Gia Châu sẽ liên hệ sớm nhất.",
      });
      reset();
    } catch {
      setStatus({
        type: "error",
        message: isEn
          ? "Network error occurred while submitting."
          : "Đã xảy ra lỗi kết nối khi gửi thông tin.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {status.type === "success" && (
        <div className="flex items-start gap-3 border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-foreground">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p>{status.message}</p>
        </div>
      )}

      {status.type === "error" && (
        <div className="flex items-start gap-3 border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-foreground">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p>{status.message}</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-fullName"
            className="block text-xs font-medium uppercase tracking-wider text-foreground"
          >
            {isEn ? "Full Name *" : "Họ và tên *"}
          </label>
          <input
            id="contact-fullName"
            type="text"
            {...register("fullName")}
            placeholder={isEn ? "Nguyen Van A" : "Nguyễn Văn A"}
            className="w-full border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
          {errors.fullName && (
            <p className="text-xs text-red-600 dark:text-red-400">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-phone"
            className="block text-xs font-medium uppercase tracking-wider text-foreground"
          >
            {isEn ? "Phone Number *" : "Số điện thoại *"}
          </label>
          <input
            id="contact-phone"
            type="tel"
            {...register("phone")}
            placeholder="0900 000 000"
            className="w-full border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
          {errors.phone && (
            <p className="text-xs text-red-600 dark:text-red-400">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-email"
            className="block text-xs font-medium uppercase tracking-wider text-foreground"
          >
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            {...register("email")}
            placeholder="name@example.com"
            className="w-full border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
          {errors.email && (
            <p className="text-xs text-red-600 dark:text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-inquiryType"
            className="block text-xs font-medium uppercase tracking-wider text-foreground"
          >
            {isEn ? "Inquiry Type *" : "Nhu cầu tư vấn *"}
          </label>
          <select
            id="contact-inquiryType"
            {...register("inquiryType")}
            className="w-full border border-border bg-card px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
          >
            {inquiryOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-message"
          className="block text-xs font-medium uppercase tracking-wider text-foreground"
        >
          {isEn ? "Project Details / Message *" : "Nội dung chi tiết *"}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          {...register("message")}
          placeholder={
            isEn
              ? "Plot location, approximate area, number of floors, expected timeline..."
              : "Vị trí khu đất, diện tích dự kiến, số tầng, thời gian mong muốn khởi công..."
          }
          className="w-full border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
        />
        {errors.message && (
          <p className="text-xs text-red-600 dark:text-red-400">
            {errors.message.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 bg-foreground px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-background transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
      >
        <Send className="h-3.5 w-3.5" />
        <span>
          {isSubmitting
            ? isEn
              ? "Submitting..."
              : "Đang gửi..."
            : isEn
            ? "Send Inquiry"
            : "Gửi yêu cầu tư vấn"}
        </span>
      </button>
    </form>
  );
}
