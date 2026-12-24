import { StovePot, LadleOverlay, SinkBasin } from "../workstations";
import React from "react";
import type { SceneCtx, SceneDef } from "../types";
import { CastShadow, Contact, mat, mix, pat, useLight } from "../bd/light";
import { Glow, Smoke } from "../bd/fx";
import { Wall } from "../bd/buildings";
import { Almirah, Calendar, CeilingFan, ClayPot, CotNet, WallClock, Poster } from "../bd/props";
import { FLOOR, Ground, Shell } from "../bd/world";
import { frand } from "../math";
import { FONT } from "../fonts";
import { BatiArt, ChairArt, NetBack, NetFront } from "./meals";

// ───────── সাধারণ ঘরের খোল: দেয়াল + ডাডো + সিলিং + মেঝে ─────────
const Room: React.FC<{ wall: string; dado: string; floor: string; f: number; children?: React.ReactNode }> = ({ wall, dado, floor, f, children }) => {
  const L = useLight();
  const d = mat(L, dado);
  return (
    <Shell>
      <Wall x={-700} y={800} w={3400} h={1000} kind="plaster" color={wall} seed={41} damp={false} eave={120} />
      <rect x={-700} y={700} width={3400} height={100} fill={d.mid} />
      <rect x={-700} y={696} width={3400} height={8} fill={mat(L, "#f4eee0").mid} />
      <rect x={-700} y={784} width={3400} height={16} fill={mat(L, "#f4eee0").shade} />
      <rect x={-700} y={-300} width={3400} height={330} fill={mat(L, "#f6f1e4").mid} />
      <rect x={-700} y={20} width={3400} height={14} fill={mat(L, "#d8cdb2").shade} />
      <rect x={-700} y={34} width={3400} height={30} fill="#000" opacity={0.08} />
      {children}
      <Ground y={800} h={460} kind="floor" color={floor} seed={17} />
      <rect x={-700} y={800} width={3400} height={10} fill="#000" opacity={0.18} />
      <CeilingFan x={960} y={0} f={f} len={90} />
    </Shell>
  );
};

const Win: React.FC<{ x: number; y: number; w: number; h: number; curtain: string; view?: "sky" | "tree" | "bldg" }> = ({ x, y, w, h, curtain, view = "sky" }) => {
  const L = useLight();
  const c = mat(L, curtain);
  const sky = mix(L.sky[1], L.sky[2], 0.5);
  return (
    <g>
      <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} fill={mat(L, "#8a6a44").mid} stroke={mat(L, "#8a6a44").edge} strokeWidth={2} />
      <rect x={x} y={y} width={w} height={h} fill={sky} />
      {view === "tree" && <g><circle cx={x + w * 0.3} cy={y + h * 0.7} r={w * 0.28} fill="#4f8a46" /><circle cx={x + w * 0.62} cy={y + h * 0.78} r={w * 0.24} fill="#5a9a4a" /><rect x={x + w * 0.28} y={y + h * 0.8} width={8} height={h * 0.2} fill="#6a4a2a" /></g>}
      {view === "bldg" && [0, 1, 2].map((i) => <rect key={i} x={x + i * w * 0.34} y={y + h * (0.25 + i * 0.12)} width={w * 0.3} height={h} fill={["#b9b0a0", "#a9b4b8", "#c4a99a"][i]} opacity={0.9} />)}
      <path d={`M ${x + w / 2},${y} V ${y + h} M ${x},${y + h * 0.45} H ${x + w}`} stroke="#3a3a3a" strokeWidth={5} />
      <path d={`M ${x - 22},${y - 14} q 18,6 36,0 V ${y + h + 40} q -18,8 -36,0 Z`} fill={c.mid} />
      <path d={`M ${x + w - 14},${y - 14} q 18,6 36,0 V ${y + h + 40} q -18,8 -36,0 Z`} fill={c.shade} />
      <rect x={x - 30} y={y - 24} width={w + 60} height={9} fill="#6a4a2a" />
      <path d={`M ${x + 10},${y + 6} L ${x + w * 0.6},${y + 6} L ${x + w * 0.3},${y + h} L ${x + 10},${y + h} Z`} fill="#fff" opacity={0.07} />
    </g>
  );
};

const Rug: React.FC<{ x: number; y: number; w: number; h: number; c: string }> = ({ x, y, w, h, c }) => {
  const L = useLight();
  const m = mat(L, c);
  return (
    <g>
      <path d={`M ${x},${y} L ${x + w},${y} L ${x + w + 50},${y + h} L ${x - 50},${y + h} Z`} fill={m.mid} />
      <path d={`M ${x},${y} L ${x + w},${y} L ${x + w + 50},${y + h} L ${x - 50},${y + h} Z`} fill={pat(L, "plaster")} />
      <path d={`M ${x + 22},${y + 12} L ${x + w - 22},${y + 12} L ${x + w + 20},${y + h - 12} L ${x - 20},${y + h - 12} Z`} fill="none" stroke="#e8c25a" strokeWidth={3} opacity={0.8} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${x + 50 + i * ((w - 100) / 5)},${y + h / 2} l 10,-10 l 10,10 l -10,10 Z`} fill="#e8c25a" opacity={0.5} />)}
    </g>
  );
};

// ───────── শোবার ঘর ─────────
const BedroomBack: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  return (
    <Room wall="#efe4d0" dado="#c58a8a" floor="#d9cdb6" f={f}>
      <Win x={1420} y={246} w={260} h={360} curtain="#7a9ab0" view="tree" />
      <WallClock x={420} y={210} r={36} f={f} />
      <Calendar x={140} y={300} rot={-2} />
      <Poster x={1160} y={180} w={90} h={120} kind="cinema" seed={4} />
      <g transform="translate(300,120)"><rect width={170} height={110} fill="#3a2f26" /><rect x={8} y={8} width={154} height={94} fill="#c9d8c0" /><path d="M 20,90 l 30,-40 l 24,26 l 20,-16 l 40,30 Z" fill="#6a9a6a" /><circle cx={120} cy={34} r={12} fill="#f2d44a" /></g>
      <Rug x={640} y={900} w={560} h={92} c="#6a4a8a" />
      <rect x={-700} y={800} width={3400} height={0.1} fill="none" />
      <Glow x={960} y={110} r={380} o={0.3} f={f} />
      {L.night && null}
    </Room>
  );
};
const bedroomLayers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  return [
    { key: "wardrobe", y: 806, node: <Almirah x={30} y={806} w={230} h={440} color="#7a5a3a" /> },
    { key: "dresser", y: 808, node: <Dresser x={1180} y={808} /> },
    ...(ctx.net === false ? [] : [{ key: "net-back", y: 898, node: <NetBack f={f} /> }]),
    { key: "bed", y: 899, node: <CotNet x={560} y={904} w={700} f={f} net={false} seatH={90} /> },
    { key: "stool", y: 905, node: <BedsideTable x={1290} y={905} /> },
    { key: "bag", y: 1000, node: <SchoolBag x={420} y={1004} /> },
  ];
};
const Dresser: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const L = useLight();
  const w = mat(L, "#6f4a2e");
  return (
    <g>
      <CastShadow x={x + 100} y={y} w={210} h={90} soft={0.6} />
      <rect x={x} y={y - 150} width={200} height={150} fill={w.mid} stroke={w.edge} strokeWidth={2.4} />
      {[0, 1, 2].map((i) => <g key={i}><rect x={x + 10} y={y - 142 + i * 46} width={180} height={40} fill={w.lit} stroke={w.edge} strokeWidth={1.6} /><rect x={x + 88} y={y - 126 + i * 46} width={24} height={6} rx={3} fill="#d9b86a" /></g>)}
      <path d={`M ${x + 100},${y - 238} V ${y - 150}`} stroke="#6a4a2a" strokeWidth={6} />
      <rect x={x + 36} y={y - 440} width={128} height={206} rx={64} fill="#cfe4ee" stroke="#6a4a2a" strokeWidth={8} />
      <path d={`M ${x + 62},${y - 370} L ${x + 104},${y - 420}`} stroke="#fff" strokeWidth={5} opacity={0.6} />
      <rect x={x + 150} y={y - 172} width={22} height={22} rx={4} fill="#c9573b" /><rect x={x + 20} y={y - 168} width={14} height={18} rx={4} fill="#e3a83b" />
    </g>
  );
};
const BedsideTable: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const L = useLight();
  const w = mat(L, "#7a5232");
  return (
    <g>
      <rect x={x} y={y - 110} width={86} height={110} fill={w.mid} stroke={w.edge} strokeWidth={2} />
      <rect x={x + 8} y={y - 100} width={70} height={42} fill={w.lit} stroke={w.edge} strokeWidth={1.4} />
      <rect x={x + 36} y={y - 84} width={14} height={5} rx={2} fill="#d9b86a" />
      <rect x={x + 14} y={y - 118} width={58} height={8} fill={w.top} />
      <path d={`M ${x + 30},${y - 118} h 26 l 8,-42 h -42 Z`} fill="#f6e4b0" stroke="#8a6a2a" strokeWidth={1.6} />
      <rect x={x + 8} y={y - 132} width={26} height={14} rx={3} fill="#2a2630" /><rect x={x + 50} y={y - 130} width={20} height={12} fill="#e8e0c8" stroke="#8a7a5a" strokeWidth={1} />
    </g>
  );
};
const SchoolBag: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <ellipse cx={x} cy={y} rx={40} ry={7} fill="#000" opacity={0.2} />
    <rect x={x - 28} y={y - 62} width={56} height={62} rx={14} fill="#4a5d8f" stroke="#2b1d33" strokeWidth={3} />
    <rect x={x - 18} y={y - 30} width={36} height={22} rx={6} fill="#6b7fb0" stroke="#2b1d33" strokeWidth={2.4} />
    <path d={`M ${x - 12},${y - 62} q 12,-22 24,0`} stroke="#2b1d33" strokeWidth={4} fill="none" />
    <path d={`M ${x + 40},${y - 2} l 26,0 l 6,-8 l -34,-2 Z`} fill="#d9503f" stroke="#2b1d33" strokeWidth={2} />
  </g>
);

const NetOverlay: SceneDef["Overlay"] = ({ ctx }) => (ctx.net === false ? null : <NetFront f={ctx.f} />);

export const bedroom: SceneDef = {
  id: "bedroom",
  name: "ফ্ল্যাটের শোবার ঘর",
  en: "Dhaka flat · bedroom",
  blurb: "মশারি-টাঙানো বড় খাট, আলমিরা, ড্রেসিং-টেবিল আর আয়না, বেডসাইড টেবিলে ল্যাম্প, জানালায় পর্দা, স্কুলব্যাগ।",
  time: "রাত",
  floor: FLOOR,
  interior: true,
  defaultEnv: { tod: "night" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "bed-L", kind: "sit", pose: "bed-cross", x: 760, y: 868, seatH: 96, face: 1, why: "খাটের কিনারে বসে আছে", roles: ["family", "kid", "customer", "elder", "mother", "father"] },
    { id: "bed-R", kind: "sit", pose: "bed-cross", x: 1040, y: 868, seatH: 96, face: -1, why: "খাটের অন্য প্রান্তে বসে", roles: ["family", "kid", "customer", "elder", "mother", "father"] },
    { id: "door", kind: "stand", x: 380, y: 960, face: 1, why: "দরজার কাছে দাঁড়িয়ে", roles: ["*"] },
    { id: "window", kind: "stand", x: 1480, y: 940, face: -1, why: "জানালার পাশে", roles: ["*"] },
    { id: "mid", kind: "stand", x: 940, y: 985, face: 1, why: "ঘরের মাঝখানে", roles: ["*"] },
    { id: "mirror", kind: "stand", x: 1236, y: 945, face: -1, why: "ড্রেসিং-টেবিলের আয়নার সামনে দাঁড়িয়ে", roles: ["*"] },
  ],
  mirrors: [{ x: 1216, y: 368, w: 128, h: 206, arch: true, wallY: 808, layerY: 808 }],
  blocked: [{ x: 540, y: 660, w: 740, h: 230 }, { x: 20, y: 380, w: 250, h: 430 }, { x: 1180, y: 480, w: 210, h: 330 }],
  points: { window: { x: 1550, y: 420 }, door: { x: 300, y: 500 }, bed: { x: 900, y: 760 }, clock: { x: 420, y: 210 } },
  entrances: { door: { x: 300, y: 980 } },
  Back: BedroomBack,
  layers: bedroomLayers,
  Overlay: NetOverlay,
  Glow: ({ ctx }) => <Glow x={1090} y={760} r={260} o={0.4} f={ctx.f} flicker={0.1} />,
  grade: { warm: "rgba(255,226,170,0.08)", dark: 0.2 },
};

// ───────── রান্নাঘর (ফ্ল্যাট) ─────────
const KitchenBack: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  const tile = mat(L, "#e9efe9");
  return (
    <Room wall="#f1ead6" dado="#6a9a9a" floor="#c9c2b2" f={f}>
      {/* দেয়ালে সাদা টাইল (স্ল্যাবের ওপরে) */}
      <rect x={380} y={420} width={1060} height={280} fill={tile.mid} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${380 + i * 76},420 V 700`} stroke="#b8c4bc" strokeWidth={1.6} />)}
      {Array.from({ length: 4 }).map((_, i) => <path key={i} d={`M 380,${420 + i * 70} H 1440`} stroke="#b8c4bc" strokeWidth={1.6} />)}
      <Win x={1560} y={260} w={220} h={300} curtain="#d9a02a" view="bldg" />
      <WallClock x={240} y={250} r={34} f={f} />
      {/* ঝুলন্ত তাক: মশলার কৌটা, প্লেট */}
      <g>
        <rect x={420} y={250} width={600} height={12} fill="#6f4a2e" />
        {Array.from({ length: 9 }).map((_, i) => <g key={i}><rect x={440 + i * 62} y={196} width={40} height={54} rx={6} fill={["#d9503f", "#e3a83b", "#3f9a4a", "#c9a064", "#e8e0cf"][i % 5]} stroke="#2b1d33" strokeWidth={2} /><rect x={440 + i * 62} y={188} width={40} height={10} rx={3} fill="#4a4a50" /></g>)}
        <rect x={1060} y={250} width={300} height={12} fill="#6f4a2e" />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={1100 + i * 64} cy={238} rx={28} ry={8} fill="#f4f1ea" stroke="#8a8a80" strokeWidth={2} />)}
      </g>
      {/* চুলার ওপরে চিমনি ও ঝুলন্ত হাতা-খুন্তি */}
      <g transform="translate(560,300)"><path d="M 0,120 L 40,0 H 220 L 260,120 Z" fill="#c8cdd0" stroke="#5a5e60" strokeWidth={3} /><rect x={80} y={-60} width={100} height={60} fill="#aab0b4" stroke="#5a5e60" strokeWidth={3} /></g>
      <path d="M 880,300 V 420 M 920,300 V 440 M 960,300 V 410" stroke="#555" strokeWidth={3} />
      <ellipse cx={880} cy={440} rx={12} ry={18} fill="#8a8e92" /><path d="M 920,440 l -10,30 h 24 Z" fill="#8a8e92" /><rect x={950} y={410} width={20} height={40} rx={5} fill="#8a8e92" />
      <Calendar x={120} y={440} rot={3} />
      <Smoke x={720} y={600} f={f} n={4} s={0.5} color="#fff" rise={140} />
      <Glow x={900} y={110} r={380} o={0.3} f={f} />
    </Room>
  );
};
const KitchenCounter: React.FC<{ f: number; ctx: SceneCtx }> = ({ f, ctx }) => {
  const L = useLight();
  const c = mat(L, "#8a9a96");
  const top = mat(L, "#3a3a3e");
  return (
    <g>
      <CastShadow x={900} y={812} w={1100} h={100} soft={0.5} />
      <rect x={380} y={690} width={1060} height={120} fill={c.mid} stroke={c.edge} strokeWidth={2.4} />
      {Array.from({ length: 6 }).map((_, i) => <g key={i}><rect x={392 + i * 176} y={704} width={164} height={98} fill={c.lit} stroke={c.edge} strokeWidth={1.6} /><rect x={456 + i * 176} y={716} width={36} height={6} rx={3} fill="#d9d4c4" /></g>)}
      <rect x={370} y={676} width={1080} height={20} fill={top.mid} stroke={top.edge} strokeWidth={2} />
      {/* গ্যাসের চুলা ও হাঁড়ি */}
      <g transform="translate(560,676)">
        <rect x={0} y={-24} width={240} height={24} fill="#2a2a2e" stroke="#000" strokeWidth={2} />
        {[50, 190].map((cx) => <g key={cx}><circle cx={cx} cy={-26} r={22} fill="#1a1a1e" /><path d={`M ${cx - 14},-30 q 14,${-16 - Math.sin(f / 3 + cx) * 4} 28,0`} fill="#4aa0ff" opacity={0.85} /></g>)}
        <ellipse cx={190} cy={-36} rx={44} ry={10} fill="#8a6a3a" stroke="#4a3a20" strokeWidth={2.4} />
        <path d="M 150,-36 v -38 h 80 v 38" fill="#b87a3a" stroke="#4a3a20" strokeWidth={2.4} />
      </g>
      {/* v12: আসল সিংক-বেসিন ও কল — ধোয়ার সময় এটাই জীবন্ত হয় (পানি পড়ে, ফেনা জমে); কোনো আলাদা বেসিন হাতে আসে না */}
      <SinkBasin cx={1170} cy={668} rx={70} tapX={1196} tapTop={600} w={ctx.work?.wash} f={f} />
      {/* ব্যাকগ্রাউন্ডের চুলার হাঁড়ি — রান্নার সময় এর ভেতরেই খুন্তি ঘোরে */}
      <StovePot cx={610} rimY={604} rx={42} ry={10} baseY={652} active={!!ctx.work?.cook} f={f} />
      {/* এঁটো থালার স্তূপ সিংকের পাশে */}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={1346} cy={668 - i * 5} rx={32} ry={7} fill={i % 2 ? "#f4f1ea" : "#efe9dc"} stroke="#8a8a80" strokeWidth={2} />)}
    </g>
  );
};
const Fridge: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const L = useLight();
  const m = mat(L, "#dfe4e8");
  return (
    <g>
      <CastShadow x={x + 70} y={y} w={150} h={300} soft={0.6} />
      <rect x={x} y={y - 380} width={150} height={380} rx={8} fill={m.mid} stroke={m.edge} strokeWidth={2.6} />
      <path d={`M ${x},${y - 250} H ${x + 150}`} stroke={m.edge} strokeWidth={3} />
      <rect x={x + 124} y={y - 350} width={8} height={70} rx={4} fill="#8a8e92" /><rect x={x + 124} y={y - 220} width={8} height={90} rx={4} fill="#8a8e92" />
      <rect x={x + 20} y={y - 332} width={36} height={44} fill="#e3a83b" /><rect x={x + 62} y={y - 320} width={30} height={30} fill="#d9503f" />
      <path d={`M ${x + 8},${y - 370} v 340`} stroke="#fff" strokeWidth={6} opacity={0.35} />
    </g>
  );
};
const kitchenLayers: SceneDef["layers"] = (ctx) => [
  { key: "counter", y: 812, node: <KitchenCounter f={ctx.f} ctx={ctx} /> },
  // v12: খুন্তি চরিত্রের হাতের ওপরে আঁকা; হাঁড়ির সামনের দেয়ালে কাটা পড়ে (ডগা ভেতরে)
  ...(ctx.work?.cook ? [{ key: "ladle", y: 841, node: <LadleOverlay c={ctx.work.cook} pot={{ x: 610, rimY: 604, rx: 42, ry: 10 }} /> }] : []),
  { key: "fridge", y: 812, node: <Fridge x={1480} y={812} /> },
  { key: "table", y: 960, node: <SmallTable x={1125} y={968} /> },
  { key: "stool1", y: 972, node: <Stool x={950} y={976} /> },
  { key: "stool2", y: 972, node: <Stool x={1300} y={976} /> },
  { key: "pot", y: 800, node: <ClayPot x={300} y={806} s={0.9} kind="matka" /> },
];
const Stool: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const L = useLight();
  const w = mat(L, "#b0773e");
  return (
    <g>
      <ellipse cx={x} cy={y} rx={34} ry={6} fill="#000" opacity={0.2} />
      {[-22, 22].map((d) => <rect key={d} x={x + d - 4} y={y - 52} width={8} height={52} fill={w.shade} />)}
      <ellipse cx={x} cy={y - 56} rx={34} ry={10} fill={w.top} stroke={w.edge} strokeWidth={2} />
      <rect x={x - 34} y={y - 56} width={68} height={10} fill={w.mid} stroke={w.edge} strokeWidth={1.6} />
    </g>
  );
};
const SmallTable: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const L = useLight();
  const w = mat(L, "#8a5a38");
  return (
    <g>
      <CastShadow x={x} y={y} w={300} h={80} soft={0.5} />
      {[-120, 120].map((d) => <rect key={d} x={x + d - 6} y={y - 58} width={12} height={58} fill={w.shade} />)}
      <rect x={x - 160} y={y - 76} width={320} height={22} rx={6} fill={w.top} stroke={w.edge} strokeWidth={2.4} />
      <ellipse cx={x - 40} cy={y - 80} rx={40} ry={8} fill="#f4efe2" stroke="#8a8a80" strokeWidth={2} /><ellipse cx={x + 60} cy={y - 80} rx={30} ry={7} fill="#f4efe2" stroke="#8a8a80" strokeWidth={2} />
      <path d={`M ${x - 52},${y - 90} q 10,-14 24,-4 M ${x + 50},${y - 88} q 8,-12 20,-2`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.6} />
    </g>
  );
};
export const kitchenFlat: SceneDef = {
  id: "kitchen-flat",
  name: "ফ্ল্যাটের রান্নাঘর",
  en: "Dhaka flat · kitchen",
  blurb: "সাদা টাইলের দেয়াল, গ্যাসের চুলা ও চিমনি, সিংক, ফ্রিজ, ঝুলন্ত মশলার কৌটা, ছোট খাবার টেবিল ও টুল।",
  time: "সকাল",
  floor: FLOOR,
  interior: true,
  defaultEnv: { tod: "morning" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "stove", kind: "stand", x: 452, y: 840, face: 1, why: "চুলার সামনে দাঁড়িয়ে রান্না করছে", roles: ["mother", "family", "female"] },
    { id: "sink", kind: "stand", x: 1108, y: 840, face: 1, why: "সিংকে বাসন ধুচ্ছে", roles: ["family", "female", "mother"] },
    { id: "stool-L", kind: "sit", x: 950, y: 976, seatH: 84, face: 1, why: "টুলে বসে নাশতা করছে", roles: ["family", "kid", "customer", "father", "elder"] },
    { id: "stool-R", kind: "sit", x: 1300, y: 976, seatH: 84, face: -1, why: "টুলে বসে গল্প করছে", roles: ["family", "kid", "customer", "father", "elder"] },
    { id: "mid", kind: "stand", x: 960, y: 1010, face: 1, why: "ঘরের মাঝখানে", roles: ["*"] },
  ],
  blocked: [{ x: 370, y: 560, w: 1080, h: 270 }, { x: 1480, y: 430, w: 150, h: 380 }, { x: 960, y: 900, w: 340, h: 70 }],
  work: {
    cook: { x: 610, rimY: 604, rx: 42, ry: 10, spot: "stove" },
    wash: { x: 1172, y: 664, rx: 70, spot: "sink" },
  },
  points: { stove: { x: 610, y: 620 }, "counter-plate": { x: 488, y: 694 }, window: { x: 1670, y: 400 }, fridge: { x: 1550, y: 600 }, table: { x: 960, y: 930 } },
  entrances: { door: { x: 200, y: 990 } },
  Back: KitchenBack,
  layers: kitchenLayers,
  Glow: ({ ctx }) => <Glow x={680} y={560} r={200} o={0.25} f={ctx.f} flicker={0.2} />,
  grade: { warm: "rgba(255,240,200,0.06)", dark: 0.1 },
};

// ───────── খাবার ঘর (ডাইনিং) ─────────
const DiningBack: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  return (
    <Room wall="#f0e6cf" dado="#8a9a6a" floor="#dcd2bd" f={f}>
      <Win x={220} y={250} w={280} h={360} curtain="#c0576a" view="bldg" />
      <g transform="translate(880,140)"><rect width={360} height={190} fill="#3a2f26" /><rect x={10} y={10} width={340} height={170} fill="#0f4f3a" /><text x={180} y={104} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={44} fill="#e8d9a0">بسم الله</text></g>
      <WallClock x={1500} y={210} r={40} f={f} />
      <Poster x={1640} y={160} w={90} h={120} kind="mela" seed={2} />
      <Rug x={600} y={880} w={760} h={140} c="#9a3f3a" />
      <rect x={1400} y={400} width={420} height={400} fill="#6f4a2e" opacity={0.0} />
      <Glow x={960} y={130} r={420} o={0.35} f={f} />
      {L.night && null}
    </Room>
  );
};
const ShowCase: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const L = useLight();
  const w = mat(L, "#6f4a2e");
  return (
    <g>
      <CastShadow x={x + 120} y={y} w={260} h={120} soft={0.6} />
      <rect x={x} y={y - 400} width={250} height={400} fill={w.mid} stroke={w.edge} strokeWidth={2.6} />
      <rect x={x + 14} y={y - 384} width={222} height={230} fill="#cfe4ee" opacity={0.55} stroke={w.edge} strokeWidth={2} />
      {[0, 1].map((i) => <path key={i} d={`M ${x + 14},${y - 330 + i * 70} H ${x + 236}`} stroke={w.edge} strokeWidth={2} />)}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={x + 30 + i * 52} y={y - 366} width={26} height={34} rx={5} fill={["#d9503f", "#e3a83b", "#3f7a8a", "#8e5aa8"][i]} stroke="#2b1d33" strokeWidth={1.6} />)}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={x + 60 + i * 60} cy={y - 262} rx={22} ry={7} fill="#f4efe2" stroke="#8a8a80" strokeWidth={1.4} />)}
      <rect x={x + 14} y={y - 144} width={100} height={130} fill={w.lit} stroke={w.edge} strokeWidth={1.8} /><rect x={x + 136} y={y - 144} width={100} height={130} fill={w.lit} stroke={w.edge} strokeWidth={1.8} />
      <rect x={x + 106} y={y - 84} width={6} height={22} fill="#d9b86a" /><rect x={x + 138} y={y - 84} width={6} height={22} fill="#d9b86a" />
    </g>
  );
};
const DiningTable: React.FC<{ x: number; y: number; part: "top" | "front" }> = ({ x, y, part }) => {
  const L = useLight();
  const w = mat(L, "#7a4a2a");
  return (
    <g>
      {part === "top" && <g>
      <CastShadow x={x} y={y} w={880} h={120} soft={0.6} />
      {[-380, 380].map((d) => <rect key={"b" + d} x={x + d - 8} y={y - 196} width={16} height={70} fill={w.shade} stroke={w.edge} strokeWidth={1.6} />)}
      <path d={`M ${x - 400},${y - 200} L ${x + 400},${y - 200} L ${x + 436},${y - 160} L ${x - 436},${y - 160} Z`} fill={w.top} stroke={w.edge} strokeWidth={2.6} strokeLinejoin="round" />
      <path d={`M ${x - 380},${y - 192} L ${x - 120},${y - 192}`} stroke="#fff" opacity={0.22} strokeWidth={3} />
      <path d={`M ${x - 220},${y - 197} L ${x + 220},${y - 197} L ${x + 244},${y - 163} L ${x - 244},${y - 163} Z`} fill="#b8453a" opacity={0.92} />
      <path d={`M ${x - 200},${y - 188} H ${x + 200} M ${x - 214},${y - 174} H ${x + 214}`} stroke="#f2d9a0" strokeWidth={2} opacity={0.7} />
      </g>}
      {/* v7: সামনের ঢাল (এপ্রন) ও পায়া আলাদা স্তর – মানুষ টেবিলের পেছনে বসে, ওপরের তল মানুষের পেছনে, ঢাল সামনে; তাই বুক-হাত ঢাকা পড়ে না */}
      {part === "front" && <g>
      <rect x={x - 436} y={y - 162} width={872} height={14} fill={w.mid} stroke={w.edge} strokeWidth={2} />
      {[-400, 400].map((d) => <rect key={d} x={x + d - 10} y={y - 148} width={20} height={148} fill={w.shade} stroke={w.edge} strokeWidth={1.8} />)}
      <rect x={x - 400} y={y - 70} width={800} height={9} fill={w.shade} stroke={w.edge} strokeWidth={1.4} opacity={0.8} />
      </g>}
      {part === "top" && <g>
      {/* সবার মাঝের খাবার: ভাতের হাঁড়ি, ডাল-ভর্তার বাটি, পানির জগ */}
      <g transform={`translate(${x - 30},${y - 178})`}>
        <ellipse cx={0} cy={4} rx={44} ry={9} fill="#e8e4dc" stroke="#8a8a80" strokeWidth={2} />
        <path d="M -36,0 q 36,-52 72,0 Z" fill="#d8d4cc" stroke="#8a8a80" strokeWidth={2} />
        <circle cx={0} cy={-40} r={6} fill="#8a8a80" />
      </g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${x + 60 + i * 62},${y - 178})`}><BatiArt color={["#c9822a", "#7a3a22", "#5d9a4a"][i]} /></g>)}
      <path d={`M ${x + 210},${y - 176} l 4,-52 h 28 l 4,52 Z`} fill="#bfe6ff" opacity={0.75} stroke="#5a8aa8" strokeWidth={2} />
      </g>}
    </g>
  );
};
const diningLayers: SceneDef["layers"] = () => [
  { key: "showcase", y: 806, node: <ShowCase x={1500} y={806} /> },
  { key: "fridge", y: 806, node: <Fridge x={1250} y={806} /> },
  // v9: মানুষ টেবিলের ভেতরে ঢুকত → এখন চেয়ার টেবিলের পেছনে (দূরের পাশে), পুরো টেবিল (ওপর+ঢাল+পায়া) সবার সামনের স্তরে
  { key: "chairs-back", y: 915, node: <g><ChairArt x={760} y={934} seatH={88} /><ChairArt x={1160} y={934} seatH={88} flip /></g> },
  { key: "table", y: 1100, node: <g><DiningTable x={960} y={1012} part="top" /><DiningTable x={960} y={1012} part="front" /></g> },
  { key: "plant", y: 1010, node: <g transform="translate(150,1010)"><path d="M -30,0 L 30,0 L 24,-60 L -24,-60 Z" fill="#b2694a" stroke="#6a3a22" strokeWidth={2} />{[-40, -14, 12, 36].map((a, i) => <path key={i} transform={`translate(0,-60) rotate(${a})`} d="M 0,0 Q 16,-50 0,-100 Q -16,-50 0,0 Z" fill={i % 2 ? "#4f9a4a" : "#3f8a42"} stroke="#2a5a2a" strokeWidth={1.6} />)}</g> },
];
export const dining: SceneDef = {
  id: "dining",
  name: "ফ্ল্যাটের খাবার ঘর",
  en: "Dhaka flat · dining room",
  blurb: "ডাইনিং টেবিলে ভাত-ডাল-তরকারি, চেয়ার, শো-কেস, ফ্রিজ, গালিচা, দেয়ালে আয়াত ও ঘড়ি, ঘরের কোণে গাছ।",
  time: "দুপুর",
  floor: FLOOR,
  interior: true,
  defaultEnv: { tod: "noon" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "chair-L", kind: "sit", pose: "chair", x: 760, y: 934, seatH: 88, face: 1, why: "চেয়ারে বসে খেতে বসেছে", roles: ["family", "kid", "customer", "father", "elder"] },
    { id: "chair-R", kind: "sit", pose: "chair", x: 1160, y: 934, seatH: 88, face: -1, why: "টেবিলের অন্য পাশে বসে", roles: ["family", "kid", "customer", "father", "elder"] },
    { id: "serve", kind: "stand", x: 1500, y: 1004, face: -1, why: "টেবিলের সামনে দাঁড়িয়ে খাবার বেড়ে দিচ্ছে", roles: ["mother", "family", "female"] },
    { id: "door", kind: "stand", x: 300, y: 960, face: 1, why: "ঘরে ঢুকেছে", roles: ["*"] },
  ],
  blocked: [{ x: 524, y: 800, w: 872, h: 214 }, { x: 1230, y: 420, w: 160, h: 390 }, { x: 1490, y: 400, w: 260, h: 410 }],
  points: { "plate-L": { x: 856, y: 834 }, "plate-R": { x: 1064, y: 834 }, table: { x: 960, y: 880 }, window: { x: 360, y: 400 }, clock: { x: 1500, y: 210 }, fridge: { x: 1320, y: 600 } },
  entrances: { door: { x: 200, y: 990 } },
  Back: DiningBack,
  layers: diningLayers,
  Glow: ({ ctx }) => <Glow x={960} y={130} r={420} o={0.3} f={ctx.f} />,
  grade: { warm: "rgba(255,240,200,0.06)", dark: 0.08 },
};
void Contact; void frand;
