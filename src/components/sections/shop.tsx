"use client";

// 🛒 온라인 예약·결제 (/shop) — 정찰 상품을 고르고 날짜·시간을 정한 뒤 홈페이지에서 바로 카드 결제
// 대표 12-02 「upski.kr/shop 같은 것」「승인받아야해」「외국인들한테 결제 받아야 해」
// 토스페이먼츠 카드사 심사에서 보는 것을 한 화면에: 바로 살 수 있는 상품(사진·금액) · 수강 가능 기간 · 직접 판매 · 배송 없음 · 환불 규정 · 결제창
// 금액은 요금표(content.lessonPricing · fullCarePrograms)에서 계산 → 요금표와 늘 같아요 (강습료 + 패찰 = 팀 전체 금액)
// ⚠ 결제 승인(시크릿 키)은 서버(운영앱) 몫 — 여기서는 결제창까지만. 승인 서버가 붙기 전에는 시험 키로만.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Lock, MapPin, ShieldCheck, Store, Truck, Users, Wallet } from "lucide-react";
import { Container } from "@/components/shared/container";
import { KAKAO_CHAT_URL } from "@/components/shared/messenger-buttons";
import { SEASON_OPEN } from "@/config/lift-rental";
import { TOSS_CLIENT_KEY, TOSS_SDK, TOSS_TEST_MODE } from "@/config/toss";
import { getContent } from "@/config/site";
import { getTimeSlotLabel, getTimeSlotValues, type ProgramValue } from "@/lib/booking-options";
import { calculateBookingPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export const SEASON_CLOSE = "2027-03-01";
export const SHOP_ORDER_KEY = "jino_shop_order";

type Lang = "ko" | "en";
export type ProductKey = "2h" | "3h" | "4h" | "one-day" | "night";

export const PRODUCTS: { key: ProductKey; image: string }[] = [
  { key: "2h", image: "/images/lesson-intro.jpg" },
  { key: "3h", image: "/images/lesson-basic.jpg" },
  { key: "4h", image: "/images/lesson-advanced.jpg" },
  { key: "one-day", image: "/images/lesson-oneday.jpg" },
  { key: "night", image: "/images/lesson-intermediate.jpg" },
];

/** 시간 고르기 — 하루 예약 화면(/reserve)과 같은 시간표 데이터라 늘 같아요 */
export function shopTimes(key: ProductKey, lang: "ko" | "en"): string[] {
  const c = getContent(lang);
  return getTimeSlotValues(key as ProgramValue, c).map((v) => getTimeSlotLabel(key as ProgramValue, v, c));
}

export const SHOP_T = {
  ko: {
    infoTitle: "결제 전에 확인해 주세요",
    info: [
      { icon: "cal", h: "수강 가능 기간", b: "26/27 시즌 2026년 11월 27일 ~ 2027년 3월 1일. 이 기간 안에서 결제할 때 고른 날짜·시간에 강습을 받아요." },
      { icon: "store", h: "판매·강습 제공", b: "모든 강습은 지노스키(지노컴퍼니)가 직접 판매하고, 지노스키 소속 강사가 진행해요. 개인 강사와 손님을 이어 주는 중개 서비스가 아니에요. 결제·환불 책임도 지노스키에 있어요." },
      { icon: "pin", h: "강습 장소", b: "비발디파크 스키월드 (강원 홍천군 서면 한치골길 262). 배송되는 상품이 없는 현장 강습 서비스예요." },
      { icon: "users", h: "예약 확정", b: "결제 후 강사 일정을 확인해 카카오톡·문자로 연락드려요 (보통 당일). 강사 배정이 어려우면 전액 환불해 드려요." },
      { icon: "wallet", h: "금액 기준", b: "강사 1명이 맡는 팀 전체 금액이에요 (1:2 = 강사 1명에 2명). 패찰(강습 허가권)과 부가세가 포함된 실제 결제 금액이에요." },
      { icon: "truck", h: "따로 준비할 것", b: "리프트권·장비·의류 대여는 포함되지 않아요. 필요하면 견적 계산기나 카카오톡으로 알려 주세요. 여러 날·단체·시즌 강습도 견적으로 안내해요." },
    ],
    productsTitle: "강습 상품",
    productsNote: "모든 금액은 부가세 포함, 실제 결제 금액이에요.",
    names: { "2h": "2시간 레슨", "3h": "3시간 레슨", "4h": "4시간 레슨", "one-day": "원데이 풀케어", night: "나이트 풀케어" },
    descs: {
      "2h": "2시간 강습 · 패찰 1인 25,000원 포함 (리프트·장비 별도)",
      "3h": "3시간 강습 · 패찰 1인 35,000원 포함 (리프트·장비 별도)",
      "4h": "4시간 강습 · 패찰 1인 50,000원 포함 (리프트·장비 별도)",
      "one-day": "오전 3시간 30분 + 오후 3시간 30분 · 점심·패찰 포함 (리프트·장비 별도)",
      night: "오후 3시간 30분 + 야간 3시간 · 저녁·패찰 포함 (리프트·장비 별도)",
    },
    teamPrice: "팀 전체 금액 (패찰 포함)",
    breakdown: (fee: string, pass: string, n: number) => `강습료 ${fee} + 패찰 ${pass}×${n}`,
    pickThis: "이 강습 예약하기",
    formTitle: "예약 정보 입력 · 결제",
    formNote: "입력하신 정보는 예약 확인과 연락에만 사용해요.",
    privacy: "개인정보처리방침",
    fProduct: "강습 상품",
    fRatio: "인원 (강사 1명당)",
    ratio: (n: number) => `1:${n} (${n}명)`,
    fSport: "종목",
    ski: "스키",
    board: "스노보드",
    fDate: "강습 날짜",
    fTime: "강습 시간",
    fName: "예약자 이름",
    fPhone: "휴대폰 번호",
    fEmail: "이메일 (선택)",
    fNote: "요청사항 (선택: 나이, 실력 등)",
    namePh: "홍길동",
    phonePh: "010-1234-5678",
    emailPh: "name@example.com",
    agree1: "아래 ",
    agreeLink: "취소·환불 규정",
    agree2: "을 확인했고 동의합니다.",
    total: "결제 금액",
    pay: (w: string) => `${w} 결제하기`,
    loading: "결제 화면을 불러오는 중이에요…",
    test: "시험 결제 — 지금은 실제로 돈이 나가지 않아요. 예약은 카카오톡·문자로 확정해 드려요.",
    errName: "예약자 이름을 넣어 주세요.",
    errPhone: "휴대폰 번호를 정확히 넣어 주세요.",
    errDate: "강습 날짜를 골라 주세요 (2027년 3월 1일까지).",
    errAgree: "취소·환불 규정에 동의해 주세요.",
    refundTitle: "취소·환불 규정",
    refundNote: "강습일 기준으로 취소 시점에 따라 환불 비율이 달라져요. 환불은 결제하신 카드로 취소돼요.",
    refund: [
      ["강습 3일 전까지 취소", "100% 환불"],
      ["강습 1~2일 전 취소", "50% 환불"],
      ["강습 당일 취소 · 노쇼", "환불 불가"],
      ["강사 배정이 안 될 때 (지노스키 사정)", "100% 환불"],
      ["기상 악화로 슬로프 운영이 중단될 때", "무료 일정 변경 또는 100% 환불"],
    ],
    change: "일정 변경은 강습 2일 전까지 1회 무료예요 (강사 일정이 비는 날짜, 시즌 안).",
    termsLink: "이용약관·환불규정 전체 보기",
    deliveryTitle: "서비스 제공(배송) 안내",
    delivery: [
      "서비스 제공 기간(수강 가능 기간): 2026년 11월 27일 ~ 2027년 3월 1일 (26/27 시즌). 결제할 때 고른 날짜·시간에 1회 강습을 제공해요.",
      "배송되는 상품이 없어요. 예약한 날짜·시간에 비발디파크 스키장에서 강사가 직접 강습해요.",
      "결제 후 강사 일정을 확인해 만나는 곳과 시간을 카카오톡·문자로 안내해요.",
      "문의: 카카오톡 채널 「지노스키」 · 전화 010-4047-7711",
    ],
    safe: "결제는 토스페이먼츠(주)가 처리하며, 카드번호는 지노스키에 저장되지 않아요.",
    quote: "여러 날·가족·단체는 견적 계산기로",
    help: "결제가 안 되면 카카오톡으로 알려 주세요",
    won: (n: number) => `${n.toLocaleString("ko-KR")}원`,
    orderName: (name: string, ratio: string) => `지노스키 ${name} ${ratio}`,
  },
  en: {
    infoTitle: "Before you pay",
    info: [
      { icon: "cal", h: "Service period", b: "2026/27 season: November 27, 2026 – March 1, 2027. Your lesson takes place on the date and time you choose at checkout, within this period." },
      { icon: "store", h: "Sold and taught by JinoSki", b: "Every lesson is sold directly by JinoSki (Jino Company) and taught by JinoSki's own instructors. We are not a marketplace for freelance instructors. JinoSki is responsible for payment and refunds." },
      { icon: "pin", h: "Where", b: "Vivaldi Park Ski World (262 Hanchigol-gil, Seo-myeon, Hongcheon-gun, Gangwon-do, Korea). An on-site lesson service — nothing is shipped." },
      { icon: "users", h: "Confirmation", b: "After payment we check instructor availability and contact you by WhatsApp, email or phone (usually the same day). If no instructor is available, you get a full refund." },
      { icon: "wallet", h: "What the price covers", b: "The price is for the whole group taught by one instructor (1:2 = two people with one instructor). It includes the lesson permit and VAT — it is the amount charged." },
      { icon: "truck", h: "Not included", b: "Lift tickets, equipment and ski wear rental are not included. Add them with the quote calculator or message us. Multi-day trips and groups are also quoted separately." },
    ],
    productsTitle: "Lessons",
    productsNote: "All prices include VAT and are the amount you pay.",
    names: { "2h": "2-hour lesson", "3h": "3-hour lesson", "4h": "4-hour lesson", "one-day": "One Day Full Care", night: "Night Full Care" },
    descs: {
      "2h": "2-hour lesson · lesson permit ₩25,000 per person included (lift & rental extra)",
      "3h": "3-hour lesson · lesson permit ₩35,000 per person included (lift & rental extra)",
      "4h": "4-hour lesson · lesson permit ₩50,000 per person included (lift & rental extra)",
      "one-day": "3h30 morning + 3h30 afternoon · lunch & lesson permit included (lift & rental extra)",
      night: "3h30 afternoon + 3h night · dinner & lesson permit included (lift & rental extra)",
    },
    teamPrice: "Price for the whole group (permit included)",
    breakdown: (fee: string, pass: string, n: number) => `Lesson ${fee} + permit ${pass}×${n}`,
    pickThis: "Book this lesson",
    formTitle: "Booking details · payment",
    formNote: "We use your details only to confirm and contact you about this booking.",
    privacy: "Privacy policy",
    fProduct: "Lesson",
    fRatio: "Group size (per instructor)",
    ratio: (n: number) => `1:${n} (${n} ${n === 1 ? "person" : "people"})`,
    fSport: "Sport",
    ski: "Ski",
    board: "Snowboard",
    fDate: "Lesson date",
    fTime: "Lesson time",
    fName: "Name",
    fPhone: "Phone / WhatsApp",
    fEmail: "Email",
    fNote: "Requests (optional: ages, level…)",
    namePh: "Alex Kim",
    phonePh: "+65 9123 4567",
    emailPh: "name@example.com",
    agree1: "I have read and agree to the ",
    agreeLink: "cancellation & refund policy",
    agree2: " below.",
    total: "Total",
    pay: (w: string) => `Pay ${w}`,
    loading: "Loading the payment form…",
    test: "Test payment — nothing is charged right now. We confirm your booking by message.",
    errName: "Please enter your name.",
    errPhone: "Please enter a phone number or an email we can reach you on.",
    errDate: "Please choose a lesson date (up to March 1, 2027).",
    errAgree: "Please agree to the cancellation & refund policy.",
    refundTitle: "Cancellation & refund policy",
    refundNote: "The refund depends on how long before the lesson you cancel. Refunds go back to the card you paid with.",
    refund: [
      ["Cancel 3 or more days before", "100% refund"],
      ["Cancel 1–2 days before", "50% refund"],
      ["Same-day cancellation · no-show", "No refund"],
      ["No instructor available (our side)", "100% refund"],
      ["Slopes closed due to weather", "Free reschedule or 100% refund"],
    ],
    change: "One free date change up to 2 days before the lesson (to a date the instructor is free, within the season). For overseas cards, the refunded amount in your currency can differ slightly because of exchange rates.",
    termsLink: "Read the full terms & refund policy",
    deliveryTitle: "Service delivery",
    delivery: [
      "Service period: November 27, 2026 – March 1, 2027 (2026/27 season). One lesson is delivered on the date and time you choose at checkout.",
      "Nothing is shipped. Your instructor teaches you in person at Vivaldi Park on the booked date and time.",
      "After payment we confirm the instructor and send you the meeting point and time.",
      "Contact: WhatsApp / phone +82-10-4047-7711",
    ],
    safe: "Payments are processed by Toss Payments Co., Ltd. JinoSki never stores your card number.",
    quote: "Multi-day, family or group? Use the quote calculator",
    help: "Trouble paying? Message us",
    won: (n: number) => `₩${n.toLocaleString("en-US")}`,
    orderName: (name: string, ratio: string) => `JinoSki ${name} ${ratio}`,
  },
} as const;

const ICONS = { cal: CalendarDays, store: Store, pin: MapPin, users: Users, wallet: Wallet, truck: Truck };

declare global {
  interface Window {
    TossPayments?: any;
  }
}

function loadSdk(): Promise<any> {
  if (window.TossPayments) return Promise.resolve(window.TossPayments);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = TOSS_SDK;
    s.onload = () => resolve(window.TossPayments);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

const newOrderId = () => `JINO-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`.toUpperCase();

/** 한국 날짜 (YYYY-MM-DD) — 해외에서 열어도 한국 기준으로 지난 날짜를 막아요 */
const kstToday = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);

export function Shop({ locale }: { locale: string }) {
  const lang: Lang = locale === "ko" ? "ko" : "en";
  const t = SHOP_T[lang];
  // 금액·시간표는 한국어/영어 요금표에서 (중국어 화면도 영어 글로 보여 줘요)
  const content = useMemo(() => getContent(lang), [lang]);

  /** 상품 × 인원(1~3명) 금액 — 요금표에서 계산 */
  const prices = useMemo(() => {
    const out = {} as Record<ProductKey, { total: number; fee: number; pass: number }[]>;
    for (const p of PRODUCTS) {
      out[p.key] = [1, 2, 3].map((n) => {
        const fc = p.key === "one-day" || p.key === "night";
        const r = calculateBookingPrice({
          program: p.key as ProgramValue,
          groupSize: fc ? `${n}p` : `1:${n}`,
          liftPassPayment: "pay-together",
          content,
        });
        return { total: r.priceOnRequest ? 0 : r.totalPrice, fee: r.basePrice, pass: r.liftPassFeePerPerson };
      });
    }
    return out;
  }, [content]);
  const products = PRODUCTS.filter((p) => prices[p.key].every((x) => x.total > 0));

  const [pk, setPk] = useState<ProductKey>("2h");
  const [n, setN] = useState(1);
  const [sport, setSport] = useState<"ski" | "board">("ski");
  const [date, setDate] = useState("");
  const [timeIdx, setTimeIdx] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [agree, setAgree] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const widgets = useRef<any>(null);

  const product = products.find((p) => p.key === pk) ?? products[0];
  const amount = product ? prices[product.key][n - 1].total : 0;
  const times = product ? shopTimes(product.key, lang) : [];
  const time = times[Math.min(timeIdx, times.length - 1)] ?? "";
  const minDate = kstToday() > SEASON_OPEN ? kstToday() : SEASON_OPEN;

  function choose(key: ProductKey, scroll = false) {
    setPk(key);
    setTimeIdx(0);
    setErr("");
    if (scroll) document.getElementById("shop-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // 결제위젯: 처음 한 번 그리고, 금액이 바뀌면 setAmount 만
  useEffect(() => {
    if (!amount || widgets.current) return;
    let cancelled = false;
    (async () => {
      try {
        const TossPayments = await loadSdk();
        const w = TossPayments(TOSS_CLIENT_KEY).widgets({ customerKey: TossPayments.ANONYMOUS });
        await w.setAmount({ currency: "KRW", value: amount });
        await Promise.all([
          w.renderPaymentMethods({ selector: "#shop-toss-methods", variantKey: "DEFAULT" }),
          w.renderAgreement({ selector: "#shop-toss-agreement", variantKey: "AGREEMENT" }),
        ]);
        if (cancelled) return;
        widgets.current = w;
        setReady(true);
      } catch (e) {
        if (!cancelled) setErr(String((e as Error)?.message ?? e));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amount > 0]);
  useEffect(() => {
    if (widgets.current && amount) void widgets.current.setAmount({ currency: "KRW", value: amount });
  }, [amount]);

  async function pay() {
    if (!product || !widgets.current) return;
    const digits = phone.replace(/[^0-9]/g, "");
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!name.trim()) return setErr(t.errName);
    if (lang === "ko" ? digits.length < 9 : digits.length < 7 && !okEmail) return setErr(t.errPhone);
    if (!date || date < minDate || date > SEASON_CLOSE) return setErr(t.errDate);
    if (!agree) return setErr(t.errAgree);
    setErr("");
    setBusy(true);
    const orderId = newOrderId();
    const ratio = `1:${n}`;
    // 결제창에서 돌아온 뒤 완료 화면에서 예약 내용을 보여 주려고 이 기기에만 잠깐 적어 둬요
    try {
      sessionStorage.setItem(
        SHOP_ORDER_KEY,
        JSON.stringify({
          orderId, amount, product: product.key, people: n, timeIdx: Math.min(timeIdx, times.length - 1),
          sport, date, name: name.trim(), phone: phone.trim(), email: email.trim(), note: note.trim(), lang,
        })
      );
    } catch {
      // 저장이 막힌 브라우저여도 결제는 진행
    }
    try {
      const base = `${window.location.origin}/${locale}/shop`;
      // 위젯이 준비되기 전에 인원·상품을 바꾸면 위젯 금액이 처음 값에 머물 수 있어서, 결제 직전에 지금 금액으로 다시 맞춰요 (12-03 GPT 점검)
      await widgets.current.setAmount({ currency: "KRW", value: amount });
      await widgets.current.requestPayment({
        orderId,
        orderName: t.orderName(t.names[product.key], ratio),
        customerName: name.trim(),
        customerEmail: okEmail ? email.trim() : undefined,
        successUrl: `${base}/success/`,
        failUrl: `${base}/fail/`,
      });
    } catch (e) {
      // 손님이 결제창을 닫은 경우도 여기로 와요
      if ((e as { code?: string })?.code !== "USER_CANCEL") setErr(String((e as Error)?.message ?? e));
    } finally {
      setBusy(false);
    }
  }

  const field = "h-12 w-full rounded-xl border border-snow-300/70 bg-white px-4 text-[16px] text-ink-900 outline-none focus:border-brand-500";
  const label = "mb-1.5 block text-[13px] font-semibold text-snow-600";

  return (
    <section className="bg-ice-100 py-12 sm:py-16">
      <Container>
        <div className="mx-auto max-w-4xl">
          {/* 결제 전에 확인 */}
          <h2 className="text-[20px] font-bold text-ink-900">{t.infoTitle}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {t.info.map((x) => {
              const Icon = ICONS[x.icon as keyof typeof ICONS];
              return (
                <div key={x.h} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-snow-300/60">
                  <p className="flex items-center gap-2 text-[15px] font-bold text-ink-900">
                    <Icon size={17} className="text-brand-500" /> {x.h}
                  </p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-snow-700">{x.b}</p>
                </div>
              );
            })}
          </div>

          {/* 강습 상품 */}
          <h2 className="mt-12 text-[20px] font-bold text-ink-900">{t.productsTitle}</h2>
          <p className="mt-1 text-[13.5px] text-snow-600">{t.productsNote}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {products.map((p) => (
              <article key={p.key} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-snow-300/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={t.names[p.key]} className="h-44 w-full object-cover" loading="lazy" />
                <div className="p-5">
                  <h3 className="text-[18px] font-bold text-ink-900">{t.names[p.key]}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-snow-600">{t.descs[p.key]}</p>
                  <p className="mt-4 text-[12px] font-semibold text-snow-500">{t.teamPrice}</p>
                  <dl className="mt-1.5 divide-y divide-snow-300/50">
                    {prices[p.key].map((x, i) => (
                      <div key={i} className="flex items-baseline justify-between gap-3 py-2">
                        <dt className="text-[14px] font-semibold text-ink-900">1:{i + 1}</dt>
                        <dd className="text-right">
                          <span className="text-[16px] font-bold tabular-nums text-ink-900">{t.won(x.total)}</span>
                          {x.pass > 0 && (
                            <span className="block text-[11.5px] text-snow-500">{t.breakdown(t.won(x.fee), t.won(x.pass), i + 1)}</span>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <button
                    type="button"
                    onClick={() => choose(p.key, true)}
                    className="mt-4 h-12 w-full rounded-full bg-ink-900 text-[15px] font-bold text-white hover:bg-ink-800"
                  >
                    {t.pickThis}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* 예약 정보 · 결제 */}
          <div id="shop-form" className="mt-12 scroll-mt-28 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-snow-300/60 sm:p-7">
            <h2 className="text-[20px] font-bold text-ink-900">{t.formTitle}</h2>
            <p className="mt-1 text-[13px] text-snow-600">
              {t.formNote}{" "}
              <Link href={`/${locale}/privacy/`} className="font-semibold text-brand-600 underline underline-offset-2">
                {t.privacy}
              </Link>
            </p>

            {TOSS_TEST_MODE && (
              <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-[13px] font-semibold text-amber-800 ring-1 ring-amber-200">{t.test}</p>
            )}

            <div className="mt-5">
              <span className={label}>{t.fProduct}</span>
              <div className="flex flex-wrap gap-2">
                {products.map((p) => (
                  <button
                    key={p.key}
                    type="button"
                    aria-pressed={pk === p.key}
                    onClick={() => choose(p.key)}
                    className={cn(
                      "h-11 rounded-full px-4 text-[14px] font-semibold ring-1",
                      pk === p.key ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-ink-900 ring-snow-300"
                    )}
                  >
                    {t.names[p.key]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <span className={label}>{t.fRatio}</span>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={n === k}
                      onClick={() => setN(k)}
                      className={cn(
                        "h-12 rounded-xl text-[14px] font-semibold ring-1",
                        n === k ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-ink-900 ring-snow-300"
                      )}
                    >
                      {t.ratio(k)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className={label}>{t.fSport}</span>
                <div className="grid grid-cols-2 gap-2">
                  {(["ski", "board"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={sport === s}
                      onClick={() => setSport(s)}
                      className={cn(
                        "h-12 rounded-xl text-[14px] font-semibold ring-1",
                        sport === s ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-ink-900 ring-snow-300"
                      )}
                    >
                      {t[s]}
                    </button>
                  ))}
                </div>
              </div>
              <label>
                <span className={label}>{t.fDate}</span>
                <input type="date" className={field} value={date} min={minDate} max={SEASON_CLOSE} onChange={(e) => { setDate(e.target.value); setErr(""); }} />
              </label>
              <label>
                <span className={label}>{t.fTime}</span>
                <select className={field} value={Math.min(timeIdx, times.length - 1)} onChange={(e) => setTimeIdx(Number(e.target.value))}>
                  {times.map((x, i) => (
                    <option key={i} value={i}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className={label}>{t.fName}</span>
                <input type="text" className={field} value={name} placeholder={t.namePh} maxLength={40} onChange={(e) => { setName(e.target.value); setErr(""); }} />
              </label>
              <label>
                <span className={label}>{t.fPhone}</span>
                <input type="tel" className={field} value={phone} placeholder={t.phonePh} maxLength={24} onChange={(e) => { setPhone(e.target.value); setErr(""); }} />
              </label>
              <label>
                <span className={label}>{t.fEmail}</span>
                <input type="email" className={field} value={email} placeholder={t.emailPh} maxLength={80} onChange={(e) => { setEmail(e.target.value); setErr(""); }} />
              </label>
              <label>
                <span className={label}>{t.fNote}</span>
                <input type="text" className={field} value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
              </label>
            </div>

            {/* 결제 금액 */}
            <div className="mt-6 rounded-2xl bg-ice-200/70 p-4">
              <div className="flex items-center justify-between gap-3 text-[14px] text-snow-700">
                <span>
                  {product && t.names[product.key]} · 1:{n}
                </span>
                <span className="text-right">{time}</span>
              </div>
              <div className="mt-2 flex items-end justify-between border-t border-snow-300/60 pt-2">
                <span className="text-[14px] font-semibold text-ink-900">{t.total}</span>
                <span className="text-[26px] font-bold tabular-nums text-ink-900">{t.won(amount)}</span>
              </div>
            </div>

            {/* 토스 결제위젯이 이 두 칸에 그려져요 */}
            <div id="shop-toss-methods" className="mt-4 -mx-2" />
            <div id="shop-toss-agreement" className="-mx-2" />
            {!ready && !err && <p className="py-8 text-center text-[14px] text-snow-500">{t.loading}</p>}

            <label className="mt-3 flex items-start gap-2.5 text-[14px] text-ink-900">
              <input type="checkbox" className="mt-1 h-4 w-4" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErr(""); }} />
              <span>
                {t.agree1}
                <a href="#shop-refund" className="font-semibold text-brand-600 underline underline-offset-2">
                  {t.agreeLink}
                </a>
                {t.agree2}
              </span>
            </label>

            {err && <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-[13.5px] text-red-700">{err}</p>}

            <button
              type="button"
              onClick={pay}
              disabled={!ready || busy}
              className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand-500 text-[17px] font-bold text-white hover:bg-brand-600 disabled:opacity-50"
            >
              <Lock size={18} /> {t.pay(t.won(amount))}
            </button>
            {TOSS_TEST_MODE && <p className="mt-2 text-center text-[13px] font-semibold text-amber-800">{t.test}</p>}
            <p className="mt-3 flex items-start gap-2 text-[12.5px] leading-relaxed text-snow-500">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-brand-500" /> {t.safe}
            </p>
          </div>

          {/* 취소·환불 규정 */}
          <div id="shop-refund" className="mt-8 scroll-mt-28 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-snow-300/60 sm:p-7">
            <h2 className="text-[18px] font-bold text-ink-900">{t.refundTitle}</h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-snow-600">{t.refundNote}</p>
            <dl className="mt-3 divide-y divide-snow-300/50 text-[14px]">
              {t.refund.map(([a, b]) => (
                <div key={a} className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-ink-900">{a}</dt>
                  <dd className="shrink-0 text-right font-bold text-ink-900">{b}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-[13px] leading-relaxed text-snow-600">{t.change}</p>
            <Link href={`/${locale}/terms/`} className="mt-3 inline-block text-[13.5px] font-semibold text-brand-600 underline underline-offset-2">
              {t.termsLink}
            </Link>
          </div>

          {/* 서비스 제공(배송) 안내 */}
          <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-snow-300/60 sm:p-7">
            <h2 className="text-[18px] font-bold text-ink-900">{t.deliveryTitle}</h2>
            <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-[13.5px] leading-relaxed text-snow-700">
              {t.delivery.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-col items-center gap-2 text-[13.5px] font-semibold">
            <Link href={`/${locale}/quote/`} className="text-brand-600 underline underline-offset-4">
              {t.quote}
            </Link>
            <a href={KAKAO_CHAT_URL} target="_blank" rel="noopener noreferrer" className="text-snow-600 underline underline-offset-4">
              {t.help}
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
