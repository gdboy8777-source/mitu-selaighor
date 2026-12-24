import React from "react";
import { Smoke } from "../bd/fx";
import { Grass, HayStack, DungCakes, LauMancha, Kash } from "../bd/nature";
import { KitchenHut } from "../bd/buildings";
import { PowerPole, WireSpan, ClayPot } from "../bd/props";
import { DuckFlock, HenBrood } from "../bd/fauna";

// ═══════════════════════════════════════════════════════════════════════════════════════
//  v16 · PANORAMA-LIFE — প্যানিং-এ যে দু'পাশের পরিবেশ "অনুন্নত/ফাঁকা" লাগত তার উন্নয়ন।
//  নীতি: (১) মূল দৃশ্যের মতোই ঘন বিস্তারিত (বেড়া, গোয়াল, কাপড়ের দড়ি, রান্নাঘরের ধোঁয়া, লাউ-মাচা, ঘুঁটে, হাঁস-মুরগি)
//        (২) জীবন্ত কিন্তু শান্ত — দূরের পথচারী (FarFolk) থামে না: একটানা হাঁটতে-হাঁটতে এক প্রান্তে মিলিয়ে গিয়ে অন্য প্রান্ত থেকে
//            ঢোকে; কখনো মাঝপথে দাঁড়িয়ে/উদয় হয়ে পর্দা ভাঙে না
//        (৩) পশু-নিয়ম: গরু-ছাগল খুঁটিতে বাঁধা, গোয়ালের পাশে (critters.tsx `Tether`) — মানুষের কাজের জায়গায় নয়
//  সবই (f)-এর খাঁটি ফাংশন।
// ═══════════════════════════════════════════════════════════════════════════════════════
const INK = "#2b1d33";
const sm = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

/** বাঁশের বেড়া — সামনের ঘাস-জমির কিনারায় */
export const BambooFence: React.FC<{ x: number; y: number; w: number; h?: number }> = ({ x, y, w, h = 92 }) => {
  const n = Math.max(2, Math.round(w / 38));
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
      {[0.3, 0.72].map((k, i) => <path key={i} d={`M ${x},${y - h * k} L ${x + w},${y - h * k + (i ? 3 : -3)}`} stroke="#8a6d3a" strokeWidth={7} />)}
      {Array.from({ length: n + 1 }, (_, i) => {
        const px = x + (w / n) * i, hh = h + ((i * 7) % 5) * 5;
        return <g key={i}><path d={`M ${px - 4},${y} L ${px - 3},${y - hh} L ${px + 3},${y - hh - 2} L ${px + 4},${y} Z`} fill="#b69a58" /><path d={`M ${px - 3},${y - hh * 0.55} h 6`} stroke="#6a5226" strokeWidth={2} /></g>;
      })}
    </g>
  );
};

/** কাপড় শুকানোর দড়ি (বাঁশের দুই খুঁটি, ঝুলন্ত শাড়ি/লুঙ্গি/গামছা — হাওয়ায় সামান্য দোলে) */
export const ClothesLine: React.FC<{ x: number; y: number; w: number; f: number; ph?: number }> = ({ x, y, w, f, ph = 0 }) => {
  const cols = ["#c4573f", "#3f78a8", "#e0b44a", "#5b9a58", "#8d5aa3", "#f0e6d0"];
  const top = y - 290;
  const cl = [0.12, 0.3, 0.5, 0.68, 0.86];
  return (
    <g stroke={INK} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M ${x},${y} L ${x + 2},${top}`} stroke="#7a5a32" strokeWidth={8} />
      <path d={`M ${x + w},${y} L ${x + w - 2},${top - 6}`} stroke="#7a5a32" strokeWidth={8} />
      <path d={`M ${x + 2},${top} Q ${x + w / 2},${top + 36} ${x + w - 2},${top - 6}`} stroke="#6a5226" strokeWidth={3} fill="none" />
      {cl.map((k, i) => {
        const cx = x + w * k, cy = top + 36 * 4 * k * (1 - k) - 3 * (k > 0.5 ? 1 : 0) * k;
        const sw = Math.sin(f / 26 + ph + i * 1.3) * 5, len = i % 2 ? 150 : 190, cw = i % 2 ? 54 : 70;
        return <path key={i} d={`M ${cx - cw / 2},${cy} L ${cx + cw / 2},${cy} L ${cx + cw / 2 + sw},${cy + len} Q ${cx + sw},${cy + len + 8} ${cx - cw / 2 + sw},${cy + len} Z`} fill={cols[(i + Math.round(ph)) % cols.length]} />;
      })}
    </g>
  );
};

/** গোয়াল — বাঁশের খুঁটি, খড়ের চাল, নাদা (জাবনা-পাত্র), খড়ের গাদা। গরু/ছাগল এর সামনে খুঁটিতে বাঁধা থাকে */
export const CattleShed: React.FC<{ x: number; y: number; w?: number; f: number }> = ({ x, y, w = 260, f }) => (
  <g stroke={INK} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
    {[0, 0.5, 1].map((k, i) => <path key={i} d={`M ${x + w * k},${y} L ${x + w * k},${y - 190}`} stroke="#7a5a32" strokeWidth={9} />)}
    <path d={`M ${x - 26},${y - 170} L ${x + w * 0.5},${y - 262} L ${x + w + 26},${y - 170} Z`} fill="#c2a35a" />
    {[0.2, 0.4, 0.6, 0.8].map((k, i) => <path key={i} d={`M ${x + w * 0.5},${y - 262} L ${x + w * k * 1.1 - 10},${y - 172}`} stroke="#8a6d33" strokeWidth={2} />)}
    <path d={`M ${x + 20},${y - 66} h ${w - 40} l -8,34 h ${-(w - 56)} Z`} fill="#8a6a44" />
    <path d={`M ${x + 30},${y - 66} q ${(w - 60) / 2},-26 ${w - 60},0`} fill="#c8b06a" stroke="none" />
    <g transform={`translate(${x + w + 70},${y + 12})`}><HayStack x={0} y={0} s={0.62} /></g>
    <Smoke x={x + w * 0.5} y={y - 250} f={f} n={0} />
  </g>
);

interface FolkProps { x0: number; x1: number; y: number; f: number; speed?: number; ph?: number; kind?: "woman" | "man" | "child"; dir?: 1 | -1; s?: number; hz?: number }
/** দূরের পথচারী: একটানা হাঁটে; প্রান্তে ধীরে ফেড-ইন/আউট (থেমে মিলিয়ে যায় না, মাঝপথে উদয় হয় না) */
export const FarFolk: React.FC<FolkProps> = ({ x0, x1, y, f, speed = 1.5, ph = 0, kind = "man", dir = 1, s = 0.68, hz = 0.3 }) => {
  const span = x1 - x0;
  const u = ((((f * speed) / span) * dir + ph) % 1 + 1) % 1;
  const px = x0 + span * u;
  const edge = Math.min(u, 1 - u) * span;
  const a = sm(edge / 90) * 0.9;
  const face = dir;
  const sw = Math.sin(f * hz + ph * 9);
  const bob = Math.abs(Math.cos(f * hz + ph * 9)) * 3;
  const skin = "#b98562", cloth = kind === "woman" ? "#b8453a" : kind === "child" ? "#e0b44a" : "#4f6fa6", lower = kind === "woman" ? "#b8453a" : "#d9d2c0";
  const H = kind === "child" ? 0.62 : 1;
  return (
    <g transform={`translate(${px},${y}) scale(${s * face * 1},${s})`} opacity={a} stroke={INK} strokeWidth={4.4} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={4} rx={46} ry={9} fill="#000" opacity={0.16} stroke="none" />
      <path d={`M -4,${-150 * H} L ${-6 + sw * 26},${-8}`} stroke={lower} strokeWidth={15} />
      <path d={`M 6,${-150 * H} L ${8 - sw * 26},${-8}`} stroke={lower} strokeWidth={15} />
      <g transform={`translate(0,${-bob})`}>
        <path d={`M -26,${-150 * H} L -24,${-270 * H} Q 0,${-286 * H} 24,${-270 * H} L 26,${-150 * H} Z`} fill={cloth} />
        <path d={`M -22,${-262 * H} L ${-34 - sw * 12},${-170 * H}`} stroke={skin} strokeWidth={11} />
        <path d={`M 22,${-262 * H} L ${34 + sw * 12},${-170 * H}`} stroke={skin} strokeWidth={11} />
        {kind === "woman" && <ellipse cx={26} cy={-190} rx={17} ry={20} fill="#c06a3a" />}
        {kind === "man" && <path d={`M 28,${-168} v 70 h 26 v -70 Z`} fill="#d7c48a" />}
        <circle cx={2} cy={-308 * H} r={22} fill={skin} />
        <path d={`M -22,${-312 * H} Q 0,${-345 * H} 24,${-312 * H} L 20,${-326 * H} Q 0,${-338 * H} -20,${-326 * H} Z`} fill={kind === "man" ? "#e8e2d4" : "#2a1d22"} />
      </g>
    </g>
  );
};

/** ধান শুকানোর/সবজি — উঠানের কিনারায় ছোট ডিটেইল */
const YardBits: React.FC<{ x: number; y: number; f: number; seed?: number }> = ({ x, y, f, seed = 1 }) => (
  <g>
    <ClayPot x={x} y={y} s={0.62} kind="kolshi" />
    <ClayPot x={x + 56} y={y + 6} s={0.5} kind="matka" />
    <DungCakes x={x + 120} y={y - 70} w={86} h={74} />
    <HenBrood x={x + 270} y={y + 70} f={f} k={0.8} range={120} ph={seed} />
  </g>
);

export const WingLife: React.FC<{ theme: "village" | "river" | "market"; side: -1 | 1; gy: number; f: number }> = ({ theme, side, gy, f }) => {
  const o = side < 0 ? 0 : 1920;
  const X = (d: number) => (side < 0 ? o - d : o + d);
  const sgn = side as number;
  if (theme === "village") {
    return (
      <g>
        {/* বাড়ির সামনে বেড়া + ঘাস-জমি */}
        <BambooFence x={side < 0 ? X(1260) : X(40)} y={gy + 150} w={1220} />
        <ClothesLine x={side < 0 ? X(330) : X(1000)} y={gy + 60} w={300} f={f} ph={side < 0 ? 1 : 3} />
        <YardBits x={side < 0 ? X(560) : X(1100)} y={gy + 98} f={f} seed={side < 0 ? 1 : 2} />
        <LauMancha x={side < 0 ? X(420) : X(240)} y={gy + 18} w={250} f={f} />
        {side > 0 ? <CattleShed x={2010} y={gy + 34} w={250} f={f} /> : <KitchenHut x={X(1620)} y={gy + 20} w={420} f={f} seed={4} />}
        {side < 0 && <Smoke x={X(1400)} y={gy - 240} f={f} n={6} s={1} rise={240} />}
        {side > 0 && <Smoke x={X(520)} y={gy - 410} f={f + 40} n={6} s={1} rise={240} />}
        <DuckFlock x={side < 0 ? X(900) : X(1400)} y={gy + 188} f={f} n={4} k={0.8} range={200} ph={side + 2} />
        {/* ঝোপঝাড়-ঘাস দিয়ে মাটির একঘেয়েমি ভাঙা */}
        <Grass x={side < 0 ? X(760) : X(700)} y={gy + 205} w={420} h={30} f={f} seed={9 + side} />
        <Grass x={side < 0 ? X(1900) : X(1500)} y={gy + 120} w={500} h={34} f={f} seed={11 + side} />
        <FarFolk x0={side < 0 ? -1700 : 2000} x1={side < 0 ? -120 : 3500} y={gy + 52} f={f} speed={1.25} ph={side < 0 ? 0.15 : 0.6} kind="woman" dir={side < 0 ? 1 : -1} />
        <FarFolk x0={side < 0 ? -1700 : 2000} x1={side < 0 ? -120 : 3500} y={gy + 48} f={f} speed={1.0} ph={side < 0 ? 0.7 : 0.1} kind="man" dir={side < 0 ? -1 : 1} />
      </g>
    );
  }
  if (theme === "river") {
    // v18 · RIVER-WING FIX: আগে সব উপাদান X(980…1700) দিয়ে বসত — ডান ডানায় x=২৯০০–৩৬০০ (সীমা ২৮২০), বাঁ-য় −১০৬০…−১৭০০ (সীমা −৯০০)
    // মানে বেড়া/কাপড়ের দড়ি/মুরগি/ধোঁয়া সব সীমার বাইরে, অদৃশ্য — ঘাটের ডানা ফাঁকা দেখাত। এখন side-অনুযায়ী সীমার ভেতরে, মূল ঘাটের মতো ঘন।
    return (
      <g>
        <Grass x={side < 0 ? -880 : 1960} y={gy + 70} w={880} h={36} f={f} seed={21 + side} />
        <Kash x={side < 0 ? -860 : 2020} y={gy + 24} w={170} f={f} h={150} />
        <Kash x={side < 0 ? -330 : 2680} y={gy + 30} w={150} f={f} h={130} />
        <BambooFence x={side < 0 ? -840 : 2130} y={gy + 150} w={640} />
        <ClothesLine x={side < 0 ? -560 : 2420} y={gy + 70} w={260} f={f} ph={side + 2} />
        {side > 0 ? <CattleShed x={2010} y={gy + 34} w={250} f={f} /> : <KitchenHut x={-700} y={gy + 20} w={380} f={f} seed={7} />}
        <ClayPot x={side < 0 ? -250 : 2380} y={gy + 120} s={0.6} kind="kolshi" />
        <DuckFlock x={side < 0 ? -420 : 2420} y={side < 0 ? 800 : 760} f={f} n={5} k={0.7} swim range={240} ph={side + 1} />
        <HenBrood x={side < 0 ? -240 : 2560} y={gy + 190} f={f} k={0.8} range={140} ph={side + 3} />
        <Smoke x={side < 0 ? -520 : 2160} y={gy - 330} f={f} n={5} s={0.9} rise={220} />
        <Grass x={side < 0 ? -700 : 2300} y={gy + 215} w={520} h={30} f={f} seed={31 + side} />
        <FarFolk x0={side < 0 ? -1800 : 2000} x1={side < 0 ? -140 : 3600} y={gy + 40} f={f} speed={1.1} ph={side < 0 ? 0.3 : 0.8} kind="woman" dir={side < 0 ? -1 : 1} />
        <FarFolk x0={side < 0 ? -1800 : 2000} x1={side < 0 ? -140 : 3600} y={gy + 36} f={f} speed={0.8} ph={side < 0 ? 0.85 : 0.35} kind="child" dir={side < 0 ? 1 : -1} s={0.5} />
      </g>
    );
  }
  // market
  return (
    <g>
      <PowerPole x={X(1010)} y={gy + 40} h={700} transformer={side > 0} seed={side + 5} />
      <WireSpan x1={X(1010)} y1={gy - 640} x2={X(1010) + sgn * -500} y2={gy - 650} sag={34} n={3} f={f} />
      <FarFolk x0={side < 0 ? -1800 : 2000} x1={side < 0 ? -160 : 3600} y={gy + 120} f={f} speed={1.35} ph={side < 0 ? 0.25 : 0.7} kind="man" dir={side < 0 ? 1 : -1} />
      <FarFolk x0={side < 0 ? -1800 : 2000} x1={side < 0 ? -160 : 3600} y={gy + 126} f={f} speed={1.15} ph={side < 0 ? 0.8 : 0.2} kind="woman" dir={side < 0 ? -1 : 1} />
      <FarFolk x0={side < 0 ? -1800 : 2000} x1={side < 0 ? -160 : 3600} y={gy + 118} f={f} speed={1.5} ph={side < 0 ? 0.5 : 0.45} kind="child" dir={side < 0 ? 1 : -1} s={0.5} />
    </g>
  );
};
