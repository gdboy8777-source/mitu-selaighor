import React from "react";
import type { SceneDef } from "../types";
import { CastShadow, Contact, mat, pat, useLight } from "../bd/light";
import { BambooClump, CoconutPalm, Grass, Krishnachura, MangoTree, BetelPalm } from "../bd/nature";
import { School, Signboard } from "../bd/buildings";
import { Festoon, Poster, WallWriting } from "../bd/props";
import { FLOOR, Ground, Shell, VillageFar } from "../bd/world";
import { frand } from "../math";

// ═════════════════════════════════════════════════════════════════════════
//  v9 · বাংলাদেশের গ্রামের খেলার মাঠ (বিকেল): ধুলোমাখা মাঝমাঠ, বাঁশের গোলপোস্ট (জাল), ক্রিকেট স্ট্যাম্প,
//  বাঁশের বাউন্ডারি-বেড়া, স্কুল-ঘর, কৃষ্ণচূড়া-নারকেল, ঘুড়ি, ঝালমুড়ি-বাদামের ভ্যান, বসার বেঞ্চ,
//  "যুব ক্রীড়া প্রতিযোগিতা" ব্যানার, মাঠের কিনারে কাশ-ঘাস। সিড অনুযায়ী ভ্যারিয়েশন (ঘুড়ির রং, ব্যানার, ভ্যান, গাছ)।
// ═════════════════════════════════════════════════════════════════════════
const BANNERS = ["ইউনিয়ন যুব ক্রীড়া প্রতিযোগিতা", "বৈশাখী ফুটবল টুর্নামেন্ট ২০২৫", "শহীদ স্মৃতি ক্রিকেট কাপ", "আন্তঃগ্রাম প্রীতি ম্যাচ"];
const KITES = [["#d9503f", "#f6d04a"], ["#3b6ea5", "#f0ede0"], ["#3b9a6a", "#e87a9a"], ["#8e5aa8", "#e3a83b"]];
const vr = (ctx: { variant?: number }) => ctx.variant ?? 0.3;

const Kite: React.FC<{ x: number; y: number; f: number; a: string; b: string; ph?: number }> = ({ x, y, f, a, b, ph = 0 }) => {
  const sw = Math.sin(f / 30 + ph) * 18;
  return (
    <g transform={`translate(${x + sw},${y + Math.sin(f / 41 + ph) * 10}) rotate(${sw * 0.6})`}>
      <path d="M 0,-34 L 26,0 L 0,40 L -26,0 Z" fill={a} stroke="#2b1d33" strokeWidth={2} strokeLinejoin="round" />
      <path d="M 0,-34 L 26,0 L 0,0 Z M 0,40 L -26,0 L 0,0 Z" fill={b} opacity={0.9} />
      <path d="M 0,-34 V 40 M -26,0 H 26" stroke="#2b1d33" strokeWidth={1.2} opacity={0.6} />
      <path d={`M 0,40 q ${-10 + sw * 0.3},24 ${6},46 q 8,22 ${-6 + sw * 0.2},44`} stroke={a} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <path d={`M 0,40 Q ${-60 - sw},260 ${-120 - sw * 2},520`} stroke="#fff" strokeWidth={1} opacity={0.5} fill="none" />
    </g>
  );
};

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  const v = vr(ctx);
  const kp = KITES[Math.floor(v * 7) % KITES.length];
  const kp2 = KITES[(Math.floor(v * 7) + 2) % KITES.length];
  const bam = mat(L, "#b9a566");
  return (
    <Shell>
      {/* দূরের গ্রাম-রেখা, ডান দিকে স্কুল */}
      <School x={1180} y={800} w={720} f={f} />
      <MangoTree x={90} y={800} s={1.3} f={f} seed={Math.floor(v * 9) + 2} />
      <CoconutPalm x={640} y={800} h={560} f={f} ph={2} />
      <CoconutPalm x={720} y={800} h={500} f={f} ph={4} lean={30} />
      {v > 0.5 ? <Krishnachura x={1060} y={806} s={1.1} f={f} /> : <BambooClump x={1040} y={806} s={1.1} f={f} />}
      <BetelPalm x={560} y={800} h={430} f={f} ph={3} />
      {/* মাঠ: সবুজ ঘাস + মাঝে ধুলোমাখা ক্ষয়ে-যাওয়া অংশ */}
      <Ground y={800} h={420} kind="grass" seed={7} f={f} />
      <ellipse cx={940} cy={930} rx={640} ry={96} fill="#c9a574" opacity={0.55} />
      <ellipse cx={940} cy={934} rx={430} ry={62} fill="#d6b384" opacity={0.6} />
      {Array.from({ length: 16 }).map((_, i) => <ellipse key={i} cx={300 + frand("pg", i) * 1400} cy={846 + frand("ph", i) * 200} rx={10 + frand("pi", i) * 22} ry={3} fill="#a98a5c" opacity={0.35} />)}
      {/* মাঠের দাগ (চুন), মাঝের বৃত্ত */}
      <ellipse cx={940} cy={934} rx={86} ry={20} fill="none" stroke="#f4f1e6" strokeWidth={3} opacity={0.55} />
      <path d="M 940,872 V 996" stroke="#f4f1e6" strokeWidth={3} opacity={0.5} />
      {/* বাঁশের বাউন্ডারি-বেড়া (দূরে) */}
      <g>
        {Array.from({ length: 26 }).map((_, i) => <rect key={i} x={-20 + i * 76} y={786} width={7} height={36} fill={bam.mid} stroke={bam.edge} strokeWidth={1} />)}
        <rect x={-40} y={796} width={2000} height={5} fill={bam.top} stroke={bam.edge} strokeWidth={1} />
        <rect x={-40} y={810} width={2000} height={5} fill={bam.top} stroke={bam.edge} strokeWidth={1} />
      </g>
      {/* ব্যানার (দুই বাঁশের মাঝে) + পতাকা */}
      <g>
        <rect x={430} y={420} width={10} height={390} fill={bam.mid} stroke={bam.edge} strokeWidth={1.6} />
        <rect x={1010} y={420} width={10} height={390} fill={bam.mid} stroke={bam.edge} strokeWidth={1.6} />
        <path d="M 440,440 Q 725,470 1010,440 L 1010,520 Q 725,550 440,520 Z" fill={["#1f6a4a", "#a8322f", "#2b4a8a", "#6a2a8a"][Math.floor(v * 11) % 4]} stroke="#2b1d33" strokeWidth={2.4} />
        <text x={725} y={502} textAnchor="middle" fontFamily="'Hind Siliguri',sans-serif" fontWeight={700} fontSize={31} fill="#fff3c8">{BANNERS[Math.floor(v * 13) % BANNERS.length]}</text>
        <Festoon x1={440} y1={430} x2={1010} y2={430} sag={30} f={f} />
      </g>
      <Poster x={210} y={600} w={60} h={80} kind="vote" seed={3} />
      <WallWriting x={1500} y={786} text="" size={1} />
      {/* আকাশে ঘুড়ি */}
      <Kite x={1500} y={190} f={f} a={kp[0]} b={kp[1]} />
      <Kite x={380} y={140} f={f} a={kp2[0]} b={kp2[1]} ph={2} />
      {v > 0.45 && <Kite x={900} y={110} f={f} a="#2f8a6a" b="#f6d04a" ph={4} />}
      <Grass x={-60} y={806} w={1400} f={f} seed={4} />
    </Shell>
  );
};

const Goal: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => {
  const L = useLight();
  const m = mat(L, "#d8c88a");
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={420} h={60} soft={0.6} />
      {/* জাল */}
      <path d="M -170,-210 L 170,-210 L 190,-190 L 190,-10 L -190,-10 L -190,-190 Z" fill="#fff" opacity={0.14} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${-170 + i * 26},-210 q ${Math.sin(f / 30 + i) * 2},100 ${(i - 7) * 2},200`} stroke="#fff" strokeWidth={1.2} opacity={0.5} fill="none" />)}
      {Array.from({ length: 8 }).map((_, i) => <path key={"h" + i} d={`M -176,${-200 + i * 26} q 176,${8 + Math.sin(f / 28 + i) * 2} 352,0`} stroke="#fff" strokeWidth={1.2} opacity={0.5} fill="none" />)}
      {/* বাঁশের পোস্ট */}
      {[-176, 176].map((px) => <g key={px}><rect x={px - 7} y={-216} width={14} height={216} fill={m.mid} stroke={m.edge} strokeWidth={2} /><rect x={px - 7} y={-216} width={5} height={216} fill={m.top} opacity={0.6} />{[-150, -90, -30].map((ny) => <rect key={ny} x={px - 9} y={ny} width={18} height={4} fill={m.deep} opacity={0.7} />)}</g>)}
      <rect x={-184} y={-218} width={368} height={14} rx={3} fill={m.mid} stroke={m.edge} strokeWidth={2} />
      <path d="M -176,-204 L -226,-12 M 176,-204 L 226,-12" stroke={m.edge} strokeWidth={5} opacity={0.7} />
      <Contact x={0} y={0} w={400} o={0.3} />
    </g>
  );
};

const Stumps: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={2} rx={34} ry={6} fill="#000" opacity={0.2} />
    {[-16, 0, 16].map((sx) => <rect key={sx} x={sx - 3} y={-92} width={6} height={92} fill="#e8d6a0" stroke="#6a5420" strokeWidth={1.6} />)}
    <rect x={-14} y={-98} width={13} height={5} rx={2} fill="#c9a24a" stroke="#6a5420" strokeWidth={1} /><rect x={2} y={-98} width={13} height={5} rx={2} fill="#c9a24a" stroke="#6a5420" strokeWidth={1} />
  </g>
);

const Ball: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={0} cy={2} rx={22} ry={5} fill="#000" opacity={0.22} />
    <circle cx={0} cy={-18} r={18} fill="#f4f1e6" stroke="#2b1d33" strokeWidth={2.4} />
    <path d="M -8,-30 l 8,6 l 9,-5 M -16,-14 l 7,3 l 3,10 M 6,-4 l 8,-3 l 4,-9" stroke="#2b1d33" strokeWidth={2.2} fill="none" strokeLinejoin="round" />
    <path d="M 0,-24 l 10,8 l -4,12 l -12,0 l -4,-12 Z" fill="#2b1d33" opacity={0.85} />
  </g>
);

const Bench: React.FC = () => {
  const L = useLight();
  const m = mat(L, "#8f6a40");
  return (
    <g>
      <CastShadow x={290} y={972} w={330} h={90} soft={0.7} />
      {[150, 420].map((px) => <g key={px}><rect x={px - 6} y={896} width={16} height={76} fill={m.shade} stroke={m.edge} strokeWidth={1.6} /></g>)}
      <rect x={130} y={888} width={330} height={26} rx={5} fill={m.top} stroke={m.edge} strokeWidth={2.2} />
      <rect x={130} y={888} width={330} height={26} rx={5} fill={pat(L, "plank")} opacity={0.8} />
      <rect x={140} y={922} width={310} height={10} fill={m.shade} stroke={m.edge} strokeWidth={1.2} />
      <Contact x={290} y={972} w={340} o={0.3} />
    </g>
  );
};

/** ঝালমুড়ি/বাদাম/চটপটির ভ্যান — ছাতা, রঙিন ঝালর, পণ্যের গামলা */
const Vendor: React.FC<{ f: number; v: number }> = ({ f, v }) => {
  const L = useLight();
  const w = mat(L, "#9b7448");
  const col = ["#d9503f", "#2f7a9a", "#3b9a6a", "#e3a83b"][Math.floor(v * 17) % 4];
  return (
    <g>
      <CastShadow x={1640} y={998} w={300} h={80} soft={0.6} />
      <path d="M 1500,780 Q 1640,700 1780,780 Z" fill={col} stroke="#2b1d33" strokeWidth={2.4} />
      <path d="M 1500,780 Q 1570,720 1640,700 M 1640,700 Q 1710,720 1780,780" stroke="#fff" strokeWidth={3} opacity={0.35} fill="none" />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${1500 + i * 35},780 q 3,12 0,18`} stroke={col} strokeWidth={5} />)}
      <rect x={1636} y={700} width={8} height={300} fill={w.mid} stroke={w.edge} strokeWidth={1.4} />
      <rect x={1520} y={900} width={240} height={64} fill={w.mid} stroke={w.edge} strokeWidth={2.2} />
      <rect x={1510} y={888} width={260} height={16} rx={3} fill={w.top} stroke={w.edge} strokeWidth={2} />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${1560 + i * 80},888)`}><path d="M -30,0 Q -34,-26 0,-30 Q 34,-26 30,0 Z" fill={["#d8b060", "#a8602e", "#e8e0c0"][(i + Math.floor(v * 5)) % 3]} stroke="#2b1d33" strokeWidth={1.8} />{[-14, 0, 14].map((o) => <circle key={o} cx={o} cy={-20 + Math.abs(o) / 6} r={5} fill={["#c9573b", "#e3d84a", "#6a8a3a"][(o + 14) / 14 % 3 | 0]} opacity={0.9} />)}</g>)}
      <path d="M 1530,964 V 1000 M 1750,964 V 1000" stroke={w.edge} strokeWidth={8} />
      {[1540, 1740].map((cx) => <g key={cx}><circle cx={cx} cy={1000} r={24} fill="none" stroke="#2b2b2e" strokeWidth={6} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${cx},1000 l ${Math.cos(f / 10 * 0 + i * 0.8) * 22},${Math.sin(i * 0.8) * 22}`} stroke="#888" strokeWidth={1.4} />)}</g>)}
      <rect x={1560} y={934} width={160} height={30} fill="#f6f1e2" stroke="#6a5a3a" strokeWidth={1.6} />
      <text x={1640} y={956} textAnchor="middle" fontFamily="'Hind Siliguri',sans-serif" fontWeight={700} fontSize={19} fill="#c8402a">ঝালমুড়ি · বাদাম · চটপটি</text>
      <Contact x={1640} y={1000} w={260} o={0.3} />
    </g>
  );
};

const layers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  const v = vr(ctx);
  return [
    { key: "goal", y: 872, node: <Goal x={1260} y={872} f={f} s={0.78} /> },
    { key: "stumps", y: 930, node: <Stumps x={560} y={930} /> },
    { key: "bench", y: 960, node: <Bench /> },
    { key: "ball", y: 1010, node: <Ball x={v > 0.5 ? 860 : 1060} y={1010} /> },
    { key: "vendor", y: 1000, node: <Vendor f={f} v={v} /> },
  ];
};

const Front: SceneDef["Front"] = ({ ctx }) => {
  const L = useLight();
  const f = ctx.f;
  return (
    <g opacity={0.95}>
      <ellipse cx={20} cy={-30} rx={340} ry={96} fill={mat(L, "#3f7a3a").shade} transform={`translate(${Math.sin(f / 60) * 4},0)`} />
      <ellipse cx={120} cy={-10} rx={260} ry={60} fill={mat(L, "#4f8a44").mid} transform={`translate(${Math.sin(f / 60) * 4},0)`} />
    </g>
  );
};

export const playground: SceneDef = {
  id: "playground",
  name: "গ্রামের খেলার মাঠ",
  en: "Village playground",
  blurb: "বিকেলের ধুলোমাখা মাঠ — বাঁশের গোলপোস্ট, ক্রিকেট স্ট্যাম্প, ঘুড়ি, ঝালমুড়ির ভ্যান, স্কুল-ঘর, নারকেল-কৃষ্ণচূড়া, যুব ক্রীড়া ব্যানার",
  time: "বিকেল",
  floor: FLOOR,
  defaultEnv: { tod: "afternoon" as any },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "pitch-L", kind: "stand", x: 700, y: 950, face: 1, why: "মাঠের মাঝে খেলছে", roles: ["*"] },
    { id: "pitch-R", kind: "stand", x: 1000, y: 960, face: -1, why: "মাঠের মাঝে খেলছে", roles: ["*"] },
    { id: "side", kind: "stand", x: 1330, y: 990, face: -1, why: "মাঠের কিনারে দাঁড়িয়ে খেলা দেখছে", roles: ["*"] },
    { id: "van", kind: "stand", x: 1650, y: 984, face: -1, counter: true, why: "ঝালমুড়ির ভ্যানের পেছনে দাঁড়িয়ে বিক্রি করছে", roles: ["seller", "vegseller", "*"] },
    { id: "buy", kind: "stand", x: 1420, y: 1004, face: 1, why: "ভ্যান থেকে কিছু কিনতে দাঁড়িয়েছে", roles: ["*"] },
    { id: "bench-A", kind: "sit", pose: "bench", x: 220, y: 962, seatH: 90, face: 1, why: "বেঞ্চে বসে খেলা দেখছে", roles: ["*"] },
    { id: "bench-B", kind: "sit", pose: "bench", x: 370, y: 962, seatH: 90, face: 1, why: "বেঞ্চে বসে খেলা দেখছে", roles: ["*"] },
  ],
  blocked: [{ x: 130, y: 886, w: 330, h: 86 }, { x: 1500, y: 896, w: 280, h: 106 }],
  points: { jar: { x: 1640, y: 880 }, goal: { x: 1260, y: 720 }, sky: { x: 1500, y: 200 }, ball: { x: 1060, y: 990 }, banner: { x: 725, y: 480 } },
  entrances: { left: { x: -120, y: 980 }, right: { x: 2040, y: 980 } },
  Far: () => <VillageFar horizon={640} ground={800} seed={5} mosque poles={false} />,
  Back,
  layers,
  Front,
  grade: { warm: "rgba(255,226,170,0.07)", dark: 0.1 },
};
void Signboard;
