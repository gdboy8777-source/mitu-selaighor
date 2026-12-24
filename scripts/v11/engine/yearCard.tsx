import React from "react";
import type { Timeline } from "./timeline";
import { FONT } from "./fonts";
import { H, W } from "./consts";

// ═════════════════════════════════════════════════════════════════════════
//  v10 · সাল-মোশন-গ্রাফিক্স: সংলাপ বা ধারাভাষ্যে "উনিশশো আটানব্বই সাল" / "১৯৯৮ সালে" / "2004" এলেই
//  সিনেমাটিক টাইটেল-কার্ড: লেটারবক্স-বার, সেপিয়া-ভিগনেট, ঘুরন্ত অঙ্ক যা এক-এক করে থেমে সাল গড়ে, সোনালি রেখা, ফিল্ম-স্ক্র্যাচ।
// ═════════════════════════════════════════════════════════════════════════

const ONES = ["শূন্য","এক","দুই","তিন","চার","পাঁচ","ছয়","সাত","আট","নয়","দশ","এগারো","বারো","তেরো","চৌদ্দ","পনেরো","ষোলো","সতেরো","আঠারো","উনিশ","বিশ","একুশ","বাইশ","তেইশ","চব্বিশ","পঁচিশ","ছাব্বিশ","সাতাশ","আটাশ","উনত্রিশ","ত্রিশ","একত্রিশ","বত্রিশ","তেত্রিশ","চৌত্রিশ","পঁয়ত্রিশ","ছত্রিশ","সাঁইত্রিশ","আটত্রিশ","উনচল্লিশ","চল্লিশ","একচল্লিশ","বিয়াল্লিশ","তেতাল্লিশ","চুয়াল্লিশ","পঁয়তাল্লিশ","ছেচল্লিশ","সাতচল্লিশ","আটচল্লিশ","উনপঞ্চাশ","পঞ্চাশ","একান্ন","বাহান্ন","তিপ্পান্ন","চুয়ান্ন","পঞ্চান্ন","ছাপ্পান্ন","সাতান্ন","আটান্ন","উনষাট","ষাট","একষট্টি","বাষট্টি","তেষট্টি","চৌষট্টি","পঁয়ষট্টি","ছেষট্টি","সাতষট্টি","আটষট্টি","উনসত্তর","সত্তর","একাত্তর","বাহাত্তর","তিয়াত্তর","চুয়াত্তর","পঁচাত্তর","ছিয়াত্তর","সাতাত্তর","আটাত্তর","উনআশি","আশি","একাশি","বিরাশি","তিরাশি","চুরাশি","পঁচাশি","ছিয়াশি","সাতাশি","অষ্টাশি","উননব্বই","নব্বই","একানব্বই","বিরানব্বই","তিরানব্বই","চুরানব্বই","পঁচানব্বই","ছিয়ানব্বই","সাতানব্বই","আটানব্বই","নিরানব্বই"];
/** বানান-ভেদ: ঊ/উ, ঁ-হীন রূপ, আটাশি/অষ্টাশি ইত্যাদি */
const ALIASES: Record<string, number> = { "পাঁচ": 5, "পনের": 15, "ষোল": 16, "আঠার": 18, "সতের": 17, "বার": 12, "তের": 13, "একাশী": 81, "আটাশি৮": 88, "আটাশী": 88, "পঁচিশ": 25, "পচিশ": 25, "পঁয়ত্রিশ": 35, "পয়ত্রিশ": 35, "উনিশ": 19, "ঊনিশ": 19 };

const norm = (t: string) => t.replace(/ঊ/g, "উ").replace(/ঈ/g, "ই").replace(/[\u200c\u200d]/g, "").replace(/\s+/g, " ").trim();
const WORDS: [string, number][] = [
  ...ONES.map((w, i) => [norm(w), i] as [string, number]).filter(([, n]) => n >= 1),
  ...Object.entries(ALIASES).map(([w, n]) => [norm(w), n] as [string, number]),
].sort((a, b) => b[0].length - a[0].length);
const WORD_RE = WORDS.map(([w]) => w).join("|");
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export const toBn = (n: number | string) => String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
const fromBnDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
const wordVal = (w: string) => WORDS.find(([x]) => x === w)?.[1] ?? 0;

export interface YearHit { year: number; phrase: string }
/** টেক্সটে সাল থাকলে (১৮০০–২০৯৯) ফেরত দেয় */
export function findYear(text: string): YearHit | null {
  const t = norm(text);
  // ১) অঙ্ক: ১৯৯৮ / 1998 (সাল-প্রসঙ্গ থাকলে অথবা একা ৪-অঙ্কের সংখ্যা)
  const dm = t.match(/(?<![0-9০-৯,.])([0-9০-৯]{4})(?![0-9০-৯])\s*(সালে?|সনে?|খ্রিস্টাব্দে?|খ্রিষ্টাব্দে?|ইং)?/);
  if (dm) {
    const y = Number(fromBnDigits(dm[1]));
    if (y >= 1800 && y <= 2099) return { year: y, phrase: dm[0].trim() };
  }
  // ২) শব্দ: (উনিশ|আঠারো|সতেরো)শো/শ [সংখ্যা-শব্দ] সাল | দুই হাজার [সংখ্যা-শব্দ] সাল
  const re = new RegExp(`(উনিশ|আঠারো|আঠার|সতেরো|সতের)\\s?(?:শো|শ)\\s?(${WORD_RE})?\\s?(সালে?|সনে?|খ্রিস্টাব্দে?|খ্রিষ্টাব্দে?|ইং)`);
  const m = t.match(re);
  if (m) {
    const base = m[1].startsWith("উনিশ") ? 1900 : m[1].startsWith("আঠার") ? 1800 : 1700;
    return { year: base + (m[2] ? wordVal(m[2]) : 0), phrase: m[0].trim() };
  }
  const re2 = new RegExp(`(?:দুই|দু)\\s?হাজার\\s?(${WORD_RE})?\\s?(সালে?|সনে?|খ্রিস্টাব্দে?|খ্রিষ্টাব্দে?|ইং)`);
  const m2 = t.match(re2);
  if (m2) return { year: 2000 + (m2[1] ? wordVal(m2[1]) : 0), phrase: m2[0].trim() };
  return null;
}

export interface YearEv { year: number; phrase: string; f0: number; f1: number }
export const YEAR_DUR = 118;
export function yearEvents(tl: Timeline): YearEv[] {
  const out: YearEv[] = [];
  const add = (text: string, f0: number, f1: number) => {
    const h = findYear(text);
    if (!h) return;
    // একই সালের কার্ড বারবার নয় – ৩০০ ফ্রেমের মধ্যে একই সাল দ্বিতীয়বার এলে বাদ
    if (out.some((e) => e.year === h.year && Math.abs(e.f0 - f0) < 300)) return;
    out.push({ ...h, f0, f1: f0 + Math.min(YEAR_DUR, Math.max(84, f1 - f0 + 20)) });
  };
  for (const n of tl.narr) add(n.text, n.f0 + 2, n.f1);
  for (const l of tl.lines) add(l.text, l.start, l.end);
  return out.sort((a, b) => a.f0 - b.f0);
}

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (v: number) => { const c = cl(v); return c * c * (3 - 2 * c); };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** কার্ডের জন্য নিরাপদ এলাকা – স্পিচ-বাবল এখানে বসে না */
export const YEAR_RECT = { x: 470, y: 60, w: 980, h: 300 };

export const YearCard: React.FC<{ ev: YearEv; f: number }> = ({ ev, f }) => {
  const t = f - ev.f0;
  const D = ev.f1 - ev.f0;
  if (t < 0 || t > D) return null;
  const inn = sm(t / 14), out = sm((D - t) / 16);
  const k = Math.min(inn, out);
  const digits = toBn(ev.year).split("");
  const cx = W / 2, cy = 212;
  const ken = 1 + t * 0.00028;
  const lockAt = (i: number) => 20 + i * 8;
  const barH = 58 * k;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <defs>
        <radialGradient id="yc-vig" cx="50%" cy="38%" r="75%">
          <stop offset="0.35" stopColor="#1a0f05" stopOpacity={0} />
          <stop offset="1" stopColor="#1a0f05" stopOpacity={0.72} />
        </radialGradient>
        <linearGradient id="yc-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff2b8" />
          <stop offset="0.5" stopColor="#f2b533" />
          <stop offset="1" stopColor="#b3701a" />
        </linearGradient>
        <linearGradient id="yc-band" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a0f05" stopOpacity={0} />
          <stop offset="0.25" stopColor="#1a0f05" stopOpacity={0.72} />
          <stop offset="0.75" stopColor="#1a0f05" stopOpacity={0.72} />
          <stop offset="1" stopColor="#1a0f05" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* সেপিয়া + ভিগনেট */}
      <rect width={W} height={H} fill="#8a5a22" opacity={0.2 * k} style={{ mixBlendMode: "multiply" }} />
      <rect width={W} height={H} fill="url(#yc-vig)" opacity={k} />
      {/* লেটারবক্স */}
      <rect x={0} y={0} width={W} height={barH} fill="#0d0805" />
      <rect x={0} y={H - barH} width={W} height={barH} fill="#0d0805" />
      {/* ফিল্ম-স্ক্র্যাচ ও ধুলো */}
      {Array.from({ length: 7 }).map((_, i) => {
        const seed = Math.floor(f / 2) * 13 + i * 7;
        const x = hash(seed) * W;
        return hash(seed + 3) > 0.55 ? <line key={i} x1={x} x2={x + (hash(seed + 1) - 0.5) * 6} y1={0} y2={H} stroke="#fff3d0" strokeWidth={1.2} opacity={0.16 * k} /> : null;
      })}
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={hash(i * 5 + Math.floor(f / 3)) * W} cy={hash(i * 9 + Math.floor(f / 3) + 1) * H} r={1 + hash(i) * 2.2} fill="#fff3d0" opacity={0.3 * k} />)}
      <g transform={`translate(${cx},${cy}) scale(${ken})`} opacity={k}>
        {/* পেছনের ব্যান্ড */}
        <rect x={-560} y={-122} width={1120} height={250} fill="url(#yc-band)" />
        {/* সোনালি রেখা (মাঝ থেকে দু-পাশে খোলে) */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <line x1={s * 14} x2={s * (14 + 430 * sm((t - 4) / 20))} y1={-112} y2={-112} stroke="#f2b533" strokeWidth={4} strokeLinecap="round" />
            <line x1={s * 14} x2={s * (14 + 430 * sm((t - 8) / 20))} y1={118} y2={118} stroke="#f2b533" strokeWidth={4} strokeLinecap="round" />
            <path d={`M ${s * (460 * sm((t - 8) / 20) + 12)},-112 l ${s * 14},-10 v 20 Z`} fill="#f2b533" opacity={sm((t - 20) / 8)} />
          </g>
        ))}
        {/* বছরের অঙ্ক – এক-এক করে থামে */}
        <g fontFamily={FONT} fontWeight={800} fontSize={176} textAnchor="middle">
          {digits.map((dg, i) => {
            const locked = t >= lockAt(i);
            const spinD = BN_DIGITS[Math.floor(hash(Math.floor(f * 0.9) * 4 + i * 11) * 10)];
            const settle = locked ? sm((t - lockAt(i)) / 6) : 0;
            const x = (i - (digits.length - 1) / 2) * 118;
            const y = 62 + (locked ? (1 - settle) * -16 : Math.sin(f * 1.3 + i) * 5);
            const showCh = locked ? dg : spinD;
            return (
              <g key={i} transform={`translate(${x},${y})`} opacity={cl((t - 4 - i * 2) / 6)}>
                <text x={5} y={7} fill="#000" opacity={0.45} stroke="#000" strokeWidth={8}>{showCh}</text>
                <text fill="url(#yc-gold)" stroke="#3a2008" strokeWidth={7} paintOrder="stroke" strokeLinejoin="round" style={{ filter: locked ? "none" : "blur(1.6px)" }}>{showCh}</text>
                {locked && settle < 1 && <rect x={-52} y={-130} width={104} height={150} fill="#fff7d0" opacity={0.5 * (1 - settle)} />}
              </g>
            );
          })}
        </g>
        {/* "সাল" ফিতা */}
        <g transform={`translate(${(digits.length * 118) / 2 + 46},84) rotate(-4)`} opacity={sm((t - 34) / 10)}>
          <rect x={-8} y={-44} width={142} height={60} rx={8} fill="#b3261e" stroke="#2b1d33" strokeWidth={4} />
          <text x={63} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff4d6">সাল</text>
        </g>
        {/* মূল বাক্যাংশ */}
        <text x={0} y={166} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={34} fill="#ffe9b8" stroke="#1a0f05" strokeWidth={5} paintOrder="stroke" opacity={sm((t - 40) / 12) * 0.95} letterSpacing={1}>
          — {ev.phrase} —
        </text>
      </g>
    </svg>
  );
};
