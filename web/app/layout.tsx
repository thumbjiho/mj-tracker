import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "마작 — mj.umjo.me",
  description: "리치 마작 점봉판, 대기패 계산기, 나니키루",
  metadataBase: new URL("https://mj.umjo.me"),
  openGraph: {
    type: "website",
    url: "/",
    siteName: "mj.umjo.me",
    title: "마작 도구",
    description: "리치 점봉판, 대기패 계산기, 나니키루를 한 곳에",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "마작 도구" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "마작 도구",
    description: "리치 점봉판, 대기패 계산기, 나니키루를 한 곳에",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      {/*
        next/font/google can't self-host these three families for Korean text —
        their Google Fonts metadata only exposes latin/latin-ext subsets, so a
        next/font build would silently drop the Korean glyphs. Loading the
        actual Google Fonts CSS keeps Korean rendering correct everywhere.
      */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font -- App Router root layout is the correct place for a global stylesheet link */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600&family=Rajdhani:wght@600;700&family=Noto+Serif+KR:wght@700&display=swap"
        precedence="default"
      />
      {/* sizing/background/overflow for html+body come from the ported .board app's global CSS (html,body{...} in globals.css), not Tailwind, to match the alpha exactly */}
      <body>{children}</body>
    </html>
  );
}
