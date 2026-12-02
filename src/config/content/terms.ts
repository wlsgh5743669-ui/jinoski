// 이용약관·환불규정 — 전자결제(PG) 카드사 심사용 공개 문서 (2026-11-15)
// ※ 가격·환불 기준은 brand.md / 상담 지식(01_jinoski_basics.md)과 같아야 해요. 바뀌면 effectiveDate 와 함께 수정하세요.
import type { PrivacySection } from "@/config/content/privacy";

export type TermsContent = {
  title: string;
  intro: string;
  effectiveDate: string;
  sections: PrivacySection[];
  refundTitle: string;
  refundIntro: string;
  refundSections: PrivacySection[];
  footerTermsLink: string;
  footerRefundLink: string;
  businessNameLine: string;
};

const ko: TermsContent = {
  title: "이용약관",
  intro:
    "이 약관은 지노컴퍼니(브랜드명 '지노스키', 이하 '회사')가 jinoski.com과 메신저·전화로 제공하는 스키·스노보드 강습 및 촬영 서비스의 예약·결제·이용 조건을 정합니다.",
  effectiveDate: "시행일: 2026년 12월 2일",
  sections: [
    {
      title: "제1조 (사업자 정보)",
      body: [
        "상호: 지노컴퍼니 (브랜드명 지노스키 JinoSki) · 대표: 박진호",
        "사업장 주소: 제주특별자치도 서귀포시 말질로 279, 1층 · 강습 장소: 강원 홍천군 서면 한치골길 262 비발디파크 · 전화: 010-4047-7711",
        "사업자등록번호와 통신판매업 신고번호는 홈페이지 하단에 표시합니다.",
      ],
    },
    {
      title: "제2조 (서비스 내용)",
      body: [
        "비발디파크 스키장에서 진행하는 스키·스노보드 강습(1:1, 1:2, 1:3), 원데이·나이트 풀케어, 시즌 8회 패키지, 강습 중 사진·영상 촬영 및 인생사진(스냅) 촬영.",
        "강습료에 포함되지 않는 항목(리프트권, 외부강습 허가권(패찰), 장비·의류 렌탈, 식사 등)은 예약 전에 금액과 함께 안내합니다.",
        "서비스 제공 기간: 26/27 시즌 2026년 11월 27일 ~ 2027년 3월 1일. 예약할 때 정한 날짜·시간에 비발디파크에서 강습을 제공하며, 배송되는 상품은 없습니다.",
        "모든 강습은 회사가 직접 판매하고 회사 소속 강사가 진행합니다. 개인 강사와 고객을 이어 주는 중개 서비스가 아니며, 결제·환불의 책임은 회사에 있습니다.",
      ],
    },
    {
      title: "제3조 (예약과 계약 성립)",
      body: [
        "고객이 홈페이지 예약 화면, 메신저, 전화로 날짜·인원·종목·실력을 알려 주시면 회사가 강사 일정을 확인해 확정 안내를 드립니다.",
        "확정 안내 후 전액이 결제되면 계약이 성립합니다. 홈페이지 「온라인 예약·결제」에서 결제한 경우 결제 시점에 성립하며, 강사 배정이 어려우면 전액 환불합니다. 스마트스토어 등 판매 플랫폼에서 구매한 경우 해당 플랫폼의 결제 시점에 성립합니다.",
      ],
    },
    {
      title: "제4조 (요금과 결제)",
      body: [
        "요금은 홈페이지 요금 페이지에 표시된 금액(원화, 부가세 포함)을 기준으로 합니다.",
        "강습료는 강습 전에 전액 결제합니다. 강습 당일 따로 내는 강습료는 없습니다.",
        "결제 수단: 신용·체크카드, 간편결제, 계좌이체, 스마트스토어, PayPal(외국인 고객). 결제 화면에 표시된 금액과 실제 결제 금액은 같습니다.",
      ],
    },
    {
      title: "제5조 (취소·환불·일정 변경)",
      body: ["취소·환불과 일정 변경은 아래 「환불규정」을 따릅니다."],
    },
    {
      title: "제6조 (안전과 고객의 협조)",
      body: [
        "고객은 강습 전에 건강 상태, 부상 이력, 임신 여부 등 안전에 영향을 줄 수 있는 사항을 알려 주셔야 합니다.",
        "강습 중에는 강사의 안전 지시와 스키장 이용 규칙을 따라 주세요. 음주 상태이거나 안전 지시를 따르지 않으면 강습을 중단할 수 있으며, 이 경우 환불되지 않습니다.",
        "헬멧 등 보호 장비 착용을 권장합니다. 만 14세 미만 아동은 보호자가 예약하고 강습 시작·종료 시 인계해 주셔야 합니다.",
      ],
    },
    {
      title: "제7조 (책임)",
      body: [
        "회사 또는 강사의 고의·과실로 생긴 손해는 관련 법령에 따라 배상합니다.",
        "고객의 고의·과실, 안전 지시 불이행, 천재지변 또는 스키장 시설 운영으로 생긴 손해에 대해서는 관련 법령이 허용하는 범위에서 책임을 지지 않습니다.",
      ],
    },
    {
      title: "제8조 (사진·영상)",
      body: [
        "강습 중 촬영한 사진·영상은 고객에게 전달하는 용도로 사용합니다.",
        "홈페이지·SNS 홍보에는 고객(아동은 보호자)의 동의를 받은 경우에만 사용하며, 동의는 언제든 철회할 수 있습니다.",
      ],
    },
    {
      title: "제9조 (분쟁 해결)",
      body: [
        "서비스 이용과 관련한 문의·불만은 전화(010-4047-7711)나 카카오톡 채널로 접수하며, 회사는 신속히 처리합니다.",
        "분쟁이 생기면 대한민국 법을 따르고, 관할 법원은 민사소송법에 따릅니다.",
      ],
    },
  ],
  refundTitle: "환불규정",
  refundIntro: "강습·촬영 예약을 취소하거나 일정을 바꿀 때 아래 기준을 적용합니다. 기준일은 강습(촬영) 예정일입니다.",
  refundSections: [
    {
      title: "1. 취소·환불",
      body: [
        "강습 3일 전까지 취소: 결제 금액 100% 환불",
        "강습 1~2일 전 취소: 결제 금액 50% 환불",
        "강습 당일 취소 또는 노쇼: 환불 불가",
      ],
    },
    {
      title: "2. 일정 변경",
      body: [
        "강습 2일 전까지 시즌 안에서 1회 무료로 변경할 수 있습니다(강사 일정이 비어 있는 날). 시즌 8회 패키지는 3회까지 무료로 변경할 수 있습니다.",
      ],
    },
    {
      title: "3. 기상 악화·회사 사정",
      body: [
        "기상 악화 등으로 비발디파크 슬로프 운영이 중단되면 무료로 일정을 변경하거나 전액 환불해 드립니다.",
        "강사 부상 등 회사 사정으로 강습을 진행할 수 없으면 다른 일정으로 변경하거나 전액 환불해 드립니다.",
      ],
    },
    {
      title: "4. 환불 방법과 기간",
      body: [
        "카드·간편결제: 결제 취소로 환불하며, 카드사에 따라 영업일 기준 3~7일이 걸릴 수 있습니다.",
        "계좌이체: 환불 요청 확인 후 영업일 기준 3일 이내에 고객 명의 계좌로 송금합니다.",
        "PayPal: PayPal을 통해 결제한 통화로 환불합니다.",
        "스마트스토어 등 판매 플랫폼에서 구매한 경우 해당 플랫폼의 취소 절차로 진행합니다.",
      ],
    },
    {
      title: "5. 환불 문의",
      body: ["전화 010-4047-7711 또는 카카오톡 채널로 예약자 이름과 강습 날짜를 알려 주세요."],
    },
  ],
  footerTermsLink: "이용약관",
  footerRefundLink: "환불규정",
  businessNameLine: "상호 지노컴퍼니",
};

const en: TermsContent = {
  title: "Terms of Service",
  intro:
    "These terms set out the booking, payment and use conditions for the ski and snowboard lessons and photo services provided by Jino Company (brand name 'JinoSki') through jinoski.com, messengers and phone.",
  effectiveDate: "Effective: December 2, 2026",
  sections: [
    {
      title: "1. Business information",
      body: [
        "Company: Jino Company (지노컴퍼니), brand JinoSki · Owner: Jinho Park",
        "Registered address: 1F, 279 Maljil-ro, Seogwipo-si, Jeju-do, Korea · Lesson venue: Vivaldi Park, 262 Hanchigol-gil, Seo-myeon, Hongcheon-gun, Gangwon-do · Phone: +82-10-4047-7711",
      ],
    },
    {
      title: "2. Services",
      body: [
        "Private ski and snowboard lessons (1:1, 1:2, 1:3), Full Care day/night lessons, 8-session season packages, lesson photos and videos, and photo sessions at Vivaldi Park.",
        "Items not included in the lesson fee (lift ticket, lesson permit, equipment and clothing rental, meals) are explained with prices before booking.",
        "Service period: the 2026/27 season, November 27, 2026 to March 1, 2027. Lessons are delivered at Vivaldi Park on the date and time you book. Nothing is shipped.",
        "All lessons are sold directly by the company and taught by its own instructors. We are not a marketplace between freelance instructors and guests; the company is responsible for payment and refunds.",
      ],
    },
    {
      title: "3. Booking",
      body: [
        "Tell us your date, group size, sport and level. We check instructor availability and confirm. The contract is made when the full amount is paid after our confirmation. For online booking on this site, the contract is made at payment; if no instructor is available we refund in full.",
      ],
    },
    {
      title: "4. Prices and payment",
      body: [
        "Prices are those shown on the pricing page in Korean won (VAT included).",
        "Lessons are paid in full before the lesson. There is no lesson fee to pay on the day.",
        "Payment methods: credit/debit card, PayPal, bank transfer. The amount shown at checkout is the amount charged.",
      ],
    },
    {
      title: "5. Safety",
      body: [
        "Please tell us about health conditions, injuries or pregnancy before the lesson, and follow the instructor's safety instructions and resort rules. We may stop a lesson without refund if a guest is intoxicated or ignores safety instructions.",
        "Children under 14 must be booked by a parent or guardian.",
      ],
    },
    {
      title: "6. Liability",
      body: [
        "We compensate damage caused by our intent or negligence under Korean law. To the extent permitted by law, we are not liable for damage caused by the guest's own fault, failure to follow safety instructions, natural disasters or resort operations.",
      ],
    },
    {
      title: "7. Photos and videos",
      body: [
        "Lesson photos and videos are taken to send to you. We use them for promotion only with your (or a guardian's) consent, which you can withdraw at any time.",
      ],
    },
    {
      title: "8. Disputes",
      body: ["Contact us first at +82-10-4047-7711. These terms are governed by the laws of the Republic of Korea."],
    },
  ],
  refundTitle: "Refund Policy",
  refundIntro: "The following applies when you cancel or change a booking. Days are counted from the lesson date.",
  refundSections: [
    {
      title: "1. Cancellation",
      body: [
        "3 or more days before the lesson: 100% refund",
        "1–2 days before the lesson: 50% refund",
        "On the lesson day or no-show: no refund",
      ],
    },
    {
      title: "2. Date change",
      body: ["One free date change up to 2 days before the lesson, within the season and subject to instructor availability (season packages: up to 3 changes)."],
    },
    {
      title: "3. Weather or our side",
      body: [
        "If Vivaldi Park closes the slopes due to severe weather, you may reschedule free of charge or receive a full refund.",
        "If we cannot run the lesson for our own reasons (e.g. instructor injury), you may reschedule or receive a full refund.",
      ],
    },
    {
      title: "4. How refunds are paid",
      body: [
        "Card: the card payment is cancelled (3–7 business days depending on your card issuer). PayPal: refunded through PayPal. Bank transfer: sent to your account within 3 business days.",
      ],
    },
  ],
  footerTermsLink: "Terms of Service",
  footerRefundLink: "Refund Policy",
  businessNameLine: "Company Jino Company (지노컴퍼니)",
};

const zh: TermsContent = {
  title: "服务条款",
  intro:
    "本条款规定 Jino Company（지노컴퍼니，品牌名 JinoSki）通过 jinoski.com、即时通讯及电话提供的滑雪·单板教学及拍摄服务的预约、付款与使用条件。",
  effectiveDate: "生效日期：2026年12月2日",
  sections: [
    {
      title: "1. 经营者信息",
      body: [
        "商号：지노컴퍼니（Jino Company），品牌 JinoSki · 代表：朴镇浩",
        "经营地址：韩国济州特别自治道西归浦市 Maljil-ro 279, 1F · 上课地点：江原道洪川郡西面 Hanchigol-gil 262 Vivaldi Park · 电话：+82-10-4047-7711",
      ],
    },
    {
      title: "2. 服务内容",
      body: [
        "Vivaldi Park 滑雪场的滑雪·单板私教课程（1:1、1:2、1:3）、全天/夜间全程陪护课程、雪季8次套餐、课程照片与视频及拍摄服务。",
        "缆车票、教学许可证（挂牌）、装备及雪服租赁、餐饮等不含在课程费内，预约前会告知金额。",
        "服务提供期间：2026/27雪季，2026年11月27日至2027年3月1日。按预约的日期和时间在 Vivaldi Park 上课，无任何配送商品。",
        "所有课程由本公司直接销售，由本公司所属教练授课。本公司不是撮合个人教练与顾客的中介平台，付款与退款由本公司负责。",
      ],
    },
    {
      title: "3. 预约",
      body: ["请告知日期、人数、项目及水平，我们确认教练日程后通知您。确认后支付全额即成立合同。在本网站在线预约时，付款即成立合同；如无法安排教练则全额退款。"],
    },
    {
      title: "4. 价格与付款",
      body: [
        "价格以价格页面所示韩元金额为准（含增值税）。",
        "课程费须在上课前全额支付，上课当天无需再付课程费。",
        "付款方式：信用卡/借记卡、PayPal、银行转账。结算页面显示的金额即为实际扣款金额。",
      ],
    },
    {
      title: "5. 安全",
      body: [
        "请在上课前告知健康状况、伤病史或怀孕等情况，并遵守教练的安全指示及雪场规定。饮酒或不遵守安全指示时可中止课程且不予退款。",
        "未满14岁儿童须由监护人预约。",
      ],
    },
    {
      title: "6. 责任",
      body: [
        "因我方故意或过失造成的损害依韩国法律赔偿。在法律允许范围内，因顾客自身过失、不遵守安全指示、自然灾害或雪场运营造成的损害，我方不承担责任。",
      ],
    },
    {
      title: "7. 照片与视频",
      body: ["课程照片与视频用于发送给您。仅在取得您（或监护人）同意后用于宣传，可随时撤回同意。"],
    },
    {
      title: "8. 争议",
      body: ["请先联系 +82-10-4047-7711。本条款适用大韩民国法律。"],
    },
  ],
  refundTitle: "退款规定",
  refundIntro: "取消或变更预约时适用以下标准，以上课日期为准计算。",
  refundSections: [
    {
      title: "1. 取消",
      body: ["上课3天前取消：退款100%", "上课1~2天前取消：退款50%", "上课当天取消或未到：不予退款"],
    },
    {
      title: "2. 改期",
      body: ["上课2天前可在雪季内免费改期1次（视教练日程，雪季8次套餐最多3次）。"],
    },
    {
      title: "3. 天气或我方原因",
      body: [
        "因恶劣天气 Vivaldi Park 停止雪道运营时，可免费改期或全额退款。",
        "因教练受伤等我方原因无法上课时，可改期或全额退款。",
      ],
    },
    {
      title: "4. 退款方式",
      body: ["信用卡：取消刷卡（视发卡行需3~7个工作日）。PayPal：通过PayPal退款。银行转账：3个工作日内汇入您的账户。"],
    },
  ],
  footerTermsLink: "服务条款",
  footerRefundLink: "退款规定",
  businessNameLine: "商号 지노컴퍼니（Jino Company）",
};

const TERMS: Record<string, TermsContent> = { ko, en, zh };

export function getTerms(locale: string): TermsContent {
  return TERMS[locale] ?? ko;
}
