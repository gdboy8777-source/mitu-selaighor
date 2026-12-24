import React from "react";
import { frand } from "../math";
import { FONT } from "../fonts";
import { CastShadow, Contact, mat, pat, useLight } from "./light";
import { Smoke } from "./fx";
import { Wall, HipRoof, Signboard } from "./buildings";

const INK = "#2b1d33";

// ═════════ চায়ের দোকানের নানা ধরন ═════════
export type TeaKind = "thatch" | "tin" | "pucca" | "van";
export const TeaStallX: React.FC<{ x: number; y: number; kind?: TeaKind; f: number; seed?: number; name?: string }> = ({ x, y, kind = "thatch", f, seed = 1, name = "রহমানিয়া চা স্টল" }) => {
  const L = useLight();
  const wd = mat(L, "#8a5a38");
  const counter = (cx: number, cw: number, h = 110) => (
    <g>
      <rect x={cx} y={y - h} width={cw} height={h} fill={wd.mid} stroke={wd.edge} strokeWidth={2.4} />
      <rect x={cx} y={y - h} width={cw} height={h} fill={pat(L, "plank")} opacity={0.8} />
      <rect x={cx - 8} y={y - h - 12} width={cw + 16} height={14} fill={wd.top} stroke={wd.edge} strokeWidth={2} />
      {/* কেটলি, গ্লাস, বিস্কুটের বয়াম */}
      <g transform={`translate(${cx + 30},${y - h - 12})`}>
        <ellipse cx={26} cy={-6} rx={40} ry={7} fill="#2a2a2e" />
        <path d="M -6,-4 L 58,-4 L 52,-52 Q 26,-66 0,-52 Z" fill="#c8cdd0" stroke="#5a5e60" strokeWidth={2.6} />
        <path d="M 58,-34 q 30,-8 34,-30" stroke="#8a8e92" strokeWidth={8} fill="none" strokeLinecap="round" />
        <Smoke x={26} y={-70} f={f} n={3} s={0.3} color="#fff" rise={90} />
      </g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${cx + cw - 190 + i * 56},${y - h - 12})`}><rect x={0} y={-60} width={44} height={60} rx={8} fill="#e8f0f4" fillOpacity={0.6} stroke="#6a7a80" strokeWidth={2.4} /><rect x={-2} y={-68} width={48} height={10} rx={4} fill={["#d9503f", "#e3a83b", "#3b6ea5"][i]} />{[0, 1, 2].map((k) => <ellipse key={k} cx={22} cy={-12 - k * 14} rx={15} ry={5} fill={["#d9a864", "#e8c88a", "#c4915a"][k]} stroke="#8a5a2a" strokeWidth={1} />)}</g>)}
      {[0, 1, 2, 3].map((i) => <g key={"g" + i} transform={`translate(${cx + 150 + i * 26},${y - h - 12})`}><path d="M 0,0 L 18,0 L 15,-30 L 3,-30 Z" fill="#fff" fillOpacity={0.5} stroke="#6a7a80" strokeWidth={2} /><rect x={2} y={-14} width={14} height={13} fill="#b5632f" /></g>)}
    </g>
  );
  const bench = (bx: number, bw = 200) => (
    <g>
      <CastShadow x={bx + bw / 2} y={y + 60} w={bw} h={50} soft={0.5} />
      <rect x={bx} y={y + 6} width={bw} height={16} rx={4} fill={wd.top} stroke={wd.edge} strokeWidth={2.2} />
      {[bx + 14, bx + bw - 28].map((px) => <rect key={px} x={px} y={y + 22} width={14} height={52} fill={wd.shade} stroke={wd.edge} strokeWidth={1.6} />)}
    </g>
  );
  if (kind === "van") {
    return (
      <g>
        <Contact x={x + 150} y={y} w={340} o={0.4} />
        <CastShadow x={x + 150} y={y} w={300} h={170} soft={0.8} />
        {/* চা-ওয়ালার ভ্যান: চাকা, কাঠের বাক্স, রঙিন ছাতা */}
        {[40, 250].map((cx) => <g key={cx}><circle cx={cx} cy={y - 40} r={40} fill="none" stroke="#2a2a30" strokeWidth={7} />{Array.from({ length: 12 }).map((_, i) => <line key={i} x1={cx} y1={y - 40} x2={cx + Math.cos((i * Math.PI) / 6 + f * 0.0) * 38} y2={y - 40 + Math.sin((i * Math.PI) / 6) * 38} stroke="#8a8e92" strokeWidth={1.4} />)}<circle cx={cx} cy={y - 40} r={6} fill="#555" /></g>)}
        <rect x={0} y={y - 150} width={310} height={80} fill="#3f7a8a" stroke={INK} strokeWidth={3} />
        <rect x={0} y={y - 150} width={310} height={80} fill={pat(L, "plank")} opacity={0.5} />
        <path d="M 12,-100 H 300" transform={`translate(0,${y})`} stroke="#fff" strokeOpacity={0.4} strokeWidth={3} />
        <rect x={-10} y={y - 158} width={330} height={12} fill={wd.top} stroke={wd.edge} strokeWidth={2} />
        <path d={`M 160,${y - 158} V ${y - 330}`} stroke="#5a4a3a" strokeWidth={7} />
        <path d={`M 20,${y - 320} Q 160,${y - 420} 300,${y - 320} Z`} fill="#d9503f" stroke={INK} strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${20 + i * 70},${y - 320} Q ${70 + i * 70},${y - 360} ${160},${y - 392}`} stroke="#fff" strokeOpacity={0.4} strokeWidth={2} fill="none" />)}
        <g transform={`translate(70,${y - 158})`}><path d="M -6,0 L 58,0 L 52,-52 Q 26,-66 0,-52 Z" fill="#c8cdd0" stroke="#5a5e60" strokeWidth={2.6} /><Smoke x={26} y={-66} f={f} n={3} s={0.3} color="#fff" rise={90} /></g>
        <g transform={`translate(190,${y - 158})`}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${i * 22},0 L ${i * 22 + 16},0 L ${i * 22 + 14},-26 L ${i * 22 + 2},-26 Z`} fill="#fff" fillOpacity={0.5} stroke="#6a7a80" strokeWidth={2} />)}</g>
        <path d={`M 310,${y - 110} h 60 M 370,${y - 110} l 10,50`} stroke="#3a2a22" strokeWidth={8} strokeLinecap="round" fill="none" />
        <rect x={20} y={y - 70} width={70} height={36} fill="#d6c8a8" stroke={INK} strokeWidth={2} /><text x={24} y={y - 44} fontSize={20} fontFamily={FONT} fontWeight={700} fill="#7a2a1a">চা ১০৳</text>
      </g>
    );
  }
  if (kind === "thatch") {
    return (
      <g>
        <CastShadow x={x + 230} y={y} w={500} h={260} soft={0.9} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={x + i * 150 - 4} y={y - 250} width={14} height={250} fill="#a98a52" stroke="#6a5530" strokeWidth={1.6} />)}
        <Wall x={x + 10} y={y} w={440} h={140} kind="jute" seed={seed} damp={false} eave={0} />
        <HipRoof x={x - 40} y={y - 250} w={540} h={86} over={20} kind="thatch" seed={seed} sideD={60} />
        {counter(x + 30, 300)}
        {bench(x + 340, 180)}
        <Signboard x={x + 120} y={y - 200} w={200} h={38} text={name} bg="#2f7a4a" size={20} />
        {/* ঝুলন্ত কলার কাঁদি */}
        <path d={`M ${x + 380},${y - 240} v 30`} stroke="#5a4a3a" strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={x + 376 + (i % 2) * 10} cy={y - 200 + i * 10} rx={5} ry={14} fill="#e8d44a" stroke="#8a7a1a" strokeWidth={1.2} transform={`rotate(${(i % 2 ? 1 : -1) * 14} ${x + 380} ${y - 200})`} />)}
      </g>
    );
  }
  if (kind === "tin") {
    return (
      <g>
        <CastShadow x={x + 260} y={y} w={560} h={280} soft={0.9} />
        <Wall x={x} y={y} w={520} h={230} kind="tin" seed={seed} damp rust eave={0} />
        <HipRoof x={x - 50} y={y - 280} w={620} h={90} over={20} kind="tin" seed={seed} sideD={70} />
        <rect x={x + 40} y={y - 190} width={440} height={120} fill="#1d1a18" opacity={0.0} />
        {counter(x + 40, 340, 100)}
        {bench(x + 400, 200)}
        <Signboard x={x + 90} y={y - 236} w={260} h={44} text={name} bg="#c9573b" size={22} />
        <g transform={`translate(${x + 20},${y - 90})`}><rect width={20} height={90} fill="#d6c8a8" /></g>
        <rect x={x + 410} y={y - 190} width={70} height={110} fill="#e8f0f4" stroke={INK} strokeWidth={3} /><text x={x + 414} y={y - 150} fontSize={18} fontFamily={FONT} fontWeight={700} fill="#c9402a">ঠান্ডা পানীয়</text>
      </g>
    );
  }
  return (
    <g>
      <CastShadow x={x + 260} y={y} w={560} h={330} soft={0.9} />
      <Wall x={x} y={y} w={520} h={320} kind="brick" seed={seed} damp eave={0} />
      <HipRoof x={x - 20} y={y - 360} w={560} h={60} over={10} kind="tin" seed={seed} sideD={40} />
      <rect x={x + 40} y={y - 230} width={300} height={170} fill="#1d1a18" />
      <rect x={x + 40} y={y - 230} width={300} height={170} fill="none" stroke="#6a747a" strokeWidth={6} />
      {Array.from({ length: 5 }).map((_, i) => <line key={i} x1={x + 40} y1={y - 230 + i * 36} x2={x + 340} y2={y - 230 + i * 36} stroke="#4a5258" strokeWidth={2} />)}
      <rect x={x + 360} y={y - 230} width={130} height={230} fill="#6d8a7f" stroke={INK} strokeWidth={3} />
      <Signboard x={x + 60} y={y - 300} w={420} h={56} text={name} sub="চা · কফি · পরোটা" bg="#2e6fb3" size={26} lit />
      {counter(x + 60, 280, 96)}
      {bench(x + 360, 150)}
    </g>
  );
};

// ═════════ স্কুল-মাদ্রাসার ধরন ═════════
export type SchoolKind = "primary" | "high" | "madrasa";
export const SchoolX: React.FC<{ x: number; y: number; kind?: SchoolKind; w?: number; f: number }> = ({ x, y, kind = "primary", w = 880, f }) => {
  const L = useLight();
  const flag = Math.sin(f / 9) * 8;
  const pole = (px: number, h = 330) => (
    <g>
      <rect x={px - 3} y={y - h} width={6} height={h} fill="#8a8e92" stroke="#4a4e52" strokeWidth={1.2} />
      <path d={`M ${px + 3},${y - h + 4} q 40,${10 + flag} 80,${flag * 0.5} v 50 q -40,${-6 + flag} -80,${10 + flag * 0.2} Z`} fill="#0a7a4a" stroke="#064a2a" strokeWidth={1.6} />
      <circle cx={px + 44} cy={y - h + 30} r={14} fill="#d9402f" />
    </g>
  );
  if (kind === "primary") {
    return (
      <g>
        <CastShadow x={x + w / 2} y={y} w={w} h={200} soft={0.7} />
        <Wall x={x} y={y} w={w} h={230} kind="plaster" color="#e8e2cc" seed={3} damp eave={0} />
        <rect x={x} y={y - 60} width={w} height={60} fill="#2e6fb3" opacity={0.95} />
        <rect x={x} y={y - 66} width={w} height={8} fill="#fff" />
        <HipRoof x={x - 24} y={y - 300} w={w + 48} h={76} over={16} kind="tin" color="#7a8a94" seed={4} sideD={50} />
        {Array.from({ length: Math.round(w / 160) }).map((_, i) => <g key={i}><rect x={x + 40 + i * 160} y={y - 190} width={90} height={100} fill="#2d3a4a" stroke="#6a4a2a" strokeWidth={6} /><path d={`M ${x + 85 + i * 160},${y - 190} V ${y - 90}`} stroke="#6a4a2a" strokeWidth={4} /><path d={`M ${x + 40 + i * 160},${y - 140} h 90`} stroke="#6a4a2a" strokeWidth={4} /></g>)}
        <Signboard x={x + w / 2 - 250} y={y - 250} w={500} h={52} text="সরকারি প্রাথমিক বিদ্যালয়" sub="স্থাপিত ১৯৭৩" bg="#fff8e6" fg="#1d3a5a" size={30} />
        {pole(x + w + 50)}
      </g>
    );
  }
  if (kind === "high") {
    return (
      <g>
        <CastShadow x={x + w / 2} y={y} w={w} h={360} soft={0.7} />
        <Wall x={x} y={y} w={w} h={440} kind="plaster" color="#efe4c8" seed={5} damp eave={0} />
        <rect x={x} y={y - 230} width={w} height={10} fill="#b08a5a" />
        <rect x={x - 10} y={y - 450} width={w + 20} height={22} fill="#c9573b" stroke={INK} strokeWidth={2} />
        {[0, 1].map((r) => Array.from({ length: Math.round(w / 140) }).map((_, i) => <g key={r + "-" + i}><rect x={x + 36 + i * 140} y={y - 400 + r * 200} width={84} height={110} rx={r ? 0 : 0} fill="#2d3a4a" stroke="#5a3a1a" strokeWidth={6} /><path d={`M ${x + 78 + i * 140},${y - 400 + r * 200} v 110`} stroke="#5a3a1a" strokeWidth={4} /></g>))}
        <rect x={x + w / 2 - 70} y={y - 150} width={140} height={150} fill="#4a3a2a" /><path d={`M ${x + w / 2 - 70},${y - 150} q 70,-60 140,0`} fill="#4a3a2a" stroke={INK} strokeWidth={3} />
        <rect x={x + w / 2 - 190} y={y - 480} width={380} height={46} fill="#1d3a5a" stroke={INK} strokeWidth={3} /><text x={x + w / 2} y={y - 447} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#ffe9b0">শহীদ স্মৃতি উচ্চ বিদ্যালয়</text>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={x + w / 2 - 100 + i * 60} y={y - 150} width={14} height={150} fill="#f4efe2" stroke={INK} strokeWidth={2} opacity={0.0} />)}
        {pole(x + w + 60, 520)}
      </g>
    );
  }
  return (
    <g>
      <CastShadow x={x + w / 2} y={y} w={w} h={300} soft={0.7} />
      <Wall x={x} y={y} w={w} h={300} kind="plaster" color="#f1efe0" seed={8} damp eave={0} />
      <rect x={x} y={y - 70} width={w} height={70} fill="#2f8a64" />
      {Array.from({ length: Math.round(w / 130) }).map((_, i) => <path key={i} d={`M ${x + 30 + i * 130},${y - 80} v -120 q 40,-70 80,0 v 120 Z`} fill="#2d3a4a" stroke="#1d5a44" strokeWidth={6} />)}
      <path d={`M ${x - 10},${y - 300} h ${w + 20} v -20 h -${w + 20} Z`} fill="#2f8a64" stroke={INK} strokeWidth={2} />
      <g transform={`translate(${x + w / 2},${y - 320})`}><path d="M -80,0 Q 0,-140 80,0 Z" fill="#2f9a74" stroke="#1d5a44" strokeWidth={4} /><path d="M 0,-130 v -34" stroke="#d9b86a" strokeWidth={4} /><circle cy={-170} r={7} fill="#d9b86a" /></g>
      <rect x={x + w / 2 - 150} y={y - 340} width={300} height={34} fill="#fffaf0" stroke="#1d5a44" strokeWidth={3} opacity={0.0} />
      <Signboard x={x + w / 2 - 170} y={y - 290} w={340} h={44} text="দারুল উলুম মাদ্রাসা" bg="#fffaf0" fg="#1d5a44" size={26} />
    </g>
  );
};

// ═════════ বাড়ির ধরন ═════════
export type HouseKind = "brick-tin" | "stone-tile" | "tin-shed" | "double" | "bamboo-kacha";
export const HouseX: React.FC<{ x: number; y: number; kind?: HouseKind; w?: number; f: number; seed?: number }> = ({ x, y, kind = "brick-tin", w = 640, f, seed = 1 }) => {
  const L = useLight();
  const door = (dx: number, c = "#6d8a7f", h = 250) => <g><rect x={dx} y={y - h} width={110} height={h} fill={c} stroke={INK} strokeWidth={3} />{[0, 1, 2].map((i) => <rect key={i} x={dx + 14} y={y - h + 18 + i * 70} width={82} height={54} fill="none" stroke={INK} strokeOpacity={0.4} strokeWidth={2} />)}<circle cx={dx + 94} cy={y - h / 2} r={4} fill="#d9b86a" /></g>;
  const win = (wx: number, wy: number, bars = true) => <g><rect x={wx} y={wy} width={90} height={80} fill="#1d2a3a" stroke="#6a4a2a" strokeWidth={6} />{bars && [0, 1, 2].map((i) => <path key={i} d={`M ${wx + 22 + i * 22},${wy} v 80`} stroke="#6a747a" strokeWidth={3} />)}<rect x={wx - 8} y={wy + 80} width={106} height={8} fill="#c9c2b0" /></g>;
  if (kind === "brick-tin") {
    return (
      <g>
        <CastShadow x={x + w / 2} y={y} w={w} h={280} soft={0.8} />
        <rect x={x - 10} y={y - 40} width={w + 20} height={40} fill="#a99e8a" stroke={INK} strokeWidth={2} />
        <Wall x={x} y={y - 40} w={w} h={300} kind="brick" seed={seed} damp eave={0} />
        <HipRoof x={x - 40} y={y - 360} w={w + 80} h={96} over={20} kind="tin" seed={seed} sideD={90} />
        {door(x + 60)}{win(x + 260, y - 240)}{win(x + 420, y - 240)}
        <rect x={x - 6} y={y - 52} width={w + 12} height={16} fill="#c9c2b0" />
      </g>
    );
  }
  if (kind === "stone-tile") {
    return (
      <g>
        <CastShadow x={x + w / 2} y={y} w={w} h={300} soft={0.8} />
        <rect x={x} y={y - 330} width={w} height={330} fill="#8a8a82" stroke={INK} strokeWidth={3} />
        {Array.from({ length: 7 }).map((_, r) => Array.from({ length: Math.round(w / 70) + 1 }).map((__, c) => {
          const bw = 52 + frand("sw" + seed, r * 20 + c) * 40;
          const sx = x + c * 70 - (r % 2) * 34;
          const g = 120 + Math.floor(frand("sg" + seed, r * 20 + c) * 60);
          return <rect key={r + "-" + c} x={Math.max(x, sx)} y={y - 328 + r * 46} width={Math.min(bw, x + w - Math.max(x, sx))} height={42} rx={6} fill={`rgb(${g},${g - 4},${g - 12})`} stroke="#4a4a46" strokeWidth={2} />;
        }))}
        <HipRoof x={x - 40} y={y - 420} w={w + 80} h={110} over={20} kind="tile" seed={seed} sideD={90} />
        {door(x + 70, "#7a5232")}{win(x + 300, y - 230, false)}{win(x + 450, y - 230, false)}
      </g>
    );
  }
  if (kind === "tin-shed") {
    return (
      <g>
        <CastShadow x={x + w / 2} y={y} w={w} h={240} soft={0.8} />
        <Wall x={x} y={y} w={w} h={250} kind="tin" color="#8fb0a0" seed={seed} damp rust eave={0} />
        <path d={`M ${x - 40},${y - 250} L ${x + w + 40},${y - 250} L ${x + w + 40},${y - 310} L ${x - 40},${y - 290} Z`} fill={mat(L, "#8a9aa0").mid} stroke={INK} strokeWidth={3} />
        <path d={`M ${x - 40},${y - 250} L ${x + w + 40},${y - 250} L ${x + w + 40},${y - 310} L ${x - 40},${y - 290} Z`} fill={pat(L, "tin")} />
        {door(x + 90, "#7a5a3a", 210)}{win(x + 330, y - 190)}
        {[x - 30, x + w + 30].map((px) => <rect key={px} x={px - 5} y={y - 250} width={10} height={250} fill="#a98a52" />)}
        <path d={`M ${x + w},${y - 200} q 120,0 140,70 v 130 h -140 Z`} fill="#b5a070" stroke={INK} strokeWidth={2.4} opacity={0.0} />
      </g>
    );
  }
  if (kind === "double") {
    return (
      <g>
        <CastShadow x={x + w / 2} y={y} w={w} h={420} soft={0.8} />
        <Wall x={x} y={y} w={w} h={470} kind="plaster" color="#e0c9a0" seed={seed} damp eave={0} />
        <rect x={x - 12} y={y - 240} width={w + 24} height={14} fill="#b8a070" stroke={INK} strokeWidth={2} />
        <rect x={x - 20} y={y - 490} width={w + 40} height={26} fill="#a14f3b" stroke={INK} strokeWidth={2.4} />
        {door(x + 60)}{win(x + 240, y - 200)}{win(x + 420, y - 200)}
        {win(x + 90, y - 430)}{win(x + 280, y - 430)}
        {/* বারান্দা ও গ্রিল */}
        <rect x={x + 400} y={y - 400} width={190} height={120} fill="#1d2a3a" stroke="#6a4a2a" strokeWidth={6} /><path d={`M ${x + 390},${y - 280} h 210 v 6 h -210 Z`} fill="#c9c2b0" />
        {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${x + 394 + i * 20},${y - 280} v -46`} stroke="#3a3a3e" strokeWidth={3} />)}
        <path d={`M ${x + 394},${y - 326} h 200`} stroke="#3a3a3e" strokeWidth={4} />
        {/* ছাদে পানির ট্যাংক */}
        <rect x={x + 60} y={y - 560} width={80} height={70} rx={10} fill="#2f6fa8" stroke={INK} strokeWidth={3} /><rect x={x + 90} y={y - 580} width={20} height={20} fill="#2f6fa8" stroke={INK} strokeWidth={2} />
      </g>
    );
  }
  return (
    <g>
      <CastShadow x={x + w / 2} y={y} w={w} h={260} soft={0.8} />
      <Wall x={x} y={y} w={w} h={230} kind="bamboo" seed={seed} damp={false} eave={0} />
      <HipRoof x={x - 40} y={y - 330} w={w + 80} h={110} over={20} kind="thatch" seed={seed} sideD={80} />
      {door(x + 80, "#9a7a4a", 200)}
      <rect x={x + 340} y={y - 160} width={90} height={80} fill="#1d1a18" stroke="#6a5530" strokeWidth={5} />
    </g>
  );
};
