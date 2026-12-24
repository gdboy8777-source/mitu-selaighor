import React from "react";
import { DYN, TUBEWELL, BATH_BUCKET } from "../motion/dynState";
import { Tubewell } from "../bd/buildings";
import { tubewellDyn } from "./courtyard";
import type { SceneDef } from "../types";
import { CastShadow, mat, pat, useLight } from "../bd/light";
import { Glow } from "../bd/fx";
import { FLOOR, Ground, Shell } from "../bd/world";
import { Wall } from "../bd/buildings";
import { ClayPot, Hurricane } from "../bd/props";
import type { Dish } from "../extras";
import { courtyard } from "./courtyard";

// ═════════════════════════════════════════════════════════════════════════
//  v6 আসন-শিল্প: চেয়ার · মোড়া · পিঁড়ি · পাটি · ভাতের থালা (খাবার কমে) · মশারি
// ═════════════════════════════════════════════════════════════════════════

/** চেয়ার: সিটের উচ্চতা = বসা মানুষের seatH (তাই পা ঝুলে থাকে না) */
export const ChairArt: React.FC<{ x: number; y: number; seatH?: number; flip?: boolean; color?: string }> = ({ x, y, seatH = 88, flip, color = "#b86a5a" }) => {
  const L = useLight();
  const w = mat(L, "#8a5a38");
  const c = mat(L, color);
  const s = flip ? -1 : 1;
  return (
    <g transform={`translate(${x},${y}) scale(${s},1)`}>
      <ellipse cx={0} cy={4} rx={54} ry={9} fill="#000" opacity={0.2} />
      {/* পেছনের পায়া ও হেলান */}
      <rect x={-44} y={-seatH - 150} width={13} height={seatH + 150} fill={w.shade} stroke={w.edge} strokeWidth={1.8} />
      <rect x={-47} y={-seatH - 150} width={60} height={96} rx={10} fill={c.mid} stroke={c.edge} strokeWidth={2.4} />
      <rect x={-40} y={-seatH - 140} width={46} height={76} rx={8} fill={c.lit} opacity={0.6} />
      <rect x={-44} y={-seatH - 54} width={13} height={seatH + 54} fill={w.mid} stroke={w.edge} strokeWidth={1.8} />
      {/* সামনের পায়া */}
      <rect x={32} y={-seatH + 8} width={12} height={seatH - 8} fill={w.mid} stroke={w.edge} strokeWidth={1.8} />
      <rect x={-6} y={-seatH + 8} width={11} height={seatH - 8} fill={w.shade} stroke={w.edge} strokeWidth={1.6} />
      {/* গদিমোড়া সিট */}
      <rect x={-50} y={-seatH - 4} width={102} height={20} rx={8} fill={c.top} stroke={c.edge} strokeWidth={2.4} />
      <rect x={-50} y={-seatH + 10} width={102} height={7} rx={3} fill={c.shade} />
    </g>
  );
};

/** মোড়া: বেতের গোল টুল */
export const MoraArt: React.FC<{ x: number; y: number; seatH?: number }> = ({ x, y, seatH = 46 }) => {
  const L = useLight();
  const m = mat(L, "#c19a58");
  const h = seatH;
  return (
    <g>
      <ellipse cx={x} cy={y + 2} rx={44} ry={8} fill="#000" opacity={0.22} />
      <path d={`M ${x - 36},${y - h + 6} L ${x - 42},${y} Q ${x},${y + 10} ${x + 42},${y} L ${x + 36},${y - h + 6} Z`} fill={m.mid} stroke={m.edge} strokeWidth={2.4} />
      {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M ${x - 38},${y - h + 14 + i * ((h - 16) / 7)} Q ${x},${y - h + 22 + i * ((h - 16) / 7)} ${x + 38},${y - h + 14 + i * ((h - 16) / 7)}`} stroke={m.deep} strokeWidth={1.6} fill="none" opacity={0.55} />)}
      {Array.from({ length: 6 }).map((_, i) => <path key={"v" + i} d={`M ${x - 30 + i * 12},${y - h + 8} L ${x - 34 + i * 13.6},${y + 2}`} stroke={m.edge} strokeWidth={1.2} opacity={0.5} />)}
      <ellipse cx={x} cy={y - h + 6} rx={38} ry={9} fill={m.top} stroke={m.edge} strokeWidth={2.4} />
    </g>
  );
};

/** পাটি/মাদুর – মেঝেতে বিছানো */
export const PatiMat: React.FC<{ x: number; y: number; w: number; h: number; c?: string }> = ({ x, y, w, h, c = "#c9a94e" }) => {
  const L = useLight();
  const m = mat(L, c);
  const sk = 46;
  return (
    <g>
      <path d={`M ${x + sk},${y} L ${x + w - sk},${y} L ${x + w},${y + h} L ${x},${y + h} Z`} fill={m.mid} stroke={m.edge} strokeWidth={3} strokeLinejoin="round" />
      {Array.from({ length: 14 }).map((_, i) => {
        const t = (i + 0.5) / 14;
        return <path key={i} d={`M ${x + sk * (1 - t) + (w - 2 * sk) * 0 + t * 0 + (x + t * w - x - (1 - 0) * 0) * 0 + t * w * 0},${y}`} stroke="none" />;
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const t = i / 11;
        const x0 = x + sk + (w - 2 * sk) * t;
        const x1 = x + w * t;
        return <path key={i} d={`M ${x0},${y + 2} L ${x1},${y + h - 2}`} stroke={i % 2 ? m.deep : m.lit} strokeWidth={2} opacity={0.5} />;
      })}
      {Array.from({ length: 5 }).map((_, i) => {
        const yy = y + ((i + 1) * h) / 6;
        const inset = sk * (1 - (yy - y) / h);
        return <path key={"h" + i} d={`M ${x + inset},${yy} H ${x + w - inset}`} stroke="#8a2a2a" strokeWidth={i % 2 ? 2.4 : 1.6} opacity={0.55} />;
      })}
      <path d={`M ${x + sk},${y} L ${x + w - sk},${y} L ${x + w},${y + h} L ${x},${y + h} Z`} fill="none" stroke="#8a2a2a" strokeWidth={5} opacity={0.5} strokeLinejoin="round" />
    </g>
  );
};

const DISH_COLOR: Record<Dish, string> = { "rice-fish": "#d9893a", "rice-meat": "#7a3b22", "rice-dal": "#e3b83b", "rice-veg": "#7aa84a", "rice-egg": "#c9622a", "rice-hilsa": "#c9a05a" };

/** ভাতের থালা: `level` (১→০) যত কমে, ভাতের স্তূপ ছোট হয়, তরকারি-মাছ-মাংসের টুকরো কমে */
export const PlateArt: React.FC<{ level: number; dish: Dish; f: number }> = ({ level, dish, f }) => {
  const lv = Math.max(0, Math.min(1, level));
  const hRice = 4 + 30 * Math.pow(lv, 0.8);
  const wRice = 16 + 26 * Math.pow(lv, 0.6);
  const cur = DISH_COLOR[dish];
  const pieces = Math.ceil(lv * 3 - 0.001);
  const grains = [[-10, 2], [8, 4], [-24, 5], [20, 1], [2, 6], [-4, 0]];
  return (
    <g>
      <ellipse cx={0} cy={8} rx={72} ry={12} fill="#000" opacity={0.18} />
      <ellipse cx={0} cy={4} rx={66} ry={17} fill="#f4f1e8" stroke="#6b7c96" strokeWidth={3} />
      <ellipse cx={0} cy={4} rx={66} ry={17} fill="none" stroke="#3f6fb0" strokeWidth={3.4} strokeDasharray="1 0" opacity={0.0} />
      <ellipse cx={0} cy={4} rx={55} ry={13} fill="#fffdf8" stroke="#3f6fb0" strokeWidth={2} />
      {/* তরকারির ঝোল */}
      <ellipse cx={26} cy={5} rx={9 + 18 * (0.25 + 0.75 * lv)} ry={4 + 6 * (0.25 + 0.75 * lv)} fill={cur} opacity={0.92} stroke="#00000022" strokeWidth={1.4} />
      <ellipse cx={22} cy={3} rx={5 + 8 * lv} ry={2 + 2.4 * lv} fill="#fff" opacity={0.18} />
      {/* ভাতের স্তূপ */}
      <path d={`M ${-wRice - 6},6 Q ${-wRice * 0.7},${-hRice} -2,${-hRice - 3} Q ${wRice * 0.7},${-hRice} ${wRice - 6},6 Q 0,13 ${-wRice - 6},6 Z`} fill="#fffef6" stroke="#cdc6aa" strokeWidth={2.2} strokeLinejoin="round" />
      {Array.from({ length: Math.round(8 + 14 * lv) }).map((_, i) => (
        <ellipse key={i} cx={-wRice + 6 + ((i * 37) % (wRice * 1.6))} cy={-((i * 17) % Math.max(4, hRice - 4)) + 2} rx={2.4} ry={1.1} fill="#e9e2c4" opacity={0.85} transform={`rotate(${(i * 53) % 90 - 45} ${-wRice + 6 + ((i * 37) % (wRice * 1.6))} 0)`} />
      ))}
      {/* থালায় ছড়ানো ভাতের দানা (খাওয়ার সাথে বাড়ে) */}
      {grains.map(([gx, gy], i) => (1 - lv) * 6 > i && <ellipse key={i} cx={gx + 8} cy={gy + 6} rx={2.4} ry={1.1} fill="#f6f0d6" stroke="#cdc6aa" strokeWidth={0.6} />)}
      {/* মাছ/মাংস/ডিমের টুকরো */}
      {Array.from({ length: pieces }).map((_, i) => {
        const px = 18 + i * 16 - (i % 2) * 4;
        const py = 2 + (i % 2) * 5;
        if (dish === "rice-meat") return <rect key={i} x={px - 6} y={py - 6} width={13} height={10} rx={3} fill="#8a4a2e" stroke="#4a2414" strokeWidth={1.8} />;
        if (dish === "rice-egg") return <g key={i}><ellipse cx={px} cy={py - 1} rx={9} ry={6} fill="#fff" stroke="#b8a070" strokeWidth={1.6} /><circle cx={px} cy={py - 1} r={3.6} fill="#f2b42a" /></g>;
        if (dish === "rice-hilsa") return <g key={i}><path d={`M ${px - 11},${py} Q ${px},${py - 9} ${px + 11},${py - 2} L ${px + 15},${py - 7} L ${px + 15},${py + 5} L ${px + 11},${py + 1} Q ${px},${py + 6} ${px - 11},${py} Z`} fill="#d9d4c4" stroke="#6a665a" strokeWidth={1.6} /><path d={`M ${px - 6},${py - 3} v 6 M ${px},${py - 4} v 8 M ${px + 6},${py - 3} v 6`} stroke="#6a665a" strokeWidth={1} /></g>;
        if (dish === "rice-veg") return <rect key={i} x={px - 5} y={py - 5} width={10} height={9} rx={2} fill={i % 2 ? "#e0a24a" : "#8cb84e"} stroke="#4a5a2a" strokeWidth={1.4} />;
        if (dish === "rice-dal") return <ellipse key={i} cx={px} cy={py} rx={6} ry={3} fill="#9ab04a" stroke="#4a5a2a" strokeWidth={1.2} />;
        return <g key={i}><path d={`M ${px - 12},${py} Q ${px},${py - 9} ${px + 11},${py - 1} L ${px + 15},${py - 6} L ${px + 15},${py + 5} L ${px + 11},${py + 1} Q ${px},${py + 6} ${px - 12},${py} Z`} fill="#e8b878" stroke="#7a4a22" strokeWidth={1.8} /><circle cx={px - 6} cy={py - 1} r={1.2} fill="#4a2a12" /></g>;
      })}
      {/* কাঁচা মরিচ ও লেবু */}
      {lv > 0.45 && <path d="M -48,2 q 10,-6 22,-1" stroke="#3f9a3a" strokeWidth={3.4} strokeLinecap="round" fill="none" />}
      {lv > 0.7 && <path d="M -50,10 q 6,6 14,3 q -4,-8 -14,-3 Z" fill="#f4e46a" stroke="#b09a2a" strokeWidth={1.4} />}
      {/* গরম ভাতের ভাপ */}
      {lv > 0.55 && [0, 1].map((i) => <path key={i} d={`M ${-10 + i * 18},${-hRice - 8} q ${5 + Math.sin(f / 7 + i) * 3},-10 0,-18 q -5,-8 0,-16`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.4 + 0.3 * Math.sin(f / 9 + i)} strokeLinecap="round" />)}
    </g>
  );
};

/** ছোট বাটি (ডাল/ভর্তা) – টেবিল-সজ্জা */
export const BatiArt: React.FC<{ color?: string; level?: number }> = ({ color = "#e3b83b", level = 1 }) => (
  <g>
    <ellipse cx={0} cy={5} rx={26} ry={6} fill="#000" opacity={0.16} />
    <path d="M -24,-6 Q -22,10 0,12 Q 22,10 24,-6 Z" fill="#cfd4d8" stroke="#6b7480" strokeWidth={2.4} />
    <ellipse cx={0} cy={-6} rx={24} ry={6} fill="#e8ecee" stroke="#6b7480" strokeWidth={2.4} />
    <ellipse cx={0} cy={-6 + (1 - level) * 3} rx={18} ry={4} fill={color} />
  </g>
);

// ═════════ মশারি: পেছনের দেয়াল (মানুষের পেছনে) + সামনের স্বচ্ছ পর্দা (মানুষের ওপরে) ═════════
export const NET_BOX = { x0: 520, x1: 1300, top: 300, floor: 902 };
export const NetBack: React.FC<{ f: number }> = ({ f }) => {
  const { x0, x1, top, floor } = NET_BOX;
  const sw = Math.sin(f / 70) * 2.5;
  return (
    <g pointerEvents="none">
      {/* পেছনের ও পাশের দেয়াল */}
      <path d={`M ${x0 + 24},${top - 26} L ${x1 - 24},${top - 26} L ${x1 - 10},${floor - 40} L ${x0 + 10},${floor - 40} Z`} fill="#eef6f0" opacity={0.5} stroke="#c9ddd0" strokeWidth={3} />
      {Array.from({ length: 18 }).map((_, i) => <path key={i} d={`M ${x0 + 30 + i * 41},${top - 24} q ${sw},${260} ${(i - 9) * 0.8},${floor - top - 20}`} stroke="#fff" strokeOpacity={0.45} strokeWidth={1.2} fill="none" />)}
      <path d={`M ${x0 + 24},${top - 26} L ${x0 + 10},${floor - 40} M ${x1 - 24},${top - 26} L ${x1 - 10},${floor - 40}`} stroke="#c6d8cc" strokeWidth={5} />
    </g>
  );
};
export const NetFront: React.FC<{ f: number }> = ({ f }) => {
  const { x0, x1, top, floor } = NET_BOX;
  const sw = Math.sin(f / 60) * 3;
  return (
    <g pointerEvents="none">
      <defs>
        <linearGradient id="netf-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2fbf6" stopOpacity={0.24} /><stop offset="1" stopColor="#f2fbf6" stopOpacity={0.07} /></linearGradient>
        <pattern id="net-mesh" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M 0,0 H 9 M 0,0 V 9" stroke="#ffffff" strokeWidth="0.8" opacity="0.5" /></pattern>
      </defs>
      {/* ছাদের ফ্রেম */}
      <path d={`M ${x0 + 24},${top - 26} L ${x1 - 24},${top - 26} L ${x1},${top} L ${x0},${top} Z`} fill="#f4fbf6" opacity={0.7} stroke="#c9ddd0" strokeWidth={3} />
      <path d={`M ${x0},${top} H ${x1}`} stroke="#b9cfc0" strokeWidth={8} />
      {/* সামনের পর্দা – ভেতরের মানুষ নরম জালির আড়াল দিয়ে দেখা যায় */}
      <path d={`M ${x0},${top} L ${x1},${top} L ${x1 + 14},${floor} L ${x0 - 14},${floor} Z`} fill="url(#netf-g)" stroke="#cfe0d6" strokeWidth={4} />
      <path d={`M ${x0},${top} L ${x1},${top} L ${x1 + 14},${floor} L ${x0 - 14},${floor} Z`} fill="url(#net-mesh)" opacity={0.3} />
      {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M ${x0 + i * ((x1 - x0) / 23)},${top} q ${sw + (i % 2 ? 4 : -4)},${(floor - top) / 2} ${(i - 12) * 1.2},${floor - top}`} stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} fill="none" />)}
      {/* মেঝের কাছে গুঁজে-রাখা ঝালর */}
      <path d={`M ${x0 - 14},${floor} Q ${(x0 + x1) / 2},${floor + 12} ${x1 + 14},${floor}`} stroke="#dfe9e2" strokeWidth={12} fill="none" opacity={0.8} strokeLinecap="round" />
    </g>
  );
};

// ═════════ নতুন দৃশ্য ১: দাওয়ায় পাটিতে বসে ভাত ═════════
const PatiBack: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  return (
    <Shell>
      <rect x={-700} y={-300} width={3400} height={500} fill="#7a6a3a" />
      {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${-700 + i * 90},-300 l -30,520`} stroke="#5a4a24" strokeWidth={5} opacity={0.5} />)}
      <rect x={-700} y={150} width={3400} height={30} fill="#4a3a1a" opacity={0.7} />
      <Wall x={-700} y={800} w={3400} h={620} kind="plaster" color="#c9a77a" seed={11} damp eave={90} />
      <rect x={-700} y={170} width={3400} height={90} fill={mat(L, "#6a4a2a").mid} />
      <rect x={-700} y={170} width={3400} height={14} fill="#000" opacity={0.18} />
      {/* খড়-টিনের চালার নিচের কাঠামো */}
      {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={-260 + i * 180} y={184} width={14} height={80} fill={mat(L, "#7a5a36").shade} />)}
      {/* দরজা, জানালা */}
      <g>
        <rect x={180} y={380} width={190} height={420} fill="#4a3220" stroke="#2a1a10" strokeWidth={4} />
        <rect x={196} y={396} width={158} height={404} fill="#2a1c14" />
        <rect x={1500} y={420} width={230} height={170} fill="#2a1c14" stroke="#6a4a2a" strokeWidth={10} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={1516 + i * 52} y={430} width={8} height={150} fill="#6a4a2a" />)}
      </g>
      {/* দেয়ালে ঝোলানো: ঝুড়ি, কুলো, গামছা */}
      <g>
        <path d="M 700,300 q 50,60 100,0 Z" fill="#c9a064" stroke="#7a5a2a" strokeWidth={3} />
        <circle cx={900} cy={340} r={50} fill="#d9b878" stroke="#7a5a2a" strokeWidth={3} />
        <path d="M 1260,260 v 180 h 70 v -180 Z" fill="#b8453a" stroke="#4a1a14" strokeWidth={3} />
        <path d="M 1270,300 h 50 M 1270,340 h 50 M 1270,380 h 50" stroke="#fff3df" strokeWidth={4} opacity={0.7} />
      </g>
      <Ground y={800} h={460} kind="yard" color="#b99366" seed={23} />
      <rect x={-700} y={800} width={3400} height={10} fill="#000" opacity={0.2} />
      <Glow x={1000} y={560} r={420} o={0.18} f={f} />
    </Shell>
  );
};
const patiLayers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  return [
    { key: "pati-mat", y: 940, node: <PatiMat x={520} y={900} w={900} h={150} c="#cdae52" /> },
    { key: "pots", y: 810, node: <g><ClayPot x={1650} y={850} s={1.1} kind="kolshi" /><ClayPot x={1760} y={856} s={1.2} kind="hari" /><ClayPot x={90} y={850} s={1.0} kind="matka" /></g> },
    { key: "mora", y: 962, node: <MoraArt x={1560} y={962} seatH={46} /> },
    { key: "lamp", y: 900, node: <Hurricane x={1480} y={896} f={f} s={1.2} on={false} /> },
  ];
};
export const patiMeal: SceneDef = {
  id: "pati-meal",
  name: "দাওয়ায় পাটিতে ভাত",
  en: "Floor-mat meal on the veranda",
  blurb: "মাটির ঘরের দাওয়ায় পাটি বিছানো, আসন করে বসে হাত দিয়ে ভাত — পাশে মোড়ায় দাদা, দরজার কাছে উবু হয়ে একজন।",
  time: "দুপুর",
  floor: FLOOR,
  interior: false,
  defaultEnv: { tod: "noon" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "pati-L", kind: "sit", pose: "cross", x: 720, y: 950, seatH: 8, face: 1, why: "পাটিতে আসন করে বসে", roles: ["*"] },
    { id: "pati-R", kind: "sit", pose: "cross", x: 1220, y: 950, seatH: 8, face: -1, why: "পাটির অন্য পাশে আসন করে", roles: ["*"] },
    { id: "pati-K", kind: "sit", pose: "cross", x: 970, y: 918, seatH: 8, face: 1, why: "পাটির মাঝখানে পেছনে বসে", roles: ["*"] },
    { id: "mora", kind: "sit", pose: "mora", x: 1560, y: 962, seatH: 46, face: -1, why: "মোড়ায় বসে দেখছে", roles: ["*"] },
    { id: "squat", kind: "sit", pose: "squat", x: 330, y: 960, seatH: 52, face: 1, why: "দরজার কাছে উবু হয়ে বসে", roles: ["*"] },
    { id: "serve", kind: "stand", x: 970, y: 1040, face: 1, why: "পরিবেশন করছে", roles: ["*"] },
    { id: "door", kind: "stand", x: 280, y: 860, face: 1, why: "দরজার সামনে", roles: ["*"] },
  ],
  blocked: [{ x: -120, y: 300, w: 2200, h: 500 }],
  points: { "plate-L": { x: 800, y: 978 }, "plate-R": { x: 1140, y: 978 }, "plate-K": { x: 970, y: 940 }, door: { x: 275, y: 600 }, sky: { x: 1000, y: 100 } },
  entrances: { left: { x: -120, y: 1000 }, right: { x: 2040, y: 1000 } },
  Back: PatiBack,
  layers: patiLayers,
  grade: { warm: "rgba(255,236,190,0.06)", dark: 0.1 },
};

// ═════════ নতুন দৃশ্য ২: উঠানে নলকূপের পাশে গোসল (বালতি-মগ) ═════════
const BathBucket: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => {
  const L = useLight();
  const m = mat(L, "#3f7ab0");
  const lv = DYN.bucket.level;
  const wy = -(54 - (1 - lv) * 30); // পানির স্তর বালতির ভেতরে ওঠে-নামে (নলকূপ ↔ গোসল)
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={96} h={24} soft={0.6} />
      <ellipse cx={0} cy={-54} rx={40} ry={9} fill="#1f3a52" stroke={m.edge} strokeWidth={2.6} />
      <path d="M -40,-54 L -32,0 Q 0,8 32,0 L 40,-54 Z" fill={m.mid} stroke={m.edge} strokeWidth={2.6} />
      <ellipse cx={0} cy={wy} rx={36 - (1 - lv) * 5} ry={7} fill="#9ad4ee" stroke="#3f7a96" strokeWidth={1.6} />
      <ellipse cx={Math.sin(f / 9) * 6} cy={wy} rx={10} ry={2.4} fill="#fff" opacity={0.5} />
      <path d="M -40,-54 Q 0,-110 40,-54" stroke="#6a6a70" strokeWidth={3} fill="none" />
      <path d="M -40,-54 Q 0,-45 40,-54" stroke={m.edge} strokeWidth={3} fill="none" />
      {DYN.bucket.mug && <g transform="translate(62,-6)"><path d="M -12,-18 L -10,0 H 10 L 12,-18 Z" fill="#e3a83b" stroke="#7a5a1a" strokeWidth={2} /><path d="M 12,-14 q 12,2 0,10" stroke="#7a5a1a" strokeWidth={2.4} fill="none" /></g>}
      <g transform="translate(-70,-2)"><rect x={-10} y={-8} width={20} height={9} rx={3} fill="#f4e4a0" stroke="#8a7a2a" strokeWidth={1.6} /></g>
      <g transform="translate(110,-6)"><rect x={-22} y={-8} width={44} height={10} rx={4} fill="#c9573b" stroke="#6a2a1a" strokeWidth={2} /><path d="M -14,-6 v 8 M -4,-6 v 8 M 6,-6 v 8 M 16,-6 v 8" stroke="#fff3df" strokeWidth={2} opacity={0.7} /></g>
    </g>
  );
};
export const bathYard: SceneDef = {
  ...courtyard,
  id: "bath-yard",
  name: "উঠানে নলকূপের গোসল",
  en: "Bathing at the tubewell",
  blurb: "নলকূপ চেপে পানি তোলা, বালতি-মগে গোসল, গামছা-সাবান — গ্রামের সকালের চেনা দৃশ্য।",
  time: "সকাল",
  defaultEnv: { tod: "morning" },
  spots: [
    { id: "pump", kind: "stand", x: 786, y: 862, face: 1, why: "নলকূপের হাতল চাপছে", roles: ["*"] },
    { id: "bucket", kind: "sit", pose: "squat", x: 1046, y: 868, seatH: 40, face: -1, why: "নলকূপের নিচের বালতির পাশে উবু হয়ে গোসল করছে (মগে পানি তুলে)", roles: ["*"] },
    { id: "bath-stand", kind: "stand", x: 1010, y: 960, face: 1, why: "গামছা কাঁধে, গোসলের জন্য তৈরি", roles: ["*"] },
    { id: "yard-right", kind: "stand", x: 1420, y: 960, face: -1, why: "গাছের ছায়ায় অপেক্ষা করছে", roles: ["*"] },
    ...courtyard.spots.filter((s) => s.id === "door-step" || s.id === "kitchen" || s.id === "pidi"),
  ],
  layers: (ctx) => [...courtyard.layers(ctx).filter((l) => l.key !== "tubewell"), { key: "tubewell", y: 830, node: <Tubewell x={TUBEWELL.x} y={TUBEWELL.y} s={TUBEWELL.s} f={ctx.f} bucket={false} dyn={tubewellDyn(true)} /> }, { key: "bath-bucket", y: 833, node: <BathBucket x={BATH_BUCKET.x} y={BATH_BUCKET.y} s={BATH_BUCKET.s} f={ctx.f} /> }],
};
void pat;
