import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/theme-provider";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Xây Dựng Gia Châu | Kiến Trúc & Thi Công Chuyên Nghiệp",
    template: "%s | Xây Dựng Gia Châu",
  },
  description:
    "Xây Dựng Gia Châu (Gia Chau Construction) – Thiết kế kiến trúc, thi công xây dựng phần thô, hoàn thiện, nội thất và pháp lý xây dựng chuẩn mực.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://giachauconstruction.vn"
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-accent/20 selection:text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
