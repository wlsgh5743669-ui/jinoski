"use client";

import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { locales } from "@/config/site";
import { cn } from "@/lib/utils";

const LABELS: Record<string, string> = { ko: "KO", en: "EN", zh: "中" };

/** 한국어로만 있는 쪽 → 영어·중국어로 바꾸면 「없는 쪽」이 떠서, 그 언어의 가까운 쪽으로 보내요 (12-02 점검) */
const KO_ONLY: [string, string][] = [
  ["/store", "/"],
  ["/answers", "/faq"],
  ["/reserve/season", "/reserve"],
];
const pathFor = (pathname: string, l: string) => {
  if (l === "ko") return pathname;
  const hit = KO_ONLY.find(([p]) => pathname === p || pathname.startsWith(`${p}/`));
  return hit ? hit[1] : pathname;
};

export function LanguageSwitcher({
  className,
  dark,
  touch,
}: {
  className?: string;
  dark?: boolean;
  /** 휴대폰 위쪽 줄용: 손가락으로 누르기 쉽게 조금 크게 (대표 11-17) */
  touch?: boolean;
}) {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => {
            if (l === locale) return;
            // 주소 뒤 ?… 도 그대로 (견적 링크로 연 화면에서 언어를 바꿔도 견적이 안 사라지게 · 12-02)
            // 페이지를 새로 불러와요: 화면 안에서만 바꾸면 브라우저 번역(예: 중국어→한국어)이 켜진 채로 남아
            // 한국어 글자를 또 번역해 「외국어」→「외계」처럼 깨졌어요 (대표 12-05)
            const p = pathFor(pathname, l);
            const path = p === "/" ? "/" : `${p.replace(/\/+$/, "")}/`;
            window.location.assign(`/${l}${path}${window.location.search}${window.location.hash}`);
          }}
          aria-current={l === locale}
          className={cn(
            "rounded-full font-semibold transition-colors",
            touch ? "min-w-[34px] px-2.5 py-1.5 text-[13px]" : "px-2.5 py-1 text-[12.5px]",
            l === locale
              ? "bg-brand-500 text-white"
              : dark
                ? "text-white/60 hover:text-white"
                : "text-snow-500 hover:text-ink-900"
          )}
        >
          {LABELS[l]}
        </button>
      ))}
    </div>
  );
}
