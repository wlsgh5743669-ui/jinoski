"use client";

import { useSyncExternalStore } from "react";

/**
 * 손님 폰의 「오늘」(0시 기준).
 * 그냥 new Date()를 화면 그릴 때 쓰면 홈페이지를 만든 날(빌드 날)이 HTML에 굳어서,
 * 올린 뒤 며칠 지나면 지난 날짜가 달력에서 눌렸어요(12-22 점검).
 * 서버(빌드)에서는 null → 브라우저에서 곧바로 진짜 오늘로 다시 그려요.
 */
const noSubscribe = () => () => {};
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

export function useToday(): Date | null {
  const key = useSyncExternalStore(noSubscribe, todayKey, () => "");
  if (!key) return null;
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}
