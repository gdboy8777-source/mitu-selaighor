import React from "react";
import { INK } from "./furniture";

// ════════════════════════════════════════════════════════════════════
//  v11 · কাজের জায়গা (workstation): রান্না/ধোয়ার কাজ কখনো হাওয়ায় হয় না
//   • রান্না  → হাঁড়ি চুলার ওপর, খুন্তি হাঁড়ির ভেতরে ঘোরে, অন্য হাতে হাঁড়ির কানা ধরা
//   • ধোয়া  → ভেতরে: কলসহ সিংক/বেসিন (পানি পড়ছে) · বাইরে/গ্রামে: কলপাড় (টিউবওয়েল + গামলা + চৌকি)
//  সব জ্যামিতি চরিত্রের স্থানাঙ্কে — তাই চরিত্রের সাথে চলে, হাত সবসময় জিনিসের ওপর/ভেতরে থাকে।
// ════════════════════════════════════════════════════════════════════

export interface PotGeo { cx: number; base: number; rim: number; tip: { x: number; y: number }; handle: { x: number; y: number } }

export function potGeometry(px: number, face: number, baseY: number, f: number): PotGeo {
  const cx = px + face * 106;
  const rim = baseY - 42;
  const ph = f / 6;
  return {
    cx, base: baseY, rim,
    tip: { x: cx + Math.cos(ph) * 15, y: rim + 3 + Math.sin(ph) * 4 },
    handle: { x: cx - face * 46, y: rim + 8 },
  };
}

/** হাঁড়ি + চুলা + খুন্তি (খুন্তি হাতের ঠিক ওপর থেকে হাঁড়ির ভেতরে নামে) */
export const CookPotArt: React.FC<{ g: PotGeo; hand: { x: number; y: number }; f: number; face: number }> = ({ g, hand, f, face }) => {
  const { cx, base, rim, tip } = g;
  const rx = 42;
  const steam = [0, 1, 2].map((i) => {
    const u = (f * 0.022 + i / 3) % 1;
    return <ellipse key={i} cx={cx + Math.sin(f * 0.07 + i * 2.2) * 9 + (i - 1) * 14} cy={rim - 12 - u * 60} rx={7 + u * 9} ry={5 + u * 7} fill="#fff" opacity={0.55 * (1 - u)} />;
  });
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* চুলা-ট্রাইভেট ও আগুনের শিখা */}
      <path d={`M ${cx - 46},${base + 2} h 92 l 6,10 h -104 Z`} fill="#3a3640" stroke={INK} strokeWidth={3.4} />
      {[-30, -14, 2, 18, 34].map((x, i) => <path key={x} d={`M ${cx + x},${base + 12} q -4,-9 0,-14 q ${i % 2 ? 4 : 3},6 5,10 Z`} fill={i % 2 ? "#ffb347" : "#5aa9ff"} stroke="none" opacity={0.85 + Math.sin(f * 0.5 + i) * 0.1} />)}
      {/* কানা */}
      <path d={`M ${cx - rx - 2},${rim + 12} q -14,2 -14,10`} fill="none" stroke={INK} strokeWidth={6} />
      <path d={`M ${cx + rx + 2},${rim + 12} q 14,2 14,10`} fill="none" stroke={INK} strokeWidth={6} />
      {/* হাঁড়ির শরীর */}
      <path d={`M ${cx - rx},${rim} L ${cx - rx + 7},${base} Q ${cx},${base + 8} ${cx + rx - 7},${base} L ${cx + rx},${rim} Z`} fill="#b9bcc2" stroke={INK} strokeWidth={4} />
      <path d={`M ${cx - rx + 8},${rim + 8} L ${cx - rx + 14},${base - 6}`} stroke="#fff" strokeWidth={4} opacity={0.5} />
      <path d={`M ${cx - rx + 4},${base - 14} Q ${cx},${base - 6} ${cx + rx - 4},${base - 14}`} stroke="#6b6e75" strokeWidth={3} fill="none" opacity={0.5} />
      {/* ভেতরের ঝোল */}
      <ellipse cx={cx} cy={rim} rx={rx} ry={10} fill="#8d9097" stroke={INK} strokeWidth={4} />
      <ellipse cx={cx} cy={rim + 1.5} rx={rx - 6} ry={7} fill="#c86a28" />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={cx - 22 + i * 14 + Math.sin(f * 0.21 + i) * 3} cy={rim + 1 + Math.cos(f * 0.17 + i * 1.3) * 2} r={2 + ((f + i * 7) % 18) / 18 * 2} fill="#ffb067" opacity={0.7} />)}
      {/* খুন্তি: হাত থেকে হাঁড়ির ভেতরে (ঝোলের ভেতর) */}
      <path d={`M ${hand.x},${hand.y} L ${tip.x},${tip.y}`} stroke={INK} strokeWidth={9} />
      <path d={`M ${hand.x},${hand.y} L ${tip.x},${tip.y}`} stroke="#8a5a2e" strokeWidth={5} />
      <ellipse cx={tip.x} cy={tip.y} rx={11} ry={5} fill="#a8723a" stroke={INK} strokeWidth={3} />
      {/* সামনের কিনারা (খুন্তির ডগা ঢেকে দেয় না, কিন্তু হাঁড়ির পুরুত্ব দেখায়) */}
      <path d={`M ${cx - rx},${rim} Q ${cx},${rim + 22} ${cx + rx},${rim}`} fill="none" stroke={INK} strokeWidth={4.5} />
      <path d={`M ${cx - rx + 3},${rim + 3} Q ${cx},${rim + 19} ${cx + rx - 3},${rim + 3}`} fill="none" stroke="#d9dce1" strokeWidth={3} />
      {steam}
    </g>
  );
};

export interface WashGeo { cx: number; rimY: number; hands: { L: { x: number; y: number }; R: { x: number; y: number } } }
export function washGeometry(px: number, face: number, baseY: number, f: number): WashGeo {
  const cx = px + face * 96;
  const ph = f / 4.5;
  const rimY = baseY - 34;
  return {
    cx, rimY,
    hands: {
      L: { x: cx - face * 30, y: rimY - 6 },
      R: { x: cx + face * (6 + Math.sin(ph) * 16), y: rimY - 16 + Math.cos(ph * 0.5) * 3 },
    },
  };
}

/** ধোয়ার জায়গা: interior → কলসহ সিংক; নইলে কলপাড় (হ্যান্ড-পাম্প + গামলা + কাঠের চৌকি) */
export const WashStationArt: React.FC<{ g: WashGeo; baseY: number; f: number; face: number; interior: boolean }> = ({ g, baseY, f, face, interior }) => {
  const { cx, rimY } = g;
  const stream = Array.from({ length: 4 }).map((_, i) => {
    const u = ((f * 0.09 + i / 4) % 1);
    return <ellipse key={i} cx={cx + face * 16} cy={rimY - 54 + u * 52} rx={2.6} ry={6} fill="#bfe6ff" stroke="#6fb0d8" strokeWidth={1} opacity={0.9} />;
  });
  const suds = [0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={cx - 30 + i * 12 + Math.sin(f * 0.13 + i) * 2} cy={rimY + 3 - Math.abs(Math.sin(f * 0.09 + i * 1.4)) * 7} r={4 + (i % 3) * 2} fill="#f3fbff" stroke="#8fbfd8" strokeWidth={1.5} opacity={0.95} />);
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {interior ? (
        <g>
          {/* দেয়াল-কল: গুজনেক পাইপ, বেসিনের ঠিক ওপরে */}
          <path d={`M ${cx + face * 54},${rimY + 6} V ${rimY - 62} Q ${cx + face * 54},${rimY - 80} ${cx + face * 34},${rimY - 80} Q ${cx + face * 16},${rimY - 80} ${cx + face * 16},${rimY - 60}`} fill="none" stroke={INK} strokeWidth={11} />
          <path d={`M ${cx + face * 54},${rimY + 6} V ${rimY - 62} Q ${cx + face * 54},${rimY - 80} ${cx + face * 34},${rimY - 80} Q ${cx + face * 16},${rimY - 80} ${cx + face * 16},${rimY - 60}`} fill="none" stroke="#c9ced4" strokeWidth={6} />
          <rect x={cx + face * 16 - 5} y={rimY - 64} width={10} height={9} fill="#aab1b9" stroke={INK} strokeWidth={2.5} />
        </g>
      ) : (
        <g>
          {/* কাঠের চৌকি */}
          {[-48, 48].map((x) => <rect key={x} x={cx + x - 5} y={rimY + 10} width={10} height={-rimY - 10} fill="#8a5a38" stroke={INK} strokeWidth={3} />)}
          <rect x={cx - 62} y={rimY + 6} width={124} height={12} rx={3} fill="#a67146" stroke={INK} strokeWidth={3.4} />
          {/* টিউবওয়েল (কলপাড়) */}
          <g transform={`translate(${cx + face * 92},0)`}>
            <ellipse cx={0} cy={-4} rx={48} ry={8} fill="#bdb6a8" stroke={INK} strokeWidth={3} />
            <rect x={-10} y={rimY - 96} width={20} height={-rimY + 96 - 6} fill="#2f6f9a" stroke={INK} strokeWidth={3.4} />
            <rect x={-16} y={rimY - 112} width={32} height={22} rx={6} fill="#2f6f9a" stroke={INK} strokeWidth={3.4} />
            <path d={`M ${face * 14},${rimY - 100} h ${-face * 52} v 8`} fill="none" stroke={INK} strokeWidth={11} />
            <path d={`M ${face * 14},${rimY - 100} h ${-face * 52} v 8`} fill="none" stroke="#3f86b8" strokeWidth={6} />
            <path d={`M ${-face * 6},${rimY - 112} l ${face * 36},${-30 + Math.sin(f * 0.18) * 6}`} fill="none" stroke={INK} strokeWidth={9} />
            <path d={`M ${-face * 6},${rimY - 112} l ${face * 36},${-30 + Math.sin(f * 0.18) * 6}`} fill="none" stroke="#5a4636" strokeWidth={5} />
          </g>
        </g>
      )}
      {/* পানির ধারা (কল/পাম্পের মুখ থেকে বেসিনে) */}
      <g transform={interior ? "" : `translate(${face * 44},0)`}>{stream}</g>
      {/* বেসিন/গামলা */}
      <path d={`M ${cx - 56},${rimY} Q ${cx - 50},${rimY + 34} ${cx},${rimY + 36} Q ${cx + 50},${rimY + 34} ${cx + 56},${rimY} Z`} fill="#b9bfc7" stroke={INK} strokeWidth={4} />
      <ellipse cx={cx} cy={rimY} rx={56} ry={12} fill="#9aa1aa" stroke={INK} strokeWidth={4} />
      <ellipse cx={cx} cy={rimY + 2} rx={48} ry={8} fill="#8cc8ea" />
      {suds}
      {/* বেসিনের ভেতরে থালা (দুই হাতের মাঝে) */}
      <ellipse cx={cx} cy={rimY - 6} rx={30} ry={8} fill="#f4f0e6" stroke={INK} strokeWidth={3} />
      <ellipse cx={cx} cy={rimY - 7} rx={20} ry={4.5} fill="#e5dfcf" />
    </g>
  );
};
