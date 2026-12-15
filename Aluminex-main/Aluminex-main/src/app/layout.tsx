import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ScrollProgress } from "@/components/common/ScrollProgress";
import { GlobalDataSyncProvider } from "@/components/common/GlobalDataSyncProvider";
import { withBasePath } from "@/lib/basePath";
import { PublicShell } from "@/components/layout/PublicShell";
import { BackToTopButton } from "@/components/common/BackToTopButton";

// Self-hosted (latin subset) fonts: no build-time fetch from Google Fonts, so builds are deterministic on Vercel.
// Raleway sets all words and sentences. Poppins is loaded for the digits 0-9 ONLY (unicode-range), so every number
// on the site is Poppins and everything else is Raleway.
const raleway = localFont({
  src: [
    { path: "./fonts/Raleway.woff2", style: "normal", weight: "100 900" },
    { path: "./fonts/Raleway-Italic.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--font-raleway",
  display: "swap",
});

const poppinsNumerals = localFont({
  src: [
    { path: "./fonts/Poppins-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Poppins-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Poppins-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Poppins-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/Poppins-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-poppins",
  adjustFontFallback: false, // no Arial-metrics fallback face: it would claim every non-digit glyph before Raleway
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+0030-0039" }],
});

export const metadata: Metadata = {
  title: "Alumnex — PPG Institute of Technology (PPGIT) Alumni Portal",
  description:
    "Official Institutional Alumni Ledger dedicated exclusively to PPG Institute of Technology (PPGIT), Saravanampatti, Coimbatore. Approved by AICTE & Affiliated to Anna University.",
  keywords: [
    "PPGIT Alumni",
    "PPGIT",
    "PPG Institute of Technology",
    "PPGIT Engineering",
    "PPGIT Coimbatore",
    "PPG Saravanampatti",
    "Alumnex PPGIT",
    "PPGIT Mentorship",
    "PPGIT Faculty Tributes",
  ],
  icons: {
    icon: [
      { url: withBasePath("/favicon.ico") },
      { url: withBasePath("/icon.png"), type: "image/png", sizes: "512x512" },
      { url: withBasePath("/favicon-32x32.png"), type: "image/png", sizes: "32x32" },
      { url: withBasePath("/favicon-16x16.png"), type: "image/png", sizes: "16x16" },
    ],
    apple: [
      { url: withBasePath("/apple-icon.png"), sizes: "180x180", type: "image/png" },
    ],
    shortcut: withBasePath("/favicon.ico"),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#14213D",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${raleway.variable} ${poppinsNumerals.variable} scroll-smooth`}
    >
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://fqgfc6snwj4fe1fw.public.blob.vercel-storage.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-[#F7F9FC] text-[#202938] antialiased selection:bg-[#3157A4] selection:text-white font-[family-name:var(--font-body)] overflow-x-clip">
        <span id="page-top" tabIndex={-1} className="block h-0 outline-none pointer-events-none" aria-hidden="true" />
        <GlobalDataSyncProvider />
        <ScrollProgress />
        <PublicShell>{children}</PublicShell>
        <BackToTopButton />
      </body>
    </html>
  );
}
