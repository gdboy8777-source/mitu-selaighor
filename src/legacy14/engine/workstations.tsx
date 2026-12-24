import React from "react";
import type { Hand, Pt, SceneDef, WorkCtx } from "./types";

// ════════════════════════════════════════════════════════════════════
//  v12 · WORKSTATION-RULE (কাজের জায়গা) — আগের v11-এর ভুল শোধরানো
//  ✗ v11: রান্না/ধোয়ার সময় চরিত্রের হাতে নতুন একটা হাঁড়ি+চুলা / বেসিন "আঁকা" হতো (ব্যাকগ্রাউন্ডেরটা অক্ষত থেকে যেত),
//         ফলে মনে হতো পুরো চুলা/বেসিন খুলে হাতে চলে এসেছে।
//  ✓ v12: দৃশ্যের আসল চুলা-হাঁড়ি / সিংক-কল-ই কাজের জায়গা। চরিত্র হেঁটে সেখানে যায়, হাতের IK-লক্ষ্য সেই বস্তুর বিন্দুতে বসে;
//         খুন্তি হাঁড়ির ভেতরে ঘোরে, থালা সিংকের পানিতে — ব্যাকগ্রাউন্ডের বস্তুই "জীবন্ত" হয় (বুদবুদ, ভাপ, কলের পানি, ফেনা)।
//  সব জ্যামিতি SceneDef.work-এ (বিশ্ব-স্থানাঙ্ক) — চরিত্রের সাথে চলে না, তাই হাঁড়ি/বেসিন কখনো হাতে "আসে" না।
// ════════════════════════════════════════════════════════════════════

export interface WorkSolve {
  kind: "cook" | "wash";
  hand: Hand; // প্রধান হাত (খুন্তি/ঘষা)
  tip: Pt; // খুন্তির ডগা (বিশ্ব)
  scrub: number; // -1..1
  arms: { L: Pt; R: Pt };
}

interface Who {
  x: number;
  y: number;
  s: number;
  face: 1 | -1;
  f: number;
  sh: (S: 1 | -1) => Pt;
}

/** চরিত্র কাজের স্পটের কাছে থাকলে হাতের লক্ষ্য (কাঁধ থেকে অফসেট, চরিত্রের একক) হিসাব করে; নইলে null */
export function solveWork(scene: SceneDef, kind: "cook" | "wash", w: Who): WorkSolve | null {
  const st = scene.work?.[kind];
  if (!st) return null;
  const spot = scene.spots.find((q) => q.id === st.spot);
  if (!spot) return null;
  if (Math.abs(w.x - spot.x) > 150 || Math.abs(w.y - spot.y) > 90) return null; // স্টেশনে নেই → কাজ হবে না (হাওয়ায় নাড়া নয়)
  const toOff = (p: Pt, S: 1 | -1): Pt => {
    const sh = w.sh(S);
    return { x: (p.x - w.x) / w.s - sh.x, y: (p.y - w.y) / w.s - sh.y };
  };
  const face = w.face;
  if (kind === "cook") {
    const c = scene.work!.cook!;
    const ph = w.f / 6;
    const tip = { x: c.x + Math.cos(ph) * c.rx * 0.42, y: c.rimY + c.ry * 0.7 + 4 + Math.sin(ph) * c.ry * 0.38 };
    // খুন্তি কিছুটা হেলানো: মুঠো চরিত্রের দিকে-ওপরে, ডগা হাঁড়ির ভেতরে
    const handW = { x: tip.x - face * 64 * w.s, y: tip.y - 40 * w.s };
    const hand: Hand = face > 0 ? "R" : "L";
    const other: Hand = hand === "R" ? "L" : "R";
    const S1: 1 | -1 = hand === "R" ? 1 : -1;
    const S2: 1 | -1 = (-S1) as 1 | -1;
    // অন্য হাত — হাঁড়ির কাছের কানা ধরে (কখনো আলাদা নতুন হাঁড়ি নয়)
    const handleW = { x: c.x - face * (c.rx + 12), y: c.rimY + 18 };
    const arms = { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } };
    arms[hand] = toOff(handW, S1);
    arms[other] = toOff(handleW, S2);
    return { kind, hand, tip, scrub: 0, arms };
  }
  // wash — দুই হাত সিংকের বেসিনে (থালা পানিতে), ডান-বাঁ ঘষা
  const c = scene.work!.wash!;
  const scrub = Math.sin(w.f / 4.5);
  const front = { x: c.x + face * (10 + scrub * 16), y: c.y - 6 + Math.cos(w.f / 9) * 2 };
  const back = { x: c.x - face * 26, y: c.y - 2 };
  const hand: Hand = face > 0 ? "R" : "L";
  const other: Hand = hand === "R" ? "L" : "R";
  const arms = { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } };
  arms[hand] = toOff(front, hand === "R" ? 1 : -1);
  arms[other] = toOff(back, other === "R" ? 1 : -1);
  return { kind, hand, tip: front, scrub, arms };
}

// ───────────────────────── আঁকা: দৃশ্যের হাঁড়ি (চুলার ওপর) ─────────────────────────
/** চুলার ওপরের স্টিলের হাঁড়ি — মুখ খোলা, ভেতরে ঝোল। cook সক্রিয় হলে ঝোল ফুটে, ভাপ ওঠে। */
export const StovePot: React.FC<{ cx: number; rimY: number; rx: number; ry: number; baseY: number; active: boolean; f: number }> = ({ cx, rimY, rx, ry, baseY, active, f }) => {
  const bw = rx * 0.84;
  const body = `M ${cx - rx},${rimY} A ${rx} ${ry} 0 0 0 ${cx + rx},${rimY} L ${cx + bw},${baseY - 4} Q ${cx},${baseY + 6} ${cx - bw},${baseY - 4} Z`;
  const bubbles = [0, 1, 2, 3, 4].map((i) => {
    const u = (f * (active ? 0.05 : 0.012) + i * 0.21) % 1;
    const x = cx + Math.sin(i * 2.3 + 1) * rx * 0.55;
    const y = rimY + Math.sin(i * 1.7) * ry * 0.3 + 1;
    const r = (2 + (i % 3)) * (0.5 + u * 0.8);
    return <circle key={i} cx={x} cy={y} r={r} fill="#e58a3a" stroke="#8a3f18" strokeWidth={1.3} opacity={active ? 0.9 * (1 - u * 0.4) : 0.45} />;
  });
  const steam = [0, 1, 2].map((i) => {
    const u = (f * (active ? 0.022 : 0.008) + i / 3) % 1;
    return <ellipse key={i} cx={cx + Math.sin(f * 0.06 + i * 2.2) * 8 + (i - 1) * 16} cy={rimY - 10 - u * 78} rx={8 + u * 12} ry={6 + u * 8} fill="#fff" opacity={(active ? 0.6 : 0.2) * (1 - u)} />;
  });
  return (
    <g strokeLinejoin="round">
      <ellipse cx={cx} cy={rimY} rx={rx} ry={ry} fill="#5a5e63" stroke="#3c4044" strokeWidth={3} />
      <ellipse cx={cx} cy={rimY + 1.5} rx={rx - 5} ry={ry - 3} fill="#c8622a" />
      <ellipse cx={cx} cy={rimY + 2.5} rx={rx - 9} ry={ry - 5} fill="#e08a3a" />
      <ellipse cx={cx - rx * 0.25} cy={rimY + 2} rx={rx * 0.22} ry={ry * 0.28} fill="#f4b45a" opacity={0.8} />
      {bubbles}
      {/* সামনের দেয়াল — খুন্তির ডুবে-থাকা অংশ এর পেছনে ঢাকা পড়ে */}
      <path d={body} fill="#c8cdd0" stroke="#5a5e60" strokeWidth={3} />
      <path d={`M ${cx - rx + 8},${rimY + ry} L ${cx - bw + 6},${baseY - 8}`} stroke="#fff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
      <path d={`M ${cx + rx - 10},${rimY + ry} L ${cx + bw - 6},${baseY - 8}`} stroke="#8a9094" strokeWidth={5} opacity={0.45} strokeLinecap="round" />
      <path d={`M ${cx - rx},${rimY} A ${rx} ${ry} 0 0 0 ${cx + rx},${rimY}`} fill="none" stroke="#5a5e60" strokeWidth={3.4} />
      <path d={`M ${cx - rx},${rimY + 6} q -16,0 -16,8 q 0,6 16,5`} fill="none" stroke="#3c4044" strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${cx + rx},${rimY + 6} q 16,0 16,8 q 0,6 -16,5`} fill="none" stroke="#3c4044" strokeWidth={5} strokeLinecap="round" />
      {steam}
    </g>
  );
};

/** খুন্তি — চরিত্রের ওপরের লেয়ারে আঁকা হয়, কিন্তু হাঁড়ির সামনের দেয়ালের ভেতরের অংশ কাটা পড়ে (ডগা হাঁড়ির ভেতরে) */
export const LadleOverlay: React.FC<{ c: NonNullable<WorkCtx["cook"]>; pot: { x: number; rimY: number; rx: number; ry: number } }> = ({ c, pot }) => {
  const { hand, tip } = c;
  const dx = tip.x - hand.x, dy = tip.y - hand.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const clipY = pot.rimY + pot.ry * 0.9;
  const id = "ladle-clip";
  const ang = (Math.atan2(uy, ux) * 180) / Math.PI;
  return (
    <g>
      <clipPath id={id}>
        <path clipRule="evenodd" fillRule="evenodd" d={`M -200,-200 H 2200 V 1300 H -200 Z M ${pot.x - pot.rx - 2},${clipY} H ${pot.x + pot.rx + 2} V 1300 H ${pot.x - pot.rx - 2} Z`} />
      </clipPath>
      <g clipPath={`url(#${id})`} strokeLinecap="round">
        <path d={`M ${hand.x - ux * 14},${hand.y - uy * 14} L ${tip.x},${tip.y}`} stroke="#2b1d33" strokeWidth={9 * c.s + 3} />
        <path d={`M ${hand.x - ux * 14},${hand.y - uy * 14} L ${tip.x},${tip.y}`} stroke="#9a6a3a" strokeWidth={6 * c.s + 1} />
        <ellipse cx={tip.x + ux * 6} cy={tip.y + uy * 6} rx={13 * c.s + 3} ry={8 * c.s + 2} fill="#8a6a3a" stroke="#2b1d33" strokeWidth={3} transform={`rotate(${ang} ${tip.x + ux * 6} ${tip.y + uy * 6})`} />
      </g>
      <circle cx={hand.x} cy={hand.y + 2} r={13.5 * c.s} fill={c.skin} stroke="#2b1d33" strokeWidth={4 * c.s + 0.5} />
    </g>
  );
};

// ───────────────────────── আঁকা: সিংক-বেসিন ও কল ─────────────────────────
export const SinkBasin: React.FC<{ cx: number; cy: number; rx: number; tapX: number; tapTop: number; w?: WorkCtx["wash"]; f: number }> = ({ cx, cy, rx, tapX, tapTop, w, f }) => {
  const on = !!w;
  const mid = w ? { x: (w.hands.L.x + w.hands.R.x) / 2, y: (w.hands.L.y + w.hands.R.y) / 2 + 4 } : { x: cx, y: cy + 2 };
  const foam = [0, 1, 2, 3, 4, 5].map((i) => {
    const u = (f * 0.03 + i * 0.17) % 1;
    return <circle key={i} cx={mid.x - 28 + i * 11 + Math.sin(f * 0.15 + i) * 3} cy={cy - 4 - Math.abs(Math.sin(f * 0.1 + i * 1.7)) * 6} r={3 + (i % 3) * 1.6} fill="#f4fbff" stroke="#8fb4c8" strokeWidth={1.2} opacity={on ? 0.95 - u * 0.2 : 0} />;
  });
  const drops = [0, 1, 2, 3].map((i) => {
    const u = (f * 0.09 + i / 4) % 1;
    return <ellipse key={i} cx={tapX + Math.sin(i * 5) * 1.5} cy={tapTop + 6 + u * (cy - tapTop - 4)} rx={2.2} ry={5} fill="#bfe6ff" opacity={0.9} />;
  });
  return (
    <g>
      <path d={`M ${cx - rx - 8},${cy - 10} H ${cx + rx + 8} L ${cx + rx - 4},${cy + 14} H ${cx - rx + 4} Z`} fill="#aeb6ba" stroke="#5a5e60" strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={cx} cy={cy + 1} rx={rx - 4} ry={10} fill="#6f7a80" stroke="#4a5256" strokeWidth={2} />
      <ellipse cx={cx} cy={cy + 3} rx={rx - 10} ry={7} fill={on ? "#8fd0ee" : "#7a8a90"} opacity={on ? 0.95 : 0.8} />
      {on && <path d={`M ${cx - rx + 16},${cy + 1} q 12,-4 24,0 t 24,0 t 24,0`} stroke="#fff" strokeWidth={1.6} fill="none" opacity={0.7} />}
      {on && (
        <g transform={`translate(${mid.x},${mid.y - 2}) rotate(${(w!.scrub * 9).toFixed(1)})`}>
          <ellipse rx={30} ry={9} fill="#f4f0e6" stroke="#2b1d33" strokeWidth={3} />
          <ellipse cy={-1} rx={21} ry={5.5} fill="#e5dfcf" />
        </g>
      )}
      {foam}
      <path d={`M ${tapX - 38},${cy - 10} V ${tapTop + 16} q 0,-18 20,-18 h 18 v 12`} stroke="#5a5e60" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${tapX - 38},${cy - 10} V ${tapTop + 16} q 0,-18 20,-18 h 18 v 12`} stroke="#c8cdd0" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={tapX - 44} y={tapTop + 6} width={12} height={8} rx={2} fill="#d9503f" stroke="#5a5e60" strokeWidth={1.6} />
      {on && (
        <g>
          <path d={`M ${tapX},${tapTop + 12} V ${cy - 2}`} stroke="#bfe6ff" strokeWidth={4.5} opacity={0.85} strokeLinecap="round" />
          <path d={`M ${tapX - 1},${tapTop + 12} V ${cy - 2}`} stroke="#fff" strokeWidth={1.4} opacity={0.8} />
          {drops}
          <ellipse cx={tapX} cy={cy + 1} rx={12 + Math.sin(f * 0.4) * 2} ry={3} fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.8} />
        </g>
      )}
    </g>
  );
};
