"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, X, ArrowRight } from "lucide-react";
import { localizedPath, type Locale } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface SocialChannel {
  id: "zalo" | "messenger" | "facebook";
  label: string;
  href: string | null;
}

// Extensible config: add real URLs later to enable direct external links
const SOCIAL_CHANNELS: SocialChannel[] = [
  { id: "zalo", label: "Zalo", href: null },
  { id: "messenger", label: "Messenger", href: null },
  { id: "facebook", label: "Facebook Fanpage", href: null },
];

function SocialIcon({ id }: { id: SocialChannel["id"] }) {
  if (id === "zalo") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 3C6.9 3 3 6.55 3 11.1c0 2.45 1.15 4.65 3 6.1V21l3.45-1.9c.8.22 1.66.35 2.55.35 5.1 0 9-3.55 9-8.35S17.1 3 12 3Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M8.75 8.75h6.5l-6.5 6.5h6.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === "messenger") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 3C6.8 3 2.75 6.85 2.75 11.6c0 2.7 1.3 5.1 3.35 6.68V21l3.08-1.7c.9.25 1.84.38 2.82.38 5.2 0 9.25-3.85 9.25-8.08C21.25 6.85 17.2 3 12 3Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="m7.8 13.4 3.2-3.4 2.1 2.1 3.1-2.1-3.2 3.4-2.1-2.1-3.1 2.1Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14.5 8.5H16.5V5.5H14.2C11.6 5.5 10.5 7 10.5 9.2V11H8.2V14H10.5V20.5H13.7V14H16.2L16.7 11H13.7V9.4C13.7 8.8 14 8.5 14.5 8.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function FloatingSocial({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const [activeChannel, setActiveChannel] = useState<SocialChannel | null>(null);

  return (
    <>
      <div
        aria-label="Social Contact Channels"
        className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5"
      >
        {SOCIAL_CHANNELS.map((channel) => (
          <button
            key={channel.id}
            type="button"
            onClick={() => setActiveChannel(channel)}
            aria-label={channel.label}
            title={channel.label}
            className="group flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-md backdrop-blur transition-all hover:-translate-y-0.5 hover:border-accent hover:bg-foreground hover:text-background"
          >
            <SocialIcon id={channel.id} />
          </button>
        ))}
      </div>

      {activeChannel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="social-popup-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setActiveChannel(null)}
        >
          <div
            className="relative w-full max-w-md border border-border bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveChannel(null)}
              aria-label={dict.socialPopup.close}
              className="absolute right-4 top-4 p-1 text-muted transition-colors hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-surface text-accent">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-muted">
                  {activeChannel.label}
                </p>
                <h3
                  id="social-popup-title"
                  className="font-serif text-lg font-medium text-foreground"
                >
                  {dict.socialPopup.title}
                </h3>
              </div>
            </div>

            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
              {dict.socialPopup.message}
            </p>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveChannel(null)}
                className="border border-border px-4 py-2 text-xs font-medium uppercase tracking-wider text-foreground transition-colors hover:bg-surface"
              >
                {dict.socialPopup.close}
              </button>
              <Link
                href={localizedPath(locale, "/contact")}
                onClick={() => setActiveChannel(null)}
                className="inline-flex items-center gap-2 bg-foreground px-4 py-2 text-xs font-medium uppercase tracking-wider text-background transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {dict.socialPopup.goToContact}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
