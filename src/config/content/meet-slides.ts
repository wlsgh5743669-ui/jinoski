// 「오시는 길」 칸에서 옆으로 넘기는 만나는 곳 사진 (대표 12-19 「이대로 넣어줘」)
// 사진 원본: 상담자료/홈페이지_안내카드/사진/ · 시안: 상담자료/홈페이지_만나는곳_넘기기_시안_2026-12-19/
// 번호 ①~④는 운영앱 arrive-guide MEET_SPOTS·vivaldi-meet.jpg와 같게 둘 것.

type Loc = "ko" | "en" | "zh";
type Text = Record<Loc, string>;

export type MeetSlide = {
  src: string;
  tag: Text;
  title: Text;
  body: Text;
  /** 1 = 기본 만나는 곳(금색), 2~4 = 다른 만나는 곳(남색) */
  spot?: 1 | 2 | 3 | 4;
  /** 세로 그림(지도) — 잘리지 않게 통째로 */
  tall?: boolean;
};

export const MEET_SLIDES: MeetSlide[] = [
  {
    src: "/images/meet/1-front.jpg",
    tag: { ko: "입구", en: "Entrance", zh: "入口" },
    title: {
      ko: "시계탑 아래 두 기둥 사이 입구",
      en: "Entrance between the two pillars under the clock tower",
      zh: "钟楼下方两根柱子之间的入口",
    },
    body: {
      ko: "노란 네모 칸으로 건물 안에 들어오세요.",
      en: "Walk into the building through the spot marked in yellow.",
      zh: "从黄色框标出的位置进入建筑。",
    },
  },
  {
    src: "/images/meet/2-goods.jpg",
    tag: { ko: "① 기본", en: "① Main", zh: "① 基本" },
    spot: 1,
    title: {
      ko: "들어오면 바로 Good & Goods 앞",
      en: "Right inside: in front of Good & Goods",
      zh: "进门即见 Good & Goods 店前",
    },
    body: {
      ko: "여기서 강사를 만나요. 회색 지노스키 자켓을 찾으세요.",
      en: "Meet your instructor here. Look for the grey JinoSki jacket.",
      zh: "在这里与教练见面，请找穿灰色 JinoSki 外套的教练。",
    },
  },
  {
    src: "/images/guide/vivaldi-meet.jpg",
    tag: { ko: "지도", en: "Map", zh: "地图" },
    tall: true,
    title: {
      ko: "강습별 만나는 곳 지도",
      en: "Meeting points by lesson",
      zh: "各课程集合地点地图",
    },
    body: {
      ko: "카톡에 ②·③·④번이 적혀 있으면 그곳으로 오세요.",
      en: "If your message says ②, ③ or ④, please go there instead.",
      zh: "如果消息中写的是 ②、③ 或 ④ 号，请前往该地点。",
    },
  },
  {
    src: "/images/meet/4-blues.jpg",
    tag: { ko: "②", en: "②", zh: "②" },
    spot: 2,
    title: { ko: "블루스 슬로프 앞 게이트", en: "Blues slope gate", zh: "Blues 雪道入口" },
    body: {
      ko: "건물 줄 맨 끝 분홍 건물 · 처음 타시는 분",
      en: "Pink building at the end of the row · first-timers",
      zh: "建筑群最末端的粉色建筑 · 初次滑雪者",
    },
  },
  {
    src: "/images/meet/5-school.jpg",
    tag: { ko: "③", en: "③", zh: "③" },
    spot: 3,
    title: { ko: "스키학교 앞", en: "In front of the Ski School", zh: "滑雪学校前" },
    body: {
      ko: "발라드·재즈 슬로프 · 3~4번 타 보신 분",
      en: "Ballade & Jazz slopes · skied 3–4 times before",
      zh: "Ballade·Jazz 雪道 · 滑过3~4次的人",
    },
  },
  {
    src: "/images/meet/6-escalator.jpg",
    tag: { ko: "④", en: "④", zh: "④" },
    spot: 4,
    title: { ko: "에스컬레이터 앞", en: "In front of the escalator", zh: "自动扶梯前" },
    body: {
      ko: "테크노 슬로프 · 리프트권·장비가 준비된 분",
      en: "Techno slope · lift pass and gear ready",
      zh: "Techno 雪道 · 已备好缆车票和装备的人",
    },
  },
];

export const meetSlideUi: Record<Loc, { prev: string; next: string; hint: string }> = {
  ko: { prev: "이전 사진", next: "다음 사진", hint: "사진을 옆으로 넘겨 보세요" },
  en: { prev: "Previous photo", next: "Next photo", hint: "Swipe to see the photos" },
  zh: { prev: "上一张", next: "下一张", hint: "左右滑动查看照片" },
};
