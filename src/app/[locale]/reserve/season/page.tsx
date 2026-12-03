import type { Metadata } from "next";
import { isLocale, defaultLocale } from "@/config/site";
import { pageMetadata } from "@/lib/page-metadata";
import { SeasonView } from "@/components/sections/season-card";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : defaultLocale;
  const meta = pageMetadata({
    locale: l,
    path: "reserve/season/",
    title: "시즌 강습 (2시간 × 8회) 상담",
    description: "한 시즌 같은 강사와 꾸준히 배우는 지노스키 시즌 강습 8회 패키지. 날짜는 상담 후 협의.",
    image: { url: "/images/og-image-2627.jpg", alt: "지노스키 시즌 강습" },
  });
  return {
    ...meta,
    // 이 상담 화면은 한국어뿐이라 영어·중국어 주소는 검색에 안 잡히게 하고, 한국어 쪽도 영·중 주소를 대체 언어로 알리지 않아요 (12-02·12-03 점검)
    alternates: { ...meta.alternates, languages: { ko: "/ko/reserve/season/", "x-default": "/ko/reserve/season/" } },
    ...(l !== "ko" ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function SeasonPage() {
  return <SeasonView />;
}
