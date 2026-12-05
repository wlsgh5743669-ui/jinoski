"use client";

import { useEffect } from "react";

/** 화면 안에서 언어 쪽으로 옮겨 가도 <html lang>을 그 언어로 맞춰요 (첫 로딩은 layout의 짧은 script가 맡음 · 12-05) */
export function HtmlLang({ locale }: { locale: string }) {
  useEffect(() => {
    if (document.documentElement.lang !== locale) document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
