"use client";

// 토스 결제창에서 돌아오는 화면 (/shop/success · /shop/fail)
// ⚠ 성공으로 돌아와도 아직 「결제 요청」 상태예요. 승인 서버(운영앱)가 시크릿 키로 승인해야 진짜 결제가 끝나요.
// 시험 키일 때: 돈은 안 나가고, 예약 내용은 「예약 문의」로 사장님께 보내요 (손님을 놓치지 않게).
import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { attributionText } from "@/components/shared/attribution";
import { KAKAO_CHAT_URL } from "@/components/shared/messenger-buttons";
import { SHOP_ORDER_KEY, SHOP_T, shopTimes, type ProductKey } from "@/components/sections/shop";
import { getContent } from "@/config/site";
import { TOSS_TEST_MODE } from "@/config/toss";
import { getGroupSizeLabel, getProgramLabel, getTimeSlotLabel, type GroupSizeValue, type ProgramValue } from "@/lib/booking-options";

const KAKAO_NOTIFY_URL =
  process.env.NEXT_PUBLIC_KAKAO_NOTIFY_URL || "https://jinoski-notify.wlsgh5743669.workers.dev";

type Saved = {
  orderId: string;
  amount: number;
  product: ProductKey;
  people: number;
  timeIdx: number;
  sport: "ski" | "board";
  date: string;
  name: string;
  phone: string;
  email: string;
  note: string;
  lang: "ko" | "en";
};

const T = {
  ko: {
    ok: "결제 요청이 들어왔어요",
    okSub: "강사 일정을 확인한 뒤 카카오톡·문자로 예약 확정을 알려 드려요 (보통 당일).",
    okTest: "지금은 시험 결제라 실제로 돈이 나가지 않았어요. 예약 내용은 지노스키에 전달됐고, 결제 방법은 확정 연락 때 안내해 드려요.",
    fail: "결제가 되지 않았어요",
    retry: "다시 결제하기",
    order: "주문번호",
    item: "강습",
    when: "날짜·시간",
    who: "예약자",
    amount: "금액",
    help: "카카오톡으로 문의하기",
    home: "온라인 예약·결제로 돌아가기",
  },
  en: {
    ok: "Payment request received",
    okSub: "We will check instructor availability and confirm your booking by message (usually the same day).",
    okTest: "This was a test payment, so nothing was charged. We received your booking details and will tell you how to pay when we confirm.",
    fail: "Payment did not go through",
    retry: "Try again",
    order: "Order",
    item: "Lesson",
    when: "Date & time",
    who: "Booked by",
    amount: "Amount",
    help: "Message us",
    home: "Back to online booking",
  },
} as const;

export function ShopResult({ locale, ok }: { locale: string; ok: boolean }) {
  const lang = locale === "ko" ? "ko" : "en";
  const t = T[lang];
  const st = SHOP_T[lang];
  const [q, setQ] = useState<URLSearchParams | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    let s: Saved | null = null;
    try {
      s = JSON.parse(sessionStorage.getItem(SHOP_ORDER_KEY) ?? "null") as Saved | null;
    } catch {
      s = null;
    }
    if (s && s.orderId !== query.get("orderId")) s = null;
    /* eslint-disable react-hooks/set-state-in-effect */
    setQ(query);
    setSaved(s);
    /* eslint-enable react-hooks/set-state-in-effect */

    // 시험 결제: 예약 내용을 「예약 문의」로 한 번만 보내요 (하루 예약 화면과 같은 모양)
    if (!(ok && TOSS_TEST_MODE && s)) return;
    const sentKey = `${SHOP_ORDER_KEY}_sent`;
    let already = false;
    try {
      already = sessionStorage.getItem(sentKey) === s.orderId;
    } catch {
      already = false;
    }
    if (already) return;
    const ko = getContent("ko");
    const fc = s.product === "one-day" || s.product === "night";
    const program = s.product as ProgramValue;
    void fetch(KAKAO_NOTIFY_URL, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        name: s.name,
        phone: [s.phone, s.email].filter(Boolean).join(" / "),
        date: s.date,
        program: getProgramLabel(program, ko),
        timeSlot: getTimeSlotLabel(program, fc ? "fixed" : String(s.timeIdx), ko),
        groupSize: getGroupSizeLabel((fc ? `${s.people}p` : `1:${s.people}`) as GroupSizeValue, ko),
        equipment: ko.equipmentLabels[s.sport === "board" ? "snowboard" : "ski"],
        level: "",
        total: `${s.amount.toLocaleString("ko-KR")}원`,
        // 운영앱 문의 목록·견적서 메모에 바로 보이는 칸 (OPS 12-02: note는 접힌 칸에만 보여요)
        request: [
          `🛒 온라인 결제 화면 · 시험 결제 — 돈 안 들어옴 · 주문번호 ${s.orderId}`,
          s.lang === "en" ? "🌐 영어 페이지 손님 (영어 답변)" : "",
          s.note,
        ]
          .filter(Boolean)
          .join(" / "),
        note: [`🛒 온라인 예약·결제 화면 · 시험 결제(돈 안 들어옴) · 주문번호 ${s.orderId}`, attributionText()].filter(Boolean).join(" / "),
      }),
    })
      // 운영앱이 받았을 때만 「보냄」으로 적어요 — 실패하면 새로고침 때 같은 주문번호로 다시 보내요 (12-03 GPT 점검)
      .then((r) => {
        if (r.ok) {
          try {
            sessionStorage.setItem(sentKey, s.orderId);
          } catch {}
        }
      })
      .catch(() => {});
  }, [ok]);

  const amount = Number(q?.get("amount") ?? saved?.amount ?? 0);
  const when = saved ? shopTimes(saved.product, lang)[saved.timeIdx] ?? "" : "";

  return (
    <section className="min-h-[70vh] bg-ice-100 pb-20 pt-40">
      <div className="mx-auto max-w-[520px] px-4 text-center">
        {ok ? <CheckCircle2 size={56} className="mx-auto text-brand-600" /> : <XCircle size={56} className="mx-auto text-red-500" />}
        <h1 className="mt-4 text-[24px] font-bold text-ink-900">{ok ? t.ok : t.fail}</h1>
        {ok && <p className="mt-2 text-[14.5px] leading-relaxed text-snow-700">{TOSS_TEST_MODE ? t.okTest : t.okSub}</p>}
        {!ok && q?.get("message") && <p className="mt-2 text-[14px] text-snow-600">{q.get("message")}</p>}

        {(q?.get("orderId") || saved) && (
          <dl className="mx-auto mt-6 space-y-2 rounded-2xl bg-white p-5 text-left text-[14px] shadow-sm ring-1 ring-snow-300/60">
            {saved && (
              <>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-snow-500">{t.item}</dt>
                  <dd className="text-right font-semibold text-ink-900">
                    {st.names[saved.product]} · 1:{saved.people}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-snow-500">{t.when}</dt>
                  <dd className="text-right font-semibold text-ink-900">
                    {saved.date} · {when}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-snow-500">{t.who}</dt>
                  <dd className="text-right font-semibold text-ink-900">{saved.name}</dd>
                </div>
              </>
            )}
            {amount > 0 && (
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-snow-500">{t.amount}</dt>
                <dd className="text-right font-bold text-ink-900">{st.won(amount)}</dd>
              </div>
            )}
            {q?.get("orderId") && (
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-snow-500">{t.order}</dt>
                <dd className="break-all text-right text-ink-900">{q.get("orderId")}</dd>
              </div>
            )}
          </dl>
        )}

        <Link
          href={`/${locale}/shop/`}
          className="mt-6 inline-flex h-12 w-full max-w-xs items-center justify-center rounded-full bg-ink-900 text-[15px] font-bold text-white"
        >
          {ok ? t.home : t.retry}
        </Link>
        <a
          href={KAKAO_CHAT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 block text-[13.5px] font-semibold text-brand-600 underline underline-offset-4"
        >
          {t.help}
        </a>
      </div>
    </section>
  );
}
