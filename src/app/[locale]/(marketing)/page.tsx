import { Hero } from "@/components/sections/hero";
import { Stats } from "@/components/sections/stats";
import { WhyJinoSki } from "@/components/sections/why-jinoski";
import { AllInFullCare } from "@/components/sections/all-in-full-care";
import { VvipPackage } from "@/components/sections/vvip-package";
import { VipStrip } from "@/components/sections/vip-strip";
import { ImageGuide } from "@/components/sections/image-guide";
import { WHY_CARDS } from "@/components/shared/guide-cards";
import { MenuCards } from "@/components/sections/menu-cards";
import { Directions } from "@/components/sections/directions";
import { Reservation } from "@/components/sections/reservation";
import { YoutubeVideos } from "@/components/sections/youtube-videos";
import { ReviewEventBanner } from "@/components/sections/review-event";
import { Consult } from "@/components/sections/consult";
import { QuoteBanner } from "@/components/sections/quote-banner";
import { QuickLinks } from "@/components/sections/quick-links";
import { PartnerFold, PartnerPopup } from "@/components/shared/partner-popup";
import { HomeFolds } from "@/components/sections/home-folds";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <>
      <Hero />
      <VipStrip />
      {/* 휴대폰: 제휴 숙소는 팝업 대신 접었다 펴는 띠 (대표 12-08) */}
      {/* 지노스키 소식 띠: 셔틀버스 · 풀케어 (대표 12-08) */}
      {locale === "ko" && <HomeFolds />}
      {locale === "ko" && <PartnerFold />}
      <Stats />
      <QuickLinks />
      <WhyJinoSki />
      {locale === "ko" && (
        <ImageGuide
          eyebrow="WHY"
          title="지노스키, 이런 점이 달라요"
          desc="지노스키 강점과 흔한 단체 강습과 다른 점을 2장으로 정리했어요. 눌러서 크게 보세요."
          cards={WHY_CARDS}
          event="why_card_open"
          className="bg-white pb-6 pt-14 sm:pt-20"
        />
      )}
      <AllInFullCare className="bg-white py-14 sm:py-20" />
      <VvipPackage />
      <MenuCards />
      <YoutubeVideos />
      <ReviewEventBanner />
      <QuoteBanner />
      {/* 예약 순서 → (못 정했으면) 상담 → 오시는 길. 카톡·전화 버튼은 상담 칸에만 둬요 */}
      <Reservation hideContact />
      <Consult />
      <Directions />
      {/* 제휴 숙소 더오딘펜션 소개 팝업 (한국어 첫 화면만 · A·B 번갈아) */}
      {locale === "ko" && <PartnerPopup />}
    </>
  );
}
