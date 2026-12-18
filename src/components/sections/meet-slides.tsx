"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MEET_SLIDES, meetSlideUi } from "@/config/content/meet-slides";

// 만나는 곳 사진을 옆으로 넘기기 (가운데 카드 크게 · 옆 카드 흐리게 · ‹ › · 점)
export function MeetSlides() {
  const raw = useLocale();
  const loc = (raw === "en" || raw === "zh" ? raw : "ko") as "ko" | "en" | "zh";
  const ui = meetSlideUi[loc];
  const track = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);

  const mark = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const mid = t.scrollLeft + t.clientWidth / 2;
    let best = 0;
    let bd = Infinity;
    Array.from(t.children).forEach((c, i) => {
      const el = c as HTMLElement;
      const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    setCur(best);
  }, []);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(mark);
    };
    t.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    mark();
    return () => {
      t.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [mark]);

  // 세로로 페이지가 움직이지 않게 scrollIntoView 대신 가로 scrollTo
  const go = (i: number) => {
    const t = track.current;
    if (!t) return;
    const n = Math.max(0, Math.min(MEET_SLIDES.length - 1, i));
    const el = t.children[n] as HTMLElement;
    t.scrollTo({ left: el.offsetLeft - (t.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  };

  return (
    <div className="mt-8">
      <div
        ref={track}
        className="-mx-5 flex items-start snap-x snap-mandatory gap-3 overflow-x-auto px-[7%] pb-1 [scrollbar-width:none] sm:mx-auto sm:max-w-xl sm:px-[10%] [&::-webkit-scrollbar]:hidden"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(cur - 1);
          if (e.key === "ArrowRight") go(cur + 1);
        }}
        tabIndex={0}
        aria-roledescription="carousel"
      >
        {MEET_SLIDES.map((s, i) => (
          <figure
            key={s.src}
            onClick={() => i !== cur && go(i)}
            className={`m-0 w-[86%] shrink-0 snap-center overflow-hidden rounded-3xl border border-snow-300/70 bg-white text-left transition duration-300 motion-reduce:transition-none ${
              i === cur ? "" : "scale-95 opacity-55"
            }`}
          >
            <div className={`relative bg-snow-100 ${s.tall ? "aspect-square bg-white" : "aspect-[4/3]"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.src}
                alt={`${s.title[loc]} — ${s.body[loc]}`}
                loading="lazy"
                className={`h-full w-full ${s.tall ? "object-contain" : "object-cover"}`}
              />
              {!s.tall && (
              <span
                className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[13px] font-bold ${
                  s.spot === 1
                    ? "bg-amber-400 text-amber-950"
                    : s.spot
                      ? "bg-[#1e3a8a] text-white"
                      : "bg-white text-ink-900"
                }`}
              >
                {s.tag[loc]}
              </span>
              )}
            </div>
            <figcaption className="px-4 pb-4 pt-3">
              <b className="block text-[16.5px] leading-snug text-ink-900">{s.title[loc]}</b>
              <span className="mt-1 block text-[14.5px] leading-relaxed text-snow-700">{s.body[loc]}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          aria-label={ui.prev}
          onClick={() => go(cur - 1)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-snow-300 bg-white text-ink-900 transition hover:border-brand-500 disabled:opacity-40"
          disabled={cur === 0}
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex gap-1.5">
          {MEET_SLIDES.map((s, i) => (
            <button
              key={s.src}
              type="button"
              aria-label={`${i + 1} / ${MEET_SLIDES.length}`}
              onClick={() => go(i)}
              className={`h-[7px] rounded-full transition-all motion-reduce:transition-none ${
                i === cur ? "w-5 bg-brand-500" : "w-[7px] bg-snow-300"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label={ui.next}
          onClick={() => go(cur + 1)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-snow-300 bg-white text-ink-900 transition hover:border-brand-500 disabled:opacity-40"
          disabled={cur === MEET_SLIDES.length - 1}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <p className="mt-2 text-center text-[13px] text-snow-700">
        {cur + 1} / {MEET_SLIDES.length} · {ui.hint}
      </p>
    </div>
  );
}
