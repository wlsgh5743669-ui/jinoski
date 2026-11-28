// 견적 계산기(/ko/quote)용 비발디파크 리프트권·장비 렌탈 정가 (1인 1일, [평일, 주말])
// 비발디파크 매표소 「리프트/렌탈 요금」 안내판과 동일 (주중 / 주말·공휴일). 요금이 바뀌면 숫자만 바꿔주세요.
// 26/27 시즌(대표 11-28 매표소 안내판): 3시간권 없어짐 → 리프트 5·6·7시간 / 장비 6·7·8시간
// 지노스키 고객은 정가에서 DISCOUNT 만큼 할인 (헬멧·의류는 할인 제외)

export const LIFT_RENTAL_DISCOUNT = 0.3;

export type TicketHours = 5 | 6 | 7;

/**
 * 이번 시즌 고정 (대표 11-28 「이번 시즌 다 고정으로」): 하루 1번 강습(2·3·4시간) → 5시간권 · 하루 2번·풀케어 → 7시간권.
 * 손님이 시간권을 고르지 않아요. 6시간권은 가격표에만 남겨 둬요(요금 표에도 안 보임).
 */
export const TICKET_HOURS: TicketHours[] = [5, 7];

export const LIFT_PRICES: Record<TicketHours, { adult: [number, number]; child: [number, number] }> = {
  5: { adult: [75000, 91000], child: [68000, 82000] },
  6: { adult: [79000, 95000], child: [71000, 86000] },
  7: { adult: [83000, 99000], child: [75000, 89000] },
};

/** 리프트 시간권에 맞춘 장비 렌탈 (5시간권→6시간, 6시간권→7시간, 7시간권→8시간) */
export const RENTAL_PRICES: Record<TicketHours, { hours: number; adult: [number, number]; child: [number, number] }> = {
  5: { hours: 6, adult: [34000, 43000], child: [31000, 39000] },
  6: { hours: 7, adult: [36000, 45000], child: [32000, 40000] },
  7: { hours: 8, adult: [38000, 47000], child: [34000, 42000] },
};

/** 소인 기준: 13세 이하(초등학생, 한국 나이 · 3월 중학교 입학 예정자 포함) / 대인 14세 이상 — 소노 FAQ */
export const CHILD_LABEL = "어린이(13세 이하·초등)";

/** 헬멧 (할인 제외 · 하루): 기본 5,000 / 바이저 15,000 (대표 11-28 「그대로」) */
export const HELMET_NOTE = "헬멧은 할인 제외 (기본 5,000원 · 바이저 15,000원)";

/** 26/27 시즌 개장일 — 이 날 전은 예약·견적 달력에서 고를 수 없어요. 개장일이 바뀌면 여기만 고치면 돼요. */
export const SEASON_OPEN = "2026-11-27"; // 대표 11-26 「27일 날 비발디파크 오픈」
export const SEASON_OPEN_DATE = new Date(2026, 10, 27);

/**
 * 26/27 시즌 공휴일 — 이 날은 리프트·장비를 「주말·공휴일」 요금으로 계산해요.
 * 성탄절, 신정, 설 연휴(+대체공휴일), 삼일절. 날짜가 바뀌면 여기만 고치면 돼요.
 */
export const HOLIDAYS: string[] = [
  "2026-12-25", // 성탄절 (금)
  "2027-01-01", // 신정 (금)
  "2027-02-05", // 설 연휴 (금)
  "2027-02-06", // 설날 (토)
  "2027-02-07", // 설 연휴 (일)
  "2027-02-08", // 설 대체공휴일 (월)
  "2027-03-01", // 삼일절 (월)
];

/** 공휴일 이름 (달력 표시용) */
export const HOLIDAY_NAMES: Record<string, { ko: string; en: string; zh: string }> = {
  "2026-12-25": { ko: "성탄절", en: "Christmas", zh: "圣诞节" },
  "2027-01-01": { ko: "신정", en: "New Year", zh: "元旦" },
  "2027-02-05": { ko: "설 연휴", en: "Lunar NY", zh: "春节" },
  "2027-02-06": { ko: "설날", en: "Lunar NY", zh: "春节" },
  "2027-02-07": { ko: "설 연휴", en: "Lunar NY", zh: "春节" },
  "2027-02-08": { ko: "대체공휴일", en: "Holiday", zh: "补休" },
  "2027-03-01": { ko: "삼일절", en: "Holiday", zh: "节日" },
};

/** 토·일·공휴일 = 리프트·장비 주말 요금 (dateKey: YYYY-MM-DD) */
export function isWeekendRate(dateKey: string): boolean {
  if (!dateKey) return true;
  const [y, m, d] = dateKey.split("-").map(Number);
  const w = new Date(y, m - 1, d).getDay();
  return w === 0 || w === 6 || HOLIDAYS.includes(dateKey);
}
