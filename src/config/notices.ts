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
    id: "vivaldi-closure-1208",
    date: "2026-12-08",
    pinned: true,
    title: {
      ko: "⛔ 비발디파크 스키장 임시 휴장 안내 (12/8~)",
      en: "⛔ Vivaldi Park slopes temporarily closed (from Dec 8)",
      zh: "⛔ 维瓦尔第公园滑雪场临时停运通知（12月8日起）",
    },
    body: {
      ko: "날씨 때문에 눈 상태를 유지하기 어려워 비발디파크가 12월 8일(화)부터 스키장·스노위랜드를 임시 휴장했어요. 다시 여는 날은 비발디파크가 추후 따로 알린다고 합니다.\n■ 지노스키 예약 손님은 ① 무료 날짜 변경 ② 전액 환불 중 편하신 쪽을 고르시면 돼요. 강습과 같이 결제하신 리프트권·장비 렌탈·패찰도 같은 방법으로 함께 처리해 드려요.\n■ 시즌 강습권 손님은 휴장일 강습 횟수가 줄지 않고 그대로 남아요.\n■ 꼭 확인해 주세요\n· 휴장 중에는 스키·보드를 탈 수 없으니 비발디파크로 출발하지 마세요.\n· 비발디파크에서 직접 사신 리프트권·렌탈·스노위랜드는 소노 예약센터(1588-4888)에 문의해 주세요.\n· 비발디파크 셔틀버스는 타는 날 전날 오후 4시 전에 취소해야 전액 환불돼요.\n· 숙소·교통편은 예약하신 곳에 문의해 주세요.\n· 스키장이 다시 열면 바로 알려 드릴게요.\n문의: 카카오톡 채널 「지노스키」 · 010-4047-7711",
      en: "Because of warm weather, Vivaldi Park cannot keep the snow in good condition, so the ski slopes and Snowyland are temporarily closed from Tuesday, Dec 8. Vivaldi Park will announce the reopening date later.\n■ JinoSki bookings: choose 1) a free date change or 2) a full refund. Lift tickets, rental and lesson tags paid together with your lesson are handled the same way.\n■ Season lesson passes: lessons on closed days are not deducted.\n■ Please note\n· Skiing is not possible during the closure. Please do not travel to Vivaldi Park for skiing.\n· Anything bought directly from Vivaldi Park (lift ticket, rental, Snowyland): Sono reservation center +82-1588-4888.\n· Vivaldi Park shuttle bus: cancel by 4 pm the day before for a full refund.\n· Hotels and transport: please contact where you booked.\n· We will tell you as soon as the slopes reopen.\nContact: WhatsApp · LINE · KakaoTalk · +82-10-4047-7711",
      zh: "由于天气偏暖，维瓦尔第公园无法维持雪道状态，从12月8日（周二）起滑雪场和 Snowyland 临时停运。重新开放的日期，维瓦尔第公园会另行通知。\n■ JinoSki 预约客人可选择 ① 免费改期 ② 全额退款。与课程一起支付的缆车票、装备租赁、课程挂牌也会一起处理。\n■ 雪季课程卡：停运日的课程次数不扣除，全部保留。\n■ 请注意\n· 停运期间无法滑雪，请不要为滑雪前往维瓦尔第公园。\n· 在维瓦尔第公园直接购买的缆车票、租赁、Snowyland，请联系 Sono 预约中心 +82-1588-4888。\n· 维瓦尔第公园班车需在乘车前一天下午4点前取消，才能全额退款。\n· 酒店和交通请联系您的预订处。\n· 雪场重新开放后我们会第一时间通知您。\n咨询：微信 jino7711 · WhatsApp · +82-10-4047-7711",
    },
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
