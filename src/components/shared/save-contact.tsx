"use client";

import { Check, Contact, Copy, ExternalLink } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { trackEvent } from "@/components/shared/analytics";
import { cn } from "@/lib/utils";

/**
 * 📇 지노스키 연락처 저장 단추 (11-30 대표 「고고」)
 * - 누르면 /contact/jinoski-{ko|en|zh}.vcf → 아이폰은 「새로운 연락처」 화면, 안드로이드는 연락처 앱으로
 * - 카톡 안에서 열면 연락처 파일이 안 열려서 → 「다른 브라우저로 열기」(카톡 외부 브라우저 주소)
 * - 인스타·페이스북·라인 안 브라우저 → 「⋯ 눌러 브라우저로 열기」 안내
 * 손님 정보는 받지 않아요(우리 연락처를 건네기만).
 */

const PHONE = { ko: "010-4047-7711", intl: "+82 10-4047-7711" };

const T = {
  ko: {
    save: "지노스키 연락처 저장",
    copy: "번호만 복사",
    copied: "복사했어요",
    lead: `담당자가 ${PHONE.ko}로 연락드려요. 모르는 번호로 넘기지 않게 저장해 두세요.`,
    kakao: "카카오톡 안에서는 연락처 저장이 안 될 수 있어요. 아래 단추로 열어 주세요.",
    kakaoBtn: "다른 브라우저로 열기",
    inapp: "앱 안에서는 연락처 저장이 안 될 수 있어요. 오른쪽 위 ⋯ 를 눌러 「브라우저로 열기」 해 주세요.",
  },
  en: {
    save: "Save JinoSki contact",
    copy: "Copy number",
    copied: "Copied",
    lead: `We'll contact you from ${PHONE.intl} (also on WhatsApp). Save it so you don't miss us.`,
    kakao: "Saving a contact may not work inside KakaoTalk. Open this page in your browser.",
    kakaoBtn: "Open in browser",
    inapp: "Saving a contact may not work inside this app. Tap ⋯ at the top right and choose “Open in browser”.",
  },
  zh: {
    save: "保存 JinoSki 联系方式",
    copy: "复制号码",
    copied: "已复制",
    lead: `我们会用 ${PHONE.intl} 联系您（也可用 WhatsApp），请先保存以免错过。`,
    kakao: "在 KakaoTalk 内可能无法保存联系人，请用浏览器打开本页。",
    kakaoBtn: "用浏览器打开",
    inapp: "在应用内可能无法保存联系人。请点右上角 ⋯ 选择「在浏览器中打开」。",
  },
} as const;

type Loc = keyof typeof T;
type Env = "browser" | "kakao" | "inapp";

const noop = () => () => {};
function detectEnv(): Env {
  const ua = navigator.userAgent || "";
  if (/KAKAOTALK/i.test(ua)) return "kakao";
  if (/Instagram|FBAN|FBAV|FB_IAB|Line\//i.test(ua)) return "inapp";
  return "browser";
}

export function SaveContact({
  locale,
  tone = "light",
  lead = false,
  className,
}: {
  locale: string;
  /** dark = 남색 바탕(맨 아래 연락처 칸) */
  tone?: "light" | "dark";
  /** 문의 보낸 뒤 화면: 「담당자가 …로 연락드려요」 한 줄 같이 */
  lead?: boolean;
  className?: string;
}) {
  const loc: Loc = locale in T ? (locale as Loc) : "ko";
  const t = T[loc];
  const phone = loc === "ko" ? PHONE.ko : PHONE.intl;
  // 정적 페이지라 서버에선 「browser」, 휴대폰에서 그린 뒤 앱 안 브라우저인지 봐요
  const env = useSyncExternalStore(noop, detectEnv, () => "browser" as Env);
  const [copied, setCopied] = useState(false);

  const copy = () => {
    trackEvent("save_contact", { how: "copy", env });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = phone;
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {}
      ta.remove();
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(phone).catch(fallback);
    else fallback();
  };

  const dark = tone === "dark";
  const main = cn(
    "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition-colors",
    dark ? "bg-white text-ink-900 hover:bg-white/90" : "bg-ink-900 text-white hover:bg-ink-800",
  );
  const sub = cn(
    "inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-[14px] font-semibold ring-1 transition-colors",
    dark ? "text-white/80 ring-white/20 hover:text-white" : "text-ink-900 ring-snow-300 hover:ring-ink-900/40",
  );

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {lead && (
        <p className={cn("text-[13.5px] leading-relaxed", dark ? "text-white/60" : "text-snow-700")}>{t.lead}</p>
      )}
      {env !== "browser" && (
        <p
          className={cn(
            "rounded-xl px-3.5 py-2.5 text-left text-[13px] leading-relaxed",
            dark ? "bg-white/10 text-white/80" : "bg-amber-50 text-amber-900 ring-1 ring-amber-200",
          )}
        >
          {env === "kakao" ? t.kakao : t.inapp}
        </p>
      )}
      {env === "kakao" ? (
        <a
          className={main}
          href={`kakaotalk://web/openExternal?url=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "https://jinoski.com/")}`}
          onClick={(e) => {
            // 맨 아래 칸은 페이지를 옮겨도 그대로라 → 누를 때 지금 주소로
            e.preventDefault();
            trackEvent("save_contact", { how: "open_external", env });
            window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(window.location.href)}`;
          }}
        >
          <ExternalLink size={17} /> {t.kakaoBtn}
        </a>
      ) : (
        <a
          className={main}
          href={`/contact/jinoski-${loc}.vcf`}
          type="text/vcard"
          onClick={() => trackEvent("save_contact", { how: "vcf", env })}
        >
          <Contact size={18} /> {t.save}
        </a>
      )}
      <button type="button" onClick={copy} className={sub}>
        {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? t.copied : `${t.copy} · ${phone}`}
      </button>
    </div>
  );
}
