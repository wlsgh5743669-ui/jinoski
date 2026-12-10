"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { trackEvent } from "@/components/shared/analytics";
import { cn } from "@/lib/utils";

/**
 * 홈 첫 화면 아래 「지노스키 소식」 접었다 펴는 띠 (대표 12-08 「우리도 배너 · 1번 2번 만들어줘」 — 셔틀버스 · 풀케어)
 * - 한국어 첫 화면만. 처음엔 한 줄로 접혀 있고 누르면 펼쳐져요. 휴대폰은 위아래로, PC는 두 칸 나란히.
 * - 셔틀: 상담자료/셔틀버스_2026-12-01/비발디파크_셔틀버스_정리.md (공식 사이트 12-01 확인) — 시간·요금 바뀌면 여기와 운영앱 shuttle-info.ts 같이.
 * - 풀케어: 요금·시간은 홈페이지 견적 표·레슨 안내 글 그대로 (1:1 55만 · 1:2 70만 · 1:3 90만 · 원데이 08:40 미팅 · 나이트 13:40 미팅).
 */
type Link = { label: string; href: string; dark?: boolean };
/** image가 있으면 펼쳤을 때 글 줄 대신 그림을 보여 줘요 (글 줄은 그림 설명 alt로) — 대표 12-10 풀케어 「이미지로 넣어줘」 · 원본 상담자료/풀케어_이미지_2026-12-10 */
type Fold = { key: string; icon: string; title: string; sub: string; lines: string[]; note?: string; image?: { src: string; w: number; h: number }; links: Link[] };

const FOLDS: Fold[] = [
  {
    key: "shuttle",
    icon: "🚌",
    title: "비발디파크 셔틀버스 안내",
    sub: "서울 편도 1만원 · 성수기 예약 12/10(목) 오픈",
    lines: [
      "운행 2026. 11. 27 ~ 2027. 3. 1",
      "편도 서울 대인 10,000원 · 소인 8,000원 (경기·인천 11,000원 · 9,000원)",
      "성수기 주간(12/25 ~ 2/7)과 1월 밤샘 셔틀은 12/10(목)부터 예약돼요",
      "예약·취소는 타는 날 전날 오후 4시까지 · 선착순이라 일찍 마감될 수 있어요",
      "비발디에서는 대형버스 주차장(오션월드와 스키&보드 메인센터 사이)에서 타고 내려요",
    ],
    note: "노선·시간은 바뀔 수 있어요. 예약 전에 공식 사이트에서 한 번 더 확인해 주세요.",
    links: [
      { label: "셔틀 예약하기", href: "https://vivabus.co.kr/sono/", dark: true },
      { label: "Foreigners", href: "https://vivabus.net/en/vivabus/" },
    ],
  },
  {
    key: "fullcare",
    icon: "⭐",
    title: "원데이·나이트 풀케어",
    sub: "하루 통째로 맡기세요 · 식사·사진·영상·패찰 포함",
    lines: [
      "원데이: 08:40 미팅 · 오전 09:00 ~ 12:30 + 오후 13:00 ~ 16:30",
      "나이트: 13:40 미팅 · 오후 14:00 ~ 17:30 + 야간 19:00 ~ 22:00",
      "1:1 55만원 · 1:2 70만원 (1인 35만) · 1:3 90만원 (1인 30만)",
      "식사·사진·영상·패찰 포함 · 공인 자격 강사가 하루 종일 옆에서",
    ],
    image: { src: "/images/guide/fullcare-guide.jpg", w: 1080, h: 2030 },
    links: [
      { label: "풀케어 예약하기", href: "/ko/reserve/?program=one-day", dark: true },
      { label: "요금 자세히", href: "/ko/pricing/" },
    ],
  },
];

function FoldStrip({ f }: { f: Fold }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-2xl border border-snow-300/80 bg-white">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (!open) trackEvent("home_fold_open", { fold: f.key });
          setOpen((o) => !o);
        }}
        className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left"
      >
        <span className="text-[20px] leading-none">{f.icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-bold text-ink-900">{f.title}</span>
          <span className="block text-[12.5px] text-snow-600">{f.sub}</span>
        </span>
        <ChevronDown size={18} className={cn("shrink-0 text-snow-500 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="border-t border-snow-200 px-3.5 pb-3.5 pt-3">
          {f.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={f.image.src}
              width={f.image.w}
              height={f.image.h}
              alt={`${f.title} — ${f.lines.join(" · ")}`}
              loading="lazy"
              className="mx-auto h-auto w-full max-w-[480px] rounded-xl"
            />
          ) : (
            <ul className="space-y-1.5">
              {f.lines.map((l) => (
                <li key={l} className="flex gap-1.5 text-[13px] leading-snug text-ink-700">
                  <span className="mt-[3px] text-brand-500">✓</span>
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          )}
          {f.note && <p className="mt-2 text-[12px] text-snow-500">{f.note}</p>}
          <div className="mt-3 flex gap-2">
            {f.links.map((k) => {
              const ext = k.href.startsWith("http");
              return (
                <a
                  key={k.href}
                  href={k.href}
                  {...(ext ? { target: "_blank", rel: "noopener" } : {})}
                  onClick={() => trackEvent("home_fold_click", { fold: f.key, link: k.label })}
                  className={cn(
                    "flex flex-1 items-center justify-center whitespace-nowrap rounded-xl py-2.5 text-[14px] font-bold",
                    k.dark ? "bg-ink-900 text-white" : "border border-snow-300/80 bg-white text-ink-800"
                  )}
                >
                  {k.label}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function HomeFolds() {
  return (
    <section className="bg-white px-4 pt-4 md:mx-auto md:max-w-[1400px] md:px-10 md:pt-6">
      <div className="grid gap-2.5 md:grid-cols-2 md:items-start md:gap-4">
        {FOLDS.map((f) => (
          <FoldStrip key={f.key} f={f} />
        ))}
      </div>
    </section>
  );
}
