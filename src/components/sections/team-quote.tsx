"use client";

import { ConsentBox, marketingTag } from "@/components/shared/consent-box";
import { attributionText } from "@/components/shared/attribution";
import { SaveContact } from "@/components/shared/save-contact";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  ImageDown,
  Link2,
  MessageCircle,
  Minus,
  Plus,
  Send,
  X,
} from "lucide-react";
import { renderQuoteImage } from "@/lib/quote-image";
import { useStepHistory } from "@/lib/use-step-history";
import { useToday } from "@/lib/use-today";
import { useLocale } from "next-intl";
import { asQLocale, trDeep, trQuote, useQuoteTranslate, type QLocale } from "@/lib/quote-i18n";
import { HelmetGuideButton } from "@/components/shared/helmet-guide-button";
import { Container } from "@/components/shared/container";
import { trackEvent } from "@/components/shared/analytics";
import { useContent } from "@/lib/use-content";
import { cn } from "@/lib/utils";
import { DesignatedBanner, DesignatedPick, designatedName, designatedOf } from "@/components/sections/designated-pick";
import { HOLIDAYS, LIFT_PRICES, LIFT_RENTAL_DISCOUNT, RENTAL_PRICES, SEASON_OPEN_DATE, TICKET_HOURS, type TicketHours } from "@/config/lift-rental";

const KAKAO_NOTIFY_URL =
  process.env.NEXT_PUBLIC_KAKAO_NOTIFY_URL || "https://jinoski-notify.wlsgh5743669.workers.dev";

type Len = "2h" | "3h" | "4h" | "fc" | "nc";
const LEN_LABEL: Record<Len, string> = { "2h": "2시간", "3h": "3시간", "4h": "4시간", fc: "원데이 풀케어", nc: "나이트 풀케어" };
/** 시간제 수업 (풀케어 제외) */
const BASE_LENS: Len[] = ["2h", "3h", "4h"];
const isFC = (l?: Len) => l === "fc" || l === "nc";
/** 하루 1번일 때 고를 수 있는 시간대 / 2번이면 오전+오후 */
const TIMES: Record<Len, { label: string; time: string }[]> = {
  "2h": [
    { label: "1교시", time: "09:00~11:00" },
    { label: "2교시", time: "11:00~13:00" },
    { label: "3교시", time: "13:20~15:20" },
    { label: "4교시", time: "15:30~17:30" },
    { label: "5교시(야간)", time: "19:00~21:00" },
  ],
  "3h": [
    { label: "오전", time: "09:30~12:30" },
    { label: "오후", time: "14:00~17:00" },
    { label: "야간", time: "19:00~22:00" },
  ],
  "4h": [
    { label: "오전", time: "09:00~13:00" },
    { label: "오후", time: "13:20~17:20" },
    { label: "야간", time: "19:00~23:00" },
  ],
  // 원데이 풀케어: 08:40 미팅 · 오전 3시간 30분 + 점심 + 오후 3시간 30분
  fc: [
    { label: "오전", time: "09:00~12:30" },
    { label: "오후", time: "13:00~16:30" },
  ],
  // 나이트 풀케어 (대표 11-29 「2시부터 3시간반」「5시반까지」): 13:40 미팅 · 오후 3시간 30분 + 저녁·정설 + 야간 3시간
  nc: [
    { label: "오후", time: "14:00~17:30" },
    { label: "야간", time: "19:00~22:00" },
  ],
};
/** 하루 2번 추천 조합 — 2시간은 1+3교시 / 2+4교시, 3·4시간은 오전+오후 */
const TWICE: Record<Len, { label: string; idx: [number, number]; rec?: boolean }[]> = {
  "2h": [
    { label: "1+3교시", idx: [0, 2], rec: true },
    { label: "2+4교시", idx: [1, 3], rec: true },
    { label: "3+5교시", idx: [2, 4] },
    { label: "4+5교시", idx: [3, 4] },
  ],
  "3h": [
    { label: "오전+오후", idx: [0, 1], rec: true },
    { label: "오전+야간", idx: [0, 2] },
    { label: "오후+야간", idx: [1, 2] },
  ],
  "4h": [
    { label: "오전+오후", idx: [0, 1], rec: true },
    { label: "오전+야간", idx: [0, 2] },
    { label: "오후+야간", idx: [1, 2] },
  ],
  fc: [{ label: "원데이 풀케어", idx: [0, 1], rec: true }],
  nc: [{ label: "나이트 풀케어", idx: [0, 1] }],
};

const HELMET_PRICE = { basic: 5000, visor: 15000 };
/** 🧥 스키복 대여 (대표 12-02 「견적서 맨 마지막에 의류 몇 벌」): 1벌 하루 · 강습 1번 날 = 짧은 것, 2번·풀케어 날 = 긴 것 (운영앱 quote-wear와 같은 규칙·같은 금액) */
const WEAR_PRICE = { short: 20000, long: 35000 };
const WEAR_HOURS = { short: 6, long: 8 }; // 대표 12-11 「의류 6시간 8시간으로」 (장비 6·8시간과 맞춤)
/** 날짜별 수업: n = 0(안 함)·1번·2번, one = 1번일 때 교시, two = 2번일 때 추천 조합 */
type Plan = { n: 0 | 1 | 2; one: number; two: number; len?: Len };
type Extra = "none" | "lift" | "liftRental";
type Helmet = 0 | 1 | 2; // 0 없음 · 1 기본 · 2 바이저
/** 종목 · 실력 (스키와 보드는 반이 따로) */
type Sport = "ski" | "board";
type Level = 1 | 2 | 3;
type Person = { name: string; extra: Extra; helmet: Helmet; sport: Sport; level: Level };
const newPerson = (): Person => ({ name: "", extra: "none", helmet: 0, sport: "ski", level: 1 });
const SPORT_LABEL: Record<Sport, string> = { ski: "스키", board: "보드" };
const LEVEL_LABEL: Record<Level, string> = { 1: "초급", 2: "중급", 3: "상급" };
const EXTRA_CODE: Record<Extra, string> = { none: "n", lift: "l", liftRental: "r" };
const CODE_EXTRA: Record<string, Extra> = { n: "none", l: "lift", r: "liftRental" };
const EXTRA_LABEL: Record<Extra, string> = { none: "강습만", lift: "+ 리프트", liftRental: "+ 리프트·장비" };
const HELMET_LABEL: Record<Helmet, string> = { 0: "헬멧 있음", 1: "헬멧 5천", 2: "바이저 1.5만" };
const LEN_CODE: Record<Len, string> = { "2h": "a", "3h": "b", "4h": "c", fc: "d", nc: "e" };
const CODE_LEN: Record<string, Len> = { a: "2h", b: "3h", c: "4h", d: "fc", e: "nc" };
const DAY_NAMES = ["첫째", "둘째", "셋째", "넷째", "다섯째", "여섯째", "일곱째", "여덟째", "아홉째", "열째"];
const MAX_PEOPLE = 15;
const MAX_DAYS = 10;
const STEPS = ["언제 오세요?", "몇 명이 배우세요?", "수업은 어떻게 할까요?", "반은 어떻게 나눌까요?", "리프트·장비도 필요하세요?", "견적서"];

/** 강사 배정 희망 (특이사항) */
const TEACHER_PREFS = ["상관없음", "여자 선생님", "남자 선생님", "여자+남자 섞어서"] as const;
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const num = (s: string | undefined) => Number((s ?? "").replace(/[^0-9]/g, "")) || 0;
const roundUp100 = (n: number) => Math.ceil(n / 100) * 100;

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
function addDays(date: string, d: number) {
  const t = new Date(`${date}T00:00:00`);
  t.setDate(t.getDate() + d);
  return `${t.getMonth() + 1}/${t.getDate()}(${WEEK[t.getDay()]})`;
}
function dateAt(start: string, offset: number) {
  const t = new Date(`${start}T00:00:00`);
  t.setDate(t.getDate() + offset);
  return t;
}
const keyOf = (t: Date) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
/** 공휴일이면 주말 요금 (시즌 공휴일 목록은 config/lift-rental.ts) */
function isHoliday(start: string, offset: number) {
  return !!start && HOLIDAYS.includes(keyOf(dateAt(start, offset)));
}
function isWeekend(start: string, offset: number) {
  if (!start) return true; // 날짜 모르면 주말 요금으로 넉넉하게
  const t = dateAt(start, offset);
  return t.getDay() === 0 || t.getDay() === 6 || HOLIDAYS.includes(keyOf(t));
}

/** n명을 g개 반으로 고르게 (6명 3반 → 2+2+2) */
function even(n: number, g: number): number[] {
  const base = Math.floor(n / g);
  return Array.from({ length: g }, (_, i) => base + (i < n % g ? 1 : 0));
}
/** 강사 1명당 1~3명으로 나누는 모든 방법 */
function allSplits(n: number): number[][] {
  const out: number[][] = [];
  const walk = (left: number, max: number, acc: number[]) => {
    if (left === 0) return void out.push(acc);
    for (let k = Math.min(3, max, left); k >= 1; k--) walk(left - k, k, [...acc, k]);
  };
  walk(n, 3, []);
  return out.sort((a, b) => a.length - b.length);
}

export function TeamQuote() {
  const content = useContent();
  // 영어·중국어 페이지는 화면 글자만 번역 (사장님 카톡 알림은 한국어 그대로)
  const qloc = asQLocale(useLocale());
  useQuoteTranslate("quote-root", qloc);
  const { contact } = content;

  const prices = useMemo(() => {
    const table: Record<Len, number[]> = { "2h": [], "3h": [], "4h": [], fc: [], nc: [] };
    // 풀케어(패찰 포함 하루 금액) → 오전·오후 2번으로 나눠 계산
    for (const f of content.fullCarePrograms ?? []) {
      const key: Len | null = f.slug === "one-day" ? "fc" : f.slug === "night" ? "nc" : null;
      if (key) table[key] = f.rows.map((r) => num(r.price) / 2);
    }
    for (const g of content.lessonPricing) if (g.program in table) table[g.program as Len] = g.rows.map((r) => num(r.price));
    const pass: Record<Len, number> = { "2h": 0, "3h": 0, "4h": 0, fc: 0, nc: 0 };
    for (const p of content.liftPassPricing) if (p.program in pass) pass[p.program as Len] = num(p.price);
    return { table, pass };
  }, [content]);

  const [step, setStep] = useState(1);
  // 휴대폰 뒤로가기 → 이전 단계로
  useStepHistory(step, setStep, "quoteStep");
  const [startDate, setStartDate] = useState("");
  const [days, setDays] = useState(1);
  const [adults, setAdults] = useState(0);
  const [kids, setKids] = useState(0);
  const [len, setLen] = useState<Len>("2h");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [split, setSplit] = useState<number[]>([]);
  const [showAllSplits, setShowAllSplits] = useState(false);
  // 리프트·장비 (30% 할인) — 어른/어린이 각각 몇 명
  // 사람마다 이름·리프트·장비·헬멧 (앞 adults명은 어른, 나머지는 어린이)
  const [persons, setPersons] = useState<Person[]>([]);
  // 날짜별 리프트 시간권: undefined = 그날 수업에 맞춰 자동 추천, 0 = 그날은 안 씀
  const [dayTickets, setDayTickets] = useState<(TicketHours | 0 | undefined)[]>([]);
  /** 🧥 스키복 대여 벌 수 (0 = 안 빌림 · 사람 수까지) */
  const [wear, setWear] = useState(0);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  /** 손님이 정하는 비밀번호 — 나중에 「내 견적 확인」에서 답변 볼 때 사용 */
  const [pw, setPw] = useState("");
  const [teacherPref, setTeacherPref] = useState(0);
  // 🎯 지정 강사 id (강사 소개 「이 강사로 예약하기」 → ?ins=yunsang) · 대표 11-22
  const [ins, setIns] = useState("");
  const des = designatedOf(ins);
  /** 마지막으로 보낸 견적 링크 — 손님이 견적을 바꾸면 「수정본 다시 보내기」가 떠요 */
  const [sentLink, setSentLink] = useState("");
  /** 🛠 관리자 고치기: 운영 프로그램 「견적 화면 열기」로 들어오면 (서명 링크) 고친 견적을 원래 문의에 다시 저장할 수 있어요 (대표 11-12) */
  const [staffEdit, setStaffEdit] = useState<{ key: string; exp: number; sig: string } | null>(null);
  const [staffSave, setStaffSave] = useState<{ state: "" | "saving" | "saved" | "expired" | "failed"; link?: string; at?: string }>({ state: "" });
  /** 🖼 운영 프로그램 「견적서 모두 보기」(view=all)로 들어오면 견적서가 준비되는 대로 간단·자세히·사람별을 한 번에 띄워요 */
  const [autoView, setAutoView] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [copied, setCopied] = useState<"" | "text" | "link">("");
  const [imgState, setImgState] = useState(""); // "simple:making" · "detail:done" · "part:done" …
  /** 👥 부분 견적서: 고른 사람 번호 (null = 닫힘) */
  const [partOpen, setPartOpen] = useState(false);
  const [partPick, setPartPick] = useState<number[]>([]);
  /** 👀 부분 견적서 보기: 사람별로 한 장씩(또는 고른 사람 한 장) 화면에 띄워요 (대표 11-12) */
  const [partView, setPartView] = useState<{ title: string; amount: string; url: string; file: File }[] | null>(null);
  /** ✏️ 견적서에서 「고치기」로 들어온 단계 — 고친 뒤 견적서로 바로 돌아가는 버튼을 보여줘요 */
  const [editFrom6, setEditFrom6] = useState(false);
  const [showTotal, setShowTotal] = useState(false);
  const [totalTab, setTotalTab] = useState(0); // 0 = 전체, 1 = 1일차 …

  const people = adults + kids;

  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("ins") ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (designatedOf(v)) setIns(v);
  }, []);

  // 링크로 받은 견적 → 바로 견적서 화면 (?sd=2026-12-26&d=3&a=2&k=4&l=2h&n=2&g=3-3&lr=0-2&lo=0-0&h=2-0&tk=7)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (!q.get("a") && !q.get("k")) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    const pair = (v: string | null) => (v ?? "0-0").split("-").map((x) => Math.max(0, Math.min(MAX_PEOPLE, Number(x) || 0)));
    const int = (v: string | null) => Math.max(0, Math.floor(Number(v)) || 0);
    const a = Math.min(MAX_PEOPLE, int(q.get("a")));
    const k = Math.min(MAX_PEOPLE - a, int(q.get("k")));
    setAdults(a);
    setKids(k);
    const sd = q.get("sd");
    if (sd && /^\d{4}-\d{2}-\d{2}$/.test(sd) && !isNaN(Date.parse(sd)) && new Date(sd).toISOString().slice(0, 10) === sd) setStartDate(sd);
    const tp = Number(q.get("tp"));
    if (tp > 0 && tp < TEACHER_PREFS.length) setTeacherPref(tp);
    const d = int(q.get("d"));
    if (d >= 1 && d <= MAX_DAYS) setDays(d);
    const l = q.get("l") as Len;
    if (l in TIMES) setLen(l);
    // 날짜별 수업 dp=12-20-10 (1번·3교시 / 2번·1+3교시 / 1번·1교시) — 예전 링크(n·ti·tw)도 읽어요
    const dp = q.get("dp");
    if (dp && /^[0-2]\d?[a-e]?(-[0-2]\d?[a-e]?)*$/.test(dp)) {
      setPlans(
        dp.split("-").map((c) => {
          const len = CODE_LEN[c[c.length - 1]];
          // 풀케어는 하루 2타임만 있어요 — 손으로 고친 링크(1번·풀케어)도 2타임으로 읽어서 화면 합계와 운영앱 금액표가 같게 (12-03 GPT 점검)
          if (len && isFC(len) && c[0] !== "0") return { n: 2 as const, one: 0, two: 0, len };
          return {
            n: Number(c[0]) as 0 | 1 | 2,
            one: c[0] === "1" ? Number(c[1] ?? 0) : 0,
            two: c[0] === "2" ? Number(c[1] ?? 0) : 0,
            len,
          };
        })
      );
    } else {
      const n0 = Number(q.get("n"));
      // 예전 링크도 풀케어는 하루 2타임으로 (n=1이면 반값으로 나오던 것 · 12-22 점검)
      const n = n0 === 1 && l in TIMES && isFC(l) ? 2 : n0;
      if (n === 1 || n === 2)
        setPlans(Array.from({ length: d || 1 }, () => ({ n, one: n0 === n ? Number(q.get("ti")) || 0 : 0, two: Number(q.get("tw")) || 0 })));
    }
    const g = (q.get("g") ?? "").split("-").map(Number);
    setSplit(g.every((x) => x >= 1 && x <= 3) && g.reduce((s, x) => s + x, 0) === a + k ? g : even(a + k, Math.ceil((a + k) / 3)));
    // 사람별 pp=n0:민준.r1.l0 (리프트 n/l/r · 헬멧 0/1/2 · 이름) — 예전 링크(lr·lo·h 인원)도 읽어요
    const pp = q.get("pp");
    if (pp) {
      setPersons(
        pp
          .split(".")
          .slice(0, a + k)
          .map((c) => ({
            extra: CODE_EXTRA[c[0]] ?? "none",
            helmet: (Number(c[1]) || 0) as Helmet,
            name: c.includes(":") ? c.slice(c.indexOf(":") + 1, c.indexOf(":") + 11) : "",
            sport: (c[2] === "b" ? "board" : "ski") as Sport,
            level: (["1", "2", "3"].includes(c[3]) ? Number(c[3]) : 1) as Level,
          }))
      );
    } else {
      const [lra, lrk] = pair(q.get("lr"));
      const [loa, lok] = pair(q.get("lo"));
      const [hb, hv] = pair(q.get("h"));
      const list: Person[] = Array.from({ length: a + k }, (_, i) => {
        const child = i >= a;
        const j = child ? i - a : i;
        const lrN = child ? lrk : lra;
        const loN = child ? lok : loa;
        return { name: "", extra: j < lrN ? "liftRental" : j < lrN + loN ? "lift" : "none", helmet: (i < hb ? 1 : i < hb + hv ? 2 : 0) as Helmet, sport: "ski", level: 1 };
      });
      setPersons(list);
    }
    // 날짜별 리프트 dt=a-a-0 (a 자동 · 0 안 씀) — 이번 시즌은 시간권 고정이라 예전 링크의 3·5·6·7(·tk)은 모두 자동으로 읽어요
    const dt = q.get("dt");
    if (dt) setDayTickets(dt.split("-").map((x) => (x === "0" ? 0 : undefined)));
    // 🧥 스키복 w=2 (벌 수)
    setWear(Math.min(a + k, int(q.get("w"))));
    if (q.get("view") === "all" && a + k > 0) setAutoView(true);
    // 🛠 관리자 고치기 서명 (ik 문의 키 · ie 만료 · is 서명) — 읽고 나면 주소창에서 지워요 (이 주소를 손님에게 보내도 안 따라가게)
    const ik = q.get("ik"), ie = Number(q.get("ie")), is = q.get("is");
    let cleanUrl = "";
    if (ik && ik.startsWith("q:") && ie > 0 && is && /^[0-9a-f]{40}$/.test(is)) {
      setStaffEdit({ key: ik, exp: ie, sig: is });
      q.delete("ik"); q.delete("ie"); q.delete("is");
      cleanUrl = `${window.location.pathname}?${q.toString()}`;
    }
    if (a + k > 0) {
      // ↩ 링크로 연 견적서에서 「뒤로」 → 맨 처음이 아니라 바로 앞 단계(리프트·장비)로 · 고친 뒤 견적서로 바로 (대표 11-11)
      window.history.replaceState({ ...(window.history.state ?? {}), quoteStep: 5 }, "", cleanUrl || undefined);
      setEditFrom6(true);
    }
    setStep(a + k > 0 ? 6 : 2);
    // 링크로 들어오면 소개 화면을 건너뛰고 견적서로 바로 이동
    setTimeout(() => {
      const el = document.getElementById("quote-top");
      if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "auto" });
    }, 300);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // ── 계산 ─────────────────────────────
  /** 그날 기본값: 도착일(첫날)은 오후 교시, 나머지는 오전 · 수업 시간은 기본(len) */
  const defaultPlan = (i: number, l: Len = len): Plan => ({ n: 0, one: days > 1 && i === 0 ? (l === "2h" ? 2 : 1) : 0, two: 0, len: l });
  const dayPlans: Plan[] = [];
  for (let i = 0; i < days; i++) {
    const prevLen = dayPlans[i - 1]?.len ?? len;
    const p = plans[i] ?? defaultPlan(i, prevLen);
    const l0 = p.len ?? prevLen;
    // 4시간 수업은 하루 1번만 (2번이면 2시간 2번으로 — 2+2를 4+4로 잘못 고르는 손님이 많아서)
    dayPlans.push(p.n === 2 && l0 === "4h" ? { ...p, len: "2h", two: 0 } : { ...p, len: l0 });
  }
  const planIdx = (p: Plan) => {
    const l = p.len ?? len;
    return p.n === 2 ? [...TWICE[l][Math.min(p.two, TWICE[l].length - 1)].idx] : p.n === 1 ? [Math.min(p.one, TIMES[l].length - 1)] : [];
  };
  const schedule = dayPlans.map((p, i) => {
    const idx = planIdx(p);
    const l = p.len ?? len;
    return { day: i + 1, tag: "", len: l, idx, slots: idx.map((j) => TIMES[l][j]).filter(Boolean) };
  });
  const usedLens = [...new Set(schedule.filter((d) => d.slots.length).map((d) => d.len))];
  const lenText = usedLens.length === 1 ? LEN_LABEL[usedLens[0]] : usedLens.length ? usedLens.map((l) => LEN_LABEL[l]).join("·") : LEN_LABEL[len];
  const dayLine = (d: { len: Len; slots: { label: string }[] }) =>
    d.slots.length ? `${LEN_LABEL[d.len]} ${d.slots.map((x) => x.label).join("+")}` : "수업 없음";
  function setPlan(i: number, patch: Partial<Plan>) {
    setPlans(() => dayPlans.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  }
  function setAllDays(n: 1 | 2) {
    setPlans(() => dayPlans.map((p) => (n === 1 && isFC(p.len) ? { ...p, n, len: "2h", two: 0 } : { ...p, n })));
  }
  const maxPerDay = Math.max(0, ...schedule.map((d) => d.slots.length));
  const sameN = dayPlans.every((p) => p.n === dayPlans[0]?.n);
  const dayText = sameN && dayPlans[0]?.n ? `하루 ${dayPlans[0].n}번` : "날짜별 일정";
  const sessions = schedule.reduce((a, d) => a + d.slots.length, 0);
  /** 풀케어 날은 「수업 2회」 대신 「주간」「나이트」 (대표 11-25) */
  const sessionText = (() => {
    const on = schedule.filter((d) => d.slots.length);
    const fcDays = on.filter((d) => d.len === "fc").length;
    const ncDays = on.filter((d) => d.len === "nc").length;
    if (!fcDays && !ncDays) return `수업 ${sessions}회`;
    const rest = on.filter((d) => !isFC(d.len)).reduce((a, d) => a + d.slots.length, 0);
    return [
      fcDays ? `주간${fcDays > 1 ? ` ${fcDays}일` : ""}` : "",
      ncDays ? `나이트${ncDays > 1 ? ` ${ncDays}일` : ""}` : "",
      rest ? `수업 ${rest}회` : "",
    ].filter(Boolean).join(" + ");
  })();
  void maxPerDay;
  /** 그날 수업에 맞춘 리프트 (이번 시즌 고정 · 대표 11-28): 2번·풀케어 → 7시간, 1번(2·3·4시간) → 5시간, 수업 없는 날 → 안 씀 */
  const autoTicket = (i: number): TicketHours | 0 => {
    const n = schedule[i]?.slots.length ?? 0;
    return n >= 2 ? 7 : n === 1 ? (isFC(schedule[i].len) ? 7 : 5) : 0;
  };
  const ticketOf = (i: number): TicketHours | 0 => dayTickets[i] ?? autoTicket(i);
  /** 그날(주중/주말) 1인 할인가 */
  const dayRate = (i: number, t: TicketHours, child: boolean, withRental: boolean) => {
    const w = isWeekend(startDate, i) ? 1 : 0;
    const who = child ? "child" : "adult";
    return roundUp100((LIFT_PRICES[t][who][w] + (withRental ? RENTAL_PRICES[t][who][w] : 0)) * (1 - LIFT_RENTAL_DISCOUNT));
  };
  const RENTAL_H: Record<TicketHours, number> = { 5: 6, 6: 7, 7: 8 };
  const ticketText = (t: TicketHours | 0) => (t ? `리프트 ${t}시간` : "안 씀");
  function setDayTicket(i: number, t: 0 | undefined) {
    setDayTickets(() => Array.from({ length: days }, (_, j) => (j === i ? t : dayTickets[j])));
  }
  const lessonDays = schedule.filter((d) => d.slots.length > 0).length;

  /** 반(강사 1명) 1회 비용 = 레슨료 + 패찰 × 인원 */
  const groupCost = (size: number, l: Len = len) => (prices.table[l][size - 1] ?? 0) + prices.pass[l] * size;
  /** 반 하나의 전체 강습료 (날짜마다 수업 시간이 달라도 합산) */
  const groupTotal = (size: number) => schedule.reduce((a, d) => a + groupCost(size, d.len) * d.slots.length, 0);
  // 스키·보드는 같은 반에서 못 배워요 → 스키 반들 먼저, 보드 반들 나중에
  const sportOf = (i: number) => (persons[i] ?? newPerson()).sport ?? "ski";
  const skiN = Array.from({ length: people }, (_, i) => i).filter((i) => sportOf(i) === "ski").length;
  const boardN = people - skiN;
  const bySport = (f: (n: number) => number[]) => [...(skiN ? f(skiN) : []), ...(boardN ? f(boardN) : [])];
  const splitCheapest = people ? bySport((n) => even(n, Math.ceil(n / 3))) : [];
  const splitSmall = people ? bySport((n) => even(n, Math.ceil(n / 2))) : [];
  const splitPrivate = people ? Array(people).fill(1) : [];
  /** 반 경계가 스키/보드 사이에 딱 맞아야 해요 */
  const splitOk = (sp: number[]) => {
    if (sp.reduce((a, b) => a + b, 0) !== people) return false;
    if (!skiN || !boardN) return true;
    let acc = 0;
    for (const g of sp) {
      acc += g;
      if (acc === skiN) return true;
      if (acc > skiN) return false;
    }
    return false;
  };
  const usedSplit = split.length && splitOk(split) ? split : splitCheapest;
  const splitChoices = (
    skiN && boardN ? allSplits(skiN).flatMap((a) => allSplits(boardN).map((b) => [...a, ...b])).sort((x, y) => x.length - y.length) : allSplits(people)
  ).slice(0, 40);

  const groups = usedSplit.map((size, i) => ({
    no: i + 1,
    size,
    perSession: groupCost(size),
    lessonPP: Math.round(groupTotal(size) / size / 100) * 100,
  }));
  const lessonTotal = groups.reduce((a, g) => a + g.lessonPP * g.size, 0);
  const lessonAvgPP = people ? Math.round(lessonTotal / people / 100) * 100 : 0;
  // 풀케어는 오전·오후 2번으로 나눠 계산하지만 손님께는 하루 금액으로 보여 줘요 (대표 11-24 「1:1 풀케어는 나누는 금액 ;;」)
  const allFC = lessonDays > 0 && schedule.every((d) => !d.slots.length || isFC(d.len));
  const perUnitN = allFC ? lessonDays : sessions;
  const perLabel = allFC ? "1인 하루" : "1인 1회";
  const perHead1 = people && perUnitN ? Math.round(lessonTotal / people / perUnitN / 1000) * 1000 : 0;

  /** 1인 리프트(·장비): 날짜마다 평일/주말 정가 → 30% 할인 (날짜별로 따로 계산해서 1일·2일·3일 금액도 보여줘요) */
  const extraPP = (child: boolean, withRental: boolean) => {
    const who = child ? "child" : "adult";
    const perDayList = Array.from({ length: days }, (_, d) => {
      const t = ticketOf(d);
      if (!t) return { regular: 0, sale: 0 };
      const w = isWeekend(startDate, d) ? 1 : 0;
      // 리프트 5시간 → 장비 6시간, 6시간 → 7시간, 7시간 → 8시간
      const regular = LIFT_PRICES[t][who][w] + (withRental ? RENTAL_PRICES[t][who][w] : 0);
      return { regular, sale: roundUp100(regular * (1 - LIFT_RENTAL_DISCOUNT)) };
    });
    return {
      perDayList,
      regular: perDayList.reduce((a, x) => a + x.regular, 0),
      sale: perDayList.reduce((a, x) => a + x.sale, 0),
    };
  };
  const roster: (Person & { child: boolean; index: number })[] = Array.from({ length: people }, (_, i) => ({
    ...(persons[i] ?? newPerson()),
    child: i >= adults,
    index: i,
  }));
  /** 이름 기본값: 어른 1, 어른 2 … / 아이 1, 아이 2 … (어른·아이 리프트 요금이 달라서 구분) */
  const defLabel = (i: number) => (i >= adults ? `아이 ${i - adults + 1}` : `어른 ${i + 1}`);
  /** 종목·실력 요약: 스키 초급 2명 · 보드 중급 1명 */
  const sportSummary = (["ski", "board"] as Sport[])
    .flatMap((sp) =>
      ([1, 2, 3] as Level[]).map((lv) => {
        const n = roster.filter((x) => x.sport === sp && x.level === lv).length;
        return n ? `${SPORT_LABEL[sp]} ${LEVEL_LABEL[lv]} ${n}명` : "";
      })
    )
    .filter(Boolean)
    .join(" · ");
  const countOf = (child: boolean, extra: Extra) => roster.filter((x) => x.child === child && x.extra === extra).length;
  const lr = { a: countOf(false, "liftRental"), k: countOf(true, "liftRental") };
  const lo = { a: countOf(false, "lift"), k: countOf(true, "lift") };
  const helmet = { basic: roster.filter((x) => x.helmet === 1).length, visor: roster.filter((x) => x.helmet === 2).length };
  const extras = [
    { key: "lr-a", label: "어른 · 리프트+장비", count: lr.a, ...extraPP(false, true) },
    { key: "lr-k", label: "어린이 · 리프트+장비", count: lr.k, ...extraPP(true, true) },
    { key: "lo-a", label: "어른 · 리프트만", count: lo.a, ...extraPP(false, false) },
    { key: "lo-k", label: "어린이 · 리프트만", count: lo.k, ...extraPP(true, false) },
  ].filter((x) => x.count > 0);
  const helmets = [
    { key: "basic", label: "기본 헬멧", count: helmet.basic, pp: HELMET_PRICE.basic * lessonDays },
    { key: "visor", label: "바이저 헬멧", count: helmet.visor, pp: HELMET_PRICE.visor * lessonDays },
  ].filter((x) => x.count > 0);
  const extrasTotal = extras.reduce((a, x) => a + x.sale * x.count, 0);
  const helmetTotal = helmets.reduce((a, x) => a + x.pp * x.count, 0);
  // 🧥 스키복: 수업 있는 날만 · 그날 강습 1번이면 짧은 것, 2번·풀케어면 긴 것 (리프트 「안 씀」과 상관없이 수업 기준)
  const wearN = Math.min(wear, people);
  const wearKind = (i: number): "short" | "long" | "" => (autoTicket(i) === 7 ? "long" : autoTicket(i) ? "short" : "");
  const wearDays = { short: schedule.filter((_, i) => wearKind(i) === "short").length, long: schedule.filter((_, i) => wearKind(i) === "long").length };
  const wearUnit = (i: number) => { const k = wearKind(i); return k ? WEAR_PRICE[k] : 0; };
  const wearTotal = wearN * (wearDays.short * WEAR_PRICE.short + wearDays.long * WEAR_PRICE.long);
  /** 「6시간 20,000원 × 1일 + 8시간 35,000원 × 2일」 */
  const wearCalc = (["short", "long"] as const)
    .filter((k) => wearDays[k])
    .map((k) => `${WEAR_HOURS[k]}시간 ${won(WEAR_PRICE[k])} × ${wearDays[k]}일`)
    .join(" + ");
  // 날짜별 합계 (토탈 보기: 전체 / 1일차 / 2일차 …)
  // 🎯 지정강사 추가금은 첫 수업 날에 한 번 (한 팀 시즌 1번 · 대표 11-22 「합계에 넣어」)
  const desFee = des?.fee ?? 0;
  const desDay = Math.max(0, schedule.findIndex((d) => d.slots.length > 0));
  const dayTotals = schedule.map((d, i) => {
    const lesson = usedSplit.reduce((a, size) => a + groupCost(size, d.len), 0) * d.slots.length;
    const extra = extras.reduce((a, x) => a + x.perDayList[i].sale * x.count, 0);
    const helm = d.slots.length ? helmet.basic * HELMET_PRICE.basic + helmet.visor * HELMET_PRICE.visor : 0;
    const dfee = i === desDay ? desFee : 0;
    const wr = wearN * wearUnit(i);
    return { day: d.day, lesson, extra, helm, des: dfee, wear: wr, total: lesson + extra + helm + dfee + wr };
  });
  const lessonExact = dayTotals.reduce((a, d) => a + d.lesson, 0);
  const grand = lessonExact + extrasTotal + helmetTotal + desFee + wearTotal;
  const evenGroups = new Set(usedSplit).size === 1;

  // 반(강사)별로 앞에서부터 사람 배정 → 개인별 강습료
  const groupBySeat: number[] = usedSplit.flatMap((size, gi) => Array(size).fill(gi));
  const seatOrder = roster
    .map((x) => x.index)
    .sort((a, b) => {
      const pa = roster[a], pb = roster[b];
      return (pa.sport === pb.sport ? 0 : pa.sport === "ski" ? -1 : 1) || pa.level - pb.level || a - b;
    });
  const groupOfIndex: number[] = [];
  seatOrder.forEach((pi, seat) => {
    groupOfIndex[pi] = groupBySeat[seat] ?? 0;
  });
  const extraSale = (child: boolean, e: Extra) => (e === "none" ? 0 : extraPP(child, e === "liftRental").sale);
  const personRows = roster.map((x) => {
    const g = groups[groupOfIndex[x.index] ?? 0];
    const lesson = g?.lessonPP ?? 0;
    const lift = extraSale(x.child, x.extra);
    const helm = x.helmet === 2 ? HELMET_PRICE.visor * lessonDays : x.helmet === 1 ? HELMET_PRICE.basic * lessonDays : 0;
    return {
      ...x,
      label: x.name.trim() || defLabel(x.index),
      group: (groupOfIndex[x.index] ?? 0) + 1,
      lesson,
      lift,
      helm,
      pay: lesson + lift + helm,
      desc: [x.name.trim() ? (x.child ? "어린이" : "어른") : "", `${SPORT_LABEL[x.sport]} ${LEVEL_LABEL[x.level]}`, EXTRA_LABEL[x.extra].replace("+ ", "+"), x.helmet ? HELMET_LABEL[x.helmet] : ""].filter(Boolean).join(" · "),
    };
  });
  // 날짜별 준비표 (현장에서 리프트권·장비·헬멧 나눠줄 때)
  const prep = schedule.map((d, i) => {
    const t = ticketOf(i);
    const hasLesson = d.slots.length > 0;
    const rows = roster.map((x) => {
      const items: string[] = [];
      if (t && x.extra !== "none") items.push(`리프트 ${t}h`);
      if (t && x.extra === "liftRental") items.push(`장비 ${RENTAL_H[t]}h`);
      if (hasLesson && x.helmet) items.push(x.helmet === 2 ? "바이저 헬멧" : "헬멧");
      return { label: x.name.trim() || defLabel(x.index), named: !!x.name.trim(), child: x.child, items };
    });
    const cnt = (f: (x: (typeof roster)[number]) => boolean) => ({
      a: roster.filter((x) => !x.child && f(x)).length,
      k: roster.filter((x) => x.child && f(x)).length,
    });
    const lift = t ? cnt((x) => x.extra !== "none") : { a: 0, k: 0 };
    const rent = t ? cnt((x) => x.extra === "liftRental") : { a: 0, k: 0 };
    const hb = hasLesson ? roster.filter((x) => x.helmet === 1).length : 0;
    const hv = hasLesson ? roster.filter((x) => x.helmet === 2).length : 0;
    const ak = (c: { a: number; k: number }) => [c.a ? `어른 ${c.a}` : "", c.k ? `어린이 ${c.k}` : ""].filter(Boolean).join("·");
    const sum = [
      lift.a + lift.k ? `리프트 ${t}h ${ak(lift)}` : "",
      rent.a + rent.k ? `장비 ${RENTAL_H[t as TicketHours]}h ${ak(rent)}` : "",
      hb ? `헬멧 ${hb}` : "",
      hv ? `바이저 ${hv}` : "",
    ]
      .filter(Boolean)
      .join(" / ");
    // 리프트·장비는 주중 / 주말·공휴일 요금이 달라요 (날짜 미정이면 주말 요금)
    const weekend = isWeekend(startDate, i);
    const rateTag = startDate ? (isHoliday(startDate, i) ? "공휴일·주말 요금" : weekend ? "주말 요금" : "주중 요금") : "주말 요금(날짜 미정)";
    const liftCost = extras.reduce((a, x) => a + x.perDayList[i].sale * x.count, 0);
    return { day: d.day, date: startDate ? addDays(startDate, i) : "", sum, rateTag, weekend, liftCost, rows: rows.filter((r) => r.items.length) };
  });
  const anyPrep = prep.some((d) => d.rows.length);

  function setPerson(i: number, patch: Partial<Person>) {
    setPersons(() => roster.map((x, j) => ({ name: x.name, extra: x.extra, helmet: x.helmet, sport: x.sport, level: x.level, ...(j === i ? patch : {}) })));
  }
  function setAllPersons(patch: Partial<Person>) {
    setPersons(() => roster.map((x) => ({ name: x.name, extra: x.extra, helmet: x.helmet, sport: x.sport, level: x.level, ...patch })));
  }



  const trip = days === 1 ? "당일" : `${days - 1}박 ${days}일`;
  const period = startDate ? `${addDays(startDate, 0)}${days > 1 ? ` ~ ${addDays(startDate, days - 1)}` : ""}` : "날짜 미정";
  const timeText = schedule.map((d) => `${d.day}일 ${dayLine(d)}`).join(" / ");

  // ── 단계 이동 ─────────────────────────
  const canNext = (s: number) =>
    s === 1 ? true : s === 2 ? people > 0 : s === 3 ? sessions > 0 : s === 4 ? usedSplit.length > 0 : true;
  function go(n: number) {
    if (n > step && !canNext(step)) return;
    setStep(Math.max(1, Math.min(6, n)));
    if (n === 6) trackEvent("quote_result_view", { people, days });
    if (typeof window !== "undefined") window.scrollTo({ top: document.getElementById("quote-top")!.offsetTop - 80, behavior: "smooth" });
  }
  function setPeople(a: number, k: number) {
    setAdults(a);
    setKids(k);
    setSplit(a + k ? even(a + k, Math.ceil((a + k) / 3)) : []);
    // 어른·어린이 순서를 지키며 사람 목록 맞추기
    const oldA = persons.slice(0, adults);
    const oldK = persons.slice(adults, adults + kids);
    const fit = (list: Person[], n: number) => Array.from({ length: n }, (_, i) => list[i] ?? newPerson());
    setPersons([...fit(oldA, a), ...fit(oldK, k)]);
  }

  // 풀케어 날이 있으면: 패찰·식사 포함 안내
  const hasOneDay = schedule.some((d) => d.slots.length && d.len === "fc");
  const hasNight = schedule.some((d) => d.slots.length && d.len === "nc");
  const fcNote =
    hasOneDay && hasNight
      ? "풀케어는 패찰 + 식사 포함 (원데이 점심 · 나이트 저녁) · 따로 낼 돈 없어요"
      : hasOneDay
        ? "원데이 풀케어는 패찰 + 점심 식사 포함 · 따로 낼 돈 없어요"
        : hasNight
          ? "나이트 풀케어는 패찰 + 저녁 식사 포함 · 따로 낼 돈 없어요"
          : "";
  // ── 공유·문의 ─────────────────────────
  const summary = [
    `[지노스키 견적] ${trip} · ${lenText} · ${dayText}`,
    `기간: ${period}`,
    `인원: 어른 ${adults}명 · 어린이 ${kids}명 (반 ${usedSplit.join("+")}, 강사 ${usedSplit.length}명)`,
    ...(sportSummary ? [`종목·실력: ${sportSummary}`] : []),
    ...(teacherPref ? [`강사 희망: ${TEACHER_PREFS[teacherPref]}`] : []),
    ...(des ? [`🎯 ${des.text}`] : []),
    `수업: 총 ${sessions}회 (${schedule.filter((d) => d.slots.length).map((d) => dayLine(d)).join(" / ")})`,
    ...(days >= 1
      ? [
          "■ 일정",
          ...schedule.map(
            (d) =>
              `  ${d.day}일차${startDate ? ` ${addDays(startDate, d.day - 1)}` : ""}: ${
                d.slots.length ? `${LEN_LABEL[d.len]} ${d.slots.map((x) => `${x.label}(${x.time})`).join(" · ")}` : "수업 없음"
              }`
          ),
        ]
      : []),
    "",
    `■ 강습료 1인 ${evenGroups ? won(lessonAvgPP) : `약 ${won(lessonAvgPP)}`} (${allFC ? `하루 약 ${won(perHead1)} × ${lessonDays}일` : `1회 약 ${won(perHead1)} × ${sessions}회`}, 패찰 포함)`,
    ...(extras.length
      ? [
          "■ 리프트·장비 (30% 할인)",
          ...extras.map((x) => `  ${x.label} ${x.count}명 · 1인 +${won(x.sale)}`),
          `  날짜별: ${schedule
            .map((d, i) => {
              const t = ticketOf(i);
              return `${d.day}일 ${t ? `리프트 ${t}h·장비 ${RENTAL_H[t]}h` : "안 씀"}`;
            })
            .join(" / ")}`,
        ]
      : []),
    ...(helmets.length ? ["■ 헬멧", ...helmets.map((x) => `  ${x.label} ${x.count}명 · 1인 +${won(x.pp)}`)] : []),
    "",
    "■ 1인 금액",
    ...personRows.map((x) => `  ${x.label} (${x.group}반 · ${x.desc}) ${won(x.pay)}`),
    "",
    ...(anyPrep
      ? [
          "",
          "■ 날짜별 준비표 (리프트·장비·헬멧)",
          ...prep.flatMap((d) =>
            d.rows.length
              ? [`  ${d.day}일차${d.date ? ` ${d.date}` : ""} [${d.rateTag}]: ${d.sum}${d.liftCost ? ` → 리프트·장비 ${won(d.liftCost)}` : ""}`, ...d.rows.map((r) => `    - ${r.label}: ${r.items.join(" + ")}`)]
              : [`  ${d.day}일차${d.date ? ` ${d.date}` : ""}: 없음`]
          ),
        ]
      : []),
    ...(days > 1
      ? ["■ 날짜별 합계", ...dayTotals.map((d) => `  ${d.day}일차${startDate ? ` ${addDays(startDate, d.day - 1)}` : ""}: ${won(d.total)}`)]
      : []),
    ...(des ? [`■ 지정강사 ${des.name} (${des.tier}) ${won(des.fee)} · 한 팀 시즌 1번 (이번 시즌 이미 냈으면 빠져요)`] : []),
    ...(wearN ? [`■ 스키복 대여 ${wearN}벌 · 1벌 ${wearCalc} → ${won(wearTotal)}`] : []),
    `예상 합계: ${won(grand)}${des ? " · 지정강사 포함" : ""}${wearN ? " · 스키복 포함" : ""}`,
    ...(fcNote ? [`※ ${fcNote}`] : []),
    ...(wearN ? [] : ["※ 스키복도 같이 빌리실 수 있어요 · 견적서에서 벌 수만 눌러 주세요"]),
    "※ 강사 일정 확인 후 확정",
  ].join("\n");

  function shareUrl(loc: QLocale = qloc) {
    const q = new URLSearchParams({
      d: String(days),
      a: String(adults),
      k: String(kids),
      l: len,
      dp: dayPlans.map((p) => `${p.n}${p.n === 1 ? p.one : p.n === 2 ? p.two : ""}${LEN_CODE[p.len ?? len]}`).join("-"),
      g: usedSplit.join("-"),
      pp: roster
        .map((x) => `${EXTRA_CODE[x.extra]}${x.helmet}${x.sport === "board" ? "b" : "s"}${x.level}${x.name.trim() ? `:${x.name.trim().replace(/[.:&=?#]/g, "")}` : ""}`)
        .join("."),
    });
    if (dayTickets.some((t) => t !== undefined))
      q.set("dt", Array.from({ length: days }, (_, i) => (dayTickets[i] === undefined ? "a" : String(dayTickets[i]))).join("-"));
    if (startDate) q.set("sd", startDate);
    if (teacherPref) q.set("tp", String(teacherPref));
    if (des) q.set("ins", des.id);
    if (wearN) q.set("w", String(wearN));
    return `${window.location.origin}/${loc}/quote/?${q.toString()}`;
  }
  // 견적서 화면에서는 주소창도 지금 견적으로 맞춰 둬요 → 언어 단추(EN·中)를 눌러도 고친 견적 그대로 (12-22 점검)
  useEffect(() => {
    if (step !== 6 || adults + kids === 0) return;
    const search = new URL(shareUrl()).search;
    if (search !== window.location.search) window.history.replaceState(window.history.state, "", `${window.location.pathname}${search}${window.location.hash}`);
  });
  async function copy(kind: "text" | "link") {
    try {
      await navigator.clipboard.writeText(kind === "text" ? trQuote(summary, qloc) : shareUrl());
      setCopied(kind);
      setTimeout(() => setCopied(""), 2000);
      trackEvent("quote_copy", { kind });
    } catch {
      // clipboard unavailable
    }
  }
  /** 견적서 1인당 금액 카드 머리줄 오른쪽 딱지 (대표 11-28 「빈공간에 1대2 두팀 / 풀케어는 풀케어」): 반 구성 + 풀케어 */
  const quoteTags = (() => {
    const KN = ["", "한", "두", "세", "네", "다섯", "여섯"];
    const sizes = [...new Set(usedSplit)];
    const team =
      usedSplit.length === 1 && usedSplit[0] === 1
        ? "1:1 개인 레슨"
        : sizes.length === 1
          ? `1:${sizes[0]} ${KN[usedSplit.length] ?? usedSplit.length} 팀`
          : usedSplit.map((n) => `1:${n}`).join(" + ");
    return [team, ...(schedule.some((d) => d.slots.length && isFC(d.len)) ? ["풀케어"] : [])];
  })();
  /** 💰 1인 금액을 날짜별로 (견적서 이미지): 날짜 · 강습(패찰 포함) · 리프트 · 장비 · 헬멧 · 그날 합계 */
  const personBreakdown = (x: (typeof personRows)[number]) => {
    const size = usedSplit[x.group - 1] ?? 1;
    const who = x.child ? "child" : "adult";
    const lessonDays = schedule.filter((d) => d.slots.length > 0);
    const helmUnit = x.helmet === 2 ? HELMET_PRICE.visor : x.helmet === 1 ? HELMET_PRICE.basic : 0;
    let lessonLeft = x.lesson, liftLeft = x.lift;
    const rows = schedule.map((d, i) => {
      const lastLesson = lessonDays[lessonDays.length - 1] === d;
      const lesson = !d.slots.length ? 0 : lastLesson ? lessonLeft : Math.round((groupCost(size, d.len) * d.slots.length) / size / 100) * 100;
      lessonLeft -= lesson;
      const t = x.extra !== "none" ? ticketOf(i) : 0;
      const w = isWeekend(startDate, i) ? 1 : 0;
      let lift = 0, rent = 0;
      if (t) {
        lift = roundUp100(LIFT_PRICES[t][who][w] * (1 - LIFT_RENTAL_DISCOUNT));
        const both = roundUp100((LIFT_PRICES[t][who][w] + (x.extra === "liftRental" ? RENTAL_PRICES[t][who][w] : 0)) * (1 - LIFT_RENTAL_DISCOUNT));
        rent = x.extra === "liftRental" ? both - lift : 0;
        if (x.extra !== "liftRental") lift = both;
      }
      liftLeft -= lift + rent;
      const helm = d.slots.length ? helmUnit : 0;
      const fc = d.len === "fc" || d.len === "nc";
      return {
        date: `${d.day}일차${startDate ? ` ${addDays(startDate, d.day - 1)}` : ""}`,
        lessonLabel: !d.slots.length ? "" : fc ? `${LEN_LABEL[d.len]} ${d.len === "nc" ? "3시간 30분+3시간" : "3시간 30분×2"}` : `${LEN_LABEL[d.len]}${d.slots.length > 1 ? ` ×${d.slots.length}` : ""}`,
        lesson, lift, liftLabel: t ? `${t}시간` : "", rent, rentLabel: t && rent ? `${RENTAL_H[t]}시간` : "",
        helm, helmLabel: helm ? (x.helmet === 2 ? "바이저" : "기본") : "",
        total: 0,
      };
    });
    // 반올림 차이는 마지막 날 리프트·장비에 (합계는 기존 계산과 똑같이)
    const lastT = [...rows].reverse().find((r) => r.lift || r.rent);
    if (lastT && liftLeft) { if (lastT.rent) lastT.rent += liftLeft; else lastT.lift += liftLeft; }
    rows.forEach((r) => { r.total = r.lesson + r.lift + r.rent + r.helm; });
    return { label: x.label, sub: `${x.group}반 · 1:${size} · ${SPORT_LABEL[x.sport]} ${LEVEL_LABEL[x.level]}`, pay: x.pay, rows, tags: quoteTags };
  };
  /** 견적서 이미지 (사진 저장 · 카톡 알림에 같이 사용) */
  /** only: 고른 사람만 (👥 부분 견적서 — 여러 집이 한 반일 때 집마다 따로 보내기 · 대표 11-11) */
  const quoteImage = (type: "image/png" | "image/jpeg" = "image/png", loc: QLocale = qloc, mode: "simple" | "detail" = "detail", onlyPick?: number[]) => {
    // 다 고르면 전체 견적과 같게 (스키복·지정강사 포함 · 12-22 점검)
    const only = onlyPick && onlyPick.length < people ? onlyPick : undefined;
    const picked = only ? personRows.filter((x) => only.includes(x.index)) : personRows;
    const pickedSum = picked.reduce((a, x) => a + x.pay, 0);
    // 부분 견적서 맨 위 1인 강습료는 고른 사람 것으로 (전체 평균 말고)
    const pickedHead1 = only && picked.length && perUnitN ? Math.round(picked.reduce((a, x) => a + x.lesson, 0) / picked.length / perUnitN / 1000) * 1000 : perHead1;
    // 할인 줄도 고른 사람이 쓰는 리프트·장비만
    const pickedKeys = new Set(picked.filter((x) => x.extra !== "none").map((x) => `${x.extra === "liftRental" ? "lr" : "lo"}-${x.child ? "k" : "a"}`));
    const extrasShown = only ? extras.filter((x) => pickedKeys.has(x.key)) : extras;
    return renderQuoteImage(trDeep({
      title: `${trip} · ${period} · ${lenText} · ${sessionText}`,
      total: `${perLabel} 약 ${won(pickedHead1)}`,
      totalSub: only
        ? `${picked.map((x) => x.label).join(", ")} · 함께 배우는 ${people}명 중 ${picked.length}명 · 반 ${usedSplit.join("+")}`
        : `어른 ${adults} · 어린이 ${kids} · 반 ${usedSplit.join("+")}`,
      grand: won(only ? pickedSum : grand),
      grandLabel: only ? `합계 (${picked.length}명)` : `총 합계 (${adults + kids}명)`,
      // 금액·시간이 똑같은 사람(예: 아이 둘)은 표 하나로 묶어요
      persons: (() => {
        const out: (ReturnType<typeof personBreakdown> & { count: number })[] = [];
        for (const b of picked.map(personBreakdown)) {
          const sub = b.sub.replace(/^\d+반 · /, "");
          const key = JSON.stringify([sub, b.pay, b.rows]);
          const same = out.find((o) => JSON.stringify([o.sub, o.pay, o.rows]) === key);
          if (same) { same.label += `, ${b.label}`; same.count += 1; }
          else out.push({ ...b, sub, count: 1 });
        }
        return out;
      })(),
      schedule: schedule.map((d) => ({
        left: `${d.day}일차${startDate ? ` ${addDays(startDate, d.day - 1)}` : ""}${d.tag ? ` ${d.tag}` : ""}`,
        right: d.slots.map((x) => x.time).join("  ·  ") || "-",
      })),
      // 날짜별 금액·시간은 위 「1인당 금액」 표에 다 있어서 여기는 할인 전후만 한 줄씩
      teams: [
        ...(extrasShown.length
          ? [{
              name: "리프트·장비 30% 할인",
              amount: "",
              lines: extrasShown.map((x) => `${x.label.replace(" · ", " ")} 정가 ${won(x.regular)} → ${won(x.sale)} (1인)`),
            }]
          : []),
        ...(des && !only
          ? [{ name: `🎯 지정강사 ${designatedName(des.id, loc)}`, amount: won(des.fee), lines: ["한 팀 시즌 1번 · 이번 시즌 이미 내셨으면 빠져요"] }]
          : []),
        ...(wearN && !only
          ? [{ name: `🧥 스키복 대여 ${wearN}벌`, amount: won(wearTotal), lines: [`${wearCalc} (1벌)`] }]
          : []),
      ],
      notes: [
        // 부분 견적서는 고른 사람 것만 (반 전체 인원·할인 합계는 빼요)
        ...(sportSummary && !only ? [`종목·실력: ${sportSummary}`] : []),
        "매 수업 사진·영상 무료 · 리프트·장비 30% 할인 · 헬멧 할인 제외",
        ...(teacherPref ? [`강사 희망: ${TEACHER_PREFS[teacherPref]}`] : []),
        ...(fcNote ? [fcNote] : []),
        ...(wearN ? (only ? [`🧥 스키복 대여 ${wearN}벌 ${won(wearTotal)}은 팀 전체 견적에 따로 있어요`] : [`🧥 스키복 대여 ${wearN}벌 ${won(wearTotal)} 포함`]) : ["스키복도 같이 빌리실 수 있어요"]),
        ...(des && !only ? [`🎯 지정강사 ${designatedName(des.id, loc)} ${won(des.fee)} (시즌 1번) 포함`] : []),
        "예상 견적이에요. 강사 일정 확인 후 확정 금액을 안내드려요.",
      ],
      payNote: "강사 일정 확정 연락을 받은 뒤 입금해주세요",
      refund: ["환불: 3일 전 100% · 1~2일 전 50% · 당일·노쇼 환불 불가", "날짜 변경 1회 무료(2일 전까지)"],
      phone: contact.phone,
    }, loc), type, loc, mode);
  };
  /** 견적서 사진 파일 이름: 지노스키_견적[_간단][_이름들]_여행이름.png */
  const quoteFile = (blob: Blob, simple: boolean, only?: number[]) => {
    const names = only ? `_${personRows.filter((x) => only.includes(x.index)).map((x) => x.label).join("_").replace(/[\\/:*?"<>|\s]/g, "").slice(0, 40)}` : "";
    return new File([blob], `${qloc === "ko" ? "지노스키_견적" : "JinoSki_quote"}${simple ? (qloc === "ko" ? "_간단" : "_simple") : ""}${names}_${trQuote(trip, qloc).replace(/\s/g, "")}.png`, { type: "image/png" });
  };
  /** 휴대폰은 공유창(카톡으로 바로), PC는 내려받기 · 손님이 공유창을 닫으면 false (「저장 완료」를 안 띄워요 · 12-22 점검) */
  async function shareOrDownload(file: File): Promise<boolean> {
    const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
    if (nav.canShare?.({ files: [file] }) && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      try {
        await nav.share({ files: [file], title: qloc === "ko" ? "지노스키 견적" : "JinoSki quote" });
        return true;
      } catch (e) {
        // 공유창 닫음 = 저장 안 함 · 다른 이유로 공유가 막히면 아래 내려받기로
        if ((e as Error)?.name === "AbortError") return false;
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return true;
  }
  /** 👀 견적서 보기 — all: 간단 + 자세히 + 사람마다 한 장씩 · each: 사람마다 한 장씩 · picked: 고른 사람을 한 장으로 */
  async function viewParts(kind: "all" | "each" | "picked") {
    const groups = kind === "picked" ? [personRows.filter((x) => partPick.includes(x.index)).map((x) => x.index)] : kind === "all" && people <= 1 ? [] : personRows.map((x) => [x.index]);
    if (kind !== "all" && (!groups.length || !groups[0].length)) return;
    setImgState(kind === "all" ? "viewall:making" : "view:making");
    trackEvent("quote_image", { people, days, mode: `view-${kind}` });
    try {
      const out: { title: string; amount: string; url: string; file: File }[] = [];
      if (kind === "all") {
        for (const simple of [true, false]) {
          const file = quoteFile(await quoteImage("image/png", qloc, simple ? "simple" : "detail"), simple);
          out.push({ title: simple ? "간단 견적서" : "자세한 견적서", amount: won(grand), url: URL.createObjectURL(file), file });
        }
      }
      for (const only of groups) {
        const rows = personRows.filter((x) => only.includes(x.index));
        const file = quoteFile(await quoteImage("image/png", qloc, "detail", only), false, only);
        out.push({ title: rows.map((x) => x.label).join(", "), amount: won(only.length >= people ? grand : rows.reduce((a, x) => a + x.pay, 0)), url: URL.createObjectURL(file), file });
      }
      setPartView(out);
    } finally {
      setImgState("");
    }
  }
  const closePartView = () => {
    partView?.forEach((v) => URL.revokeObjectURL(v.url));
    setPartView(null);
    // 🖼 운영 프로그램 견적 문의 안에 끼워서 본 경우: 닫으면 그쪽 창도 같이 닫히게 알림 (내용 없는 신호만)
    try { if (window.parent !== window) window.parent.postMessage({ type: "jino-quote-view-closed" }, "*"); } catch {}
  };
  /** 견적서 사진 저장: simple(간단 한 장) · detail(날짜별 금액표까지) · part(고른 사람만) */
  async function saveImage(mode: "simple" | "detail" | "part" = "detail") {
    const only = mode === "part" ? personRows.filter((x) => partPick.includes(x.index)).map((x) => x.index) : undefined;
    if (only && !only.length) return;
    setImgState(`${mode}:making`);
    trackEvent("quote_image", { people, days, mode });
    try {
      const blob = await quoteImage("image/png", qloc, mode === "simple" ? "simple" : "detail", only);
      if (!(await shareOrDownload(quoteFile(blob, mode === "simple", only)))) {
        setImgState("");
        return;
      }
      setImgState(`${mode}:done`);
      setTimeout(() => setImgState(""), 3000);
    } catch {
      setImgState("");
    }
  }
  // 비밀번호는 비워 두거나 4자리 이상 — 1~3자리는 저장이 안 돼서 「내 견적 확인」을 못 해요 (12-03 GPT 점검)
  const pwBad = pw.trim().length > 0 && pw.trim().length < 4;
  const canSend = name.trim().length > 0 && phone.replace(/[^0-9]/g, "").length >= 9 && consent && !pwBad;
  /**
   * 날짜별·사람별 금액표 — 운영 프로그램(ops) 견적서가 홈페이지 견적서와 같은 숫자로 보여주게 같이 보내요 (한국어)
   * 날짜별 줄을 모두 더하면 합계(grand)와 같아요.
   */
  function buildBreakdown() {
    type Item = { label: string; qty: number; unit: number; amount: number };
    const bySize = new Map<number, number>();
    for (const g of usedSplit) bySize.set(g, (bySize.get(g) ?? 0) + 1);
    const sizes = [...bySize.entries()].sort((a, b) => b[0] - a[0]);
    const days = schedule.map((d, i) => {
      const items: Item[] = [];
      const n = d.slots.length;
      if (n) {
        const fc = isFC(d.len);
        for (const [size, cnt] of sizes) {
          const base = prices.table[d.len][size - 1] ?? 0;
          if (fc)
            items.push({ label: `${LEN_LABEL[d.len]} 1:${size}${cnt > 1 ? ` · ${cnt}반` : ""} (패찰·식사 포함)`, qty: cnt, unit: base * 2, amount: base * 2 * cnt });
          else
            items.push({ label: `${LEN_LABEL[d.len]} 강습 1:${size}${cnt > 1 ? ` · ${cnt}반` : ""}${n > 1 ? ` · ${n}회` : ""}`, qty: cnt * n, unit: base, amount: base * cnt * n });
        }
        if (!fc && prices.pass[d.len]) items.push({ label: `패찰 ${LEN_LABEL[d.len]} (1인 1회)`, qty: people * n, unit: prices.pass[d.len], amount: prices.pass[d.len] * people * n });
      }
      const t = ticketOf(i);
      for (const x of extras) {
        const sale = x.perDayList[i]?.sale ?? 0;
        if (!sale || !t) continue;
        const who = x.key.endsWith("-k") ? "어린이" : "어른";
        const rental = x.key.startsWith("lr");
        items.push({ label: `${who} 리프트 ${t}h${rental ? ` + 장비 ${RENTAL_H[t]}h` : ""} (30% 할인)`, qty: x.count, unit: sale, amount: sale * x.count });
      }
      if (n && helmet.basic) items.push({ label: "헬멧", qty: helmet.basic, unit: HELMET_PRICE.basic, amount: HELMET_PRICE.basic * helmet.basic });
      if (n && helmet.visor) items.push({ label: "바이저 헬멧", qty: helmet.visor, unit: HELMET_PRICE.visor, amount: HELMET_PRICE.visor * helmet.visor });
      if (des && i === desDay) items.push({ label: `지정강사 ${des.name} (${des.tier}) · 한 팀 시즌 1번`, qty: 1, unit: des.fee, amount: des.fee });
      const wk = wearN ? wearKind(i) : "";
      // 운영앱 견적서 줄 이름 그대로 「의류 6시간」「의류 8시간」(대표 12-11 · 운영앱 0.7.432부터 6/8을 읽어요 — 그 전엔 4/7만 읽음)
      if (wk) items.push({ label: `의류 ${WEAR_HOURS[wk]}시간`, qty: wearN, unit: WEAR_PRICE[wk], amount: WEAR_PRICE[wk] * wearN });
      return {
        title: `${d.day}일차${startDate ? ` ${addDays(startDate, i)}` : ""}`,
        rate: prep[i]?.rateTag ?? "",
        lesson: n ? dayLine(d) : "수업 없음",
        slots: d.slots.map((x) => `${x.label} ${x.time}`),
        items,
        total: dayTotals[i]?.total ?? 0,
      };
    });
    return {
      v: 1,
      title: `${trip} · ${period} · ${lenText} · ${sessionText}`,
      headline: `${perLabel} 약 ${won(perHead1)}`,
      sub: `어른 ${adults} · 어린이 ${kids} · 반 ${usedSplit.join("+")}${sportSummary ? ` · ${sportSummary}` : ""}`,
      days,
      persons: personRows.map((x) => ({ label: x.label, group: x.group, desc: x.desc, lesson: x.lesson, lift: x.lift, helm: x.helm, pay: x.pay })),
      totals: { lesson: lessonExact, lift: extrasTotal, helmet: helmetTotal, ...(desFee ? { designated: desFee } : {}), ...(wearTotal ? { wear: wearTotal } : {}), grand },
      ...(wearN ? { wear: { count: wearN, total: wearTotal, short: { hours: WEAR_HOURS.short, unit: WEAR_PRICE.short, days: wearDays.short }, long: { hours: WEAR_HOURS.long, unit: WEAR_PRICE.long, days: wearDays.long } } } : {}),
      ...(des ? { designated: { id: des.id, name: des.name, tier: des.tier, fee: des.fee } } : {}),
      notes: [
        ...(fcNote ? [fcNote] : []),
        "리프트·장비 30% 할인 · 헬멧 할인 제외",
        ...(teacherPref ? [`강사 희망: ${TEACHER_PREFS[teacherPref]}`] : []),
        ...(des ? [`${des.text} — 합계에 포함 (이번 시즌 이미 냈으면 그 줄 빼기)`] : []),
        wearN ? `매 수업 사진·영상 무료 · 스키복 대여 ${wearN}벌 ${won(wearTotal)} 포함` : "매 수업 사진·영상 무료 · 스키복도 같이 빌리실 수 있어요",
      ],
    };
  }
  async function send() {
    if (!canSend) return;
    const isEdit = !!sentLink;
    const link = shareUrl("ko"); // 사장님용은 한국어 화면 링크
    const myLink = shareUrl();
    setStatus("sending");
    // 견적서 사진도 같이 보내요 (실패해도 글 알림은 가요)
    let image = "";
    let imageH = 0;
    try {
      const blob = await quoteImage("image/jpeg", "ko");
      if (blob.size < 1_500_000) {
        image = await new Promise<string>((ok, no) => {
          const r = new FileReader();
          r.onload = () => ok(String(r.result));
          r.onerror = () => no(r.error);
          r.readAsDataURL(blob);
        });
        const bmp = await createImageBitmap(blob);
        imageH = bmp.height;
        bmp.close();
      }
    } catch {
      image = "";
    }
    trackEvent(isEdit ? "quote_resubmit" : "quote_submit", { people, days });
    try {
      const res = await fetch(KAKAO_NOTIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          kind: isEdit ? "견적 수정" : "견적",
          link,
          image,
          imageW: 1080,
          imageH,
          headline: `${perLabel} 약 ${won(perHead1)} · 합계 ${won(grand)}`,
          request: [
            qloc === "en" ? "🌐 영어 페이지 손님 (영어 답변)" : qloc === "zh" ? "🌐 중국어 페이지 손님 (중국어 답변)" : "",
            des ? `🎯 ${des.text}` : "",
            teacherPref ? `강사 ${TEACHER_PREFS[teacherPref]}` : "",
            note.trim(),
          ].filter(Boolean).join(" / "),
          pw: pw.trim(),
          name: name.trim(),
          phone: phone.trim(),
          date: `${period} (${trip})`,
          program: `견적 ${lenText} · ${dayText}`,
          timeSlot: timeText,
          groupSize: `어른${adults} 어린이${kids} · 반 ${usedSplit.join("+")}`,
          equipment: sportSummary,
          breakdown: buildBreakdown(),
          level: "",
          total: `${won(grand)} (${sessionText}${des ? ` · 지정강사 ${des.name} ${won(des.fee)} 포함` : ""}${wearN ? ` · 스키복 ${wearN}벌 ${won(wearTotal)} 포함` : ""})`,
          note: [
            anyPrep ? prep.filter((d) => d.sum).map((d) => `${d.day}일 ${d.sum}`).join(" | ") : "",
            des ? `🎯 ${des.text}` : "",
            teacherPref ? `강사 ${TEACHER_PREFS[teacherPref]}` : "",
            note.trim(),
            marketingTag(marketing),
            attributionText(),
          ]
            .filter(Boolean)
            .join(" / "),
        }),
      });
      setStatus(res.ok ? "sent" : "failed");
      if (res.ok) setSentLink(myLink);
    } catch {
      setStatus("failed");
    }
  }

  /** 🛠 관리자: 고친 견적을 원래 문의에 다시 저장 (손님 이름·번호·답변은 그대로 · 견적 내용·사진·금액표만 바뀜 · 손님 알림 없음) */
  async function resaveToInquiry() {
    if (!staffEdit || staffSave.state === "saving") return;
    setStaffSave({ state: "saving" });
    const link = shareUrl("ko");
    let image = "";
    try {
      const blob = await quoteImage("image/jpeg", "ko");
      if (blob.size < 1_500_000) {
        image = await new Promise<string>((ok, no) => {
          const r = new FileReader();
          r.onload = () => ok(String(r.result));
          r.onerror = () => no(r.error);
          r.readAsDataURL(blob);
        });
      }
    } catch {
      image = "";
    }
    try {
      const res = await fetch(`${KAKAO_NOTIFY_URL}/inquiries/resave`, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          ...staffEdit,
          link,
          image,
          headline: `${perLabel} 약 ${won(perHead1)} · 합계 ${won(grand)}`,
          date: `${period} (${trip})`,
          program: `견적 ${lenText} · ${dayText}`,
          timeSlot: timeText,
          groupSize: `어른${adults} 어린이${kids} · 반 ${usedSplit.join("+")}`,
          equipment: sportSummary,
          breakdown: buildBreakdown(),
          total: `${won(grand)} (${sessionText}${des ? ` · 지정강사 ${des.name} ${won(des.fee)} 포함` : ""}${wearN ? ` · 스키복 ${wearN}벌 ${won(wearTotal)} 포함` : ""})`,
        }),
      });
      // 워커가 「저장했다」고 분명히 답했을 때만 저장으로 봐요 (예전 워커는 모르는 주소에도 200을 줘서, 글자만 믿으면 안 됨)
      const done = res.ok ? ((await res.json().catch(() => null)) as { ok?: boolean } | null) : null;
      if (done?.ok === true) setStaffSave({ state: "saved", link, at: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) });
      else setStaffSave({ state: res.status === 403 ? "expired" : "failed" });
    } catch {
      setStaffSave({ state: "failed" });
    }
  }

  // 🖼 view=all 링크: 견적서 화면(6단계)이 그려지면 한 번만 「모두 보기」를 자동으로 엽니다
  useEffect(() => {
    if (!autoView || step !== 6 || people < 1) return;
    const t = setTimeout(() => {
      setAutoView(false);
      void viewParts("all");
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoView, step, people]);

  // ── 화면 ─────────────────────────────
  return (
    <section id="quote-root" className="bg-ice-200 py-10 sm:py-14">
      <Container>
        <div id="quote-top" className="mx-auto max-w-xl">
          {/* 진행 표시 */}
          <div className="flex items-center justify-between text-[13px] font-semibold text-snow-500">
            <span>
              {step} / {STEPS.length}
            </span>
            {step > 1 && step < 6 && people > 0 && sessions > 0 && (
              <span className="text-brand-600">{perLabel} 약 {won(perHead1)}</span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(step / STEPS.length) * 100}%` }} />
          </div>
          {des && <DesignatedBanner id={des.id} lang={qloc} onClear={() => setIns("")} />}

          <div className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-snow-300/60 sm:p-7">
            <h2 className="text-[24px] font-bold tracking-tight text-ink-900 sm:text-[26px]">{STEPS[step - 1]}</h2>

            {step === 1 && (
              <div className="mt-5">
                <RangeCalendar
                  start={startDate}
                  days={startDate ? days : 0}
                  onChange={(sd, d) => {
                    setStartDate(sd);
                    setDays(d);
                  }}
                />
                <div className="mt-4 rounded-2xl bg-ice-200/70 px-4 py-3 text-center">
                  <p className="text-[16px] font-bold text-ink-900">
                    {startDate ? `${period} · ${trip}` : "아직 날짜가 안 정해졌어요"}
                  </p>
                  {!startDate && (
                    <div className="mt-2 flex items-center justify-center gap-2">
                      <span className="text-[13px] text-snow-600">며칠 동안?</span>
                      <Stepper value={days} min={1} max={MAX_DAYS} onChange={setDays} suffix={`일 (${trip})`} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="mt-6 flex flex-col gap-4">
                <BigCounter label="어른" sub="14세 이상 (중학생부터)" value={adults} max={MAX_PEOPLE - kids} onChange={(v) => setPeople(v, kids)} />
                <BigCounter label="어린이" sub="13세 이하 (초등학생까지)" value={kids} max={MAX_PEOPLE - adults} onChange={(v) => setPeople(adults, v)} />
                <p className="rounded-xl bg-ice-200/70 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-ink-700">
                  🎫 리프트 요금 나이 기준: <b>소인 = 13세 이하(초등학생까지)</b> · <b>대인 = 14세 이상(중학생부터)</b> · 강습은 만 4세부터 가능해요
                </p>
                {people > 0 && (
                  <div className="rounded-2xl bg-white p-4 ring-1 ring-snow-300/60">
                    <p className="text-[15px] font-bold text-ink-900">🎿 스키·보드 / 실력</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-snow-500">초급 = 처음이거나 초보 슬로프 · 중급 = 턴하며 중급 슬로프 · 상급 = 상급 슬로프·기술 연습</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[12px] font-semibold text-snow-500">모두 한 번에:</span>
                      {(["ski", "board"] as Sport[]).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => {
                            setAllPersons({ sport: sp });
                            setSplit([]);
                          }}
                          className="rounded-full bg-snow-100 px-3 py-1 text-[12.5px] font-semibold text-ink-700"
                        >
                          {sp === "ski" ? "모두 스키" : "모두 보드"}
                        </button>
                      ))}
                    </div>
                    <ul className="mt-1 flex flex-col divide-y divide-snow-300/50">
                      {roster.map((x) => (
                        <li key={x.index} className="flex flex-wrap items-center gap-x-2 gap-y-1.5 py-2.5">
                          <span className={cn("w-[52px] shrink-0 text-[13px] font-bold", x.child ? "text-amber-700" : "text-ink-900")}>{defLabel(x.index)}</span>
                          <div className="flex rounded-full bg-snow-100 p-0.5">
                            {(["ski", "board"] as Sport[]).map((sp) => (
                              <button
                                key={sp}
                                type="button"
                                aria-pressed={x.sport === sp}
                                onClick={() => {
                                  setPerson(x.index, { sport: sp });
                                  setSplit([]);
                                }}
                                className={cn("rounded-full px-3 py-1 text-[12.5px] font-bold", x.sport === sp ? "bg-brand-500 text-white" : "text-ink-700")}
                              >
                                {SPORT_LABEL[sp]}
                              </button>
                            ))}
                          </div>
                          <div className="flex rounded-full bg-snow-100 p-0.5">
                            {([1, 2, 3] as Level[]).map((lv) => (
                              <button
                                key={lv}
                                type="button"
                                aria-pressed={x.level === lv}
                                onClick={() => setPerson(x.index, { level: lv })}
                                className={cn("rounded-full px-2.5 py-1 text-[12.5px] font-bold", x.level === lv ? "bg-ink-900 text-white" : "text-ink-700")}
                              >
                                {LEVEL_LABEL[lv]}
                              </button>
                            ))}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="text-center text-[13px] text-snow-500">
                  {people ? `모두 ${people}명이 배워요` : "배울 사람 수를 넣어주세요"} · 구경만 하는 분은 빼고 넣어주세요
                </p>
                <PriceGuide prices={prices} people={people} rec={splitCheapest} />
              </div>
            )}

            {step === 3 && (
              <div className="mt-6 flex flex-col gap-6">
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[14px] font-semibold text-ink-900">
                      날짜마다 순서대로 골라주세요{" "}
                      <span className="block text-[12.5px] font-normal text-snow-500">몇 번 → 몇 시간 → 몇 교시 (날마다 달라도 돼요)</span>
                    </p>
                    {days > 1 && (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAllDays(1)}
                          className="rounded-full bg-snow-100 px-3 py-1 text-[12.5px] font-semibold text-ink-700"
                        >
                          모두 1번
                        </button>
                        <button
                          type="button"
                          onClick={() => setAllDays(2)}
                          className="rounded-full bg-snow-100 px-3 py-1 text-[12.5px] font-semibold text-ink-700"
                        >
                          모두 2번
                        </button>
                      </div>
                    )}
                  </div>
                  <ul className="flex flex-col gap-3">
                    {dayPlans.map((p, i) => (
                      <li
                        key={i}
                        className={cn("rounded-2xl border-2 p-3.5", p.n ? "border-brand-500/40 bg-brand-50/40" : "border-snow-300/60")}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="min-w-0 text-[15px] font-bold text-ink-900">
                            {days > 1 ? `${DAY_NAMES[i]} 날` : "수업 날"}
                            {startDate && (
                              <span className="block text-[12.5px] font-medium text-snow-500">
                                {addDays(startDate, i)} <RateBadge weekend={isWeekend(startDate, i)} holiday={isHoliday(startDate, i)} />
                              </span>
                            )}
                          </p>
                          <div className="flex shrink-0 rounded-full bg-white p-0.5 ring-1 ring-snow-300/70">
                            {([0, 1, 2] as const).map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => setPlan(i, n !== 2 && isFC(p.len) ? { n, len: "2h", one: defaultPlan(i, "2h").one, two: 0 } : { n })}
                                aria-pressed={p.n === n}
                                className={cn(
                                  "whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] font-bold",
                                  p.n === n ? "bg-brand-500 text-white" : "text-snow-600"
                                )}
                              >
                                {n === 0 ? "안 함" : `${n}번`}
                              </button>
                            ))}
                          </div>
                        </div>
                        {p.n > 0 && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                            <span className="text-[12px] font-semibold text-snow-500">수업 시간</span>
                            {BASE_LENS.filter((l) => !(p.n === 2 && l === "4h")).map((l) => (
                              <button
                                key={l}
                                type="button"
                                onClick={() => setPlan(i, { len: l, one: defaultPlan(i, l).one, two: 0 })}
                                className={cn(
                                  "rounded-full px-2.5 py-1 text-[12.5px] font-bold",
                                  (p.len ?? len) === l ? "bg-ink-900 text-white" : "bg-white text-snow-600 ring-1 ring-snow-300/70"
                                )}
                              >
                                {LEN_LABEL[l]}
                              </button>
                            ))}
                            {p.n === 2 && (
                              <button
                                type="button"
                                onClick={() => setPlan(i, { len: "fc", two: 0 })}
                                className={cn(
                                  "rounded-full px-2.5 py-1 text-[12.5px] font-bold",
                                  isFC(p.len) ? "bg-rose-500 text-white" : "bg-rose-50 text-rose-600 ring-1 ring-rose-200"
                                )}
                              >
                                풀케어 <span className="rounded bg-white/90 px-1 text-[10.5px] text-rose-600">강추</span>
                              </button>
                            )}
                          </div>
                        )}
                        {p.n === 2 && !isFC(p.len) && people > 0 && (
                          <button
                            type="button"
                            onClick={() => setPlan(i, { len: "fc", two: 0 })}
                            className="mt-2.5 w-full rounded-xl bg-rose-50 px-3 py-2 text-left text-[12.5px] leading-relaxed text-rose-700 ring-1 ring-rose-200"
                          >
                            💡 하루 2번이면 <b>원데이 풀케어 강추!</b> {LEN_LABEL[p.len ?? len]}×2번 ={" "}
                            {won(usedSplit.reduce((a, size) => a + groupCost(size, p.len ?? len) * 2, 0))} → 원데이 풀케어 ={" "}
                            <b>{won(usedSplit.reduce((a, size) => a + groupCost(size, "fc") * 2, 0))}</b> (패찰·점심 포함) · 눌러서 바꾸기
                          </button>
                        )}
                        {p.n === 2 && isFC(p.len) && (
                          <div className="mt-2.5 rounded-xl bg-rose-50 px-3 py-2.5 text-[12.5px] leading-relaxed text-rose-800 ring-1 ring-rose-200">
                            <div className="flex flex-wrap gap-1.5">
                              {(["fc", "nc"] as Len[]).map((l) => (
                                <button
                                  key={l}
                                  type="button"
                                  onClick={() => setPlan(i, { len: l, two: 0 })}
                                  className={cn(
                                    "rounded-full border px-3 py-1.5 text-[12.5px] font-bold",
                                    p.len === l ? "border-rose-500 bg-rose-500 text-white" : "border-rose-200 bg-white text-rose-700"
                                  )}
                                >
                                  {LEN_LABEL[l]}
                                  {l === "fc" ? " 강추" : ""}
                                </button>
                              ))}
                            </div>
                            <p className="mt-1.5">
                              {p.len === "nc"
                                ? "13:40 미팅 · 오후 3시간 30분(14:00~17:30) + 정설 후 야간 3시간(19:00~22:00) · 저녁 식사·사진·영상·패찰 포함"
                                : "08:40 미팅 · 오전 3시간 30분(09:00~12:30) + 오후 3시간 30분(13:00~16:30) · 점심 식사·사진·영상·패찰 포함"}
                            </p>
                            {people > 0 && (
                              <p className="mt-0.5 font-bold">
                                이날 {usedSplit.length > 1 ? `${usedSplit.length}팀 ` : ""}합계 {won(usedSplit.reduce((a, size) => a + groupCost(size, p.len as Len) * 2, 0))}
                              </p>
                            )}
                          </div>
                        )}
                        {p.n === 1 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {TIMES[p.len ?? len].map((t, j) => (
                              <button
                                key={t.time}
                                type="button"
                                onClick={() => setPlan(i, { one: j })}
                                className={cn(
                                  "rounded-full border px-3 py-1.5 text-[12.5px] font-semibold",
                                  p.one === j ? "border-brand-500 bg-brand-500 text-white" : "border-snow-300/70 bg-white text-ink-700"
                                )}
                              >
                                {t.label}{" "}
                                <span className={cn("font-normal", p.one === j ? "text-white/80" : "text-snow-400")}>{t.time.slice(0, 5)}</span>
                              </button>
                            ))}
                          </div>
                        )}
                        {p.n === 2 && !isFC(p.len) && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {TWICE[p.len ?? len].map((t, j) => (
                              <button
                                key={t.label}
                                type="button"
                                onClick={() => setPlan(i, { two: j })}
                                className={cn(
                                  "rounded-full border px-3 py-1.5 text-[12.5px] font-semibold",
                                  p.two === j ? "border-brand-500 bg-brand-500 text-white" : "border-snow-300/70 bg-white text-ink-700"
                                )}
                              >
                                {t.label}
                                {t.rec ? " 추천" : ""}{" "}
                                <span className={cn("font-normal", p.two === j ? "text-white/80" : "text-snow-400")}>
                                  {t.idx.map((x) => TIMES[p.len ?? len][x].time.slice(0, 5)).join("·")}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[12.5px] text-snow-500">
                    하루 2번이면 중간에 점심 먹고 쉬어요 · 2시간 수업은 1+3교시 또는 2+4교시를 추천드려요 · 4시간 수업은 하루 1번만 돼요
                  </p>
                  <p className="mt-1 text-right text-[14px] font-bold text-brand-600">총 수업 {allFC ? `${lessonDays}일 (풀케어)` : `${sessions}회`}</p>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="mt-5 flex flex-col gap-2.5">
                <p className="text-[13.5px] text-snow-600">
                  강사 1명이 최대 3명까지 가르쳐요. 실력·나이가 비슷한 분끼리 묶어드려요.
                </p>
                {skiN > 0 && boardN > 0 && (
                  <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-[13px] font-semibold text-amber-700">
                    🎿 스키 {skiN}명 · 🏂 보드 {boardN}명 — 스키와 보드는 반을 따로 나눠요
                  </p>
                )}
                {people === 1 ? (
                  <div className="rounded-2xl border-2 border-brand-500 bg-brand-50 px-4 py-3.5">
                    <p className="text-[17px] font-bold text-brand-600">✓ 1:1 전담 레슨</p>
                    <p className="mt-1 text-[13.5px] leading-snug text-snow-700">
                      1명이라 강사 1명이 처음부터 끝까지 전담해요. 고를 것 없이 <b>다음</b>을 눌러주세요.
                    </p>
                    <p className="mt-1.5 text-right text-[15px] font-bold tabular-nums text-ink-900">{perLabel} 약 {won(perHead1)}</p>
                  </div>
                ) : <>
                {[
                  { title: "알뜰하게", sp: splitCheapest, desc: "강사 1명당 3명까지" },
                  { title: "소수정예", sp: splitSmall, desc: "강사 1명당 2명까지" },
                  { title: "1:1 전담", sp: splitPrivate, desc: "한 명에 강사 한 명" },
                ]
                  .filter((o, i, arr) => arr.findIndex((x) => x.sp.join() === o.sp.join()) === i)
                  .map((o) => (
                    <SplitButton
                      key={o.title}
                      title={o.title}
                      desc={o.desc}
                      sp={o.sp}
                      on={usedSplit.join() === o.sp.join()}
                      pp={perUnitN ? Math.round(o.sp.reduce((a, g) => a + Math.round(groupTotal(g) / g / 100) * 100 * g, 0) / people / perUnitN / 1000) * 1000 : 0}
                      unit={perLabel}
                      onClick={() => setSplit(o.sp)}
                    />
                  ))}
                {!showAllSplits ? (
                  <button type="button" onClick={() => setShowAllSplits(true)} className="mt-1 text-[13px] font-semibold text-snow-500 underline underline-offset-2">
                    다른 방법으로 나누기
                  </button>
                ) : (
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    {splitChoices.map((sp) => (
                      <button
                        key={sp.join("-")}
                        type="button"
                        onClick={() => setSplit(sp)}
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-left text-[15px] font-bold tabular-nums",
                          usedSplit.join() === sp.join() ? "border-brand-500 bg-brand-50 text-brand-600" : "border-snow-300/70 text-ink-900"
                        )}
                      >
                        {splitText(sp)}
                        <span className="block text-[11.5px] font-medium text-snow-500">강사 {sp.length}명</span>
                      </button>
                    ))}
                  </div>
                )}
                </>}
              </div>
            )}

            {step === 5 && (
              <div className="mt-5 flex flex-col gap-4">
                <p className="rounded-2xl bg-[#E8F9EE] px-4 py-3 text-[14px] font-semibold text-[#03803D]">
                  지노스키 손님은 리프트·장비 <span className="text-[17px]">30% 할인</span>! 이름을 넣고 사람마다 골라주세요. (필요 없으면 그냥 다음)
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12px] font-semibold text-snow-500">모두 한 번에:</span>
                  {(["lift", "liftRental", "none"] as Extra[]).map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setAllPersons({ extra: e })}
                      className="rounded-full bg-snow-100 px-3 py-1 text-[12.5px] font-semibold text-ink-700"
                    >
                      {e === "none" ? "모두 필요없음" : e === "lift" ? "모두 리프트만" : "모두 리프트+장비"}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAllPersons({ helmet: 1 })}
                    className="rounded-full bg-snow-100 px-3 py-1 text-[12.5px] font-semibold text-ink-700"
                  >
                    헬멧 모두
                  </button>
                </div>
                <ul className="flex flex-col gap-2.5">
                  {roster.map((x, i) => (
                    <li key={i} className="rounded-2xl border border-snow-300/60 p-3">
                      <div className="flex items-center gap-2">
                        <input
                          value={x.name}
                          placeholder={defLabel(i)}
                          onChange={(e) => setPerson(i, { name: e.target.value.slice(0, 10) })}
                          aria-label={`${defLabel(i)} 이름`}
                          className="h-10 min-w-0 flex-1 rounded-xl border border-snow-300/70 px-3 text-[15px] outline-none focus:border-brand-500"
                        />
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold",
                            x.child ? "bg-amber-100 text-amber-700" : "bg-snow-100 text-ink-700"
                          )}
                        >
                          {x.child ? "어린이" : "어른"}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {/* 강습은 고정 포함 — 리프트만 / 리프트+장비 / 필요없음 중 하나 */}
                        <span className="rounded-full bg-snow-100 px-3 py-1.5 text-[12.5px] font-semibold text-snow-500">✓ 강습 포함</span>
                        {(["lift", "liftRental", "none"] as Extra[]).map((e) => (
                          <button
                            key={e}
                            type="button"
                            onClick={() => setPerson(i, { extra: e })}
                            aria-pressed={x.extra === e}
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-[12.5px] font-semibold",
                              x.extra === e
                                ? e === "none"
                                  ? "border-ink-700 bg-ink-700 text-white"
                                  : "border-brand-500 bg-brand-500 text-white"
                                : "border-snow-300/70 text-ink-700"
                            )}
                          >
                            {x.extra === e && e !== "none" && "✓ "}
                            {e === "none" ? "필요없음" : e === "lift" ? "리프트만" : "리프트+장비"}
                          </button>
                        ))}
                      </div>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {([0, 1, 2] as Helmet[]).map((h) => (
                          <button
                            key={h}
                            type="button"
                            onClick={() => setPerson(i, { helmet: h })}
                            className={cn(
                              "whitespace-nowrap rounded-full border px-1 py-1.5 text-[12px] font-semibold",
                              x.helmet === h
                                ? h === 0
                                  ? "border-ink-900 bg-ink-900 text-white"
                                  : "border-brand-500 bg-brand-500 text-white"
                                : "border-snow-300/70 text-snow-600"
                            )}
                          >
                            {x.helmet === h && h !== 0 && "✓ "}
                            {HELMET_LABEL[h]}
                          </button>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[12px] text-snow-500">헬멧은 수업 있는 날 기준 · 할인 제외 (기본 5,000원 · 바이저 15,000원)</p>
                  <HelmetGuideButton locale={qloc} />
                </div>
                {extras.length > 0 && (
                  <div className="rounded-2xl border border-snow-300/60 p-4">
                    <p className="text-[15px] font-bold text-ink-900">
                      날짜별 리프트 <span className="text-[12.5px] font-medium text-snow-500">· 수업 시간표에 맞춰 자동</span>
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-snow-500">하루 강습 1번은 5시간권 · 2번·풀케어는 7시간권으로 준비해요 · 장비는 1시간 더 (5시간 → 장비 6시간)</p>
                    <ul className="mt-3 flex flex-col gap-2.5">
                      {schedule.map((d, i) => {
                        const cur = ticketOf(i);
                        const rec = autoTicket(i);
                        return (
                          <li
                            key={d.day}
                            className={cn(
                              "rounded-xl p-2.5",
                              isWeekend(startDate, i) ? "bg-rose-50 ring-1 ring-rose-200" : "bg-sky-50/60 ring-1 ring-sky-100"
                            )}
                          >
                            <p className="text-[13.5px] font-semibold text-ink-900">
                              {DAY_NAMES[i] ?? `${d.day}째`} 날{startDate && <span className="ml-1 font-normal text-snow-500">{addDays(startDate, i)}</span>}{" "}
                              <RateBadge weekend={isWeekend(startDate, i)} holiday={isHoliday(startDate, i)} dateless={!startDate} />
                              <span className="ml-1.5 text-[12px] font-normal text-snow-500">
                                · {dayLine(d)}
                              </span>
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {(rec ? ([[undefined, rec], [0, 0]] as const) : ([[0, 0]] as const)).map(([v, t]) => (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => setDayTicket(i, v)}
                                  aria-pressed={cur === t}
                                  className={cn(
                                    "rounded-full border px-3 py-1.5 text-[12.5px] font-semibold",
                                    cur === t ? "border-brand-500 bg-brand-500 text-white" : "border-snow-300/70 bg-white text-ink-700"
                                  )}
                                >
                                  {t ? `${t}시간` : "안 씀"}
                                  {t !== 0 && <span className={cn("ml-1 text-[11px]", cur === t ? "text-white/85" : "text-brand-500")}>자동</span>}
                                </button>
                              ))}
                            </div>
                            <p className="mt-1 text-[12px] text-snow-500">
                              {cur
                                ? `리프트 ${cur}시간 + 장비 ${RENTAL_H[cur]}시간 · 1인 대인 ${won(dayRate(i, cur, false, true))} · 소인 ${won(dayRate(i, cur, true, true))} (리프트만 대인 ${won(dayRate(i, cur, false, false))} · 소인 ${won(dayRate(i, cur, true, false))})`
                                : "이날은 리프트·장비 안 써요"}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                <p className="text-[12.5px] text-snow-500">스키복도 같이 빌리실 수 있어요 · 다음 단계 견적서에서 벌 수만 눌러 주세요</p>
                <PriceBoard />
              </div>
            )}

            {step === 6 && (
              <div className="mt-4">
                <p className="text-[14px] text-snow-600">
                  {trip} · {period} · {lenText} · {sessionText}
                </p>
                {/* ✏️ 부분 수정: 고칠 단계로 바로 갔다가 「고친 대로 견적서 보기」로 돌아와요 (대표 11-11) */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-[12.5px] font-semibold text-snow-500">✏️ 고치기</span>
                  {([
                    [1, "날짜"],
                    [2, "인원"],
                    [3, "수업"],
                    [4, "반"],
                    [5, "이름·리프트·장비"],
                  ] as const).map(([n, l]) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setEditFrom6(true);
                        go(n);
                      }}
                      className="h-8 rounded-full bg-ice-200 px-3 text-[13px] font-semibold text-ink-900 ring-1 ring-snow-300/60"
                    >
                      {l}
                    </button>
                  ))}
                </div>

                <div className="mt-4 rounded-2xl bg-ink-900 p-5 text-white">
                  <p className="text-[13px] text-white/60">{perLabel} 강습료</p>
                  <p className={cn("font-bold tabular-nums text-brand-300", qloc === "ko" ? "whitespace-nowrap text-[30px] sm:text-[34px]" : "text-[22px] leading-tight sm:text-[30px]")}>약 {won(perHead1)}</p>
                  <p className="text-[12.5px] text-white/50">패찰 포함 · 매 수업 사진·영상 무료</p>
                  {fcNote && <p className="mt-1.5 rounded-lg bg-rose-500/20 px-2.5 py-1.5 text-[12.5px] font-semibold text-rose-200">🏆 {fcNote}</p>}
                </div>

                <h3 className="mt-6 text-[16px] font-bold text-ink-900">개인별 금액 ({sessionText.startsWith("수업 ") ? `${sessions}회` : sessionText} 기준)</h3>
                <ul className="mt-2 flex flex-col gap-2">
                  {personRows.map((x) => (
                    <li key={x.index} className="rounded-2xl bg-ice-200/70 px-4 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="min-w-0 text-[15px] font-bold text-ink-900">
                          {x.label}
                          <span className="ml-1.5 text-[12px] font-medium text-snow-500">{x.group}반</span>
                        </span>
                        <span className="shrink-0 text-[18px] font-bold tabular-nums text-ink-900">{won(x.pay)}</span>
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-snow-600">
                        {x.desc} · 강습 {won(x.lesson)}
                        {x.lift > 0 && ` + 리프트${x.extra === "liftRental" ? "·장비" : ""} ${won(x.lift)}`}
                        {x.helm > 0 && ` + 헬멧 ${won(x.helm)}`}
                      </p>
                    </li>
                  ))}
                </ul>

                {anyPrep && (
                  <div className="mt-5 rounded-2xl border-2 border-[#03C75A]/40 bg-[#F2FBF5] p-4">
                    <h3 className="text-[16px] font-bold text-ink-900">📋 날짜별 준비표</h3>
                    <p className="text-[12.5px] text-snow-600">현장에서 리프트권·장비·헬멧을 이대로 준비해 드려요</p>
                    <ul className="mt-3 flex flex-col gap-3">
                      {prep.map((d) => (
                        <li key={d.day} className="rounded-xl bg-white p-3 ring-1 ring-snow-300/60">
                          <p className="text-[14px] font-bold text-ink-900">
                            {d.day}일차{d.date && <span className="ml-1 font-medium text-snow-500">{d.date}</span>}
                            <span className="ml-1.5 text-[12px] font-medium text-snow-500">· {dayLine(schedule[d.day - 1])}</span>
                          </p>
                          {d.rows.length ? (
                            <>
                              <p className="mt-1 text-[12.5px] font-semibold text-[#03803D]">{d.sum}</p>
                              {d.liftCost > 0 && (
                                <p className="mt-0.5 text-[12px] text-snow-600">
                                  <span
                                    className={cn(
                                      "mr-1 rounded-full px-2 py-0.5 text-[11px] font-bold",
                                      d.weekend ? "bg-rose-100 text-rose-600" : "bg-sky-100 text-sky-700"
                                    )}
                                  >
                                    {d.rateTag}
                                  </span>
                                  리프트·장비 {won(d.liftCost)} (30% 할인)
                                </p>
                              )}
                              <ul className="mt-1.5 flex flex-col gap-0.5">
                                {d.rows.map((r, k) => (
                                  <li key={k} className="flex justify-between gap-3 text-[13.5px]">
                                    <span className="font-semibold text-ink-900">
                                      {r.label}{r.named && <span className="ml-1 text-[11.5px] font-normal text-snow-500">{r.child ? "어린이" : "어른"}</span>}
                                    </span>
                                    <span className="text-right text-ink-800">{r.items.join(" + ")}</span>
                                  </li>
                                ))}
                              </ul>
                            </>
                          ) : (
                            <p className="mt-1 text-[12.5px] text-snow-500">리프트·장비 없음</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 🧥 스키복 대여 (대표 12-02 「견적서 맨 마지막에 의류 몇 벌 추가할 수 있는 란」 · 12-15 「견적서에서 의류를 바로 클릭할 수 있게」 → 한국어 화면에도 늘 보여요) */}
                {(
                  <div className="mt-5 rounded-2xl border-2 border-brand-500/30 bg-brand-50/60 p-4">
                    <h3 className="text-[16px] font-bold text-ink-900">🧥 스키복 대여</h3>
                    <p className="text-[12.5px] text-snow-600">스키복도 빌리실 분이 있으면 벌 수를 눌러 주세요</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                      <Stepper value={wearN} min={0} max={people} onChange={setWear} suffix="벌" />
                      <p className="text-[12.5px] leading-snug text-snow-700">
                        {`1벌 하루 · ${WEAR_HOURS.short}시간 ${won(WEAR_PRICE.short)} · ${WEAR_HOURS.long}시간 ${won(WEAR_PRICE.long)}`}
                      </p>
                    </div>
                    {wearN > 0 && (
                      <p className="mt-1.5 rounded-xl bg-white px-3 py-2 text-[13.5px] font-semibold text-ink-900 ring-1 ring-snow-300/60">
                        {`${wearDays.short && wearDays.long ? `(${wearCalc})` : wearCalc} × ${wearN}벌 = `}<span className="tabular-nums text-brand-600">{won(wearTotal)}</span>
                      </p>
                    )}
                    <p className="mt-1.5 text-[12px] leading-snug text-snow-500">
                      {`강습 1번인 날은 ${WEAR_HOURS.short}시간, 2번·풀케어 날은 ${WEAR_HOURS.long}시간으로 준비해요 · 저희가 챙겨서 만나는 곳(굿앤굿스 앞)에서 기다려요 · 할인 제외`}
                    </p>
                  </div>
                )}

                <details className="mt-4 rounded-2xl border border-snow-300/60 px-4 py-3">
                  <summary className="cursor-pointer text-[14px] font-semibold text-ink-900">시간표 · 자세한 내역 보기</summary>
                  <ul className="mt-3 flex flex-col gap-1 text-[13.5px]">
                    {schedule.map((d) => (
                      <li key={d.day} className="flex justify-between gap-3">
                        <span className="text-snow-600">
                          {d.day}일차{startDate && ` ${addDays(startDate, d.day - 1)}`} {d.tag}
                        </span>
                        <span className="tabular-nums text-ink-900">{d.slots.map((s) => s.time).join(" · ")}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 border-t border-snow-300/60 pt-3 text-[13px] text-snow-700">
                    <p>
                      반 나누기 {usedSplit.join(" + ")} (강사 {usedSplit.length}명) · 강습료 1인 {won(lessonAvgPP)}
                      {!evenGroups && " (반별 평균)"}
                    </p>
                    {extras.map((x) => (
                      <p key={x.key}>
                        {x.label} · {schedule.map((_, i) => ticketOf(i) || "-").join("/")}시간권 · <span className="line-through">{won(x.regular)}</span>{" "}
                        <b className="text-[#03803D]">{won(x.sale)}</b> (30% 할인)
                      </p>
                    ))}
                    <p className="mt-1 text-[12px] text-snow-500">
                      {startDate ? "날짜별 평일·주말 요금" : "날짜 미정이라 주말 요금"} · 공휴일은 주말 요금{wearN ? "" : " · 스키복도 같이 빌리실 수 있어요"}
                    </p>
                    <div className="mt-3">
                      <PriceBoard />
                    </div>
                  </div>
                </details>

                {showTotal ? (
                  <div className="mt-4 rounded-2xl border-2 border-ink-900 p-4">
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        ...dayTotals.map((d) => {
                          const hol = !!startDate && isHoliday(startDate, d.day - 1);
                          const wk = !!startDate && isWeekend(startDate, d.day - 1);
                          return { label: `${d.day}일차${startDate ? (hol ? " 공휴일" : wk ? " 주말" : " 주중") : ""}`, i: d.day, tone: startDate ? (wk ? "red" : "blue") : "" };
                        }),
                        { label: "강습료만", i: -1, tone: "" },
                        ...(extrasTotal + helmetTotal > 0 ? [{ label: "리프트+장비", i: -2, tone: "" }] : []),
                        { label: "전체", i: 0, tone: "" },
                      ].map((t) => (
                        <button
                          key={t.i}
                          type="button"
                          onClick={() => setTotalTab(t.i)}
                          aria-pressed={totalTab === t.i}
                          className={cn(
                            "rounded-full px-3.5 py-1.5 text-[13px] font-bold",
                            t.tone === "red"
                              ? totalTab === t.i
                                ? "bg-rose-500 text-white"
                                : "bg-rose-50 text-rose-600"
                              : t.tone === "blue"
                                ? totalTab === t.i
                                  ? "bg-brand-500 text-white"
                                  : "bg-brand-50 text-brand-600"
                                : totalTab === t.i
                                  ? "bg-ink-900 text-white"
                                  : "bg-snow-100 text-ink-700"
                          )}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                    {totalTab < 0 && (
                      <div className="mt-3">
                        <p className="text-[13px] text-snow-600">
                          {totalTab === -1 ? "강습료만 (패찰 포함)" : "리프트+장비 (비발디파크 정가에서 30% 할인 + 헬멧)"}
                        </p>
                        <p className="mt-2 text-[12px] font-semibold text-snow-500">날짜별</p>
                        <div className="mt-1 flex flex-col gap-1 text-[14px]">
                          {dayTotals.map((d) => (
                            <div key={d.day} className="flex justify-between">
                              <span className="text-snow-600">
                                {d.day}일차{startDate && ` ${addDays(startDate, d.day - 1)}`}
                              </span>
                              <span className="tabular-nums">{won(totalTab === -1 ? d.lesson : d.extra + d.helm)}</span>
                            </div>
                          ))}
                        </div>
                        <p className="mt-3 text-[12px] font-semibold text-snow-500">개인별</p>
                        <div className="mt-1 flex flex-col gap-1 text-[14px]">
                          {personRows
                            .filter((x) => totalTab === -1 || x.lift + x.helm > 0)
                            .map((x) => (
                              <div key={x.index} className="flex justify-between">
                                <span className="text-snow-600">{x.label}</span>
                                <span className="tabular-nums">{won(totalTab === -1 ? x.lesson : x.lift + x.helm)}</span>
                              </div>
                            ))}
                        </div>
                        {totalTab === -2 && (
                          <div className="mt-3 rounded-xl bg-snow-100/70 px-3 py-2.5">
                            <p className="text-[12px] font-semibold text-snow-500">🧮 이렇게 계산했어요</p>
                            <div className="mt-1.5 flex flex-col gap-2">
                              {schedule.map((d, i) => {
                                const t = ticketOf(i);
                                const items = extras.filter((x) => x.perDayList[i]?.sale);
                                if (!t || !items.length) return null;
                                const wk = isWeekend(startDate, i);
                                const hol = !!startDate && isHoliday(startDate, i);
                                return (
                                  <div key={d.day}>
                                    <p className="text-[12.5px] font-bold text-ink-900">
                                      {d.day}일차{startDate && ` ${addDays(startDate, i)}`}{" "}
                                      <span className={wk ? "text-rose-500" : "text-brand-600"}>{!startDate ? "주말" : hol ? "공휴일" : wk ? "주말" : "주중"}</span>
                                    </p>
                                    {items.map((x) => {
                                      const p = x.perDayList[i];
                                      const child = x.key.endsWith("-k");
                                      const rental = x.key.startsWith("lr");
                                      return (
                                        <div key={x.key} className="mt-0.5 text-[12.5px] leading-snug text-snow-700">
                                          <span>{child ? "어린이" : "어른"} · 리프트 {t}h{rental ? ` + 장비 ${RENTAL_H[t]}h` : ""}</span>
                                          <span className="block tabular-nums text-ink-800">
                                            정가 <s className="text-snow-400">{won(p.regular)}</s> → <b>{won(p.sale)}</b> × {x.count}명 = {won(p.sale * x.count)}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                );
                              })}
                              {helmets.map((h) => (
                                <p key={h.key} className="text-[12.5px] leading-snug text-snow-700">
                                  ⛑️ {h.label} {won(h.key === "visor" ? HELMET_PRICE.visor : HELMET_PRICE.basic)} × {lessonDays}일 × {h.count}명 = {won(h.pp * h.count)}
                                </p>
                              ))}
                            </div>
                            <p className="mt-2 text-[11.5px] leading-snug text-snow-500">
                              정가 = 비발디파크 매표소 요금 · 30% 할인 후 100원 단위 올림 · 주말·공휴일은 주말 요금 · 장비는 리프트보다 1시간 길게 · 헬멧은 할인 제외
                            </p>
                          </div>
                        )}
                        <div className="mt-2 flex items-end justify-between border-t border-snow-300/60 pt-2">
                          <span className="text-[14px] font-semibold text-ink-900">{totalTab === -1 ? "강습료 합계" : "리프트+장비 합계"}</span>
                          <span className="text-[24px] font-bold tabular-nums text-ink-900">
                            {won(totalTab === -1 ? lessonExact : extrasTotal + helmetTotal)}
                          </span>
                        </div>
                      </div>
                    )}
                    {totalTab >= 0 && (() => {
                      const d = totalTab ? dayTotals[totalTab - 1] : null;
                      const lesson = d ? d.lesson : lessonExact;
                      const extra = d ? d.extra : extrasTotal;
                      const helm = d ? d.helm : helmetTotal;
                      const dfee = d ? d.des : desFee;
                      const wr = d ? d.wear : wearTotal;
                      const total = d ? d.total : grand;
                      const sched = d ? schedule[totalTab - 1] : null;
                      return (
                        <div className="mt-3">
                          <p className="text-[13px] text-snow-600">
                            {d
                              ? `${d.day}일차${startDate ? ` ${addDays(startDate, d.day - 1)}` : ""} · ${
                                  dayLine(sched!)
                                }`
                              : `${trip} 전체 · ${people}명 · ${sessionText}`}
                          </p>
                          <div className="mt-2 flex flex-col gap-1 text-[14px]">
                            <div className="flex justify-between">
                              <span className="text-snow-600">강습료 (패찰 포함)</span>
                              <span className="tabular-nums">{won(lesson)}</span>
                            </div>
                            {extra > 0 && (
                              <div className="flex justify-between">
                                <span className="text-snow-600">리프트·장비 (30% 할인)</span>
                                <span className="tabular-nums">{won(extra)}</span>
                              </div>
                            )}
                            {helm > 0 && (
                              <div className="flex justify-between">
                                <span className="text-snow-600">헬멧</span>
                                <span className="tabular-nums">{won(helm)}</span>
                              </div>
                            )}
                            {dfee > 0 && des && (
                              <div className="flex justify-between">
                                <span className="text-snow-600">🎯 지정강사 {designatedName(des.id, qloc)} (시즌 1번)</span>
                                <span className="tabular-nums">{won(dfee)}</span>
                              </div>
                            )}
                            {wr > 0 && (
                              <div className="flex justify-between">
                                <span className="text-snow-600">{`🧥 스키복 대여 ${wearN}벌`}</span>
                                <span className="tabular-nums">{won(wr)}</span>
                              </div>
                            )}
                          </div>
                          <div className="mt-2 flex items-end justify-between border-t border-snow-300/60 pt-2">
                            <span className="text-[14px] font-semibold text-ink-900">{d ? `${d.day}일차 합계` : "토탈"}</span>
                            <span className="text-[24px] font-bold tabular-nums text-ink-900">{won(total)}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setShowTotal(true);
                      trackEvent("quote_total_view", { people });
                    }}
                    className="mt-4 h-12 w-full rounded-full border-2 border-ink-900 text-[15px] font-bold text-ink-900"
                  >
                    토탈 금액 보기
                  </button>
                )}

                {/* 견적서 사진 두 가지: 간단(총액·일정·계좌 한 장) / 자세히(날짜별 1인 금액표) */}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {([
                    ["simple", "간단 견적서", "총액·일정·계좌"],
                    ["detail", "자세한 견적서", "날짜별 금액표"],
                  ] as const).map(([m, label, sub]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => void saveImage(m)}
                      disabled={imgState.endsWith("making")}
                      className={`inline-flex h-16 flex-col items-center justify-center rounded-2xl text-[15px] font-bold disabled:opacity-50 ${m === "simple" ? "bg-ink-900 text-white" : "border-2 border-ink-900 text-ink-900"}`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {imgState === `${m}:done` ? <Check size={17} /> : <ImageDown size={17} />}
                        {imgState === `${m}:making` ? "만드는 중..." : imgState === `${m}:done` ? "저장 완료!" : label}
                      </span>
                      <span className={`text-[11.5px] font-medium ${m === "simple" ? "text-white/60" : "text-snow-500"}`}>{sub}</span>
                    </button>
                  ))}
                </div>
                {/* 🖼 견적서 모두 보기: 간단 · 자세히 · 사람별을 한 화면에서 넘겨 보고 장마다 저장 (대표 11-12 「견적별로 다 볼 수 있게」) */}
                <button
                  type="button"
                  onClick={() => void viewParts("all")}
                  disabled={imgState.endsWith("making")}
                  className="mt-2 inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-snow-300 text-[14.5px] font-bold text-ink-900 disabled:opacity-40"
                >
                  <Eye size={17} /> {imgState === "viewall:making" ? "만드는 중..." : `견적서 모두 보기 · ${people > 1 ? `간단 · 자세히 · 사람별 ${people}장` : "간단 · 자세히"}`}
                </button>
                {/* 👥 부분 견적서: 여러 집이 같이 배울 때 사람을 골라 그 사람들 금액만 (대표 11-11) */}
                {people > 1 && (
                  <div className="mt-2 rounded-2xl border-2 border-dashed border-snow-300 p-3">
                    <button
                      type="button"
                      onClick={() => setPartOpen((v) => !v)}
                      className="flex w-full items-center justify-between gap-2 text-left"
                    >
                      <span className="inline-flex items-center gap-1.5 text-[15px] font-bold text-ink-900">
                        <ImageDown size={17} /> 골라서 저장 (부분 견적서)
                      </span>
                      <span className="text-[12px] font-medium text-snow-500">{partOpen ? "접기" : "집마다 따로 보낼 때"}</span>
                    </button>
                    {partOpen && (
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => void viewParts("each")}
                          disabled={imgState.endsWith("making")}
                          className="inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-full border-2 border-ink-900 text-[15px] font-bold text-ink-900 disabled:opacity-40"
                        >
                          <Eye size={17} /> {imgState === "view:making" ? "만드는 중..." : `사람별로 따로 보기 · ${personRows.length}장`}
                        </button>
                        <p className="mt-3 text-[12.5px] text-snow-600">여러 명을 한 장에 넣으려면 사람을 고르세요. 고른 사람의 금액표와 합계만 나와요.</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {personRows.map((x) => {
                            const on = partPick.includes(x.index);
                            return (
                              <button
                                key={x.index}
                                type="button"
                                aria-pressed={on}
                                onClick={() => setPartPick((p) => (on ? p.filter((i) => i !== x.index) : [...p, x.index]))}
                                className={cn(
                                  "inline-flex h-10 items-center gap-1 rounded-full px-3.5 text-[14px] font-semibold ring-1",
                                  on ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-ink-900 ring-snow-300"
                                )}
                              >
                                {on && <Check size={14} />} {x.label}
                                <span className={cn("text-[11.5px] font-medium", on ? "text-white/70" : "text-snow-500")}>{won(x.pay)}</span>
                              </button>
                            );
                          })}
                        </div>
                        {(() => {
                          const picked = personRows.filter((x) => partPick.includes(x.index));
                          return (
                            <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={() => void viewParts("picked")}
                              disabled={!picked.length || imgState.endsWith("making")}
                              className="inline-flex h-12 flex-none items-center justify-center gap-1.5 rounded-full border-2 border-ink-900 px-4 text-[15px] font-bold text-ink-900 disabled:opacity-40"
                            >
                              <Eye size={17} /> 보기
                            </button>
                            <button
                              type="button"
                              onClick={() => void saveImage("part")}
                              disabled={!picked.length || imgState.endsWith("making")}
                              className="inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-ink-900 text-[15px] font-bold text-white disabled:opacity-40"
                            >
                              {imgState === "part:done" ? <Check size={17} /> : <ImageDown size={17} />}
                              {imgState === "part:making"
                                ? "만드는 중..."
                                : imgState === "part:done"
                                  ? "저장 완료!"
                                  : picked.length
                                    ? `${picked.length}명 견적서 저장 · ${won(picked.reduce((a, x) => a + x.pay, 0))}`
                                    : "사람을 골라주세요"}
                            </button>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}
                {imgState.endsWith("done") && <p className="mt-1.5 text-center text-[12.5px] font-semibold text-brand-600">사진으로 저장했어요 · 카톡으로 보내주세요</p>}
                {/* 👀 부분 견적서 보기 창: 사람마다 한 장씩 넘겨 보고, 장마다 저장 */}
                {partView && (
                  <div className="fixed inset-0 z-[80] flex flex-col bg-black/80" role="dialog" aria-modal="true" aria-label="부분 견적서 보기">
                    <div className="flex items-center justify-between gap-3 bg-ink-900 px-4 py-3 text-white">
                      <b className="text-[16px]">{partView[0].title === "간단 견적서" ? `견적서 모두 보기 · ${partView.length}장` : `부분 견적서 ${partView.length > 1 ? `· 사람별 ${partView.length}장` : `· ${partView[0].title}`}`}</b>
                      <button type="button" onClick={closePartView} className="inline-flex h-10 items-center gap-1 rounded-full bg-white/15 px-4 text-[14px] font-bold">
                        <X size={16} /> 닫기
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto px-3 py-4" onClick={(e) => { if (e.target === e.currentTarget) closePartView(); }}>
                      <div className="mx-auto flex max-w-[560px] flex-col gap-5">
                        {partView.map((v, i) => (
                          <div key={v.url} className="overflow-hidden rounded-2xl bg-white">
                            <div className="flex items-center justify-between gap-2 px-4 py-3">
                              <span className="min-w-0 text-[15px] font-bold text-ink-900">
                                {partView.length > 1 && <span className="mr-1.5 text-snow-500">{i + 1}/{partView.length}</span>}
                                {v.title} <span className="font-semibold text-brand-600">{v.amount}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => void shareOrDownload(v.file)}
                                className="inline-flex h-10 flex-none items-center gap-1.5 rounded-full bg-ink-900 px-4 text-[14px] font-bold text-white"
                              >
                                <ImageDown size={16} /> 저장
                              </button>
                            </div>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={v.url} alt={v.title.endsWith("견적서") ? v.title : `${v.title} 견적서`} className="block w-full" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <a
                  href={contact.kakaoChannel}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => void copy("text")}
                  className="mt-2 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#FEE500] text-[15.5px] font-bold text-[#191919]"
                >
                  <MessageCircle size={18} /> 카톡으로 상담하기
                </a>
                <p className="mt-2 text-center text-[12.5px] text-snow-500">
                  {copied === "text" ? (
                    <b className="text-ink-900">✓ 견적 내용이 복사됐어요 · 카톡 채팅창에 붙여넣기만 하세요</b>
                  ) : (
                    "저장한 사진(또는 화면 캡처)을 카톡 「지노스키」로 보내주시면 바로 확인해 드려요"
                  )}
                </p>

                <div className={cn("mt-5 rounded-2xl p-4", staffEdit ? "border-2 border-ink-900 bg-white" : "bg-ice-200/70")}>
                  {staffEdit ? (
                    <div data-notr>
                      <p className="text-[15px] font-bold text-ink-900">🛠 관리자 모드 · 손님 견적 고치는 중</p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-snow-600">
                        위에서 인원·날짜·시간·이름을 고친 뒤 아래 버튼을 누르면 <b>원래 문의</b>에 그대로 다시 저장돼요. 손님 이름·번호·답변은 그대로 두고 견적 내용과 견적서 사진만 바뀌어요. 손님에게 알림은 가지 않아요.
                      </p>
                      <button
                        type="button"
                        onClick={() => void resaveToInquiry()}
                        disabled={staffSave.state === "saving" || (staffSave.state === "saved" && staffSave.link === shareUrl("ko"))}
                        className="mt-3 inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-full bg-ink-900 text-[15px] font-bold text-white disabled:opacity-40"
                      >
                        {staffSave.state === "saved" && staffSave.link === shareUrl("ko") ? <Check size={16} /> : <Send size={16} />}
                        {staffSave.state === "saving"
                          ? "저장하는 중..."
                          : staffSave.state === "saved" && staffSave.link === shareUrl("ko")
                            ? `저장했어요 (${staffSave.at})`
                            : staffSave.state === "saved"
                              ? `또 고쳤어요 · 다시 저장 · ${won(grand)}`
                              : `고친 견적 원래 문의에 저장 · ${won(grand)}`}
                      </button>
                      {staffSave.state === "saved" && (
                        <p className="mt-2 text-center text-[12.5px] font-semibold text-brand-600">✓ 운영 프로그램 「견적 문의」에 바로 반영됐어요 (화면을 새로 고치면 보여요)</p>
                      )}
                      {staffSave.state === "expired" && (
                        <p className="mt-2 text-center text-[12.5px] font-semibold text-rose-500">링크가 오래됐어요. 운영 프로그램 「견적 문의」에서 「견적 화면 열기」를 다시 눌러 들어와 주세요.</p>
                      )}
                      {staffSave.state === "failed" && (
                        <p className="mt-2 text-center text-[12.5px] font-semibold text-rose-500">저장하지 못했어요. 잠시 뒤 다시 눌러주세요.</p>
                      )}
                    </div>
                  ) : status === "sent" ? (
                    <div className="text-center">
                      <p className="text-[15px] font-bold text-ink-900">✓ 접수됐어요! 강사 일정을 확인해서 {phone}로 연락드릴게요.</p>
                      <SaveContact locale={qloc} lead className="mx-auto mt-3 max-w-sm text-left" />
                      {pw.trim().length >= 4 && (
                        <a href={`/${qloc}/quote/my/`} className="mt-2 inline-block text-[13.5px] font-semibold text-brand-600 underline underline-offset-2">
                          답변은 「내 견적 확인」에서 휴대폰 번호 + 비밀번호로 볼 수 있어요 →
                        </a>
                      )}
                      {typeof window !== "undefined" && shareUrl() !== sentLink ? (
                        <button
                          type="button"
                          onClick={send}
                          className="mt-3 inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-full bg-brand-500 text-[15px] font-semibold text-white"
                        >
                          <Send size={16} /> 수정한 견적 다시 보내기
                        </button>
                      ) : (
                        <p className="mt-1.5 text-[12.5px] text-snow-500">
                          일정·인원·리프트를 바꾸면 여기서 수정한 견적을 바로 다시 보낼 수 있어요
                        </p>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="-mx-1 mb-4">
                        <DesignatedPick id={ins} lang={qloc} grand={grand} onPick={setIns} />
                      </div>
                      <p className="text-[14.5px] font-bold text-ink-900">연락처 남기고 견적 받기</p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <input
                          placeholder="이름"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="h-12 rounded-xl border border-snow-300/70 bg-white px-4 text-[15px] outline-none focus:border-brand-500"
                        />
                        <input
                          type="tel"
                          placeholder="휴대폰 번호"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="h-12 rounded-xl border border-snow-300/70 bg-white px-4 text-[15px] outline-none focus:border-brand-500"
                        />
                      </div>
                      <input
                        type="password"
                        inputMode="numeric"
                        autoComplete="new-password"
                        placeholder="비밀번호 4자리 이상 · 답변 확인용 (선택)"
                        value={pw}
                        onChange={(e) => setPw(e.target.value.slice(0, 20))}
                        className="mt-2 h-12 w-full rounded-xl border border-snow-300/70 bg-white px-4 text-[15px] outline-none focus:border-brand-500"
                      />
                      {pwBad ? (
                        <p className="mt-1 text-[12px] font-semibold text-red-600">비밀번호는 4자리 이상으로 적어 주세요 (비워 두셔도 돼요)</p>
                      ) : (
                        <p className="mt-1 text-[12px] text-snow-500">
                          비밀번호를 정해두면 「내 견적 확인」에서 견적서와 지노스키 답변을 다시 볼 수 있어요
                        </p>
                      )}
                      <p className="mt-3 text-[13.5px] font-bold text-ink-900">
                        특이사항 · 강사 배정 희망 <span className="font-normal text-snow-500">(선택)</span>
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {TEACHER_PREFS.map((t, i) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTeacherPref(i)}
                            aria-pressed={teacherPref === i}
                            className={cn(
                              "rounded-full border px-3 py-1.5 text-[13px] font-semibold",
                              teacherPref === i ? "border-brand-500 bg-brand-500 text-white" : "border-snow-300/70 bg-white text-ink-700"
                            )}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      {teacherPref === 3 && (
                        <p className="mt-1.5 text-[12px] text-snow-500">반이 2개 이상일 때 여자·남자 선생님을 섞어서 배정해 드려요</p>
                      )}
                      <input
                        placeholder="요청사항 (선택) · 아이 나이, 실력 등"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="mt-2 h-12 w-full rounded-xl border border-snow-300/70 bg-white px-4 text-[15px] outline-none focus:border-brand-500"
                      />
                      <div data-notr className="mt-2">
                        <ConsentBox locale={qloc} agree={consent} onAgree={setConsent} marketing={marketing} onMarketing={setMarketing} />
                      </div>
                      <button
                        type="button"
                        onClick={send}
                        disabled={!canSend || status === "sending"}
                        className="mt-2 inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-full bg-brand-500 text-[15px] font-semibold text-white disabled:opacity-40"
                      >
                        <Send size={16} /> {status === "sending" ? "보내는 중..." : "견적 문의 보내기"}
                      </button>
                      {!canSend && status !== "sending" && (
                        <p className="mt-1.5 text-center text-[12px] text-snow-500">
                          {!(name.trim() && phone.trim()) ? "이름과 휴대폰 번호를 넣으면 보낼 수 있어요" : phone.replace(/[^0-9]/g, "").length < 9 ? "휴대폰 번호를 확인해 주세요 (숫자 9자리 이상)" : pwBad ? "비밀번호는 4자리 이상으로 적어 주세요 (비워 두셔도 돼요)" : "개인정보 수집·이용 동의(필수)에 체크해 주세요"}
                        </p>
                      )}
                      {status === "failed" && (
                        <p className="mt-2 text-center text-[12.5px] text-rose-500">전송이 안 됐어요. 카톡으로 상담해 주세요.</p>
                      )}
                    </>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => copy("text")} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-snow-300 text-[13.5px] font-semibold text-ink-900">
                    {copied === "text" ? <Check size={15} /> : <Copy size={15} />} {copied === "text" ? "복사됨" : "견적 글 복사"}
                  </button>
                  <button type="button" onClick={() => copy("link")} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-snow-300 text-[13.5px] font-semibold text-ink-900">
                    {copied === "link" ? <Check size={15} /> : <Link2 size={15} />} {copied === "link" ? "링크 복사됨" : "견적 링크 복사"}
                  </button>
                </div>
                <button type="button" onClick={() => { setEditFrom6(false); go(1); }} className="mt-4 w-full text-center text-[13px] font-semibold text-snow-500 underline underline-offset-2">
                  처음부터 다시 고르기
                </button>
              </div>
            )}
          </div>

          {/* ✏️ 견적서에서 고치러 왔으면: 나머지 단계 건너뛰고 견적서로 바로 */}
          {editFrom6 && step < 5 && (
            <button
              type="button"
              onClick={() => {
                if ([1, 2, 3, 4, 5].every(canNext)) go(6);
              }}
              disabled={![1, 2, 3, 4, 5].every(canNext)}
              className="mt-5 flex h-12 w-full items-center justify-center gap-1.5 rounded-full border-2 border-ink-900 bg-white text-[15px] font-bold text-ink-900 disabled:opacity-40"
            >
              📄 고친 대로 견적서 바로 보기
            </button>
          )}
          {/* 이전·다음 */}
          {step < 6 && (
            <div className="mt-5 flex gap-3">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => go(step - 1)}
                  className="flex h-14 items-center justify-center gap-1.5 rounded-full border border-snow-300 bg-white px-6 text-[15px] font-semibold text-ink-900"
                >
                  <ArrowLeft size={16} /> 이전
                </button>
              )}
              <button
                type="button"
                onClick={() => go(step + 1)}
                disabled={!canNext(step)}
                className="flex h-14 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-500 text-[16px] font-bold text-white transition-all hover:bg-brand-600 disabled:opacity-40"
              >
                {step === 5 ? "견적 보기" : step === 1 && !startDate ? "날짜 미정으로 다음" : "다음"} <ArrowRight size={17} />
              </button>
            </div>
          )}
          {/* 다음 버튼이 안 눌리는 이유 안내 */}
          {step < 6 && !canNext(step) && (
            <p className="mt-2 text-center text-[12.5px] font-semibold text-rose-500">
              {step === 2 ? "배울 사람 수를 넣어주세요" : step === 3 ? "날짜마다 수업 1번 또는 2번을 골라주세요" : "반 나누는 방법을 골라주세요"}
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}

/** 주중(파랑) / 주말·공휴일(빨강) 요금 표시 — 금요일은 주중, 토·일은 주말 요금 */
function RateBadge({ weekend, holiday, dateless }: { weekend: boolean; holiday?: boolean; dateless?: boolean }) {
  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap rounded-full px-2 py-0.5 align-middle text-[11px] font-bold",
        weekend ? "bg-rose-500 text-white" : "bg-sky-500 text-white"
      )}
    >
      {dateless ? "주말 요금(날짜 미정)" : holiday ? "공휴일·주말 요금" : weekend ? "주말 요금" : "주중 요금"}
    </span>
  );
}

const PARTS = [
  { key: "am", label: "☀️ 오전" },
  { key: "pm", label: "🌤 오후" },
  { key: "night", label: "🌃 야간" },
] as const;
const partOf = (time: string) => {
  const h = Number(time.slice(0, 2));
  return h < 13 ? "am" : h < 19 ? "pm" : "night";
};
/** 2단계(인원) 아래 안내: 강습료 가격대 · 패찰 · 시간표 · 저녁 정설 */
/** 140000 → 14만, 125000 → 12.5만 */
const man = (n: number) => `${Number((n / 10000).toFixed(1))}만`;
function PriceGuide({ prices, people, rec: recIn }: { prices: { table: Record<Len, number[]>; pass: Record<Len, number> }; people: number; rec?: number[] }) {
  const lens = BASE_LENS;
  const hasFC = prices.table.fc.length > 0;
  const sizes = Math.max(...lens.map((l) => prices.table[l].length));
  // 인원에 맞는 추천 반 나누기: 4명 → 1:2+1:2, 5명 → 1:3+1:2 …
  const rec = recIn ?? (people > 0 ? even(people, Math.ceil(people / 3)) : []);
  const hotSet = new Set(rec);
  const TEAM_KO = ["", "한", "두", "세", "네", "다섯"];
  return (
    <div className="mt-2 flex flex-col gap-3 rounded-2xl bg-snow-100/60 p-4 ring-1 ring-snow-300/60">
      <div>
        {people > 0 && (
          <div className="mb-3 rounded-xl bg-brand-50 p-3 ring-1 ring-brand-200">
            <p className="text-[13.5px] font-bold text-ink-900">
              👥 {people}명이면 {rec.length > 1 ? `강사 ${rec.length}명 · ${TEAM_KO[rec.length] ?? rec.length} 팀으로 나눠요` : "강사 1명이 가르쳐요"}
            </p>
            <p className="mt-0.5 text-[17px] font-bold text-brand-600">{rec.map((n) => `1:${n}`).join(" + ")}</p>
            <ul className="mt-1.5 flex flex-col gap-0.5 text-[12.5px] text-ink-700">
              {lens.map((l) => {
                const total = rec.reduce((a, n) => a + (prices.table[l][n - 1] ?? 0), 0);
                return (
                  <li key={l} className="flex justify-between gap-2">
                    <span>{LEN_LABEL[l]} 1회</span>
                    <span className="tabular-nums">
                      <b>{man(total)}원</b> <span className="text-snow-500">· 1인 약 {man(Math.round(total / people / 1000) * 1000)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-1.5 text-[11.5px] text-snow-500">강습료만 표시 · 패찰은 견적에 자동 포함 · 다음 단계에서 다른 방법으로도 나눌 수 있어요</p>
          </div>
        )}
        <p className="text-[14.5px] font-bold text-ink-900">💰 강습료 (1회 · 강사 1명 기준)</p>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-center text-[12.5px] tabular-nums">
            <thead>
              <tr className="text-snow-500">
                <th className="py-1 text-left font-semibold">인원</th>
                {lens.map((l) => (
                  <th key={l} className="py-1 font-semibold">{LEN_LABEL[l]}</th>
                ))}
                {hasFC && (
                  <th className="rounded-t-lg bg-rose-50 py-1 font-semibold text-rose-600">
                    종일
                    <span className="block text-[10.5px] font-bold">풀케어 강추</span>
                    <span className="block text-[10px] font-semibold text-rose-500">패찰·점심 포함</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: sizes }, (_, i) => i + 1).map((n) => (
                <tr key={n} className={cn("border-t border-snow-300/60", hotSet.has(n) && "bg-brand-50 font-semibold")}>
                  <td className="py-1.5 text-left font-bold text-ink-900">1:{n}</td>
                  {lens.map((l) => {
                    const v = prices.table[l][n - 1];
                    return (
                      <td key={l} className="py-1.5 text-ink-900">
                        {v ? `${man(v)}원` : "-"}
                        {v && n > 1 ? <span className="block text-[11px] font-normal text-snow-500">1인 {man(Math.round(v / n / 1000) * 1000)}</span> : null}
                      </td>
                    );
                  })}
                  {hasFC && (() => {
                    const v = (prices.table.fc[n - 1] ?? 0) * 2;
                    return (
                      <td className="bg-rose-50 py-1.5 font-semibold text-rose-700">
                        {v ? `${man(v)}원` : "-"}
                        {v && n > 1 ? <span className="block text-[11px] font-normal text-rose-400">1인 {man(Math.round(v / n / 1000) * 1000)}</span> : null}
                      </td>
                    );
                  })()}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-snow-600">
          + 패찰(강습 허가권) 1인 {lens.map((l) => `${LEN_LABEL[l]} ${won(prices.pass[l])}`).join(" · ")} — 견적에 자동으로 포함돼요 · 풀케어(원데이·나이트)는 식사·사진·영상·패찰 포함
        </p>
      </div>
      <div className="border-t border-snow-300/60 pt-3">
        <p className="text-[14.5px] font-bold text-ink-900">🕘 수업 시간표</p>
        <div className="mt-2 flex flex-col gap-2">
          {PARTS.map((part) => (
            <div key={part.key}>
              {part.key === "night" && (
                <p className="mb-2 rounded-xl bg-white px-3 py-2 text-[12.5px] text-ink-700 ring-1 ring-snow-300/60">
                  🌙 <b>저녁 정설</b> {TIMES["2h"][3]?.time.slice(-5)}~{TIMES["2h"][4]?.time.slice(0, 5)} · 슬로프를 정비하는 시간이라 수업이 없어요. 야간 강습은 정설이 끝난 뒤 시작해요.
                </p>
              )}
              <div className="rounded-xl bg-white p-3 ring-1 ring-snow-300/60">
                <p className="text-[13.5px] font-bold text-ink-900">{part.label}</p>
                <ul className="mt-1 flex flex-col gap-0.5 text-[12.5px] text-ink-700">
                  {lens.map((l) => {
                    const ts = TIMES[l].filter((t) => partOf(t.time) === part.key);
                    return ts.length ? (
                      <li key={l} className="flex gap-2">
                        <span className="w-11 shrink-0 font-semibold text-snow-500">{LEN_LABEL[l]}</span>
                        <span className="flex flex-col">
                          {ts.map((t) => (
                            <span key={t.time} className="tabular-nums">{l === "2h" ? `${t.label} ${t.time}` : t.time}</span>
                          ))}
                        </span>
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** 비발디파크 매표소 리프트/렌탈 요금 안내판 사진 — 30% 할인 기준 정가를 손님이 직접 확인 */
function PriceBoard() {
  return (
    <figure className="overflow-hidden rounded-2xl ring-1 ring-snow-300/60">
      <a href="/images/vivaldi-lift-rental-price.jpg" target="_blank" rel="noreferrer" title="크게 보기">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/vivaldi-lift-rental-price.jpg"
          alt="비발디파크 매표소 리프트·렌탈 요금표 — 리프트 5·6·7시간, 렌탈 6·7·8시간, 주중·주말공휴일, 대인·소인 요금"
          width={1200}
          height={400}
          loading="lazy"
          className="block h-auto w-full"
        />
      </a>
      <figcaption className="bg-snow-100 px-3 py-2 text-[12px] leading-relaxed text-snow-600">
        📷 비발디파크 매표소 요금 안내판 (현장 사진) · 이 정가에서 <b className="text-[#03803D]">30% 할인</b>해 계산해요 · 누르면 크게 보여요
      </figcaption>
      <DiscountTable />
    </figure>
  );
}

/** 지노스키 손님 30% 할인가 표 (리프트만 / 리프트+장비 · 주중·주말 · 대인·소인) */
function DiscountTable() {
  const [mode, setMode] = useState<"lift" | "rental">("rental");
  const hours = TICKET_HOURS;
  const RH: Record<TicketHours, number> = { 5: 6, 6: 7, 7: 8 };
  const sale = (h: TicketHours, who: "adult" | "child", w: 0 | 1) =>
    roundUp100((LIFT_PRICES[h][who][w] + (mode === "rental" ? RENTAL_PRICES[h][who][w] : 0)) * (1 - LIFT_RENTAL_DISCOUNT));
  const regular = (h: TicketHours, who: "adult" | "child", w: 0 | 1) =>
    LIFT_PRICES[h][who][w] + (mode === "rental" ? RENTAL_PRICES[h][who][w] : 0);
  const rows: { label: string; who: "adult" | "child"; w: 0 | 1 }[] = [
    { label: "주중 대인", who: "adult", w: 0 },
    { label: "주중 소인", who: "child", w: 0 },
    { label: "주말 대인", who: "adult", w: 1 },
    { label: "주말 소인", who: "child", w: 1 },
  ];
  return (
    <div className="border-t border-snow-300/60 bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="whitespace-nowrap text-[14px] font-bold text-[#03803D]">30% 할인가</p>
        <div className="flex rounded-full bg-snow-100 p-0.5">
          {(["rental", "lift"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-bold",
                mode === m ? "bg-[#03C75A] text-white" : "text-snow-600"
              )}
            >
              {m === "rental" ? "리프트+장비" : "리프트만"}
            </button>
          ))}
        </div>
      </div>
      <table className="mt-2 w-full table-fixed border-collapse text-center text-[12.5px]">
        <thead>
          <tr className="bg-[#0E1A33] text-white">
            <th className="w-[26%] py-1.5 font-semibold">1인 1일</th>
            {hours.map((h) => (
              <th key={h} className="py-1.5 font-semibold">
                {h}시간
                {mode === "rental" && <span className="block text-[10.5px] font-normal text-white/70">장비 {RH[h]}시간</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.label} className={cn(i % 2 ? "bg-snow-100/60" : "bg-white", i === 2 && "border-t-2 border-snow-300")}>
              <td className={cn("py-1.5 font-semibold", r.w ? "text-rose-600" : "text-sky-700")}>{r.label}</td>
              {hours.map((h) => (
                <td key={h} className="py-1.5 tabular-nums">
                  <span className="block text-[10.5px] text-snow-400 line-through">{regular(h, r.who, r.w).toLocaleString("ko-KR")}</span>
                  <b className="text-ink-900">{sale(h, r.who, r.w).toLocaleString("ko-KR")}</b>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1.5 text-[11px] leading-relaxed text-snow-500">
        단위 원 · 주말에는 공휴일 포함 · 헬멧·의류는 할인 제외
        <br />
        <b className="text-ink-700">소인</b> 13세 이하(초등학생, 한국 나이 · 3월 중학교 입학 예정자 포함) · <b className="text-ink-700">대인</b> 14세 이상
      </p>
    </div>
  );
}

function BigCounter({ label, sub, value, max, onChange }: { label: string; sub: string; value: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-snow-300/60 px-5 py-4">
      <div>
        <p className="text-[19px] font-bold text-ink-900">{label}</p>
        <p className="text-[12.5px] text-snow-500">{sub}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`${label} 줄이기`}
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value <= 0}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-snow-300 text-ink-900 disabled:opacity-30"
        >
          <Minus size={20} />
        </button>
        <span className="w-8 text-center text-[26px] font-bold tabular-nums text-ink-900">{value}</span>
        <button
          type="button"
          aria-label={`${label} 늘리기`}
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-white disabled:opacity-30"
        >
          <Plus size={20} />
        </button>
      </div>
    </div>
  );
}

/** 2+2+1 / 인원이 많으면 3명×4 + 2명 */
function splitText(sp: number[]) {
  if (sp.length <= 4) return sp.map((n) => `1:${n}`).join(" + ");
  return [3, 2, 1]
    .map((n) => ({ n, c: sp.filter((x) => x === n).length }))
    .filter((x) => x.c)
    .map((x) => (x.c > 1 ? `1:${x.n}×${x.c}반` : `1:${x.n}`))
    .join(" + ");
}
function SplitButton({
  title,
  desc,
  sp,
  on,
  pp,
  unit = "1인 1회",
  onClick,
}: {
  title: string;
  desc: string;
  sp: number[];
  on: boolean;
  pp: number;
  unit?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-colors",
        on ? "border-brand-500 bg-brand-50" : "border-snow-300/60 bg-white hover:border-brand-300"
      )}
    >
      <span className="min-w-0">
        <span className={cn("block text-[17px] font-bold", on ? "text-brand-600" : "text-ink-900")}>
          {on && "✓ "}
          {title} <span className="tabular-nums">{splitText(sp)}</span>
        </span>
        <span className="text-[12.5px] text-snow-500">
          {desc} · 강사 {sp.length}명
        </span>
      </span>
      {pp > 0 && (
        <span className="shrink-0 text-right">
          <span className="block text-[11px] text-snow-500">{unit}</span>
          <span className="text-[15px] font-bold tabular-nums text-ink-900">약 {won(pp)}</span>
        </span>
      )}
    </button>
  );
}

function Stepper({
  value,
  min,
  max,
  onChange,
  suffix,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="줄이기"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-snow-300/70 bg-white text-ink-900 disabled:opacity-30"
      >
        <Minus size={16} />
      </button>
      <span className="min-w-[2ch] text-center text-[18px] font-bold tabular-nums text-ink-900">{value}</span>
      <button
        type="button"
        aria-label="늘리기"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-snow-300/70 bg-white text-ink-900 disabled:opacity-30"
      >
        <Plus size={16} />
      </button>
      {suffix && <span className="text-[14px] text-snow-600">{suffix}</span>}
    </div>
  );
}

function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** 연박용 기간 달력: 첫 번째 누른 날 = 첫날, 두 번째 누른 날 = 마지막 날 */
function RangeCalendar({
  start,
  days,
  onChange,
}: {
  start: string;
  days: number;
  onChange: (start: string, days: number) => void;
}) {
  // 지난 날짜 막기는 손님 폰의 오늘로 (빌드 날에 굳지 않게 · 12-22)
  const todayLive = useToday();
  const today = todayLive ?? (() => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; })();
  // 비시즌(4~10월)엔 12월부터 보여줘요
  const init = start
    ? new Date(`${start}T00:00:00`)
    : today < SEASON_OPEN_DATE
      ? SEASON_OPEN_DATE
      : today.getMonth() >= 3 && today.getMonth() <= 9
      ? new Date(today.getFullYear(), 11, 1)
      : today;
  const [view, setView] = useState({ y: init.getFullYear(), m: init.getMonth() });
  const [picking, setPicking] = useState(false); // 첫날만 고른 상태

  const startD = start ? new Date(`${start}T00:00:00`) : null;
  const endD = startD ? new Date(startD.getFullYear(), startD.getMonth(), startD.getDate() + Math.max(days, 1) - 1) : null;

  const first = new Date(view.y, view.m, 1);
  const cells: (Date | null)[] = [
    ...Array(first.getDay()).fill(null),
    ...Array.from({ length: new Date(view.y, view.m + 1, 0).getDate() }, (_, i) => new Date(view.y, view.m, i + 1)),
  ];

  function pick(d: Date) {
    const key = dateKey(d);
    if (!startD || !picking || d < startD) {
      onChange(key, 1);
      setPicking(true);
      return;
    }
    const diff = Math.round((d.getTime() - startD.getTime()) / 86400000) + 1;
    onChange(start, Math.min(diff, MAX_DAYS));
    setPicking(false);
  }

  const move = (n: number) => {
    const t = new Date(view.y, view.m + n, 1);
    setView({ y: t.getFullYear(), m: t.getMonth() });
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="이전 달"
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink-700 hover:bg-ice-200"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-[16px] font-bold text-ink-900">
          {view.y}년 {view.m + 1}월
        </span>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="다음 달"
          className="flex h-10 w-10 items-center justify-center rounded-full text-ink-700 hover:bg-ice-200"
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-7 text-center text-[12px] font-semibold text-snow-500">
        {WEEK.map((w, i) => (
          <span key={w} className={i === 0 ? "text-rose-400" : i === 6 ? "text-brand-500" : ""}>
            {w}
          </span>
        ))}
      </div>
      <div className="mt-1.5 grid grid-cols-7 gap-y-1">
        {cells.map((d, i) => {
          if (!d) return <div key={`e${i}`} />;
          const past = (!!todayLive && d < todayLive) || d < SEASON_OPEN_DATE;
          const isStart = !!startD && d.getTime() === startD.getTime();
          const isEnd = !!endD && days > 1 && d.getTime() === endD.getTime();
          const inRange = !!startD && !!endD && d > startD && d < endD;
          const wk = d.getDay();
          const red = wk === 0 || HOLIDAYS.includes(dateKey(d));
          return (
            <div
              key={dateKey(d)}
              className={cn(
                "flex h-11 items-center justify-center",
                inRange && "bg-brand-50",
                isStart && days > 1 && "rounded-l-full bg-brand-50",
                isEnd && "rounded-r-full bg-brand-50"
              )}
            >
              <button
                type="button"
                disabled={past}
                onClick={() => pick(d)}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full text-[14.5px] font-medium transition-colors",
                  past && "cursor-not-allowed text-snow-300",
                  !past && !isStart && !isEnd && (red ? "font-bold text-rose-500" : wk === 6 ? "text-brand-600" : "text-ink-800"),
                  !past && !isStart && !isEnd && "hover:bg-ice-200",
                  (isStart || isEnd) && "bg-brand-500 font-bold text-white"
                )}
              >
                {d.getDate()}
              </button>
            </div>
          );
        })}
      </div>
      {first <= SEASON_OPEN_DATE && !!todayLive && todayLive < SEASON_OPEN_DATE && (
        <p className="mt-2 rounded-xl bg-ice-100 px-3 py-2 text-center text-[12.5px] font-semibold text-brand-700">
          {SEASON_OPEN_DATE.getMonth() + 1}월 {SEASON_OPEN_DATE.getDate()}일 개장 — 그 전 날짜는 고를 수 없어요
        </p>
      )}
      <p className="mt-2 text-center text-[12px] text-snow-500">
        <span className="font-semibold text-rose-500">빨간 날(일·공휴일)</span>과 <span className="font-semibold text-brand-600">토요일</span>은 리프트·장비 주말 요금이에요
      </p>
      <p className="mt-1 text-center text-[12.5px] text-snow-500">
        {picking ? "마지막 날을 눌러주세요 (당일이면 같은 날을 한 번 더)" : "첫날을 누르고, 마지막 날을 누르면 기간이 정해져요"}
      </p>
    </div>
  );
}
