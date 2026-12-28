// 📢 공지사항 — 새 글은 맨 위에 추가하면 돼요 (홈 띠에는 맨 위 「진행 중」 글이 보여요)
// endDate가 지나면 자동으로 「종료」 표시 + 홈 띠에서 빠져요.

type Tri = { ko: string; en: string; zh: string };
export type Notice = {
  id: string;
  date: string; // 올린 날 YYYY-MM-DD
  endDate?: string; // 이벤트 마감일 (없으면 계속 진행 중)
  pinned?: boolean;
  title: Tri;
  body: Tri;
  link?: { href: string; label: Tri };
};

export const NOTICES: Notice[] = [
  {
    id: "lesson-3h-times",
    date: "2026-12-29",
    title: {
      ko: "3시간 강습 시간이 바뀌었어요",
      en: "New times for 3-hour lessons",
      zh: "3小时课程时间调整",
    },
    body: {
      ko: "12월 13일부터 3시간 강습은 오전 09:30~12:30, 오후 14:00~17:00에 해요. 야간은 그대로 19:00~22:00이에요.\n2시간·4시간 강습과 풀케어 시간은 바뀌지 않았어요.",
      en: "Since December 13, 3-hour lessons run 09:30–12:30 (morning) and 14:00–17:00 (afternoon). The night lesson stays 19:00–22:00.\n2-hour, 4-hour and Full Care times are unchanged.",
      zh: "自12月13日起，3小时课程时间为上午 09:30~12:30、下午 14:00~17:00，夜间仍为 19:00~22:00。\n2小时、4小时课程及 Full Care 时间不变。",
    },
    link: { href: "/lessons", label: { ko: "강습 안내 보기", en: "See lessons", zh: "查看课程" } },
  },
  {
    id: "lift-ticket-2627",
    date: "2026-12-29",
    title: {
      ko: "처음 배우는 분도 리프트권이 필요해요",
      en: "Beginners need a lift ticket too",
      zh: "初学者也需要缆车票",
    },
    body: {
      ko: "입문 강습을 들어도 리프트권은 꼭 준비해 주세요.\n26/27 시즌 비발디파크에는 3시간권이 없어요. 하루 강습 1번이면 5시간권, 2번이나 풀케어면 7시간권으로 준비해요. 견적에서 리프트권·장비를 같이 계산해 볼 수 있어요.",
      en: "Please get a lift ticket even for a first-time beginner lesson.\nVivaldi Park has no 3-hour ticket this 26/27 season: one lesson a day goes with a 5-hour ticket, two lessons or Full Care with a 7-hour ticket. You can add lift tickets and rentals in the quote.",
      zh: "即使参加入门课程，也请准备缆车票。\n26/27雪季维瓦尔第公园没有3小时票：每天1节课配5小时票，2节课或 Full Care 配7小时票。可以在报价中一起计算缆车票和装备。",
    },
    link: { href: "/quote", label: { ko: "견적 내 보기", en: "Get a quote", zh: "获取报价" } },
  },
  {
    id: "junior-badge",
    date: "2026-10-25",
    title: {
      ko: "🎖️ 주니어 스키 기술등급 심사 시작",
      en: "🎖️ Junior Ski Badge Test now available",
      zh: "🎖️ 青少年滑雪技术等级考核开始",
    },
    body: {
      ko: "대한스키지도자연맹(KSIA) 공식 주니어 스키 기술등급 심사를 시작해요. 만 7~17세 스키 대상, 1~10등급이에요.\n2시간 동안 실력 확인과 연습 후 바로 심사하고, 합격하면 등급 뱃지와 인증서를 드려요. 연맹 응시료·발급료가 포함된 가격이에요.",
      en: "We now run the official KSIA Junior Ski Badge test for skiers aged 7–17 (levels 1–10).\nIn 2 hours we check the level, practice and test; children who pass receive a badge and certificate. Association test and issuing fees are included.",
      zh: "开始提供韩国滑雪指导者联盟（KSIA）官方青少年滑雪技术等级考核，对象为7~17周岁双板学员（1~10级）。\n2小时内确认水平、练习后直接考核，通过后颁发等级徽章和证书。费用已含联盟考试费及发证费。",
    },
    link: { href: "/junior", label: { ko: "자세히 보기", en: "Learn more", zh: "查看详情" } },
  },
  {
    id: "messengers",
    date: "2026-10-25",
    title: {
      ko: "해외 손님 WhatsApp · LINE · WeChat 상담 오픈",
      en: "Chat with us on WhatsApp · LINE · WeChat",
      zh: "开通 WhatsApp · LINE · 微信 咨询",
    },
    body: {
      ko: "영어·중국어 페이지에서 WhatsApp, LINE, WeChat(jino7711)으로 바로 상담할 수 있어요. 한국어 손님은 카카오톡 채널로 문의해 주세요.",
      en: "Message us directly on WhatsApp, LINE or WeChat (ID: jino7711) — tap the Contact button at the bottom right of any page.",
      zh: "现在可以通过 WhatsApp、LINE 或微信（微信号：jino7711）直接咨询，点击页面右下角的「咨询」按钮即可。",
    },
  },
];

/** 오늘(한국 시간) 기준 진행 중인지 */
export function isNoticeActive(n: Notice, now: Date = new Date()) {
  if (!n.endDate) return true;
  const kst = new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  return kst <= n.endDate;
}
