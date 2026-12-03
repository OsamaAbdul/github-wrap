import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/shared/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GitHub Wrapped — Your year in code",
    template: "%s · GitHub Wrapped",
  },
  description:
    "Connect your GitHub account and turn a year of commits, pull requests, reviews and streaks into an interactive, shareable Wrapped experience.",
  applicationName: "GitHub Wrapped",
  authors: [{ name: "GitHub Wrapped" }],
  keywords: ["github", "wrapped", "developer statistics", "contribution graph", "year in code"],
  openGraph: {
    title: "GitHub Wrapped — Your year in code",
    description:
      "Your commits, pull requests, reviews and streaks — wrapped into a story worth sharing.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GitHub Wrapped — Your year in code",
    description:
      "Your commits, pull requests, reviews and streaks — wrapped into a story worth sharing.",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
