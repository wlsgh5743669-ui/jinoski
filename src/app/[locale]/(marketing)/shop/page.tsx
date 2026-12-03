import type { Metadata } from "next";
import { isLocale, defaultLocale } from "@/config/site";
import { pageMetadata } from "@/lib/page-metadata";
import { PageHero } from "@/components/shared/page-hero";
import { Shop } from "@/components/sections/shop";

// 🛒 온라인 예약·결제 — 정찰 상품을 홈페이지에서 바로 결제 (대표 12-02 · 토스페이먼츠 카드사 심사용 결제 경로)
const HERO = {
  ko: {
    eyebrow: "ONLINE BOOKING",
    title: ["온라인 예약·결제"],
    description: "강습을 고르고 날짜·시간을 정한 뒤 카드로 바로 결제하세요. 결제 후 강사 일정을 확인해 연락드려요.",
    metaTitle: "온라인 예약·결제",
    metaDescription:
      "지노스키 비발디파크 스키·스노보드 강습 온라인 예약·결제 — 2시간 1:1 165,000원부터(패찰 포함). 날짜·시간을 고르고 카드로 바로 결제, 강습 3일 전까지 100% 환불.",
  },
  en: {
    eyebrow: "ONLINE BOOKING",
    title: ["Book & pay online"],
    description: "Choose a lesson, pick your date and time, and pay by card. We confirm your instructor after payment.",
    metaTitle: "Book & pay online",
    metaDescription:
      "Book and pay for JinoSki ski & snowboard lessons at Vivaldi Park online — 2-hour private lesson from ₩165,000 (lesson permit included). Full refund up to 3 days before.",
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : defaultLocale;
  const h = HERO[l === "ko" ? "ko" : "en"];
  const meta = pageMetadata({
    locale: l,
    path: "shop/",
    title: h.metaTitle,
    description: h.metaDescription,
    image: { url: "/images/og-image-2627.jpg", alt: h.metaTitle },
  });
  // 중국어 주소는 영어 화면과 똑같아서 검색에서 빼요 · 한·영만 서로 연결 (12-03 점검)
  const languages = { ...(meta.alternates?.languages as Record<string, string>) };
  delete languages.zh;
  return {
    ...meta,
    alternates: { ...meta.alternates, languages },
    ...(l === "zh" ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ShopPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : defaultLocale;
  const h = HERO[l === "ko" ? "ko" : "en"];
  return (
    <>
      <PageHero eyebrow={h.eyebrow} title={[...h.title]} description={h.description} />
      <Shop locale={l} />
    </>
  );
}
