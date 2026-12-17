import type { Metadata } from "next";
import { getContent, isLocale, defaultLocale } from "@/config/site";
import { pageMetadata } from "@/lib/page-metadata";
import { PageHero } from "@/components/shared/page-hero";
import { LessonProgram } from "@/components/sections/lesson-program";
import { JuniorBanner } from "@/components/sections/junior-banner";
import { LevelFinder } from "@/components/sections/level-finder";
import { AllInFullCare } from "@/components/sections/all-in-full-care";
import { VvipPackage } from "@/components/sections/vvip-package";
import { ImageGuide } from "@/components/sections/image-guide";
import { DAY_LESSON_CARDS } from "@/components/shared/guide-cards";

// 네이버 AI 브리핑·검색이 그대로 읽어 가는 요약 한 문단 (2026-12-17 대표 「응, 올려」). 요금·시간 바뀌면 같이 고칠 것.
const LESSONS_SUMMARY_KO =
  "지노스키는 비발디파크에서 스키·스노보드만 가르치는 강습 전문 스쿨이에요. 강사 1명이 최대 3명까지 맡고, 만 4세 유아부터 성인까지 2시간·3시간·4시간 수업과 원데이·나이트 풀케어를 해요. 2시간 강습은 1:1 140,000원, 1:2 200,000원, 1:3 240,000원(팀 전체 금액, 패찰 1인 25,000원 별도)이에요. 강사와 무선 헤드셋으로 연결돼 내려오면서 바로 자세를 고치고, 수업 중 찍은 사진·영상은 끝나고 보내 드려요. 강사진은 모두 대한스키지도자연맹·일본 SAJ 공인 자격이 있고, 배상책임보험에 가입된 강사만 강습해요. 만나는 곳은 시계탑 아래 매표소 A 문으로 들어오면 바로 보이는 Good & Goods(굿앤굿스) 앞이에요.";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = isLocale(locale) ? locale : defaultLocale;
  const content = getContent(resolvedLocale);
  return pageMetadata({
    locale: resolvedLocale,
    path: "lessons/",
    title: content.pageMeta.lessons.title,
    description: content.pageMeta.lessons.description,
    image: { url: content.siteConfig.ogImage, alt: content.siteConfig.title },
  });
}

export default async function LessonsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const content = getContent(isLocale(locale) ? locale : defaultLocale);
  const { eyebrow, title, description } = content.ui.lessonProgram;

  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} description={description}>
        {locale === "ko" && (
          <p className="max-w-3xl text-[15px] leading-7 text-white/75 sm:text-base">
            {LESSONS_SUMMARY_KO}
          </p>
        )}
      </PageHero>
      <AllInFullCare className="bg-white pt-10 pb-8 sm:pt-14 sm:pb-10" />
      <VvipPackage className="bg-white pb-6 sm:pb-10" />
      <LessonProgram />
      <LevelFinder />
      {locale === "ko" && (
        <ImageGuide
          title="하루 강습 한눈에 보기"
          desc="요금·시간표·예약 순서를 3장으로 정리했어요. 눌러서 크게 보세요."
          cards={DAY_LESSON_CARDS}
          event="lessons_card_open"
          className="bg-white py-14 sm:py-20"
        />
      )}
      <section className="bg-white pb-14 sm:pb-20">
        <div className="mx-auto max-w-3xl px-4">
          <JuniorBanner />
        </div>
      </section>
    </>
  );
}
