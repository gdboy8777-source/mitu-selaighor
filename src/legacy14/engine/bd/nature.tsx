import React from "react";
import { frand } from "../math";
import { Light, bright, mat, mix, useLight } from "./light";
import { CastShadow, Contact } from "./light";

const leaf = (L: Light, base: string) => {
  let c = base;
  if (L.env.season === "winter") c = mix(c, "#b9b56a", 0.2);
  if (L.env.weather === "rain") c = mix(c, "#274a3c", 0.18);
  return c;
};

// ───────── গাছের কাণ্ড ─────────
export const Trunk: React.FC<{ x: number; y: number; h: number; w: number; lean?: number; color?: string; taper?: number; rings?: boolean }> = ({ x, y, h, w, lean = 0, color = "#6e5642", taper = 0.62, rings }) => {
  const L = useLight();
  const m = mat(L, color);
  const tw = w * taper;
  const topX = x + lean;
  const body = `M ${x - w * 0.9},${y} C ${x - w * 0.5},${y - 20} ${x - w / 2},${y - h * 0.3} ${topX - tw / 2},${y - h} L ${topX + tw / 2},${y - h} C ${x + w / 2},${y - h * 0.3} ${x + w * 0.5},${y - 20} ${x + w * 0.9},${y} Z`;
  const shadeSide = L.dir; // সূর্যের উল্টো দিক
  const shadeD = shadeSide > 0 ? `M ${x + w * 0.05},${y} L ${x + w * 0.9},${y} C ${x + w * 0.5},${y - 20} ${x + w / 2},${y - h * 0.3} ${topX + tw / 2},${y - h} L ${topX + tw * 0.05},${y - h} C ${x + w * 0.05},${y - h * 0.4} ${x + w * 0.05},${y - 30} ${x + w * 0.05},${y} Z` : `M ${x - w * 0.05},${y} L ${x - w * 0.9},${y} C ${x - w * 0.5},${y - 20} ${x - w / 2},${y - h * 0.3} ${topX - tw / 2},${y - h} L ${topX - tw * 0.05},${y - h} C ${x - w * 0.05},${y - h * 0.4} ${x - w * 0.05},${y - 30} ${x - w * 0.05},${y} Z`;
  return (
    <g>
      <path d={body} fill={m.mid} />
      <path d={shadeD} fill={m.shade} opacity={0.9} />
      {rings
        ? Array.from({ length: Math.round(h / 22) }).map((_, i) => <path key={i} d={`M ${x - w / 2 + (lean * i) / (h / 22) + 1},${y - 30 - i * 22} q ${w / 2},6 ${w - 2},0`} stroke={m.deep} strokeWidth={2} fill="none" opacity={0.6} />)
        : Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${x - w * 0.3 + i * w * 0.12},${y - 8} q ${(frand("bk", i) - 0.5) * 12},${-h * 0.18} ${(frand("bl", i) - 0.5) * 8},${-h * (0.3 + frand("bm", i) * 0.4)}`} stroke={m.deep} strokeWidth={2.2} fill="none" opacity={0.5} strokeLinecap="round" />)}
      <path d={body} fill="none" stroke={m.edge} strokeWidth={1.6} opacity={0.7} />
    </g>
  );
};

// ───────── পাতার ঝোপ/ছাউনি ─────────
export const Canopy: React.FC<{ cx: number; cy: number; w: number; h: number; color: string; seed: number; f: number; n?: number; sway?: number; fruit?: string; flower?: string }> = ({ cx, cy, w, h, color, seed, f, n = 16, sway = 1, fruit, flower }) => {
  const L = useLight();
  const m = mat(L, leaf(L, color));
  const sx = Math.sin(f / 46 + seed) * 3 * sway + (L.env.weather === "rain" ? Math.sin(f / 9 + seed) * 1.5 : 0);
  const cl = Array.from({ length: n }).map((_, i) => {
    const a = frand("cn" + seed, i) * Math.PI * 2;
    const rr = Math.sqrt(frand("cr" + seed, i));
    return { x: Math.cos(a) * rr * (w / 2 - 50), y: Math.sin(a) * rr * (h / 2 - 40) * 0.95, r: 52 + frand("cs" + seed, i) * 40 };
  });
  return (
    <g transform={`translate(${cx + sx},${cy})`}>
      {cl.map((c, i) => <ellipse key={"s" + i} cx={c.x - L.dir * 4} cy={c.y + 8} rx={c.r + 8} ry={c.r * 0.82} fill={m.deep} />)}
      {cl.map((c, i) => <ellipse key={"m" + i} cx={c.x} cy={c.y} rx={c.r} ry={c.r * 0.8} fill={m.shade} />)}
      {cl.map((c, i) => <ellipse key={"l" + i} cx={c.x - L.dir * c.r * 0.18} cy={c.y - c.r * 0.12} rx={c.r * 0.82} ry={c.r * 0.6} fill={m.mid} />)}
      {cl.map((c, i) => <ellipse key={"h" + i} cx={c.x - L.dir * c.r * 0.34} cy={c.y - c.r * 0.3} rx={c.r * 0.5} ry={c.r * 0.3} fill={m.top} opacity={0.9} />)}
      {cl.map((c, i) => (
        <g key={"d" + i} fill={m.deep} opacity={0.35}>
          <circle cx={c.x + 14} cy={c.y + 8} r={4} />
          <circle cx={c.x - 20} cy={c.y + 18} r={3.4} />
        </g>
      ))}
      {fruit && cl.slice(0, 9).map((c, i) => <ellipse key={"f" + i} cx={c.x + (frand("fx", i + seed) - 0.5) * 60} cy={c.y + c.r * 0.5 + 6} rx={7} ry={11} fill={fruit} stroke={bright(fruit, 0.6)} strokeWidth={1.5} />)}
      {flower && Array.from({ length: 60 }).map((_, i) => <circle key={"fl" + i} cx={(frand("fl" + seed, i) - 0.5) * w * 0.85} cy={(frand("fm" + seed, i) - 0.5) * h * 0.7} r={4 + frand("fo", i) * 5} fill={flower} opacity={0.95} />)}
    </g>
  );
};

type TreeP = { x: number; y: number; s?: number; f: number; seed?: number };

export const MangoTree: React.FC<TreeP> = ({ x, y, s = 1, f, seed = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <CastShadow x={0} y={0} w={260} h={460} roundTop soft={1.3} />
    <Contact x={0} y={0} w={120} />
    <Trunk x={0} y={0} h={250} w={62} lean={-8} color="#68503c" />
    <path d="M -6,-190 q -80,-40 -130,-110 M 8,-200 q 70,-40 120,-120 M 0,-230 q -10,-50 -20,-110" stroke="#5a4533" strokeWidth={20} fill="none" strokeLinecap="round" />
    <Canopy cx={0} cy={-380} w={560} h={360} color="#3f7a3a" seed={seed} f={f} n={20} fruit={frand("mg", seed) > 0.4 ? "#b9c64a" : undefined} />
  </g>
);

export const JackfruitTree: React.FC<TreeP> = ({ x, y, s = 1, f, seed = 2 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <CastShadow x={0} y={0} w={200} h={400} roundTop />
    <Contact x={0} y={0} w={100} />
    <Trunk x={0} y={0} h={270} w={54} color="#5e4a38" />
    {[[-14, -90], [16, -140], [-12, -190]].map(([fx, fy], i) => (
      <g key={i} transform={`translate(${fx},${fy}) rotate(${i * 8 - 8})`}>
        <ellipse rx={20} ry={32} fill="#9aa443" stroke="#5f6a2a" strokeWidth={1.6} />
        <g fill="#5f6a2a" opacity={0.7}>{Array.from({ length: 12 }).map((_, k) => <circle key={k} cx={(frand("jf", k + i * 12) - 0.5) * 28} cy={(frand("jg", k + i * 12) - 0.5) * 50} r={1.8} />)}</g>
      </g>
    ))}
    <Canopy cx={0} cy={-340} w={440} h={300} color="#2f6a37" seed={seed} f={f} n={15} />
  </g>
);

export const JamunTree: React.FC<TreeP> = ({ x, y, s = 1, f, seed = 3 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <CastShadow x={0} y={0} w={220} h={430} roundTop />
    <Contact x={0} y={0} w={100} />
    <Trunk x={0} y={0} h={220} w={50} lean={6} color="#5b4b3c" />
    <Canopy cx={0} cy={-340} w={460} h={340} color="#3a6a40" seed={seed} f={f} n={17} fruit="#4b2a5c" />
  </g>
);

export const NeemTree: React.FC<TreeP> = ({ x, y, s = 1, f, seed = 4 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <CastShadow x={0} y={0} w={240} h={420} roundTop />
    <Contact x={0} y={0} w={110} />
    <Trunk x={0} y={0} h={200} w={56} color="#74604b" />
    <Canopy cx={0} cy={-330} w={500} h={300} color="#5b9040" seed={seed} f={f} n={16} />
  </g>
);

export const Krishnachura: React.FC<TreeP> = ({ x, y, s = 1, f, seed = 5 }) => {
  const L = useLight();
  const bloom = L.env.season === "summer";
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={260} h={380} roundTop />
      <Trunk x={0} y={0} h={210} w={42} lean={10} color="#6a5442" />
      <Canopy cx={0} cy={-320} w={560} h={220} color="#5a9a44" seed={seed} f={f} n={14} flower={bloom ? "#e2452f" : undefined} />
    </g>
  );
};

export const TalPalm: React.FC<{ x: number; y: number; h?: number; f: number; ph?: number; lean?: number; s?: number }> = ({ x, y, h = 760, f, ph = 0, lean = 24, s = 1 }) => {
  const L = useLight();
  const m = mat(L, leaf(L, "#4f7f3e"));
  const sw = Math.sin(f / 52 + ph) * 3;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={34} h={h} soft={0.9} />
      <Contact x={0} y={0} w={60} />
      <Trunk x={0} y={0} h={h} w={36} lean={lean} color="#6f6254" taper={0.7} rings />
      <g transform={`translate(${lean + sw},${-h})`}>
        {Array.from({ length: 14 }).map((_, i) => {
          const a = -170 + i * (160 / 13) + Math.sin(f / 30 + i + ph) * 2.5;
          return (
            <g key={i} transform={`rotate(${a})`}>
              <path d="M 0,0 L -26,-96 Q 0,-132 26,-96 Z" fill={i % 2 ? m.mid : m.lit} stroke={m.deep} strokeWidth={1.4} />
              <path d="M 0,0 V -110 M 0,-8 L -18,-92 M 0,-8 L 18,-92 M 0,-8 L -8,-104 M 0,-8 L 8,-104" stroke={m.deep} strokeWidth={1.2} opacity={0.55} />
            </g>
          );
        })}
        <circle cy={6} r={12} fill="#6b5a42" />
        <ellipse cx={-14} cy={20} rx={6} ry={9} fill="#4a3a2c" />
        <ellipse cx={10} cy={22} rx={6} ry={9} fill="#4a3a2c" />
      </g>
    </g>
  );
};

/** খেজুর গাছ – শীতে রসের হাঁড়ি ঝোলে */
export const DatePalm: React.FC<{ x: number; y: number; h?: number; f: number; s?: number; ph?: number }> = ({ x, y, h = 420, f, s = 1, ph = 0 }) => {
  const L = useLight();
  const m = mat(L, leaf(L, "#5b8a46"));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={50} h={h} soft={0.8} />
      <Contact x={0} y={0} w={70} />
      <Trunk x={0} y={0} h={h} w={44} lean={-10} color="#7a6a55" taper={0.75} rings />
      <g transform={`translate(${-10},${-h})`}>
        {Array.from({ length: 11 }).map((_, i) => {
          const a = -165 + i * 15 + Math.sin(f / 36 + i + ph) * 2;
          return (
            <g key={i} transform={`rotate(${a})`}>
              <path d="M 0,0 Q 30,-60 12,-120 Q 0,-70 -4,-10 Z" fill={i % 2 ? m.mid : m.lit} stroke={m.deep} strokeWidth={1.2} />
              <path d="M 4,-10 Q 24,-60 10,-112" stroke={m.deep} strokeWidth={1.4} fill="none" opacity={0.6} />
            </g>
          );
        })}
      </g>
      {L.env.season === "winter" && (
        <g transform={`translate(${-14},${-h * 0.82})`}>
          <path d="M 0,0 l 22,18" stroke="#8a6a3c" strokeWidth={4} />
          <path d="M 18,16 q 10,-8 22,0 q 6,22 -4,32 q -18,6 -28,-6 q -4,-14 10,-26 Z" fill="#b5673c" stroke="#6b3a1e" strokeWidth={1.6} />
          <ellipse cx={29} cy={15} rx={12} ry={3.5} fill="#e8dcc0" />
        </g>
      )}
    </g>
  );
};

export const CoconutPalm: React.FC<{ x: number; y: number; h?: number; f: number; s?: number; ph?: number; lean?: number }> = ({ x, y, h = 640, f, s = 1, ph = 0, lean = -40 }) => {
  const L = useLight();
  const m = mat(L, leaf(L, "#4a8a3e"));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={34} h={h} soft={0.9} />
      <Contact x={0} y={0} w={60} />
      <Trunk x={0} y={0} h={h} w={32} lean={lean} color="#8a7a66" taper={0.7} rings />
      <g transform={`translate(${lean},${-h})`}>
        {Array.from({ length: 11 }).map((_, i) => {
          const a = -178 + i * 17 + Math.sin(f / 28 + i * 1.3 + ph) * 3;
          return (
            <g key={i} transform={`rotate(${a})`}>
              <path d="M 0,0 Q 70,-60 150,-14 Q 80,-34 0,0 Z" fill={i % 2 ? m.lit : m.mid} stroke={m.deep} strokeWidth={1.2} />
              <path d="M 0,0 Q 70,-48 150,-14" stroke={m.deep} strokeWidth={1.6} fill="none" />
              {Array.from({ length: 12 }).map((__, k) => <path key={k} d={`M ${k * 12 + 10},${-34 + k * 1.2 - Math.sin(k / 3.2) * 14} l 4,14`} stroke={m.deep} strokeWidth={1.5} opacity={0.55} />)}
            </g>
          );
        })}
        {[-12, 6, 20].map((dx) => <circle key={dx} cx={dx} cy={16} r={11} fill="#7a8a3a" stroke="#4a5a22" strokeWidth={1.5} />)}
      </g>
    </g>
  );
};

export const BetelPalm: React.FC<{ x: number; y: number; h?: number; f: number; s?: number; ph?: number }> = ({ x, y, h = 520, f, s = 1, ph = 0 }) => {
  const L = useLight();
  const m = mat(L, leaf(L, "#58934a"));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={18} h={h} soft={0.7} />
      <Trunk x={0} y={0} h={h} w={20} lean={Math.sin(ph) * 14} color="#a39a85" taper={0.8} rings />
      <g transform={`translate(${Math.sin(ph) * 14},${-h})`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={i} transform={`rotate(${-160 + i * 19 + Math.sin(f / 32 + i + ph) * 2})`}>
            <path d="M 0,0 Q 44,-40 96,-6 Q 50,-22 0,0 Z" fill={i % 2 ? m.lit : m.mid} stroke={m.deep} strokeWidth={1} />
          </g>
        ))}
        <rect x={-8} y={0} width={16} height={26} fill="#8a9a4a" />
      </g>
    </g>
  );
};

export const BananaClump: React.FC<{ x: number; y: number; s?: number; f: number; ph?: number; bunch?: boolean }> = ({ x, y, s = 1, f, ph = 0, bunch }) => {
  const L = useLight();
  const m = mat(L, leaf(L, "#5fae48"));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={150} h={300} roundTop soft={0.8} />
      {[-1, 0, 1].map((k) => (
        <g key={k}>
          <path d={`M ${k * 26},0 C ${k * 30},-60 ${k * 34},-130 ${k * 40},-200 L ${k * 40 + 18},-200 C ${k * 36 + 24},-130 ${k * 32 + 24},-60 ${k * 26 + 24},0 Z`} fill={mix("#a7c46a", L.sun, 0.1)} stroke="#5c7a30" strokeWidth={1.4} />
        </g>
      ))}
      {Array.from({ length: 7 }).map((_, i) => {
        const a = -150 + i * 50;
        const sw = Math.sin(f / 30 + i + ph) * 3.5;
        return (
          <g key={i} transform={`translate(${(i - 3) * 14},${-200 + Math.abs(i - 3) * 14}) rotate(${a / 2 + sw})`}>
            <path d="M 0,0 Q 60,-70 136,-30 Q 70,-16 0,0 Z" fill={i % 2 ? m.lit : m.mid} stroke={m.deep} strokeWidth={1.4} />
            <path d="M 0,0 Q 66,-52 136,-30" stroke={m.deep} strokeWidth={1.8} fill="none" />
            {Array.from({ length: 10 }).map((__, k) => <path key={k} d={`M ${12 + k * 12},${-26 - Math.sin(k / 3) * 14 + k * 1.1} l 3,14`} stroke={m.deep} strokeWidth={1.2} opacity={0.45} />)}
            <path d="M 70,-48 l 6,14 l 8,-6 l 4,12" stroke={m.deep} strokeWidth={2.4} fill="none" opacity={0.0} />
          </g>
        );
      })}
      {bunch && (
        <g transform="translate(22,-170)">
          <path d="M 0,0 q 6,16 2,40" stroke="#5a2a3a" strokeWidth={5} fill="none" />
          <ellipse cx={4} cy={56} rx={9} ry={14} fill="#6a2a4a" />
          {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={(i % 3) * 13 - 10} cy={26 + Math.floor(i / 3) * 12} rx={5} ry={13} fill="#97b840" stroke="#5c7a1e" strokeWidth={1} transform={`rotate(${(i % 3) * 14 - 12} ${(i % 3) * 13 - 10} ${26 + Math.floor(i / 3) * 12})`} />)}
        </g>
      )}
    </g>
  );
};

export const BambooClump: React.FC<{ x: number; y: number; s?: number; f: number; n?: number; seed?: number }> = ({ x, y, s = 1, f, n = 9, seed = 1 }) => {
  const L = useLight();
  const m = mat(L, leaf(L, "#6e9a3c"));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={120} h={520} roundTop soft={0.7} />
      {Array.from({ length: n }).map((_, i) => {
        const bx = (i - n / 2) * 15 + (frand("bb" + seed, i) - 0.5) * 20;
        const lean = (i - n / 2) * 20 + (frand("bl" + seed, i) - 0.5) * 30 + Math.sin(f / 50 + i) * 3;
        const h = 420 + frand("bh" + seed, i) * 200;
        return (
          <g key={i}>
            <path d={`M ${bx},0 Q ${bx + lean * 0.3},${-h * 0.5} ${bx + lean},${-h}`} stroke={m.mid} strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d={`M ${bx + 3},0 Q ${bx + lean * 0.3 + 3},${-h * 0.5} ${bx + lean + 3},${-h}`} stroke={m.shade} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
            {Array.from({ length: 7 }).map((__, k) => { const t = (k + 1) / 8; return <path key={k} d={`M ${bx + lean * t * t - 6},${-h * t} h 12`} stroke={m.deep} strokeWidth={2.2} />; })}
            {Array.from({ length: 5 }).map((__, k) => { const t = 0.55 + k * 0.1; const px = bx + lean * t * t; return <path key={"l" + k} d={`M ${px},${-h * t} q ${24 * (k % 2 ? 1 : -1)},-16 ${54 * (k % 2 ? 1 : -1)},${4 + Math.sin(f / 20 + k) * 3}`} stroke={m.lit} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
          </g>
        );
      })}
    </g>
  );
};

// ───────── মাঠ ও জলাশয়ের উদ্ভিদ ─────────
export const PaddyField: React.FC<{ x: number; y: number; w: number; h: number; f: number; vp?: number; stage?: "green" | "gold" | "young" }> = ({ x, y, w, h, f, vp, stage }) => {
  const L = useLight();
  const st = stage ?? (L.env.season === "winter" ? "gold" : "green");
  const base = st === "gold" ? "#cdb251" : st === "young" ? "#8fcb5a" : "#5fa63e";
  const m = mat(L, base);
  const g = `${L.uid}-pd${Math.round(x + y)}`;
  const vx = vp ?? x + w / 2;
  const rows = Math.max(6, Math.round(h / 14));
  return (
    <g>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor={mix(m.shade, L.haze, 0.35)} />
          <stop offset={1} stopColor={m.lit} />
        </linearGradient>
        <clipPath id={g + "c"}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${g})`} />
      <g clipPath={`url(#${g}c)`}>
        {st === "young" && <rect x={x} y={y} width={w} height={h} fill={L.sky[1]} opacity={0.25} />}
        {Array.from({ length: rows }).map((_, i) => {
          const k = (i + 1) / rows;
          const yy = y + k * k * h;
          const sw = Math.sin(f / 26 + i * 0.7) * 3 * k;
          return <path key={i} d={`M ${x},${yy} q ${w * 0.25},${-6 * k + sw} ${w * 0.5},0 t ${w * 0.5},0`} stroke={k % 0.2 > 0.1 ? m.top : m.deep} strokeWidth={1.5 + k * 4} fill="none" opacity={0.5} />;
        })}
        {Array.from({ length: 22 }).map((_, i) => {
          const px = x + (i / 22) * w;
          return <path key={"v" + i} d={`M ${vx + (px - vx) * 0.12},${y} L ${px},${y + h}`} stroke={m.deep} strokeWidth={2} opacity={0.14} />;
        })}
        {/* হাওয়ার ঢেউ */}
        {Array.from({ length: 3 }).map((_, i) => <rect key={i} x={x + ((f * (1.6 + i * 0.4) + i * 700) % (w + 400)) - 200} y={y} width={160} height={h} fill={m.top} opacity={0.13} transform={`skewX(-18)`} />)}
      </g>
    </g>
  );
};

export const WaterHyacinth: React.FC<{ x: number; y: number; w: number; f: number; seed?: number }> = ({ x, y, w, f, seed = 1 }) => {
  const L = useLight();
  const m = mat(L, "#5aa04a");
  const n = Math.round(w / 34);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const px = x + (i / n) * w + (frand("wh" + seed, i) - 0.5) * 22;
        const py = y + (frand("wy" + seed, i) - 0.5) * 12 + Math.sin(f / 40 + i) * 1.6;
        return (
          <g key={i} transform={`translate(${px},${py})`}>
            <ellipse cy={5} rx={26} ry={6} fill={m.deep} opacity={0.5} />
            <path d="M -24,4 Q -16,-14 0,-8 Q 16,-14 24,4 Q 0,10 -24,4 Z" fill={i % 2 ? m.lit : m.mid} stroke={m.deep} strokeWidth={1.2} />
            <ellipse cx={-5} cy={-3} rx={7} ry={4.5} fill={m.top} opacity={0.8} />
            {frand("wf" + seed, i) > 0.5 && (
              <g transform="translate(4,-8)">
                <path d="M 0,0 v -14" stroke="#4a7a3a" strokeWidth={2.4} />
                <path d="M 0,-14 l -7,-6 l 4,-6 l 3,4 l 4,-4 l 4,6 Z" fill="#b99ae0" stroke="#7a5aa8" strokeWidth={1} />
                <circle cx={0} cy={-19} r={2} fill="#f2e45a" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Shapla: React.FC<{ x: number; y: number; w: number; f: number; seed?: number }> = ({ x, y, w, f, seed = 1 }) => {
  const L = useLight();
  const m = mat(L, "#3f8a46");
  const n = Math.round(w / 40);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const px = x + (i / n) * w + (frand("sp" + seed, i) - 0.5) * 30;
        const py = y + (frand("sq" + seed, i) - 0.5) * 14;
        const bloom = frand("sb" + seed, i) > 0.45;
        return (
          <g key={i} transform={`translate(${px},${py})`}>
            <ellipse rx={24} ry={7} fill={i % 2 ? m.mid : m.lit} stroke={m.deep} strokeWidth={1.2} />
            <path d="M 0,0 L 22,-2" stroke={m.deep} strokeWidth={1} />
            {bloom && (
              <g transform={`translate(${(frand("sr", i) - 0.5) * 18},-6)`}>
                {[-30, -14, 0, 14, 30].map((a) => <path key={a} d="M 0,0 Q -6,-16 0,-26 Q 6,-16 0,0 Z" fill={Math.abs(a) > 20 ? "#f3c9d8" : "#fff4f7"} stroke="#d49ab0" strokeWidth={0.9} transform={`rotate(${a})`} />)}
                <circle cy={-4} r={3.2} fill="#f2d44a" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Kash: React.FC<{ x: number; y: number; w: number; f: number; h?: number }> = ({ x, y, w, f, h = 150 }) => {
  const L = useLight();
  const n = Math.round(w / 12);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const px = x + (i / n) * w;
        const hh = h * (0.7 + frand("ks", i) * 0.6);
        const sw = Math.sin(f / 22 + i * 0.5) * 8;
        return (
          <g key={i}>
            <path d={`M ${px},${y} q ${sw * 0.5},${-hh * 0.6} ${sw},${-hh}`} stroke={mix("#8aa05a", L.sun, 0.1)} strokeWidth={3} fill="none" strokeLinecap="round" />
            <ellipse cx={px + sw} cy={y - hh} rx={5} ry={22} fill={mix("#f5f1e6", L.sun, 0.25)} transform={`rotate(${sw * 1.4} ${px + sw} ${y - hh})`} opacity={0.95} />
          </g>
        );
      })}
    </g>
  );
};

export const Grass: React.FC<{ x: number; y: number; w: number; h?: number; f: number; seed?: number; color?: string }> = ({ x, y, w, h = 34, f, seed = 1, color = "#5d9a3f" }) => {
  const L = useLight();
  const m = mat(L, leaf(L, color));
  const n = Math.round(w / 9);
  return (
    <g strokeLinecap="round" fill="none">
      {Array.from({ length: n }).map((_, i) => {
        const px = x + (i / n) * w + (frand("gt" + seed, i) - 0.5) * 8;
        const hh = h * (0.5 + frand("gh" + seed, i) * 0.8);
        const lean = (frand("gl" + seed, i) - 0.5) * 16 + Math.sin(f / 24 + i) * 2.5;
        return <path key={i} d={`M ${px},${y} q ${lean * 0.3},${-hh * 0.6} ${lean},${-hh}`} stroke={i % 3 === 0 ? m.lit : i % 3 === 1 ? m.mid : m.shade} strokeWidth={2.4} />;
      })}
    </g>
  );
};

export const HayStack: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const L = useLight();
  const m = mat(L, "#cdb064");
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={190} h={200} roundTop soft={0.9} />
      <path d="M -96,0 C -100,-60 -50,-170 0,-210 C 50,-170 100,-60 96,0 Z" fill={m.mid} />
      <path d={L.dir > 0 ? "M 6,0 L 96,0 C 100,-60 50,-170 0,-210 C 20,-130 14,-60 6,0 Z" : "M -6,0 L -96,0 C -100,-60 -50,-170 0,-210 C -20,-130 -14,-60 -6,0 Z"} fill={m.shade} opacity={0.85} />
      {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M ${(i - 8) * 11},${-4 - (i % 3) * 8} l ${(i - 8) * 1.2},${-70 - (i % 4) * 22}`} stroke={m.deep} strokeWidth={1.8} opacity={0.45} />)}
      <path d="M -60,-70 q 60,12 120,0 M -42,-120 q 42,10 84,0" stroke={m.deep} strokeWidth={3} fill="none" opacity={0.6} />
      <path d="M 0,-210 l -6,-22 M 0,-210 l 6,-26 M 0,-210 l 0,-30" stroke={m.lit} strokeWidth={3} />
    </g>
  );
};

/** ঘুঁটে (গোবরের চাকতি) দেয়ালে/স্তূপে */
export const DungCakes: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const L = useLight();
  const m = mat(L, "#8b7355");
  const cols = Math.floor(w / 36);
  const rows = Math.floor(h / 22);
  return (
    <g>
      {Array.from({ length: rows }).map((_, r) => Array.from({ length: cols }).map((__, c) => <ellipse key={r + "-" + c} cx={x + 18 + c * 36 + (r % 2) * 10} cy={y + h - 11 - r * 22} rx={17} ry={10} fill={(r + c) % 3 ? m.mid : m.shade} stroke={m.deep} strokeWidth={1.2} />))}
      {Array.from({ length: cols * rows }).map((_, i) => <circle key={"p" + i} cx={x + 6 + frand("dc", i) * (w - 12)} cy={y + 6 + frand("dd", i) * (h - 12)} r={1.4} fill={m.top} opacity={0.6} />)}
    </g>
  );
};

/** লাউ মাচা – বাঁশের মাচায় লতা আর ঝুলন্ত লাউ */
export const LauMancha: React.FC<{ x: number; y: number; w: number; f: number }> = ({ x, y, w, f }) => {
  const L = useLight();
  const m = mat(L, "#6aa545");
  const bm = mat(L, "#b69a5c");
  return (
    <g>
      <CastShadow x={x + w / 2} y={y} w={w} h={150} soft={0.8} />
      {[0, w].map((dx) => <rect key={dx} x={x + dx - 5} y={y - 160} width={10} height={160} fill={bm.mid} stroke={bm.deep} strokeWidth={1.2} />)}
      <rect x={x - 12} y={y - 168} width={w + 24} height={8} fill={bm.mid} stroke={bm.deep} strokeWidth={1.2} />
      {Array.from({ length: Math.round(w / 22) }).map((_, i) => <ellipse key={i} cx={x + i * 22 + 8} cy={y - 168 + Math.sin(f / 30 + i) * 1.4} rx={20} ry={11} fill={i % 2 ? m.lit : m.mid} stroke={m.deep} strokeWidth={1} />)}
      {[0.22, 0.5, 0.78].map((t, i) => (
        <g key={i} transform={`translate(${x + w * t},${y - 160})`}>
          <path d="M 0,0 v 26" stroke={m.deep} strokeWidth={2} />
          <path d={`M 0,26 C -16,34 -20,70 -10,96 C -2,112 12,108 14,92 C 18,64 14,40 6,30 Z`} fill={i === 1 ? "#cfe6a0" : "#bcd98a"} stroke="#6f8a3e" strokeWidth={1.4} />
        </g>
      ))}
    </g>
  );
};
