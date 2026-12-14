"use client";

import { useState } from "react";
import { MapPin, Briefcase, Clock, CheckCircle2, AlertCircle, Upload } from "lucide-react";
import type { Locale } from "@/lib/utils";
import type { JobItem } from "@/modules/public/catalog";

export function CareersPortal({
  locale,
  jobs,
}: {
  locale: Locale;
  jobs: JobItem[];
}) {
  const isEn = locale === "en";
  const [selectedSlug, setSelectedSlug] = useState<string>(jobs[0]?.slug || "");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  const activeJob = jobs.find((j) => j.slug === selectedSlug) || jobs[0];

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ type: "idle" });

    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setStatus({
        type: "error",
        message: isEn
          ? "Please complete your name, phone number, and email."
          : "Vui lòng điền đầy đủ họ tên, số điện thoại và email.",
      });
      return;
    }

    if (!cvFile) {
      setStatus({
        type: "error",
        message: isEn
          ? "Please attach your CV (PDF, DOC, or DOCX, max 5MB)."
          : "Vui lòng đính kèm hồ sơ CV (PDF, DOC hoặc DOCX, tối đa 5MB).",
      });
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("jobSlug", activeJob.slug);
      formData.append("fullName", fullName);
      formData.append("phone", phone);
      formData.append("email", email);
      formData.append("coverLetter", coverLetter);
      formData.append("cv", cvFile);

      const res = await fetch("/api/careers/apply", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message:
            data?.error ||
            (isEn
              ? "Unable to submit application right now."
              : "Không thể gửi hồ sơ lúc này."),
        });
        return;
      }

      setStatus({
        type: "success",
        message: isEn
          ? "Your application has been submitted. Our HR team will review it shortly."
          : "Hồ sơ ứng tuyển đã được gửi thành công. Bộ phận Nhân sự sẽ liên hệ sớm.",
      });
      setFullName("");
      setPhone("");
      setEmail("");
      setCoverLetter("");
      setCvFile(null);
    } catch {
      setStatus({
        type: "error",
        message: isEn
          ? "Network error while submitting application."
          : "Lỗi kết nối khi gửi hồ sơ.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Job List & Details */}
      <div className="space-y-6 lg:col-span-7">
        <div className="space-y-4">
          {jobs.map((job) => {
            const isActive = job.slug === activeJob?.slug;
            return (
              <button
                key={job.slug}
                type="button"
                onClick={() => setSelectedSlug(job.slug)}
                className={`w-full border p-6 text-left transition-colors ${
                  isActive
                    ? "border-accent bg-surface"
                    : "border-border bg-card hover:border-foreground/40"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                    {job.department}
                  </span>
                  <span className="text-xs text-muted">
                    {isEn ? "Deadline:" : "Hạn nộp:"} {job.deadline}
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-xl font-medium text-foreground">
                  {job.title}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {job.summary}
                </p>
                <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-accent" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-accent" />
                    {job.employmentType}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {activeJob && (
          <div className="border border-border bg-card p-7 space-y-6">
            <div>
              <h3 className="font-serif text-2xl font-medium text-foreground">
                {activeJob.title}
              </h3>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                <Clock className="h-3.5 w-3.5 text-accent" />
                {isEn ? "Application deadline:" : "Hạn ứng tuyển:"}{" "}
                {activeJob.deadline}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {isEn ? "Key Responsibilities" : "Mô Tả Công Việc"}
              </h4>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                {activeJob.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                {isEn ? "Requirements" : "Yêu Cầu Ứng Viên"}
              </h4>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                {activeJob.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Application Form */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 border border-border bg-card p-7">
          <h3 className="font-serif text-2xl font-medium text-foreground">
            {isEn ? "Apply for Position" : "Nộp Hồ Sơ Ứng Tuyển"}
          </h3>
          {activeJob && (
            <p className="mt-1 text-xs uppercase tracking-wider text-accent">
              {activeJob.title}
            </p>
          )}

          <form onSubmit={handleApply} className="mt-6 space-y-4">
            {status.type === "success" && (
              <div className="flex items-start gap-2.5 border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p>{status.message}</p>
              </div>
            )}
            {status.type === "error" && (
              <div className="flex items-start gap-2.5 border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-foreground">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p>{status.message}</p>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-foreground">
                {isEn ? "Full Name *" : "Họ và tên *"}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-foreground">
                {isEn ? "Phone *" : "Số điện thoại *"}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-foreground">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-foreground">
                {isEn ? "CV Upload (PDF/DOC/DOCX) *" : "Tải lên CV (PDF/DOC/DOCX) *"}
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-border bg-surface px-4 py-4 text-xs text-muted-foreground transition-colors hover:border-accent hover:text-foreground">
                <Upload className="h-4 w-4 text-accent" />
                <span>
                  {cvFile
                    ? cvFile.name
                    : isEn
                    ? "Choose CV file (max 5MB)"
                    : "Chọn tệp CV (tối đa 5MB)"}
                </span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-foreground">
                {isEn ? "Introduction / Note" : "Giới thiệu ngắn"}
              </label>
              <textarea
                rows={3}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="w-full border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-foreground px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-background transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
            >
              {submitting
                ? isEn
                  ? "Submitting..."
                  : "Đang gửi..."
                : isEn
                ? "Submit Application"
                : "Gửi hồ sơ ứng tuyển"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
