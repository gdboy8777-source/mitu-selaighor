import React from "react";
import { frand } from "../math";
import { FONT } from "../fonts";
import { CastShadow, Contact, bright, mat, mix, pat, useLight } from "./light";
import { Smoke } from "./fx";

const Tube: React.FC<{ a: [number, number]; b: [number, number]; w?: number; c?: string }> = ({ a, b, w = 7, c = "#2e3338" }) => (
  <g strokeLinecap="round">
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} />
    <line x1={a[0] - 1} y1={a[1] - 1} x2={b[0] - 1} y2={b[1] - 1} stroke="#fff" strokeOpacity={0.22} strokeWidth={w * 0.28} />
  </g>
);

/** স্পোকওয়ালা চাকা – চলার সময় ঘোরে */
export const Wheel: React.FC<{ cx: number; cy: number; r: number; rot: number; rim?: string; fat?: boolean; art?: boolean }> = ({ cx, cy, r, rot, rim = "#b9bfc3", fat, art }) => {
  const n = 28;
  return (
    <g transform={`translate(${cx},${cy})`}>
      <circle r={r} fill="#17181b" />
      <circle r={r - (fat ? 11 : 6)} fill="#2a2c30" />
      <circle r={r - (fat ? 15 : 9)} fill={rim} />
      <circle r={r - (fat ? 19 : 13)} fill="#20242a" opacity={0.0} />
      {art && <circle r={r - (fat ? 22 : 16)} fill="none" stroke="#d9503f" strokeWidth={3} strokeDasharray="6 5" />}
      <g transform={`rotate(${rot})`} stroke="#d4d9dc" strokeWidth={1.3} opacity={0.9}>
        {Array.from({ length: n }).map((_, i) => <line key={i} x1={0} y1={0} x2={(r - 16) * Math.cos((i / n) * Math.PI * 2)} y2={(r - 16) * Math.sin((i / n) * Math.PI * 2)} />)}
        <circle r={8} fill="#8a9096" stroke="#3a3e42" strokeWidth={2} />
        <circle r={3} fill="#e8c24a" />
      </g>
      <path d={`M ${-r * 0.7},${-r * 0.7} A ${r},${r} 0 0 1 ${r * 0.7},${-r * 0.7}`} stroke="#fff" strokeOpacity={0.14} strokeWidth={5} fill="none" />
    </g>
  );
};

const Fringe: React.FC<{ x1: number; y1: number; x2: number; y2: number; n: number; f: number; len?: number; colors?: string[] }> = ({ x1, y1, x2, y2, n, f, len = 22, colors = ["#e3a83b", "#d9503f", "#f0ede0", "#3b8a6a"] }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const t = i / (n - 1);
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      return <path key={i} d={`M ${px},${py} q ${Math.sin(f / 7 + i) * 2.4},${len / 2} ${Math.sin(f / 9 + i * 2) * 3},${len}`} stroke={colors[i % colors.length]} strokeWidth={3.4} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

// ═════════ প্যাডেল রিকশা (সম্পূর্ণ ডিটেইল) ═════════
export const Rickshaw: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; moving?: boolean; hood?: string; puller?: boolean; s?: number; art?: number; hoodUp?: boolean; shirt?: string }> = ({ x, y, f, dir = 1, moving = true, hood = "#d9503f", puller = true, s = 1, art = 0, hoodUp = true, shirt = "#3b6ea5" }) => {
  const L = useLight();
  const hm = mat(L, hood);
  const bodyC = mat(L, ["#2f8a8a", "#d9a03a", "#3b6ea5", "#c84a6a"][art % 4]);
  const seat = mat(L, ["#c0392b", "#2c6a9a", "#7a3a8c", "#2f7a4a"][(art + 1) % 4]);
  const rot = moving ? f * 11 : 0;
  const crank = moving ? f * 0.38 : 0.6;
  const ped = (ph: number) => ({ x: 82 + Math.cos(crank + ph) * 30, y: -60 + Math.sin(crank + ph) * 30 });
  const p1 = ped(0);
  const p2 = ped(Math.PI);
  const shadowFlip = dir;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <g transform={`scale(${shadowFlip},1)`}><CastShadow x={0} y={0} w={420} h={300} soft={1.1} /></g>
      <Contact x={10} y={0} w={440} o={0.4} />
      {/* পেছনের চাকা, মাডগার্ড */}
      <Wheel cx={-110} cy={-66} r={66} rot={rot} rim="#c9cfd2" art />
      <path d="M -186,-60 A 80,80 0 0 1 -34,-60" fill="none" stroke={bodyC.deep} strokeWidth={10} strokeLinecap="round" />
      <path d="M -186,-60 A 80,80 0 0 1 -34,-60" fill="none" stroke={bodyC.top} strokeWidth={4} strokeLinecap="round" transform="translate(0,-2)" />
      {/* বডি – টিনের রঙ করা প্যানেল */}
      <path d="M -226,-34 L -226,-112 L -46,-112 L -40,-92 L -40,-34 Q -60,-24 -80,-34 Q -110,-18 -140,-34 Q -170,-20 -200,-34 Z" fill={bodyC.mid} stroke={bodyC.edge} strokeWidth={2.4} />
      <path d="M -226,-34 L -226,-112 L -46,-112 L -40,-92 L -40,-34" fill="none" stroke={bodyC.top} strokeWidth={2} opacity={0.5} />
      <g>
        {/* পেইন্টিং: নদী-নৌকা-সূর্য */}
        <clipPath id={`${L.uid}-rkp${art}`}><rect x={-214} y={-104} width={166} height={58} rx={4} /></clipPath>
        <g clipPath={`url(#${L.uid}-rkp${art})`}>
          <rect x={-214} y={-104} width={166} height={58} fill={["#9fd3ee", "#f3d7a4", "#f6c7d5", "#bfe3c0"][art % 4]} />
          <circle cx={-170} cy={-84} r={11} fill="#f4c542" />
          <path d="M -214,-62 q 40,-14 80,0 t 80,0 t 40,-6 V -46 H -214 Z" fill="#3a7a9a" />
          <path d="M -140,-66 q 12,10 40,0 l -6,-10 h -26 Z" fill="#8a4a2a" />
          <path d="M -120,-76 v -18 l 18,14 Z" fill="#f6f1e2" />
          <path d="M -70,-100 v 30 M -58,-98 v 28" stroke="#2f6a3a" strokeWidth={4} />
          <circle cx={-66} cy={-102} r={9} fill="#d9503f" /><circle cx={-54} cy={-100} r={7} fill="#e3a83b" />
        </g>
        <rect x={-214} y={-104} width={166} height={58} rx={4} fill="none" stroke="#f6e2a8" strokeWidth={3} />
        <path d="M -226,-38 q 12,-10 24,0 t 24,0 t 24,0 t 24,0 t 24,0 t 24,0 t 24,0 t 14,0" stroke="#f6e2a8" strokeWidth={3} fill="none" />
        <text x={-130} y={-50} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={13} fill="#fff8e0" opacity={0.0}>মায়ের দোয়া</text>
      </g>
      {/* সিট – গদি, হেলান */}
      <path d="M -224,-112 L -216,-198 Q -204,-204 -198,-196 L -186,-114 Z" fill={seat.mid} stroke={seat.edge} strokeWidth={2.2} />
      <path d="M -224,-112 L -216,-198 Q -210,-202 -206,-198 L -200,-114 Z" fill={seat.top} opacity={0.4} />
      <rect x={-224} y={-136} width={180} height={28} rx={8} fill={seat.lit} stroke={seat.edge} strokeWidth={2.2} />
      <path d="M -214,-130 h 160 M -214,-120 h 160" stroke={seat.deep} strokeWidth={1.4} opacity={0.5} />
      {[-190, -150, -110, -70].map((px) => <circle key={px} cx={px} cy={-122} r={2.6} fill="#e8c24a" />)}
      {/* পা-দানি/ফেন্ডার */}
      <path d="M -52,-120 Q -30,-122 -22,-100 L -30,-40 L -44,-40 Z" fill={bodyC.shade} stroke={bodyC.edge} strokeWidth={2} />
      <rect x={-44} y={-62} width={34} height={7} rx={3} fill="#5a4a3a" stroke="#2a1f16" strokeWidth={1.4} />
      {/* চেসিস ও ফ্রেম */}
      <Tube a={[-110, -66]} b={[80, -60]} w={7} />
      <Tube a={[80, -60]} b={[96, -172]} w={7} />
      <Tube a={[96, -172]} b={[152, -206]} w={6} />
      <Tube a={[80, -60]} b={[170, -66]} w={6} />
      <Tube a={[152, -206]} b={[170, -66]} w={6} c="#3a4046" />
      <Tube a={[-44, -62]} b={[80, -60]} w={8} />
      <Tube a={[-44, -62]} b={[96, -172]} w={5} />
      {/* ফ্রন্ট চাকা ও মাডগার্ড */}
      <Wheel cx={170} cy={-66} r={66} rot={rot} rim="#c9cfd2" art />
      <path d="M 106,-72 A 72,72 0 0 1 234,-72" fill="none" stroke={hm.shade} strokeWidth={6} strokeLinecap="round" transform="translate(0,-4)" />
      {/* প্যাডেল-চেইন */}
      <circle cx={82} cy={-60} r={22} fill="none" stroke="#2e3338" strokeWidth={4} />
      <circle cx={82} cy={-60} r={22} fill="none" stroke="#9aa0a4" strokeWidth={1.4} strokeDasharray="3 4" />
      <path d="M 82,-82 L -110,-72 M 82,-38 L -110,-60" stroke="#2e3338" strokeWidth={2} opacity={0.7} />
      <line x1={82} y1={-60} x2={p1.x} y2={p1.y} stroke="#4a4f54" strokeWidth={6} strokeLinecap="round" />
      <line x1={82} y1={-60} x2={p2.x} y2={p2.y} stroke="#4a4f54" strokeWidth={6} strokeLinecap="round" />
      <rect x={p1.x - 12} y={p1.y - 3} width={24} height={6} rx={2} fill="#2a2d30" />
      <rect x={p2.x - 12} y={p2.y - 3} width={24} height={6} rx={2} fill="#2a2d30" />
      {/* চালকের সিট ও হ্যান্ডেল */}
      <path d="M 70,-176 Q 100,-190 126,-170 Q 110,-160 76,-164 Z" fill="#2c2c30" stroke="#111" strokeWidth={2} />
      <path d="M 152,-206 l 14,-14" stroke="#2e3338" strokeWidth={6} strokeLinecap="round" />
      <path d="M 148,-228 h 42" stroke="#2e3338" strokeWidth={7} strokeLinecap="round" />
      <circle cx={150} cy={-236} r={9} fill="#d4d9dc" stroke="#555" strokeWidth={2} />
      <path d="M 146,-236 l 8,0" stroke="#555" strokeWidth={1.4} />
      <Fringe x1={170} y1={-224} x2={192} y2={-226} n={5} f={f} len={26} />
      {/* ঝুলন্ত প্লাস্টিক ফুল/পিতলের ফুলদানি */}
      <g transform="translate(158,-246)">
        <path d="M -6,0 h 12 l -3,-12 h -6 Z" fill="#d8a838" stroke="#7a5a18" strokeWidth={1.2} />
        {[-8, 0, 8].map((dx, i) => <circle key={i} cx={dx} cy={-20 - (i % 2) * 5} r={6} fill={["#e8497a", "#f4c542", "#f6f1e2"][i]} stroke="#7a2a44" strokeWidth={0.9} />)}
      </g>
      {/* হুড – বাঁশের গোল কাঠামো, রেক্সিনের উপর অ্যাপ্লিক, ঝালর */}
      {hoodUp ? (
        <g>
          <path d="M -224,-196 C -230,-340 -40,-356 -4,-226 C -20,-250 -60,-268 -110,-266 C -170,-266 -208,-240 -208,-196 Z" fill={hm.mid} stroke={hm.edge} strokeWidth={2.6} />
          <path d="M -224,-196 C -230,-340 -120,-352 -90,-336 C -150,-332 -208,-290 -208,-196 Z" fill={hm.top} opacity={L.dir < 0 ? 0.45 : 0.18} />
          <path d="M -214,-210 C -214,-318 -60,-338 -22,-236" fill="none" stroke="#f1d27a" strokeWidth={4} />
          {Array.from({ length: 9 }).map((_, i) => { const t = (i + 0.7) / 10; const a = Math.PI * (1.02 - t * 0.96); return <path key={i} d={`M ${-114 + Math.cos(a) * 94},${-232 - Math.sin(a) * 100} l 8,-8 l 8,8 l -8,8 Z`} fill={["#f4c542", "#f6f1e2", "#4aa3c4", "#e87a9a"][i % 4]} stroke={hm.deep} strokeWidth={0.9} />; })}
          {Array.from({ length: 6 }).map((_, i) => <path key={"f" + i} d={`M ${-190 + i * 34},-262 q 8,-14 16,0 q -8,12 -16,0`} fill="#f6f1e2" opacity={0.0} />)}
          <path d="M -226,-196 C -228,-170 -40,-170 -4,-226" stroke={hm.deep} strokeWidth={6} fill="none" />
          <Fringe x1={-220} y1={-196} x2={-8} y2={-224} n={16} f={f} len={22} />
          {/* বাঁশের পাঁজর */}
          <path d="M -168,-266 C -176,-240 -178,-216 -172,-196 M -112,-268 C -116,-240 -116,-216 -112,-190 M -58,-262 C -52,-240 -46,-220 -40,-200" stroke="#7a6a3a" strokeWidth={2.4} fill="none" opacity={0.5} />
        </g>
      ) : (
        <path d="M -232,-196 q -22,-14 -12,-48 q 16,6 20,48 Z" fill={hm.shade} stroke={hm.edge} strokeWidth={2} />
      )}
      {/* নম্বর প্লেট ও পেছনের লাল রিফ্লেক্টর */}
      <rect x={-236} y={-84} width={14} height={30} fill="#e8d36a" stroke="#6a5a1a" strokeWidth={1.2} />
      <circle cx={-232} cy={-96} r={4} fill="#e03a3a" />
      {puller && <Puller f={f} moving={moving} shirt={shirt} p1={p1} p2={p2} />}
    </g>
  );
};

const Puller: React.FC<{ f: number; moving: boolean; shirt: string; p1: { x: number; y: number }; p2: { x: number; y: number } }> = ({ f, moving, shirt, p1, p2 }) => {
  const bob = moving ? Math.sin(f * 0.38) * 2 : 0;
  const hip = { x: 92, y: -176 + bob };
  const sh = { x: 126, y: -290 + bob };
  const knee = (p: { x: number; y: number }) => ({ x: (hip.x + p.x) / 2 + 36, y: (hip.y + p.y) / 2 - 10 });
  const skin = "#b9825a";
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {[p2, p1].map((p, i) => { const k = knee(p); return <polyline key={i} points={`${hip.x},${hip.y} ${k.x},${k.y} ${p.x},${p.y}`} fill="none" stroke="#2b1d33" strokeWidth={26} />; })}
      {[p2, p1].map((p, i) => { const k = knee(p); return <polyline key={"c" + i} points={`${hip.x},${hip.y} ${k.x},${k.y} ${p.x},${p.y}`} fill="none" stroke={i ? "#6a6a74" : "#5a5a64"} strokeWidth={19} />; })}
      {[p2, p1].map((p, i) => <ellipse key={"f" + i} cx={p.x + 8} cy={p.y - 4} rx={15} ry={7} fill={skin} stroke="#2b1d33" strokeWidth={3} />)}
      <path d={`M ${hip.x - 22},${hip.y + 8} L ${sh.x - 26},${sh.y + 4} L ${sh.x + 30},${sh.y + 8} L ${hip.x + 24},${hip.y + 4} Z`} fill={shirt} stroke="#2b1d33" strokeWidth={4} />
      <path d={`M ${sh.x + 4},${sh.y} L 152,-214`} stroke="#2b1d33" strokeWidth={21} />
      <path d={`M ${sh.x + 4},${sh.y} L 152,-214`} stroke={shirt} strokeWidth={14} />
      <circle cx={152} cy={-214} r={9} fill={skin} stroke="#2b1d33" strokeWidth={3} />
      <rect x={sh.x - 8} y={sh.y - 28} width={22} height={28} fill={skin} stroke="#2b1d33" strokeWidth={3} />
      <ellipse cx={sh.x + 10} cy={sh.y - 62} rx={38} ry={42} fill={skin} stroke="#2b1d33" strokeWidth={4} />
      <path d={`M ${sh.x - 28},${sh.y - 66} Q ${sh.x + 10},${sh.y - 112} ${sh.x + 46},${sh.y - 70} Q ${sh.x + 10},${sh.y - 84} ${sh.x - 28},${sh.y - 66} Z`} fill="#e3a83b" stroke="#2b1d33" strokeWidth={3} />
      <circle cx={sh.x + 26} cy={sh.y - 62} r={4} fill="#2b1d33" />
      <path d={`M ${sh.x + 34},${sh.y - 46} q 8,4 2,10`} stroke="#2b1d33" strokeWidth={3} fill="none" />
      <path d={`M ${sh.x + 14},${sh.y - 36} q 12,4 22,0`} stroke="#2b1d33" strokeWidth={3} fill="none" />
    </g>
  );
};

// ═════════ ভ্যান গাড়ি (ব্যাটারি/প্যাডেল) ═════════
export const VanGari: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; moving?: boolean; load?: "veg" | "rice" | "bamboo" | "none" | "people"; s?: number; battery?: boolean }> = ({ x, y, f, dir = 1, moving = true, load = "veg", s = 1, battery = true }) => {
  const L = useLight();
  const wood = mat(L, "#b9915a");
  const frame = mat(L, "#4a7ab0");
  const rot = moving ? f * 10 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <g transform={`scale(${dir},1)`}><CastShadow x={0} y={0} w={560} h={260} soft={1.1} /></g>
      <Contact x={0} y={0} w={560} o={0.4} />
      <Wheel cx={-170} cy={-62} r={62} rot={rot} fat />
      <Wheel cx={-50} cy={-62} r={62} rot={rot} fat />
      <Wheel cx={225} cy={-62} r={62} rot={rot} fat />
      {/* কাঠের পাটাতন + ধাতব ফ্রেম */}
      <rect x={-270} y={-138} width={370} height={20} fill={wood.mid} stroke={wood.edge} strokeWidth={2} />
      <rect x={-270} y={-138} width={370} height={20} fill={pat(L, "plank")} />
      <rect x={-270} y={-118} width={370} height={12} fill={frame.mid} stroke={frame.edge} strokeWidth={1.6} />
      <path d="M -270,-150 v 34 M 100,-150 v 34" stroke={frame.deep} strokeWidth={6} />
      {battery && (
        <g>
          <rect x={-150} y={-104} width={150} height={40} rx={3} fill="#2a2d32" stroke="#111" strokeWidth={1.6} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-142 + i * 35} y={-98} width={28} height={28} fill="#3a4a5a" stroke="#111" strokeWidth={1} />)}
          <rect x={-20} y={-96} width={26} height={26} rx={13} fill="#6a7076" stroke="#222" strokeWidth={1.4} />
        </g>
      )}
      {/* সামনে ফোর্ক ও সিট */}
      <path d="M 100,-130 L 225,-62 M 160,-200 L 225,-62" stroke="#3a4046" strokeWidth={7} strokeLinecap="round" />
      <path d="M 100,-130 L 150,-176" stroke="#3a4046" strokeWidth={6} strokeLinecap="round" />
      <path d="M 120,-184 Q 150,-196 172,-180 Q 156,-170 124,-172 Z" fill="#2c2c30" stroke="#111" strokeWidth={2} />
      <path d="M 160,-206 l 20,-8 M 170,-224 h 40" stroke="#2e3338" strokeWidth={6} strokeLinecap="round" />
      <Fringe x1={192} y1={-222} x2={208} y2={-222} n={4} f={f} />
      {/* মাল */}
      {load === "veg" && (
        <g>
          {[-250, -190, -130, -70, -10].map((px, i) => <g key={i} transform={`translate(${px},-138)`}><path d="M 0,0 q 10,-62 32,-62 q 24,0 34,62 Z" fill={["#5fae48", "#d9503f", "#e3a83b", "#8a5aa8", "#4f8a4a"][i]} stroke="#3a2f26" strokeWidth={1.6} /><path d="M 6,-24 q 28,-8 54,0 M 4,-42 q 28,-8 56,0" stroke="#000" strokeOpacity={0.2} strokeWidth={2} fill="none" /></g>)}
          <g transform="translate(-218,-212)">{Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={(i % 3) * 36} cy={-Math.floor(i / 3) * 24} rx={22} ry={16} fill={["#e8d36a", "#9ac74a", "#e8b04a"][i % 3]} stroke="#3a2f26" strokeWidth={1.4} />)}</g>
        </g>
      )}
      {load === "rice" && [-240, -170, -100, -30].map((px, i) => <path key={i} d={`M ${px},-138 v -70 q 30,-18 60,0 v 70 Z`} fill="#e8dcb8" stroke="#6a5a3a" strokeWidth={2} transform={`translate(0,${-(i % 2) * 0})`} />)}
      {load === "rice" && [-205, -135, -65].map((px, i) => <path key={"u" + i} d={`M ${px},-208 v -64 q 30,-18 60,0 v 64 Z`} fill="#f0e6c4" stroke="#6a5a3a" strokeWidth={2} />)}
      {load === "bamboo" && Array.from({ length: 9 }).map((_, i) => <line key={i} x1={-340} y1={-150 - i * 7} x2={110 + (i % 3) * 30} y2={-170 - i * 7 - 12} stroke={i % 2 ? "#b4a24e" : "#9a9142"} strokeWidth={9} strokeLinecap="round" />)}
      {load === "people" && [-230, -150, -70].map((px, i) => <g key={i} transform={`translate(${px},-138)`}><rect x={-16} y={-72} width={34} height={72} rx={12} fill={["#d9503f", "#3b6ea5", "#4f8a4a"][i]} stroke="#2b1d33" strokeWidth={3} /><circle cx={1} cy={-92} r={20} fill={["#c58a62", "#a8744c", "#d9a07a"][i]} stroke="#2b1d33" strokeWidth={3} /></g>)}
      <rect x={-270} y={-160} width={8} height={22} fill={wood.shade} />
      <text x={-85} y={-124} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={13} fill="#fff8e0" opacity={0.9}>আল্লাহর রহমত</text>
    </g>
  );
};

// ═════════ সিএনজি অটোরিকশা ═════════
export const CNG: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; moving?: boolean; s?: number }> = ({ x, y, f, dir = 1, moving = true, s = 1 }) => {
  const L = useLight();
  const g = mat(L, "#2f9a5a");
  const blk = mat(L, "#26282e");
  const rot = moving ? f * 12 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <g transform={`scale(${dir},1)`}><CastShadow x={0} y={0} w={440} h={330} soft={1.1} /></g>
      <Contact x={0} y={0} w={440} o={0.4} />
      <Wheel cx={-100} cy={-54} r={54} rot={rot} fat rim="#8a9096" />
      <Wheel cx={176} cy={-54} r={50} rot={rot} fat rim="#8a9096" />
      {/* বডি */}
      <path d="M -200,-62 L -200,-250 Q -200,-296 -150,-300 L 70,-300 Q 100,-300 108,-270 L 140,-168 Q 190,-160 206,-120 L 210,-62 Z" fill={g.mid} stroke={g.edge} strokeWidth={2.4} />
      <path d="M -200,-250 Q -200,-296 -150,-300 L 70,-300 Q 100,-300 108,-270 L 112,-258 L -200,-258 Z" fill={blk.mid} stroke={blk.edge} strokeWidth={2} />
      <path d="M -200,-62 L -200,-250 Q -200,-296 -150,-300 L -120,-300 L -120,-62 Z" fill={g.top} opacity={L.dir < 0 ? 0.3 : 0.05} />
      <rect x={-200} y={-110} width={410} height={48} fill={g.shade} opacity={0.5} />
      {/* যাত্রী খাঁচা (মেটাল জালি) */}
      <rect x={-188} y={-236} width={210} height={114} fill={L.night ? "#10162a" : "#2d3340"} />
      {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={-188 + i * 26} x2={-188 + i * 26} y1={-236} y2={-122} stroke="#9aa0a6" strokeWidth={3} />)}
      {[-208, -166, -124].map((yy) => <line key={yy} x1={-188} x2={22} y1={yy} y2={yy} stroke="#9aa0a6" strokeWidth={3} />)}
      <rect x={-188} y={-236} width={210} height={114} fill="none" stroke="#6a7076" strokeWidth={4} />
      {/* সামনের কাচ ও চালকের কেবিন */}
      <path d="M 40,-246 L 98,-246 L 122,-170 L 40,-170 Z" fill={mix(L.sky[1], "#222a3a", 0.45)} stroke="#222" strokeWidth={3} />
      <path d="M 50,-240 L 70,-240 L 84,-176 L 50,-176 Z" fill="#fff" opacity={0.18} />
      <rect x={-200} y={-306} width={300} height={12} fill={blk.deep} />
      {/* হেডলাইট, বাম্পার, হর্ন */}
      <circle cx={190} cy={-130} r={13} fill={L.lamp > 0.3 ? "#fff6c0" : "#e6e8d8"} stroke="#444" strokeWidth={2.4} />
      <rect x={190} y={-82} width={34} height={12} rx={5} fill="#aab0b4" stroke="#555" strokeWidth={1.6} />
      <rect x={-216} y={-86} width={22} height={12} rx={5} fill="#aab0b4" stroke="#555" strokeWidth={1.6} />
      {/* স্টিকার/লেখা */}
      <text x={-70} y={-82} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#fff6d6" stroke="#1a4a2a" strokeWidth={0.6}>মা-বাবার দোয়া</text>
      <rect x={-200} y={-150} width={26} height={14} fill="#f1d96a" stroke="#5a4a1a" strokeWidth={1.2} />
      {/* এক্সজস্ট ধোঁয়া */}
      {moving && <Smoke x={-212} y={-70} f={f} n={3} s={0.35} color="#b4b4b4" rise={90} drift={-1.4} />}
    </g>
  );
};

// ═════════ লোকাল বাস (ট্রাক-আর্ট, ডেন্ট, ছাদে মালামাল) ═════════
export const Bus: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; moving?: boolean; s?: number; color?: string; route?: string }> = ({ x, y, f, dir = 1, moving = true, s = 1, color = "#d94a3a", route = "ঢাকা – ময়মনসিংহ" }) => {
  const L = useLight();
  const m = mat(L, color);
  const blu = mat(L, "#2f6ab0");
  const rot = moving ? f * 9 : 0;
  const W = 1180;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <g transform={`scale(${dir},1)`}><CastShadow x={0} y={0} w={W} h={560} soft={1.2} /></g>
      <Contact x={0} y={0} w={W} o={0.45} />
      {/* ছাদে মালামাল */}
      <g transform="translate(-300,-560)">
        <rect x={0} y={-8} width={520} height={10} fill="#5a5f64" />
        <rect x={20} y={-70} width={150} height={64} rx={6} fill="#c9a770" stroke="#6a5030" strokeWidth={2} /><path d="M 20,-38 h 150" stroke="#6a5030" strokeWidth={2} />
        <path d="M 200,-6 v -56 q 40,-22 80,0 v 56 Z" fill="#e8dcb8" stroke="#6a5a3a" strokeWidth={2} />
        <path d="M 300,-6 v -50 q 36,-20 72,0 v 50 Z" fill="#cfd8e0" stroke="#5a6a7a" strokeWidth={2} />
        <rect x={400} y={-48} width={110} height={42} fill="#8aa4c8" stroke="#3a4a6a" strokeWidth={2} />
      </g>
      <Wheel cx={-340} cy={-100} r={100} rot={rot} fat rim="#9aa0a4" />
      <Wheel cx={330} cy={-100} r={100} rot={rot} fat rim="#9aa0a4" />
      {/* বডি */}
      <path d="M -590,-64 L -590,-520 Q -590,-560 -550,-560 L 480,-560 Q 560,-560 584,-470 L 600,-300 Q 604,-200 596,-64 Z" fill={m.mid} stroke={m.edge} strokeWidth={3.4} />
      <path d="M -590,-64 L -590,-520 Q -590,-560 -550,-560 L 480,-560 Q 560,-560 584,-470 L 600,-300 L 600,-300 L -590,-300 Z" fill="none" />
      {/* ট্রাক-আর্ট স্ট্রাইপ */}
      <rect x={-590} y={-292} width={1190} height={34} fill={blu.mid} />
      <rect x={-590} y={-252} width={1190} height={14} fill="#f1c93b" />
      <path d={`M -590,-226 ${Array.from({ length: 24 }).map((_, i) => `q 25,${i % 2 ? 14 : -14} 50,0`).join(" ")}`} stroke="#f6f1e2" strokeWidth={5} fill="none" />
      {Array.from({ length: 12 }).map((_, i) => <g key={i} transform={`translate(${-560 + i * 100},-150)`}><circle r={20} fill={["#f1c93b", "#f6f1e2", "#3aa0c8"][i % 3]} opacity={0.9} /><path d="M -14,0 q 14,-26 28,0 q -14,26 -28,0" fill={["#d9503f", "#2f8a4a", "#8e3a8c"][i % 3]} opacity={0.8} /></g>)}
      <rect x={-590} y={-560} width={1190} height={22} fill={m.top} opacity={L.dir > 0 ? 0.25 : 0.1} />
      <rect x={-590} y={-120} width={1190} height={58} fill={m.shade} opacity={0.5} />
      {/* জানালা + যাত্রী */}
      {Array.from({ length: 9 }).map((_, i) => {
        const wx = -540 + i * 108;
        const person = frand("bp", i) > 0.35;
        return (
          <g key={i}>
            <rect x={wx} y={-510} width={92} height={200} rx={8} fill={mix(L.sky[1], "#1e2636", 0.55)} stroke="#2a2d34" strokeWidth={4} />
            {person && <g><circle cx={wx + 46} cy={-420} r={22} fill={["#c58a62", "#a8744c", "#d9a07a", "#8a5a3c"][i % 4]} stroke="#2b1d33" strokeWidth={3} /><path d={`M ${wx + 12},-312 q 6,-60 34,-60 q 28,0 34,60 Z`} fill={["#d9503f", "#3b6ea5", "#4f8a4a", "#e3a83b"][i % 4]} stroke="#2b1d33" strokeWidth={3} /></g>}
            <path d={`M ${wx + 6},-308 L ${wx + 46},-506 h 18 L ${wx + 24},-308 Z`} fill="#fff" opacity={0.15} />
            <rect x={wx} y={-405} width={92} height={5} fill="#1a1d24" opacity={0.0} />
          </g>
        );
      })}
      {/* সামনের কাচ ও দরজা */}
      <path d="M 540,-520 Q 566,-518 578,-440 L 590,-312 L 520,-312 L 520,-520 Z" fill={mix(L.sky[1], "#1e2636", 0.5)} stroke="#2a2d34" strokeWidth={4} />
      <rect x={-590} y={-300} width={0} height={0} />
      {/* গন্তব্য-বোর্ড */}
      <g transform="translate(300,-548)"><rect width={210} height={34} rx={4} fill="#17181b" /><text x={105} y={25} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#ffcf4a">{route}</text></g>
      <text x={-60} y={-92} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={46} fill="#fff8e0" stroke="#7a1a10" strokeWidth={1.2}>তাসনিম পরিবহন</text>
      {/* হেডলাইট, বাম্পার, আয়না, ডেন্ট */}
      <circle cx={588} cy={-150} r={24} fill={L.lamp > 0.3 ? "#fff6c0" : "#eceedd"} stroke="#444" strokeWidth={3} />
      <rect x={576} y={-86} width={52} height={22} rx={8} fill="#9aa0a6" stroke="#444" strokeWidth={2} />
      <rect x={-624} y={-86} width={44} height={22} rx={8} fill="#9aa0a6" stroke="#444" strokeWidth={2} />
      <path d="M 560,-440 l 56,-20 v 70" stroke="#2a2d34" strokeWidth={5} fill="none" />
      <path d="M -200,-110 q 20,-16 40,0 M 120,-400 l 24,-10" stroke="#000" strokeOpacity={0.25} strokeWidth={5} fill="none" />
      <circle cx={-420} cy={-190} r={12} fill="#8a3a1a" opacity={0.18} /><circle cx={200} cy={-130} r={16} fill="#8a3a1a" opacity={0.16} />
      {moving && <Smoke x={-610} y={-120} f={f} n={5} s={0.6} color="#6a6a6a" rise={200} drift={-1.6} />}
    </g>
  );
};

// ═════════ সাইকেল ═════════
export const Bicycle: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; moving?: boolean; s?: number; color?: string }> = ({ x, y, f, dir = 1, moving = true, s = 1, color = "#3a6ab0" }) => {
  const L = useLight();
  const c = mat(L, color);
  const rot = moving ? f * 12 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <ellipse cx={0} cy={0} rx={100} ry={8} fill={mix("#1c2340", L.amb, 0.4)} opacity={0.3} />
      <Wheel cx={-70} cy={-52} r={52} rot={rot} />
      <Wheel cx={70} cy={-52} r={52} rot={rot} />
      <path d="M -70,-52 L -18,-118 L 40,-118 L 70,-52 M -18,-118 L 6,-56 L -70,-52 M 6,-56 L 40,-118" stroke={c.mid} strokeWidth={7} fill="none" strokeLinejoin="round" />
      <path d="M -18,-118 l -8,-16 M -34,-136 h 30 M 40,-118 l 8,-34 M 38,-154 h 28" stroke="#2e3338" strokeWidth={6} strokeLinecap="round" />
      <circle cx={6} cy={-56} r={12} fill="none" stroke="#2e3338" strokeWidth={4} />
      <line x1={6} y1={-56} x2={6 + Math.cos(f * 0.4) * 24} y2={-56 + Math.sin(f * 0.4) * 24} stroke="#4a4f54" strokeWidth={5} strokeLinecap="round" />
      <rect x={-96} y={-96} width={44} height={9} rx={3} fill="#2a2a2e" />
    </g>
  );
};

// ═════════ নৌকা (ছই, বৈঠা, ঢেউয়ে দোলে) ═════════
export const Nouka: React.FC<{ x: number; y: number; f: number; s?: number; dir?: 1 | -1; chhoi?: boolean; color?: string; net?: boolean }> = ({ x, y, f, s = 1, dir = 1, chhoi = true, color = "#6b4a2e" }) => {
  const L = useLight();
  const w = mat(L, color);
  const tar = mat(L, "#2a2622");
  const rock = Math.sin(f / 24) * 1.2;
  return (
    <g transform={`translate(${x},${y + Math.sin(f / 20) * 2}) scale(${dir * s},${s}) rotate(${rock})`}>
      {/* ছই – বাঁশের চাটাই */}
      {chhoi && (
        <g>
          <path d="M -150,-66 Q -150,-190 -20,-196 Q 110,-190 110,-66 Z" fill={mat(L, "#b79c5e").mid} stroke={mat(L, "#b79c5e").edge} strokeWidth={2.4} />
          <path d="M -150,-66 Q -150,-190 -20,-196 L -20,-66 Z" fill={mat(L, "#b79c5e").top} opacity={0.25} />
          {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${-140 + i * 28},-66 Q ${-140 + i * 22},-150 ${-110 + i * 26},-192`} stroke="#6a5a30" strokeWidth={2.2} fill="none" opacity={0.55} />)}
          <path d="M -150,-80 H 110 M -148,-120 H 108" stroke="#6a5a30" strokeWidth={2.4} opacity={0.5} />
          <rect x={-12} y={-66} width={100} height={66} fill="#1a1714" opacity={0.9} />
        </g>
      )}
      {/* খোল – বাঁকা গলুই */}
      <path d="M -300,-72 Q -250,-26 -150,-10 L 190,-10 Q 290,-26 336,-112 Q 270,-64 190,-66 L -160,-66 Q -250,-66 -300,-72 Z" fill={w.mid} stroke={w.edge} strokeWidth={2.4} />
      <path d="M -300,-72 Q -250,-26 -150,-10 L 190,-10 Q 290,-26 336,-112 L 330,-100 Q 270,-44 190,-36 L -150,-36 Q -250,-40 -296,-62 Z" fill={tar.mid} opacity={0.85} />
      <path d="M -296,-66 Q -250,-62 -160,-62 L 190,-62 Q 270,-62 330,-106" stroke={w.top} strokeWidth={4} fill="none" />
      <path d="M -150,-26 q 160,10 330,0" stroke="#fff" strokeOpacity={0.2} strokeWidth={3} fill="none" />
      <path d="M 336,-112 q 8,-12 4,-24" stroke={w.edge} strokeWidth={7} fill="none" strokeLinecap="round" />
      {/* বৈঠা ও হাল */}
      <g transform={`rotate(${Math.sin(f / 18) * 5} -270 -40)`}><path d="M -280,-56 L -400,20" stroke={w.deep} strokeWidth={9} strokeLinecap="round" /><path d="M -392,14 l -40,34 l 16,12 l 30,-30 Z" fill={w.shade} stroke={w.edge} strokeWidth={1.6} /></g>
    </g>
  );
};

// ═════════ ট্রাক ═════════
export const Truck: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; moving?: boolean; s?: number; color?: string }> = ({ x, y, f, dir = 1, moving = true, s = 1, color = "#2f8a8a" }) => {
  const L = useLight();
  const m = mat(L, color);
  const rot = moving ? f * 9 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <g transform={`scale(${dir},1)`}><CastShadow x={0} y={0} w={900} h={470} soft={1.1} /></g>
      <Contact x={0} y={0} w={900} o={0.45} />
      <Wheel cx={-250} cy={-80} r={80} rot={rot} fat rim="#9aa0a4" />
      <Wheel cx={-110} cy={-80} r={80} rot={rot} fat rim="#9aa0a4" />
      <Wheel cx={300} cy={-80} r={80} rot={rot} fat rim="#9aa0a4" />
      <rect x={-440} y={-400} width={540} height={290} fill={mat(L, "#c9a56e").mid} stroke="#6a5030" strokeWidth={3} />
      <rect x={-440} y={-400} width={540} height={290} fill={pat(L, "plank")} />
      <rect x={-440} y={-262} width={540} height={28} fill={mat(L, "#d9503f").mid} />
      {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={-400 + i * 90} cy={-170} r={26} fill={["#f1c93b", "#f6f1e2", "#3aa0c8"][i % 3]} opacity={0.85} />)}
      <rect x={-440} y={-120} width={760} height={42} fill={m.shade} stroke={m.edge} strokeWidth={2} />
      <path d="M 110,-110 L 110,-330 Q 110,-370 150,-370 L 250,-370 Q 290,-370 310,-310 L 360,-190 L 380,-110 Z" fill={m.mid} stroke={m.edge} strokeWidth={3} />
      <path d="M 160,-340 H 250 L 290,-250 H 160 Z" fill={mix(L.sky[1], "#1e2636", 0.5)} stroke="#222" strokeWidth={3} />
      <circle cx={364} cy={-150} r={20} fill={L.lamp > 0.3 ? "#fff6c0" : "#eceedd"} stroke="#444" strokeWidth={3} />
      <text x={-170} y={-296} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill="#fff8e0" stroke="#5a1a10" strokeWidth={1}>মা তুমি আমার প্রাণ</text>
      {moving && <Smoke x={-380} y={-100} f={f} n={4} s={0.5} color="#555" rise={140} drift={-1.3} />}
    </g>
  );
};

export { bright as _bright };
