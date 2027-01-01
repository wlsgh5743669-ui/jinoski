import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { getContent, defaultLocale } from "@/config/site";
import { structuredData } from "@/lib/structured-data";
import "./globals.css";

const fallback = getContent(defaultLocale);

export const metadata: Metadata = {
  metadataBase: new URL(fallback.siteConfig.url),
  title: {
    default: fallback.siteConfig.title,
    template: `%s | ${fallback.siteConfig.name}`,
  },
  description: fallback.siteConfig.description,
  keywords: fallback.siteConfig.keywords,
  // 루트(jinoski.com/)는 /ko/로 넘겨주는 페이지라, 검색엔진에 대표 주소를 /ko/로 알려줘요
  alternates: {
    canonical: "/ko/",
    languages: { ko: "/ko/", en: "/en/", zh: "/zh/", "x-default": "/ko/" },
  },
  // 구글 검색 결과 동그라미 아이콘 — 48의 배수 크기 PNG를 같이 알려 줘요
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: fallback.siteConfig.locale,
    url: "/",
    title: fallback.siteConfig.title,
    description: fallback.siteConfig.description,
    siteName: fallback.siteConfig.name,
    images: [
      {
        url: fallback.siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: fallback.siteConfig.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: fallback.siteConfig.title,
    description: fallback.siteConfig.description,
    images: [fallback.siteConfig.ogImage],
  },
  verification: {
    google: "EJeBYm2X5PiDyOEt0wFgUa56i_qsnTjaW79IyeVx8BQ",
    other: {
      "naver-site-verification": "5723a2c062edf5ff0ca702bcf2ca4512493a00e3",
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0A0B0D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={defaultLocale}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        {/* 손님 채팅창(오른쪽 아래 「상담」 → 「문의」로 열림) — 메시지는 inbox.jinoski.com 수신함으로 모이고 AI 초안을 대표가 확인 후 답장 */}
        <Script src="https://inbox.jinoski.com/widget.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
