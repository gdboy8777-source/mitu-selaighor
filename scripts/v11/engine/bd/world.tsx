import React from "react";
import { frand } from "../math";
import { Contact, Haze, Sky, bright, mat, mix, pat, useLight, Patterns } from "./light";
import { FxDefs, GroundMist } from "./fx";
import { BetelPalm, CoconutPalm, MangoTree, PaddyField, TalPalm, Canopy, Trunk } from "./nature";
import { PowerPole, WireSpan } from "./props";
import { Mosque } from "./buildings";

/** সব নতুন দৃশ্যের মেঝে: y=800 (দূর) → 1020 (কাছে); মানুষের স্কেল ০.৬৪ → ০.৮০ (এখন ঘরবাড়ি মানুষের চেয়ে বড়) */
export const FLOOR = { y0: 800, y1: 1020, s0: 0.64, s1: 0.8 };
export const kk = (y: number) => (FLOOR.s0 + Math.max(0, Math.min(1, (y - FLOOR.y0) / (FLOOR.y1 - FLOOR.y0))) * (FLOOR.s1 - FLOOR.s0)) / 0.72;

/** বস্তুকে মাটির y অনুযায়ী গভীরতার স্কেলে বসায় */
export const At: React.FC<{ x: number; y: number; k?: number; children: React.ReactNode }> = ({ x, y, k, children }) => (
  <g transform={`translate(${x},${y}) scale(${k ?? kk(y)})`}>{children}</g>
);

export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <Patterns />
    <FxDefs />
    {children}
  </g>
);

// ═════════ মাটি ═════════
export const Ground: React.FC<{ y: number; h?: number; x0?: number; w?: number; kind?: "yard" | "grass" | "road" | "bank" | "floor" | "brick"; color?: string; seed?: number; f?: number }> = ({ y, h = 500, x0 = -700, w = 3400, kind = "yard", color, seed = 1, f = 0 }) => {
  const L = useLight();
  const base = color ?? (kind === "yard" ? "#c8a97f" : kind === "grass" ? "#7cb04e" : kind === "road" ? "#6d7076" : kind === "bank" ? "#b49a6e" : kind === "brick" ? "#b98d70" : "#d9d1c0");
  const m = mat(L, base);
  const g = `${L.uid}-gd${seed}${Math.round(y)}`;
  const farTone = mix(m.mid, L.haze, 0.25 + L.hazeA * 0.5);
  return (
    <g>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor={farTone} />
          <stop offset={0.35} stopColor={m.mid} />
          <stop offset={1} stopColor={m.lit} />
        </linearGradient>
      </defs>
      <rect x={x0} y={y} width={w} height={h} fill={`url(#${g})`} />
      <rect x={x0} y={y} width={w} height={h} fill={pat(L, kind === "road" ? "road" : kind === "grass" ? "grass" : kind === "floor" ? "tile" : kind === "brick" ? "brick" : "mud")} />
      {kind === "yard" && (
        <g stroke="#000" strokeOpacity={0.06} strokeWidth={14} fill="none" strokeLinecap="round">
          {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${x0 + frand("yl" + seed, i) * w},${y + 40 + i * 24} q 120,-10 240,4`} />)}
        </g>
      )}
      {(kind === "yard" || kind === "bank") && Array.from({ length: 22 }).map((_, i) => {
        const gx = x0 + frand("gx" + seed, i) * w;
        const gy = y + 12 + frand("gy" + seed, i) * (h - 20);
        const sc = 0.7 + (gy - y) / 400;
        return <path key={i} d={`M ${gx},${gy} q -4,${-12 * sc} -2,${-22 * sc} M ${gx + 5},${gy} q 2,${-10 * sc} 6,${-18 * sc} M ${gx + 10},${gy} q -1,${-8 * sc} -6,${-14 * sc}`} stroke={mat(L, "#5d9a3f").mid} strokeWidth={2.2} fill="none" strokeLinecap="round" />;
      })}
      {Array.from({ length: 10 }).map((_, i) => <ellipse key={"p" + i} cx={x0 + frand("pb" + seed, i) * w} cy={y + 30 + frand("pc" + seed, i) * (h - 40)} rx={7 + frand("pd" + seed, i) * 10} ry={3} fill={m.deep} opacity={0.3} />)}
      {/* দূরের কুয়াশা-মাখা ধার */}
      <rect x={x0} y={y} width={w} height={24} fill="#0b1228" opacity={0.06} />
      {f < 0 && <Contact x={0} y={0} w={0} />}
    </g>
  );
};

// ═════════ দূরের গ্রাম – প্যারালাক্স স্তর ═════════
export const TreeLine: React.FC<{ y: number; x0?: number; w?: number; h?: number; seed?: number; color?: string; far?: boolean; palms?: boolean; f?: number }> = ({ y, x0 = -800, w = 3600, h = 150, seed = 1, color = "#4f8a46", far = true, palms = true, f = 0 }) => {
  const L = useLight();
  const c = mix(mat(L, color).mid, L.haze, far ? 0.45 + L.hazeA : 0.15);
  const dark = mix(mat(L, color).shade, L.haze, far ? 0.4 + L.hazeA : 0.1);
  const n = Math.round(w / 70);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + (i / n) * w + (frand("tl" + seed, i) - 0.5) * 50;
        const hh = h * (0.55 + frand("th" + seed, i) * 0.7);
        const r = 50 + frand("tr" + seed, i) * 42;
        return (
          <g key={i}>
            <ellipse cx={x} cy={y - hh * 0.5 + 8} rx={r} ry={hh * 0.58} fill={dark} />
            <ellipse cx={x - L.dir * 6} cy={y - hh * 0.55} rx={r * 0.9} ry={hh * 0.5} fill={c} />
            <ellipse cx={x - L.dir * 18} cy={y - hh * 0.72} rx={r * 0.55} ry={hh * 0.28} fill={mix(c, L.sun, 0.18)} opacity={0.8} />
          </g>
        );
      })}
      {palms &&
        Array.from({ length: Math.round(n / 4) }).map((_, i) => {
          const x = x0 + frand("tp" + seed, i) * w;
          const hh = h * 1.3 + frand("tq" + seed, i) * 100;
          const sw = Math.sin(f / 50 + i) * 2;
          return (
            <g key={"p" + i} opacity={0.95}>
              <path d={`M ${x},${y} q ${6 + sw},${-hh * 0.5} ${12 + sw},${-hh}`} stroke={dark} strokeWidth={6} fill="none" />
              {Array.from({ length: 7 }).map((__, k) => <path key={k} d={`M ${x + 12 + sw},${y - hh} q ${(k - 3) * 14},${-26 + Math.abs(k - 3) * 6} ${(k - 3) * 22},${10 + Math.abs(k - 3) * 6}`} stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />)}
            </g>
          );
        })}
    </g>
  );
};

/** গ্রামের দিগন্ত: ধানক্ষেত, গাছের সারি, দূরের মসজিদ, বিদ্যুতের খুঁটি-সারি, পাখির ঝাঁক */
export const VillageFar: React.FC<{ horizon?: number; mosque?: boolean; river?: boolean; poles?: boolean; seed?: number; paddy?: boolean; ground?: number }> = ({ horizon = 640, mosque = true, poles = true, seed = 1, paddy = true, ground = 800 }) => {
  const L = useLight();
  const f = L.f;
  const hz = L.hazeA;
  return (
    <g>
      <Sky horizon={horizon} />
      {/* দূরতম গাছের সারি */}
      <TreeLine y={horizon - 8} h={130} seed={seed} far color="#5f9a58" f={f} />
      {mosque && (
        <g opacity={1 - hz * 0.5}>
          <g transform={`translate(1480,${horizon - 8}) scale(0.34)`}>
            <Mosque x={0} y={0} f={f} />
          </g>
        </g>
      )}
      <Haze y={horizon - 120} h={150} k={1.1} />
      {/* ধানক্ষেত – ক্রমশ কাছে */}
      {paddy && <PaddyField x={-800} y={horizon - 6} w={3600} h={ground - horizon + 6} f={f} vp={960} />}
      <TreeLine y={horizon + 36} h={90} seed={seed + 3} far color="#4a8444" f={f} palms={false} />
      {/* বিদ্যুতের খুঁটির সারি – তার ঝুলছে */}
      {poles &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const px = -300 + i * 520;
          const py = horizon + 74 + (i % 2) * 6;
          return (
            <g key={i}>
              <PowerPole x={px} y={py} h={300} s={0.55} />
              {i < 5 && <WireSpan x1={px} y1={py - 150} x2={px + 520} y2={py - 150 + (((i + 1) % 2) - (i % 2)) * 3} sag={30} n={3} f={f} />}
            </g>
          );
        })}
      <Haze y={horizon + 20} h={ground - horizon} k={0.7} />
      <GroundMist f={f} y={horizon + 60} k={0.8} />
    </g>
  );
};

/** শহরের দিগন্ত – পাকা বিল্ডিংয়ের সারি, ঝাপসা */
export const CityFar: React.FC<{ base?: number; seed?: number }> = ({ base = 640, seed = 1 }) => {
  const L = useLight();
  return (
    <g>
      <Sky horizon={base} />
      {[0, 1].map((layer) => (
        <g key={layer} opacity={layer ? 1 : 0.8}>
          {Array.from({ length: 22 }).map((_, i) => {
            const w = 110 + frand("cw" + seed + layer, i) * 110;
            const h = (layer ? 240 : 360) + frand("ch" + seed + layer, i) * (layer ? 220 : 340);
            const x = -700 + i * 190 + frand("cx" + seed + layer, i) * 60;
            const c = mix(mix(["#c9cdd6", "#d8cdb8", "#bcc8c4", "#d2b9b0"][i % 4], L.haze, layer ? 0.3 : 0.55 + L.hazeA), L.amb, L.night ? 0.6 : 0.1);
            return (
              <g key={i}>
                <rect x={x} y={base - h + layer * 40} width={w} height={h} fill={c} />
                <rect x={x + w * 0.55} y={base - h + layer * 40} width={w * 0.45} height={h} fill="#0b1228" opacity={0.08} />
                {Array.from({ length: Math.floor(h / 56) }).map((__, r) => Array.from({ length: Math.floor(w / 36) }).map((___, cc) => <rect key={r + "-" + cc} x={x + 10 + cc * 36} y={base - h + layer * 40 + 14 + r * 56} width={18} height={26} fill={L.night && frand("cl" + i, r * 9 + cc) > 0.5 ? "#ffe9a0" : mix(L.sky[1], "#3a4458", 0.5)} opacity={0.55} />))}
                <rect x={x + w * 0.3} y={base - h + layer * 40 - 40} width={w * 0.3} height={40} fill={mix(c, "#2f5fa8", 0.4)} opacity={0.0} />
              </g>
            );
          })}
        </g>
      ))}
      <Haze y={base - 300} h={340} k={1.4} />
    </g>
  );
};

/** পেছনের সারির গাছ/ঝোপ – দৃশ্যের দুই পাশে ফ্রেমিং */
export const FrameTrees: React.FC<{ f: number; left?: boolean; right?: boolean; y?: number }> = ({ f, left = true, right = true, y = 800 }) => (
  <g>
    {left && <BetelPalm x={30} y={y} s={0.9} f={f} ph={1} h={620} />}
    {right && <CoconutPalm x={1890} y={y} s={0.95} f={f} ph={2} h={660} lean={-50} />}
  </g>
);

export { MangoTree, TalPalm, Canopy, Trunk, bright };
