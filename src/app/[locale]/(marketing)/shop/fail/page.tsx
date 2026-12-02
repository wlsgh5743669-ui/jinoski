import type { Metadata } from "next";
import { isLocale, defaultLocale } from "@/config/site";
import { ShopResult } from "@/components/sections/shop-result";

// 결제창에서 돌아오는 화면 — 검색에는 안 나오게
export const metadata: Metadata = { title: "JinoSki", robots: { index: false, follow: false } };

export default async function ShopResultPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <ShopResult locale={isLocale(locale) ? locale : defaultLocale} ok={false} />;
}
