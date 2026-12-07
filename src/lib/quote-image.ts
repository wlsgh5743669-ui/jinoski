import { trQuote, type QLocale } from "@/lib/quote-i18n";
// 견적 결과를 PNG 이미지로 그려요 (손님이 저장해서 카톡으로 사진 전송용)

export type QuoteImageData = {
  title: string; // 2박 3일 · 2시간 · 하루 2회 · 수업 6회
  total: string;
  totalSub: string; // 2팀 6명 · 1인 평균 …
  grand?: string; // 총 합계 금액 (크게 · 파란 상자)
  grandLabel?: string;
  /** 1인당 금액 풀어보기: 사람마다 강습료(몇 시간) · 패찰 · 리프트 · 장비 · 헬멧 → 합계 */
  persons?: {
    label: string; sub: string; pay: number; count?: number; // count: 금액이 같은 사람 수 (표 하나로 묶음)
    tags?: string[]; // 머리줄 오른쪽 딱지: 반 구성(1:2 두 팀) · 풀케어 · VIP (대표 11-28)
    rows: { date: string; lessonLabel: string; lesson: number; lift: number; liftLabel: string; rent: number; rentLabel: string; helm: number; helmLabel: string; total: number }[];
  }[];
  schedule: { left: string; right: string }[];
  teams: { name: string; amount: string; lines: string[] }[];
  notes: string[];
  grandTop?: boolean; // 위쪽 총 합계 상자 (기본 보임)
  payNote?: string; // 계좌 위: 언제 입금하는지
  refund?: string | string[]; // 계좌 아래: 환불 규정 (여러 줄이면 한 줄씩)
  phone: string;
};

const W = 1080;
const PAD = 72;
const NAVY = "#0E1A33";
const BLUE = "#2DA8FF";
const INK = "#0A0B0D";
const GRAY = "#6B7280";
const LINE = "#E5E7EB";
const GREEN = "#03A94F";
/** 💳 입금 계좌 (견적서 맨 아래 · 한국어 견적서에만) */
const BANK = { name: "국민은행", account: "01040477711", holder: "박진호(지노컴퍼니)" };

function font(size: number, weight = 500) {
  return `${weight} ${size}px "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif`;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  // 띄어쓰기 단위로 줄바꿈 (한 단어가 너무 길 때만 글자 단위)
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= max) {
        line = next;
        continue;
      }
      if (line) out.push(line);
      line = "";
      for (const ch of word) {
        if (ctx.measureText(line + ch).width > max && line) {
          out.push(line);
          line = ch;
        } else line += ch;
      }
    }
    out.push(line);
  }
  return out;
}

export async function renderQuoteImage(
  d: QuoteImageData,
  type: "image/png" | "image/jpeg" = "image/png",
  loc: QLocale = "ko",
  /** simple: 총 합계 · 시간표 · 계좌만 (카톡 미리보기용 한 장) / detail: 날짜별 1인 금액표까지 */
  mode: "simple" | "detail" = "detail"
): Promise<Blob> {
  if (mode === "simple") d = { ...d, persons: [], teams: [], notes: [...d.notes.filter((n) => n.startsWith("🎯")), ...d.notes.slice(-1)], grandTop: false } as QuoteImageData;
  const tr = (s: string) => trQuote(s, loc);
  if (document.fonts?.ready) await document.fonts.ready;
  const inner = W - PAD * 2;
  // 1) 높이 계산용 그리기 함수 (dry=true면 위치만 계산)
  const draw = (ctx: CanvasRenderingContext2D, dry: boolean) => {
    let y = 0;
    // 헤더
    if (!dry) {
      ctx.fillStyle = NAVY;
      ctx.fillRect(0, 0, W, 230);
      ctx.fillStyle = "#fff";
      ctx.font = font(40, 800);
      ctx.fillText("JINO", PAD, 96);
      const w = ctx.measureText("JINO").width;
      ctx.fillStyle = BLUE;
      ctx.fillText("SKI", PAD + w, 96);
      // 제목과 오른쪽 안내가 겹치지 않게 제목 글자 크기를 줄여요 (영어·중국어)
      ctx.font = font(26, 500);
      const subW = ctx.measureText(tr("비발디파크 스키·보드 강습")).width;
      let ts = 54;
      for (; ts > 36; ts -= 2) {
        ctx.font = font(ts, 800);
        if (ctx.measureText(tr("가족·연박 견적서")).width + subW + 30 <= W - PAD * 2) break;
      }
      ctx.fillStyle = "#fff";
      ctx.fillText(tr("가족·연박 견적서"), PAD, 172);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = font(26, 500);
      const now = new Date();
      ctx.textAlign = "right";
      ctx.fillText(tr(`${now.getFullYear()}.${now.getMonth() + 1}.${now.getDate()} 기준`), W - PAD, 96);
      ctx.fillText(tr("비발디파크 스키·보드 강습"), W - PAD, 172);
      ctx.textAlign = "left";
    }
    y = 230 + 70;

    // 요약
    ctx.font = font(30, 600);
    if (!dry) {
      ctx.fillStyle = GRAY;
      ctx.fillText(d.title, PAD, y);
    }
    y += 86;
    // 1인 금액 줄이 화면을 넘으면 글자를 줄여요
    for (let fs = 70; fs >= 40; fs -= 2) {
      ctx.font = font(fs, 800);
      if (ctx.measureText(d.total).width <= W - PAD * 2) break;
    }
    if (!dry) {
      ctx.fillStyle = INK;
      ctx.fillText(d.total, PAD, y);
    }
    y += 50;
    ctx.font = font(26, 500);
    if (!dry) {
      ctx.fillStyle = GRAY;
      ctx.fillText(d.totalSub, PAD, y);
    }
    y += 50;
    // 💙 총 합계: 한눈에 보이게 파란 상자 + 큰 글씨 (간단 보기는 맨 아래 상자에만)
    if (d.grand && d.grandTop !== false) {
      const top = y - 10, h = 112;
      if (!dry) {
        ctx.fillStyle = "#EAF5FF";
        if (typeof ctx.roundRect === "function") { ctx.beginPath(); ctx.roundRect(PAD, top, inner, h, 20); ctx.fill(); }
        else ctx.fillRect(PAD, top, inner, h);
        ctx.fillStyle = BLUE;
        ctx.fillRect(PAD, top + 18, 6, h - 36);
        ctx.fillStyle = NAVY;
        ctx.font = font(32, 800);
        ctx.fillText(d.grandLabel ?? "총 합계", PAD + 32, top + h / 2 + 12);
        let gs = 56;
        for (; gs >= 36; gs -= 2) {
          ctx.font = font(gs, 800);
          if (ctx.measureText(d.grand).width <= inner - 260) break;
        }
        ctx.fillStyle = "#0B6BCB";
        ctx.textAlign = "right";
        ctx.fillText(d.grand, W - PAD - 32, top + h / 2 + gs * 0.36);
        ctx.textAlign = "left";
      }
      y = top + h + 46;
    }

    const section = (title: string) => {
      if (!dry) {
        ctx.fillStyle = LINE;
        ctx.fillRect(PAD, y, inner, 2);
      }
      y += 60;
      ctx.font = font(28, 700);
      if (!dry) {
        ctx.fillStyle = BLUE;
        ctx.fillText(title, PAD, y);
      }
      y += 24;
    };

    section(tr("시간표"));
    for (const r of d.schedule) {
      y += 46;
      ctx.font = font(29, 600);
      if (!dry) {
        ctx.fillStyle = INK;
        ctx.fillText(r.left, PAD, y);
        ctx.textAlign = "right";
        ctx.font = font(29, 500);
        ctx.fillText(r.right, W - PAD, y);
        ctx.textAlign = "left";
      }
    }
    y += 34;

    // 💰 1인당 금액: 사람마다 날짜별 표 (강습 · 리프트 · 장비 · 헬멧 · 그날 합계) + 총합
    if (d.persons?.length) {
      section(tr("1인당 금액 (날짜별)"));
      const n = (v: number) => (v ? v.toLocaleString(loc === "ko" ? "ko-KR" : "en-US") : "-");
      const C = [ // 오른쪽 끝 x
        { h: tr("강습"), s: tr("패찰 포함"), x: PAD + 400 },
        { h: tr("리프트"), s: "30%↓", x: PAD + 530 },
        { h: tr("장비"), s: "30%↓", x: PAD + 645 },
        { h: tr("헬멧"), s: "", x: PAD + 750 },
        { h: tr("합계"), s: loc === "ko" ? "(원)" : "(KRW)", x: W - PAD - 20 },
      ];
      for (const p of d.persons) {
        y += 30;
        const top = y;
        const cnt = p.count ?? 1;
        const tags = p.tags ?? [];
        // 딱지가 있으면 「1인 금액 · N명 = …」은 이름 아래 둘째 줄로
        const nameH = cnt > 1 && tags.length ? 108 : 76;
        const h = nameH + 70 + p.rows.length * 74 + 72;
        if (!dry) {
          ctx.fillStyle = "#F8FAFC";
          if (typeof ctx.roundRect === "function") { ctx.beginPath(); ctx.roundRect(PAD, top, inner, h, 18); ctx.fill(); }
          else ctx.fillRect(PAD, top, inner, h);
          // 오른쪽 딱지 (반 구성 · 풀케어 · VIP) — 오른쪽 끝부터 왼쪽으로
          ctx.font = font(21, 800);
          let tx = W - PAD - 20;
          for (const t of [...tags].reverse()) {
            const tw = ctx.measureText(t).width + 30;
            const gold = t === "VIP" || t === "풀케어" || t === "Full Care";
            ctx.fillStyle = gold ? NAVY : "#E0F2FE";
            if (typeof ctx.roundRect === "function") { ctx.beginPath(); ctx.roundRect(tx - tw, top + 22, tw, 40, 20); ctx.fill(); }
            else ctx.fillRect(tx - tw, top + 22, tw, 40);
            ctx.fillStyle = gold ? "#FFCD5A" : "#0B6BCB";
            ctx.textAlign = "center"; ctx.fillText(t, tx - tw / 2, top + 50); ctx.textAlign = "left";
            tx -= tw + 10;
          }
          const room = tx - (PAD + 20) - 16; // 이름 + 반 설명이 들어갈 자리
          // 이름
          ctx.fillStyle = INK; ctx.font = font(30, 800);
          let lab = p.label;
          const limit = tags.length ? room - 220 : inner - 380;
          while (lab.length > 4 && ctx.measureText(lab).width > limit) lab = lab.slice(0, -2) + "…";
          ctx.fillText(lab, PAD + 20, top + 52);
          const lw = ctx.measureText(lab).width;
          ctx.fillStyle = GRAY; ctx.font = font(22, 500);
          ctx.fillText(p.sub, PAD + 20 + lw + 14, top + 52);
          if (cnt > 1) {
            ctx.textAlign = "right"; ctx.fillStyle = "#0B6BCB"; ctx.font = font(22, 700);
            ctx.fillText(loc === "ko" ? `1인 금액 · ${cnt}명 = ${(p.pay * cnt).toLocaleString("ko-KR")}원` : `per person · ×${cnt} = ₩${(p.pay * cnt).toLocaleString("en-US")}`, W - PAD - 20, tags.length ? top + 92 : top + 52);
            ctx.textAlign = "left";
          }
          // 머리줄
          const hy = top + nameH;
          ctx.fillStyle = "#E2E8F0"; ctx.fillRect(PAD, hy, inner, 62);
          ctx.fillStyle = GRAY; ctx.font = font(22, 700);
          ctx.fillText(tr("날짜"), PAD + 20, hy + 38);
          ctx.textAlign = "right";
          C.forEach((c, i) => {
            ctx.fillStyle = i === C.length - 1 ? NAVY : GRAY; ctx.font = font(22, 700);
            ctx.fillText(c.h, c.x, hy + (c.s ? 28 : 38));
            if (c.s) { ctx.fillStyle = "#94A3B8"; ctx.font = font(16, 500); ctx.fillText(c.s, c.x, hy + 52); }
          });
          ctx.textAlign = "left";
          // 날짜별 줄
          p.rows.forEach((r, i) => {
            const ry = hy + 62 + i * 74;
            ctx.fillStyle = INK; ctx.font = font(23, 700);
            const [dd, ...rest] = r.date.split(" ");
            ctx.fillText(rest.join(" ") || dd, PAD + 20, ry + 34);
            ctx.fillStyle = GRAY; ctx.font = font(18, 500);
            ctx.fillText(rest.length ? dd : "", PAD + 20, ry + 60);
            const cells: [number, string][] = [[r.lesson, r.lessonLabel], [r.lift, r.liftLabel], [r.rent, r.rentLabel], [r.helm, r.helmLabel], [r.total, ""]];
            ctx.textAlign = "right";
            cells.forEach(([v, lab], k) => {
              const last = k === cells.length - 1;
              ctx.fillStyle = last ? "#0B6BCB" : INK; ctx.font = font(last ? 24 : 22, last ? 800 : 600);
              ctx.fillText(n(v), C[k].x, ry + 34);
              if (lab) { ctx.fillStyle = GRAY; ctx.font = font(17, 500); ctx.fillText(lab, C[k].x, ry + 60); }
            });
            ctx.textAlign = "left";
            ctx.fillStyle = LINE; ctx.fillRect(PAD + 16, ry + 73, inner - 32, 1);
          });
          // 총합 줄
          const ty = hy + 62 + p.rows.length * 74;
          const sum = (f: (r: (typeof p.rows)[number]) => number) => p.rows.reduce((a, r) => a + f(r), 0);
          ctx.fillStyle = NAVY; ctx.font = font(24, 800);
          ctx.fillText(tr("총합"), PAD + 20, ty + 46);
          ctx.textAlign = "right";
          [sum((r) => r.lesson), sum((r) => r.lift), sum((r) => r.rent), sum((r) => r.helm)].forEach((v, k) => {
            ctx.fillStyle = INK; ctx.font = font(22, 800); ctx.fillText(n(v), C[k].x, ty + 46);
          });
          ctx.fillStyle = "#0B6BCB"; ctx.font = font(27, 800);
          ctx.fillText(n(p.pay), C[4].x, ty + 47);
          ctx.textAlign = "left";
        }
        y = top + h;
      }
      y += 40;
    }

    if (d.teams.length) section(tr("금액 내역"));
    for (const t of d.teams) {
      y += 52;
      ctx.font = font(32, 700);
      if (!dry) {
        ctx.fillStyle = INK;
        ctx.fillText(t.name, PAD, y);
        ctx.textAlign = "right";
        ctx.fillText(t.amount, W - PAD, y);
        ctx.textAlign = "left";
      }
      ctx.font = font(25, 500);
      for (const l of t.lines) {
        for (const w of wrap(ctx, l, inner)) {
          y += 38;
          if (!dry) {
            ctx.fillStyle = l.includes("30%") ? GREEN : GRAY;
            ctx.fillText(w, PAD, y);
          }
        }
      }
      y += 10;
    }
    y += 30;

    // 안내
    if (!dry) {
      ctx.fillStyle = LINE;
      ctx.fillRect(PAD, y, inner, 2);
    }
    y += 20;
    ctx.font = font(23, 500);
    for (const n of d.notes) {
      for (const w of wrap(ctx, `· ${n}`, inner)) {
        y += 36;
        if (!dry) {
          ctx.fillStyle = GRAY;
          ctx.fillText(w, PAD, y);
        }
      }
    }
    y += 60;

    // 💳 맨 아래: 총 합계 + 입금 계좌
    if (d.grand) {
      const bank = loc === "ko";
      const refunds = (Array.isArray(d.refund) ? d.refund : d.refund ? [d.refund] : []).filter(Boolean);
      const extra = bank && d.payNote ? 1 : 0;
      const h = (bank ? 236 : 120) + extra * 44 + refunds.length * 34 + (extra || refunds.length ? 16 + (refunds.length ? 10 : 0) : 0);
      if (!dry) {
        ctx.fillStyle = "#F8FAFC";
        if (typeof ctx.roundRect === "function") { ctx.beginPath(); ctx.roundRect(PAD, y, inner, h, 20); ctx.fill(); }
        else ctx.fillRect(PAD, y, inner, h);
        ctx.strokeStyle = "#CBD5E1"; ctx.lineWidth = 2;
        if (typeof ctx.roundRect === "function") { ctx.beginPath(); ctx.roundRect(PAD, y, inner, h, 20); ctx.stroke(); }
        ctx.fillStyle = NAVY;
        ctx.font = font(32, 800);
        ctx.fillText(d.grandLabel ?? tr("총 합계"), PAD + 36, y + 74);
        ctx.fillStyle = "#0B6BCB";
        ctx.font = font(48, 800);
        ctx.textAlign = "right";
        ctx.fillText(d.grand, W - PAD - 36, y + 80);
        ctx.textAlign = "left";
        if (bank) {
          ctx.fillStyle = LINE;
          ctx.fillRect(PAD + 36, y + 116, inner - 72, 2);
          ctx.fillStyle = GRAY;
          ctx.font = font(26, 600);
          ctx.fillText("입금 계좌", PAD + 36, y + 170);
          ctx.fillStyle = INK;
          ctx.font = font(34, 800);
          ctx.textAlign = "right";
          ctx.fillText(`${BANK.name} ${BANK.account}`, W - PAD - 36, y + 172);
          ctx.fillStyle = GRAY;
          ctx.font = font(26, 600);
          ctx.fillText(`예금주 ${BANK.holder}`, W - PAD - 36, y + 214);
          ctx.textAlign = "left";
        }
        // 입금 시점 · 환불 규정
        let ny = y + (bank ? 236 : 120) + 18;
        ctx.fillStyle = LINE; ctx.fillRect(PAD + 36, ny - 22, inner - 72, 2);
        if (bank && d.payNote) {
          ctx.fillStyle = "#B45309"; ctx.font = font(24, 700);
          ctx.fillText(`💳 ${d.payNote}`, PAD + 36, ny + 16);
          ny += 44;
        }
        ctx.fillStyle = GRAY; ctx.font = font(21, 500);
        for (const line of refunds) {
          let rt = line;
          while (rt.length > 4 && ctx.measureText(rt).width > inner - 72) rt = rt.slice(0, -2) + "…";
          ctx.fillText(rt, PAD + 36, ny + 16);
          ny += 34;
        }
      }
      y += h + 56;
    }

    // 하단 연락처
    if (!dry) {
      ctx.fillStyle = "#F1F7FF";
      ctx.fillRect(0, y, W, 196);
      ctx.fillStyle = INK;
      ctx.font = font(30, 700);
      ctx.fillText(tr(`문의  ${d.phone}  ·  카카오톡 「지노스키」`), PAD, y + 66);
      ctx.fillStyle = GRAY;
      ctx.font = font(25, 500);
      ctx.fillText(tr("이 이미지를 카톡으로 보내주시면 바로 확인해 드려요"), PAD, y + 112);
      ctx.font = font(23, 500);
      ctx.fillStyle = "#94A3B8";
      ctx.fillText(`jinoski.com/${loc}/quote`, PAD, y + 152);
    }
    y += 196;
    return y;
  };

  const probe = document.createElement("canvas").getContext("2d")!;
  const height = Math.ceil(draw(probe, true));
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, height);
  ctx.textBaseline = "alphabetic";
  draw(ctx, false);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), type, 0.85)
  );
}
