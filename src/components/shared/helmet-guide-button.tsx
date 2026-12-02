"use client";

import { useState } from "react";
import { Lightbox } from "@/components/shared/lightbox";

// ⛑️ 일반 헬멧 vs 바이저 헬멧 안내 이미지 (대표 12-02 · 영어·중국어 손님이 많이 찾음)
// 한국어판 이미지는 아직 없어서 영어·중국어 화면에서만 보여요.
const GUIDE = {
  en: { label: "See the difference", src: "/images/helmet/helmet-guide-en.jpg", alt: "Basic helmet vs visor helmet — helmets are mandatory at Vivaldi Park" },
  zh: { label: "看两种头盔的区别", src: "/images/helmet/helmet-guide-zh.jpg", alt: "普通头盔与带护目镜头盔的区别 — 维瓦尔第滑雪场必须佩戴头盔" },
} as const;

export function HelmetGuideButton({ locale, className }: { locale: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const g = locale === "en" || locale === "zh" ? GUIDE[locale] : null;
  if (!g) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          "inline-flex items-center gap-1 rounded-full border border-brand-500/40 bg-white px-3 py-1 text-[12.5px] font-semibold text-brand-600 " +
          (className ?? "")
        }
      >
        ⛑️ {g.label}
      </button>
      <Lightbox src={open ? g.src : null} alt={g.alt} onClose={() => setOpen(false)} />
    </>
  );
}
