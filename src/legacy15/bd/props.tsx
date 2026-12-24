import React from "react";
import { frand } from "../math";
import { FONT } from "../fonts";
import { CastShadow, Contact, mat, mix, pat, useLight } from "./light";
import { Glow } from "./fx";

// ═════════ বিদ্যুতের খুঁটি, তার, প্যাঁচানো জট ═════════
export const PowerPole: React.FC<{ x: number; y: number; h?: number; s?: number; transformer?: boolean; poster?: boolean; seed?: number }> = ({ x, y, h = 900, s = 1, transformer, poster, seed = 1 }) => {
  const L = useLight();
  const c = mat(L, "#a9a79f");
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={22} h={h} soft={0.8} />
      <Contact x={0} y={0} w={50} />
      <path d={`M -14,0 L -9,${-h} L 9,${-h} L 14,0 Z`} fill={c.mid} stroke={c.edge} strokeWidth={1.4} />
      <path d={L.dir > 0 ? `M 2,0 L 14,0 L 9,${-h} L 2,${-h} Z` : `M -2,0 L -14,0 L -9,${-h} L -2,${-h} Z`} fill={c.shade} opacity={0.8} />
      <path d={`M -12,-10 v -30 M 0,0 v -300`} stroke="#000" strokeOpacity={0.0} />
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M -13,${-60 - i * 78} h 26`} stroke={c.deep} strokeWidth={1.6} opacity={0.35} />)}
      <rect x={-70} y={-h + 36} width={140} height={11} fill="#5a4a3a" stroke="#2a1f16" strokeWidth={1.4} />
      <rect x={-52} y={-h + 120} width={104} height={9} fill="#5a4a3a" stroke="#2a1f16" strokeWidth={1.4} />
      {[-60, -24, 24, 60].map((dx) => <g key={dx}><rect x={dx - 3} y={-h + 18} width={6} height={18} fill="#e8e4d8" stroke="#8a8478" strokeWidth={1} /><ellipse cx={dx} cy={-h + 24} rx={6} ry={3} fill="#fff" opacity={0.4} /></g>)}
      {transformer && (
        <g transform={`translate(0,${-h + 230})`}>
          <rect x={-36} y={0} width={72} height={86} rx={8} fill={mat(L, "#6a7076").mid} stroke="#2a2d30" strokeWidth={2} />
          <rect x={-36} y={0} width={30} height={86} rx={8} fill="#fff" opacity={L.dir > 0 ? 0.12 : 0.02} />
          {[-20, 0, 20].map((dx) => <rect key={dx} x={dx - 4} y={-18} width={8} height={18} fill="#e8e4d8" stroke="#8a8478" strokeWidth={1} />)}
          <rect x={-22} y={30} width={44} height={20} fill="#f1c93b" /><path d="M 2,32 l -8,10 h 8 l -4,8" stroke="#222" strokeWidth={2} fill="none" />
        </g>
      )}
      {poster && <Poster x={-12} y={-420} w={24} h={46} kind="ad" seed={seed} />}
    </g>
  );
};

/** ঝুলে পড়া তার */
export const WireSpan: React.FC<{ x1: number; y1: number; x2: number; y2: number; sag?: number; n?: number; w?: number; f?: number }> = ({ x1, y1, x2, y2, sag = 40, n = 3, w = 2.4, f = 0 }) => {
  const L = useLight();
  const col = L.night ? "#0a0d18" : "#1d1f24";
  return (
    <g fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" opacity={0.92}>
      {Array.from({ length: n }).map((_, i) => {
        const o = (i - (n - 1) / 2) * 11;
        const sw = Math.sin(f / 40 + i) * 1.2;
        return <path key={i} d={`M ${x1},${y1 + o} Q ${(x1 + x2) / 2},${(y1 + y2) / 2 + o + sag + sw} ${x2},${y2 + o}`} />;
      })}
    </g>
  );
};

/** শহরের খুঁটিতে পেঁচিয়ে থাকা তারের জট */
export const WireTangle: React.FC<{ x: number; y: number; w?: number; n?: number; seed?: number }> = ({ x, y, w = 170, n = 16, seed = 1 }) => {
  const L = useLight();
  return (
    <g fill="none" stroke={L.night ? "#080a12" : "#25272c"} strokeLinecap="round">
      {Array.from({ length: n }).map((_, i) => {
        const a = frand("wt" + seed, i);
        const b = frand("wu" + seed, i);
        const x1 = x - w / 2 + a * w * 0.3;
        const x2 = x + w / 2 - b * w * 0.3;
        const y1 = y + (frand("wv" + seed, i) - 0.5) * 36;
        return <path key={i} d={`M ${x1 - 140},${y1 + 20} C ${x1},${y1 - 40 + a * 60} ${x2},${y1 + 60 - b * 70} ${x2 + 140},${y1 + 10 + b * 20}`} strokeWidth={1.4 + (i % 3) * 0.7} opacity={0.88} />;
      })}
      <ellipse cx={x} cy={y} rx={w * 0.2} ry={22} stroke="#25272c" strokeWidth={3} opacity={0.8} />
      <path d={`M ${x - 40},${y - 10} q 30,-26 80,0 M ${x - 46},${y + 6} q 40,-20 92,2`} strokeWidth={3} opacity={0.7} />
    </g>
  );
};

// ═════════ পোস্টার ও দেয়াল-লিখন ═════════
export type PosterKind = "vote" | "cinema" | "coaching" | "ad" | "torn" | "mela";
export const Poster: React.FC<{ x: number; y: number; w: number; h: number; kind?: PosterKind; seed?: number; rot?: number }> = ({ x, y, w, h, kind = "vote", seed = 1, rot = 0 }) => {
  const L = useLight();
  const cols: Record<PosterKind, [string, string]> = { vote: ["#f6f1e2", "#1f7a4a"], cinema: ["#f0c64a", "#a8203a"], coaching: ["#bfe0f4", "#1f4f8f"], ad: ["#f4d6a8", "#c8402a"], torn: ["#eadfc4", "#6a5a3a"], mela: ["#f7d6e0", "#8a2a6a"] };
  const [bg, fg] = cols[kind];
  const m = mat(L, bg);
  const symbols = ["ঘুড়ি", "আনারস", "কলস", "মাছ", "ফুটবল"];
  const sym = symbols[seed % symbols.length];
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <rect x={2} y={2} width={w} height={h} fill="#000" opacity={0.15} />
      <rect width={w} height={h} fill={m.mid} stroke={m.edge} strokeWidth={1.2} />
      {kind === "vote" && (
        <g>
          <rect x={w * 0.06} y={h * 0.05} width={w * 0.88} height={h * 0.14} fill={fg} />
          <text x={w / 2} y={h * 0.155} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={Math.max(10, w * 0.17)} fill="#fff">ভোট দিন</text>
          <circle cx={w / 2} cy={h * 0.4} r={w * 0.2} fill="#d8bda0" stroke="#4a3a2a" strokeWidth={1.2} />
          <path d={`M ${w * 0.25},${h * 0.62} q ${w * 0.25},${-h * 0.14} ${w * 0.5},0 v ${h * 0.1} h ${-w * 0.5} Z`} fill={fg} opacity={0.8} />
          <text x={w / 2} y={h * 0.84} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={Math.max(9, w * 0.14)} fill={fg}>প্রতীক: {sym}</text>
          <path d={`M ${w * 0.1},${h * 0.92} h ${w * 0.8}`} stroke={fg} strokeWidth={2} />
        </g>
      )}
      {kind === "cinema" && (
        <g>
          <rect x={w * 0.08} y={h * 0.08} width={w * 0.84} height={h * 0.5} fill="#7a1a2a" />
          <circle cx={w * 0.38} cy={h * 0.32} r={w * 0.14} fill="#e8b890" /><circle cx={w * 0.64} cy={h * 0.34} r={w * 0.12} fill="#d8a078" />
          <text x={w / 2} y={h * 0.74} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={Math.max(12, w * 0.19)} fill={fg}>মায়ের মমতা</text>
          <text x={w / 2} y={h * 0.88} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={Math.max(8, w * 0.1)} fill="#333">আসছে ঈদে সিনেমা হলে</text>
        </g>
      )}
      {kind === "coaching" && (
        <g>
          <text x={w / 2} y={h * 0.2} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={Math.max(10, w * 0.14)} fill={fg}>ভর্তি চলছে!</text>
          <text x={w / 2} y={h * 0.4} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={Math.max(9, w * 0.11)} fill="#333">এসএসসি · এইচএসসি</text>
          <text x={w / 2} y={h * 0.56} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={Math.max(9, w * 0.11)} fill="#333">ইংলিশ · গণিত</text>
          <rect x={w * 0.14} y={h * 0.66} width={w * 0.72} height={h * 0.18} fill={fg} /><text x={w / 2} y={h * 0.79} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={Math.max(9, w * 0.1)} fill="#fff">০১৭XXXXXXXX</text>
        </g>
      )}
      {(kind === "ad" || kind === "mela") && (
        <g>
          <text x={w / 2} y={h * 0.4} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={Math.max(9, w * 0.2)} fill={fg}>{kind === "mela" ? "বৈশাখী মেলা" : "সেরা অফার"}</text>
          <path d={`M ${w * 0.1},${h * 0.5} h ${w * 0.8} M ${w * 0.1},${h * 0.6} h ${w * 0.6}`} stroke={fg} strokeWidth={2} opacity={0.6} />
        </g>
      )}
      {kind === "torn" && <path d={`M 0,${h * 0.4} l ${w * 0.2},-8 l ${w * 0.2},12 l ${w * 0.2},-10 l ${w * 0.2},10 l ${w * 0.2},-6 V ${h} H 0 Z`} fill="#000" opacity={0.0} />}
      {/* ছেঁড়া কোণ, আঠার দাগ, বৃষ্টির ছাপ */}
      <path d={`M ${w},${h * 0.7} l -${w * 0.22},8 l ${w * 0.1},${h * 0.3} h ${w * 0.12} Z`} fill={L.night ? "#10162a" : "#c9b89a"} opacity={0.5} />
      <rect width={w} height={h} fill={pat(L, "stain")} opacity={0.5} />
    </g>
  );
};

export const WallWriting: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; rot?: number }> = ({ x, y, text, size = 40, color = "#26437a", rot = 0 }) => (
  <text x={x} y={y} transform={`rotate(${rot} ${x} ${y})`} fontFamily={FONT} fontWeight={700} fontSize={size} fill={color} opacity={0.78} stroke={color} strokeWidth={0.6}>{text}</text>
);

/** উৎসবের কাগজের রঙিন পতাকা (দড়িতে) */
export const Festoon: React.FC<{ x1: number; y1: number; x2: number; y2: number; sag?: number; f: number }> = ({ x1, y1, x2, y2, sag = 40, f }) => {
  const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 30);
  const cols = ["#d9503f", "#e3a83b", "#3b9a6a", "#3b6ea5", "#c0508a", "#f0ede0"];
  return (
    <g>
      <path d={`M ${x1},${y1} Q ${(x1 + x2) / 2},${(y1 + y2) / 2 + sag} ${x2},${y2}`} stroke="#3a3228" strokeWidth={2} fill="none" />
      {Array.from({ length: n }).map((_, i) => {
        const t = (i + 0.5) / n;
        const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
        const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag) + t * t * y2;
        return <path key={i} d={`M ${px - 9},${py} L ${px + 9},${py} L ${px},${py + 26} Z`} fill={cols[i % 6]} opacity={0.95} transform={`rotate(${Math.sin(f / 12 + i) * 6} ${px} ${py})`} />;
      })}
    </g>
  );
};

// ═════════ রাস্তা – ভাঙাচোরা, গর্ত, কাদা, ময়লা ═════════
export const BrokenRoad: React.FC<{ x: number; y: number; w: number; h: number; f: number; seed?: number; potholes?: number }> = ({ x, y, w, h, f, seed = 1, potholes = 4 }) => {
  const L = useLight();
  const m = mat(L, "#6c6f75");
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={m.mid} />
      <rect x={x} y={y} width={w} height={h} fill={pat(L, "road")} />
      <rect x={x} y={y} width={w} height={h} fill={pat(L, "stain")} opacity={0.35} />
      {/* ছেঁড়া পিচ, ইট-খোয়া বেরিয়ে থাকা, মেরামতের তালি */}
      {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M ${x + frand("rc" + seed, i) * w},${y + 6} q ${(frand("rd" + seed, i) - 0.5) * 80},${h * 0.4} ${(frand("re" + seed, i) - 0.5) * 120},${h * 0.9}`} stroke="#14161a" strokeOpacity={0.45} strokeWidth={2.2} fill="none" />)}
      {Array.from({ length: 3 }).map((_, i) => <path key={i} d={`M ${x + 100 + i * w * 0.3},${y + h * 0.4} l 90,-4 l 8,26 l -88,6 Z`} fill={mat(L, "#4e5157").mid} opacity={0.9} />)}
      {Array.from({ length: potholes }).map((_, i) => {
        const px = x + 160 + (i / potholes) * (w - 300) + frand("ph" + seed, i) * 60;
        const py = y + h * (0.35 + frand("pq" + seed, i) * 0.4);
        const r = 44 + frand("pr" + seed, i) * 40;
        return (
          <g key={i}>
            <ellipse cx={px} cy={py} rx={r + 7} ry={r * 0.22 + 4} fill="#2a2a2c" opacity={0.5} />
            <ellipse cx={px} cy={py} rx={r} ry={r * 0.2} fill="#4a3f33" />
            <ellipse cx={px} cy={py + 2} rx={r * 0.85} ry={r * 0.14} fill={mix(L.sky[1], "#6e5a46", 0.4)} opacity={L.wet > 0 ? 0.95 : 0.5} />
            <ellipse cx={px - r * 0.2} cy={py} rx={r * 0.3} ry={r * 0.04} fill="#fff" opacity={0.35} />
          </g>
        );
      })}
      {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={x + frand("rk" + seed, i) * w} cy={y + 4 + frand("rl" + seed, i) * h} r={2 + frand("rm" + seed, i) * 3} fill={mat(L, "#8a6a52").mid} opacity={0.8} />)}
      <rect x={x} y={y} width={w} height={6} fill="#000" opacity={0.2} />
      {f < 0 && null}
    </g>
  );
};

export const Garbage: React.FC<{ x: number; y: number; s?: number; seed?: number }> = ({ x, y, s = 1, seed = 1 }) => {
  const L = useLight();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={90} ry={12} fill="#000" opacity={0.2} />
      <path d="M -80,0 Q -70,-40 -30,-48 Q 0,-70 40,-46 Q 82,-36 86,0 Z" fill={mat(L, "#6a5f4c").mid} />
      {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={-70 + frand("gb" + seed, i) * 140} y={-50 + frand("gc" + seed, i) * 46} width={8 + frand("gd" + seed, i) * 14} height={6 + frand("ge" + seed, i) * 9} rx={2} fill={["#e8e4d8", "#d9503f", "#3b6ea5", "#e3a83b", "#4f8a4a", "#1c1c20"][i % 6]} opacity={0.9} transform={`rotate(${frand("gf" + seed, i) * 90 - 45} ${-70 + frand("gb" + seed, i) * 140} ${-40})`} />)}
      <path d="M 30,-40 q 26,-26 14,-52 q -20,12 -14,52" fill="#e8e4d8" opacity={0.7} />
    </g>
  );
};

// ═════════ প্রাণী ও পাখি ═════════
export const Cow: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; s?: number; coat?: "brown" | "white" | "black" | "spot"; graze?: boolean; walk?: boolean }> = ({ x, y, f, dir = 1, s = 1, coat = "brown", graze = true, walk = false }) => {
  const L = useLight();
  const base = coat === "white" ? "#ece4d4" : coat === "black" ? "#4a3e3a" : coat === "spot" ? "#e8dcc8" : "#b98a58";
  const m = mat(L, base);
  const hoof = "#2a2220";
  const sw = (ph: number) => (walk ? Math.sin(f * 0.22 + ph) * 22 : 0);
  const head = graze ? 1 : 0;
  const bob = graze ? Math.max(0, Math.sin(f / 70)) * 16 : 0;
  const leg = (lx: number, ph: number, back = false) => (
    <g>
      <path d={`M ${lx - 15},-96 L ${lx - 11 + sw(ph) * 0.4},-14 h 22 L ${lx + 15},-96 Z`} fill={back ? m.shade : m.mid} stroke={m.edge} strokeWidth={1.6} transform={`rotate(${sw(ph) * 0.5} ${lx} -96)`} />
      <path d={`M ${lx - 11 + sw(ph) * 0.4},-14 h 22 v 14 h -24 Z`} fill={hoof} transform={`rotate(${sw(ph) * 0.5} ${lx} -96)`} />
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <g transform={`scale(${dir},1)`}><CastShadow x={0} y={0} w={300} h={220} roundTop soft={1} /></g>
      <Contact x={0} y={0} w={300} o={0.4} />
      {leg(-100, 0, true)}
      {leg(78, 1.5, true)}
      {/* পেছনের লেজ */}
      <path d={`M -150,-150 Q ${-184 + Math.sin(f / 9) * 10},-110 ${-170 + Math.sin(f / 9) * 14},-48`} stroke={m.deep} strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={-170 + Math.sin(f / 9) * 14} cy={-40} rx={9} ry={18} fill={m.deep} />
      {/* শরীর */}
      <path d="M -152,-130 C -158,-196 -70,-204 -20,-192 C 30,-204 90,-206 130,-176 C 160,-160 164,-110 140,-90 C 100,-78 40,-72 -20,-76 C -80,-72 -140,-76 -152,-130 Z" fill={m.mid} stroke={m.edge} strokeWidth={2.2} />
      <path d="M -150,-120 C -150,-90 -90,-72 -20,-76 C 40,-72 100,-78 140,-90 C 150,-100 156,-110 150,-124 C 120,-100 40,-100 -20,-100 C -90,-100 -140,-106 -150,-120 Z" fill={m.shade} opacity={0.7} />
      {coat === "spot" && <g fill="#6a4a38" opacity={0.9}><ellipse cx={-60} cy={-150} rx={36} ry={26} /><ellipse cx={30} cy={-130} rx={28} ry={20} /><ellipse cx={100} cy={-170} rx={20} ry={14} /></g>}
      <ellipse cx={70} cy={-200} rx={36} ry={16} fill={m.top} opacity={0.5} />
      {leg(-60, 3)}
      {leg(118, 4.5)}
      {/* গলকম্বল, মাথা */}
      <g transform={`translate(138,-150) rotate(${12 + head * (bob * 1.6)} 0 0)`}>
        <path d="M 0,-26 C 40,-20 70,10 78,56 L 38,64 C 28,30 12,12 -14,10 Z" fill={m.mid} stroke={m.edge} strokeWidth={2} />
        <path d="M 14,10 q 34,10 50,50" stroke={m.deep} strokeWidth={4} fill="none" opacity={0.5} />
        <g transform={`translate(${58},${50 + bob * 0.8}) rotate(${graze ? 24 : 6})`}>
          <path d="M -30,-34 C 4,-52 40,-40 46,-6 C 50,20 44,38 24,42 L -22,38 C -42,28 -44,-14 -30,-34 Z" fill={m.lit} stroke={m.edge} strokeWidth={2.2} />
          <ellipse cx={34} cy={30} rx={18} ry={14} fill={mat(L, "#d9a89a").mid} stroke={m.edge} strokeWidth={1.8} />
          <circle cx={36} cy={28} r={3} fill="#2a1a1a" /><circle cx={28} cy={36} r={2.6} fill="#2a1a1a" />
          <circle cx={4} cy={-10} r={6.5} fill="#1b1612" /><circle cx={5.5} cy={-11.5} r={2} fill="#fff" />
          <path d="M -14,-36 q -26,-18 -10,-44 q 6,18 22,28" fill="#e8e0cc" stroke="#6a5a3a" strokeWidth={1.6} />
          <ellipse cx={-26} cy={-28} rx={22} ry={11} fill={m.shade} stroke={m.edge} strokeWidth={1.6} transform="rotate(-28 -26 -28)" />
        </g>
      </g>
      <path d="M -150,-170 q 10,-24 30,-20" stroke={m.deep} strokeWidth={0} />
    </g>
  );
};

export const Dog: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; s?: number; color?: string; sit?: boolean }> = ({ x, y, f, dir = 1, s = 1, color = "#c9a060", sit }) => {
  const L = useLight();
  const m = mat(L, color);
  const wag = Math.sin(f * 0.7) * 16;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <ellipse cx={0} cy={0} rx={70} ry={8} fill="#000" opacity={0.22} />
      {sit ? (
        <g>
          <path d="M -50,0 Q -56,-50 -20,-66 L 26,-100 L 44,-40 L 40,0 Z" fill={m.mid} stroke={m.edge} strokeWidth={2} />
          <path d={`M -50,-6 q -30,${wag * 0.2},-34,-24`} stroke={m.mid} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {[-34, -22, 40, 52].map((lx, i) => <rect key={i} x={lx - 6} y={-44} width={11} height={44} rx={5} fill={i % 2 ? m.mid : m.shade} stroke={m.edge} strokeWidth={1.6} />)}
          <path d={`M -60,-60 q -26,${-8 + wag * 0.3},-34,${-28 + wag * 0.4}`} stroke={m.mid} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M -62,-48 C -64,-88 40,-96 60,-66 C 64,-48 50,-34 20,-36 L -40,-34 C -56,-34 -62,-40 -62,-48 Z" fill={m.mid} stroke={m.edge} strokeWidth={2.2} />
          <ellipse cx={-6} cy={-74} rx={34} ry={10} fill={m.top} opacity={0.5} />
        </g>
      )}
      <g transform={sit ? "translate(36,-104)" : "translate(66,-78)"}>
        <path d="M -16,-16 C 4,-30 28,-18 36,0 L 44,8 L 34,18 L 6,18 C -14,14 -22,-6 -16,-16 Z" fill={m.lit} stroke={m.edge} strokeWidth={2} />
        <path d="M -12,-18 l -8,22 l 14,-4 Z" fill={m.deep} stroke={m.edge} strokeWidth={1.4} />
        <circle cx={14} cy={-6} r={3.4} fill="#1a1412" /><circle cx={42} cy={6} r={4.2} fill="#1a1412" />
      </g>
    </g>
  );
};

export const Duck: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; s?: number; swim?: boolean; ph?: number; color?: string }> = ({ x, y, f, dir = 1, s = 1, swim = true, ph = 0, color = "#f4efe2" }) => {
  const L = useLight();
  const m = mat(L, color);
  const b = swim ? Math.sin(f / 16 + ph) * 1.6 : 0;
  return (
    <g transform={`translate(${x},${y + b}) scale(${dir * s},${s})`}>
      {swim && <ellipse cx={0} cy={4} rx={40} ry={6} fill="#fff" opacity={0.35} />}
      <path d="M -34,-4 C -40,-26 -8,-34 16,-26 C 30,-22 36,-10 30,-2 C 10,6 -18,6 -34,-4 Z" fill={m.mid} stroke={m.edge} strokeWidth={1.4} />
      <path d="M -30,-6 C -20,2 10,4 28,-4 C 10,-8 -16,-8 -30,-6 Z" fill={m.shade} opacity={0.6} />
      <path d="M -34,-10 l -12,-8 l 6,10 Z" fill={m.mid} stroke={m.edge} strokeWidth={1.2} />
      <path d="M 14,-26 q 4,-22 14,-24" stroke={m.mid} strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle cx={30} cy={-50} r={9} fill={m.lit} stroke={m.edge} strokeWidth={1.2} />
      <path d="M 37,-50 q 12,1 16,5 q -10,3 -16,-2 Z" fill="#f0a22a" stroke="#8a5a10" strokeWidth={1} />
      <circle cx={32} cy={-52} r={1.8} fill="#111" />
      {!swim && <g stroke="#e0902a" strokeWidth={3.4}><path d="M -4,2 v 14 M 10,2 v 14" /></g>}
    </g>
  );
};

export const Kingfisher: React.FC<{ x: number; y: number; f: number; s?: number; dir?: 1 | -1 }> = ({ x, y, f, s = 1, dir = 1 }) => {
  const L = useLight();
  const dive = (f % 260) > 236 ? Math.sin(((f % 260) - 236) / 24 * Math.PI) : 0;
  const hb = Math.sin(f / 30) * 1.6;
  return (
    <g transform={`translate(${x},${y - dive * 60}) scale(${dir * s},${s}) rotate(${dive * 40})`}>
      <path d="M -10,0 q -6,-20 6,-34 q 18,-12 34,-2 q 4,16 -8,30 Z" fill={mat(L, "#1fa3c9").mid} stroke="#0e5a74" strokeWidth={1.4} />
      <path d="M -6,-6 q 0,-14 10,-24" stroke="#4fe0e8" strokeWidth={3} fill="none" opacity={0.8} />
      <path d="M 10,-4 q 14,0 26,-10 q 2,16 -10,24 q -12,2 -16,-14 Z" fill={mat(L, "#e8872a").mid} stroke="#8a4a10" strokeWidth={1.2} />
      <path d="M 22,-36 q 10,-14 22,-4 q 6,10 -4,18 q -12,2 -18,-14 Z" fill={mat(L, "#1fa3c9").mid} stroke="#0e5a74" strokeWidth={1.2} transform={`translate(0,${hb})`} />
      <path d="M 40,-28 l 30,2 l -30,6 Z" fill="#2a1a12" transform={`translate(0,${hb})`} />
      <circle cx={34} cy={-30 + hb} r={2.6} fill="#111" /><circle cx={35} cy={-31 + hb} r={0.9} fill="#fff" />
      <path d="M 24,-20 q 6,6 10,0" fill="#fff" stroke="none" />
      <path d="M 2,0 v 8 M 10,0 v 8" stroke="#d9503f" strokeWidth={2} />
    </g>
  );
};

export const Doyel: React.FC<{ x: number; y: number; f: number; s?: number; dir?: 1 | -1; ph?: number }> = ({ x, y, f, s = 1, dir = 1, ph = 0 }) => {
  const flick = Math.max(0, Math.sin(f / 22 + ph)) * 12;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <path d={`M -10,-12 q -30,${-20 - flick},-52,${-34 - flick}`} stroke="#15151a" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M -14,-12 C -20,-40 20,-48 30,-26 C 30,-8 10,2 -8,0 Z" fill="#17171c" stroke="#000" strokeWidth={1.2} />
      <path d="M 4,-26 C 20,-30 30,-20 24,-6 C 14,0 0,-2 -2,-12 Z" fill="#f6f6f2" />
      <circle cx={24} cy={-40} r={13} fill="#17171c" />
      <path d="M 34,-40 l 14,3 l -14,5 Z" fill="#26262a" />
      <circle cx={28} cy={-43} r={2} fill="#fff" />
      <path d="M 0,0 v 10 M 8,0 v 10" stroke="#3a3a40" strokeWidth={2.4} />
    </g>
  );
};

export const Egret: React.FC<{ x: number; y: number; f: number; s?: number; dir?: 1 | -1; ph?: number }> = ({ x, y, f, s = 1, dir = 1, ph = 0 }) => {
  const dip = Math.max(0, Math.sin(f / 80 + ph)) * 26;
  return (
    <g transform={`translate(${x},${y}) scale(${dir * s},${s})`}>
      <path d="M 0,0 V -66 M 14,0 V -66" stroke="#4a4a40" strokeWidth={3.4} />
      <path d="M -26,-68 C -30,-96 20,-104 38,-82 C 40,-70 24,-62 -8,-64 Z" fill="#fafaf4" stroke="#bcbcb0" strokeWidth={1.2} />
      <path d={`M 28,-90 C 40,-122 ${44 + dip * 0.6},${-140 + dip} ${52 + dip},${-150 + dip * 1.6}`} stroke="#fafaf4" strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={52 + dip} cy={-152 + dip * 1.6} r={7} fill="#fafaf4" />
      <path d={`M ${58 + dip},${-152 + dip * 1.6} l 26,${6 + dip * 0.3} l -26,-1 Z`} fill="#f0b82a" />
      <circle cx={54 + dip} cy={-154 + dip * 1.6} r={1.5} fill="#111" />
    </g>
  );
};

// ═════════ হারিকেন / কুপি / বাল্ব ═════════
export const Hurricane: React.FC<{ x: number; y: number; f: number; s?: number; on?: boolean }> = ({ x, y, f, s = 1, on = true }) => {
  const k = 1 + Math.sin(f * 0.8) * 0.04 + Math.sin(f * 1.9) * 0.03;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {on && <Glow x={0} y={-30} r={170} f={f} flicker={0.35} />}
      <rect x={-16} y={-4} width={32} height={10} rx={3} fill="#3a3a3e" />
      <path d="M -13,-4 Q -17,-36 -9,-58 L 9,-58 Q 17,-36 13,-4 Z" fill="#fff6d0" fillOpacity={on ? 0.45 : 0.18} stroke="#6a6a70" strokeWidth={2} />
      {on && <path d={`M 0,-8 q ${-3 * k},-14 0,-${22 * k} q ${3 * k},${10 * k} 0,${22 * k}`} fill="#ffd36a" stroke="#ff9a3a" strokeWidth={1.4} />}
      <path d="M -9,-58 L -7,-70 H 7 L 9,-58" fill="#4a4a50" stroke="#2a2a2e" strokeWidth={1.4} />
      <path d="M -12,-70 q 12,-22 24,0" stroke="#3a3a3e" strokeWidth={3} fill="none" />
      <circle cx={0} cy={-3} r={5} fill="none" stroke="#555" strokeWidth={0} />
    </g>
  );
};

export const BulbHang: React.FC<{ x: number; y: number; len?: number; f: number; color?: string }> = ({ x, y, len = 120, f, color = "#fff2b8" }) => {
  const L = useLight();
  const on = L.lamp > 0.2 || L.interior;
  return (
    <g>
      <path d={`M ${x},${y} v ${len}`} stroke="#222" strokeWidth={2.6} />
      <rect x={x - 6} y={y + len} width={12} height={10} fill="#3a3a3e" />
      <ellipse cx={x} cy={y + len + 22} rx={11} ry={14} fill={on ? color : "#e8e8e0"} stroke="#6a6a60" strokeWidth={1.4} />
      {on && <Glow x={x} y={y + len + 22} r={150} f={f} flicker={0.06} />}
    </g>
  );
};

// ═════════ ঘরের ভেতরের জিনিস ═════════
export const CotNet: React.FC<{ x: number; y: number; w?: number; f: number; net?: boolean; seatH?: number }> = ({ x, y, w = 480, f, net = true, seatH = 128 }) => {
  const L = useLight();
  const wd = mat(L, "#8a5a38");
  const matt = mat(L, "#e9dfcf");
  const sheet = mat(L, "#d8c7a8");
  return (
    <g>
      <CastShadow x={x + w / 2} y={y} w={w} h={160} soft={0.8} />
      {/* খাটের পায়া */}
      {[x + 14, x + w - 34].map((px) => <rect key={px} x={px} y={y - seatH + 20} width={20} height={seatH - 20} fill={wd.mid} stroke={wd.edge} strokeWidth={2} />)}
      <rect x={x} y={y - seatH - 20} width={w} height={34} rx={6} fill={wd.mid} stroke={wd.edge} strokeWidth={2.4} />
      <rect x={x} y={y - seatH - 20} width={w} height={34} rx={6} fill={pat(L, "plank")} opacity={0.8} />
      {/* তোশক, কাঁথা, বালিশ */}
      <rect x={x + 6} y={y - seatH - 52} width={w - 12} height={36} rx={10} fill={matt.mid} stroke={matt.edge} strokeWidth={1.8} />
      <path d={`M ${x + 70},${y - seatH - 52} h ${w - 150} v 34 h -${w - 150} Z`} fill={sheet.mid} opacity={0.0} />
      <g>
        <rect x={x + w * 0.3} y={y - seatH - 48} width={w * 0.66} height={28} rx={9} fill={mat(L, "#b86a7a").mid} stroke={mat(L, "#b86a7a").edge} strokeWidth={1.6} />
        {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${x + w * 0.31 + i * (w * 0.065)},${y - seatH - 44} l 6,20`} stroke="#fff" strokeOpacity={0.45} strokeWidth={2} />)}
        <path d={`M ${x + w * 0.3},${y - seatH - 34} q ${w * 0.33},10 ${w * 0.66},0`} stroke="#f6e2a8" strokeWidth={2.4} fill="none" strokeDasharray="6 6" />
      </g>
      <ellipse cx={x + 52} cy={y - seatH - 60} rx={44} ry={16} fill={mat(L, "#f3eee4").top} stroke="#8a7e6a" strokeWidth={1.6} />
      {net && (
        <g opacity={0.5}>
          <path d={`M ${x - 10},${y - seatH - 20} L ${x - 14},${y - seatH - 330} L ${x + w + 14},${y - seatH - 330} L ${x + w + 10},${y - seatH - 20} Z`} fill="#fff" fillOpacity={0.18} stroke="#e8e4d8" strokeWidth={2} />
          <path d={`M ${x - 14},${y - seatH - 330} h ${w + 28}`} stroke="#c8c4b8" strokeWidth={3} />
          {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${x + (i * w) / 9},${y - seatH - 330} q 4,150 ${(i % 2 ? 6 : -6)},300`} stroke="#fff" strokeOpacity={0.25} strokeWidth={1} fill="none" />)}
        </g>
      )}
      {f < 0 && null}
    </g>
  );
};

export const Almirah: React.FC<{ x: number; y: number; w?: number; h?: number; color?: string }> = ({ x, y, w = 190, h = 400, color = "#7a5a3a" }) => {
  const L = useLight();
  const m = mat(L, color);
  return (
    <g>
      <CastShadow x={x + w / 2} y={y} w={w} h={h} soft={0.7} />
      <rect x={x} y={y - h} width={w} height={h} fill={m.mid} stroke={m.edge} strokeWidth={3} />
      <rect x={x} y={y - h} width={w} height={h} fill={pat(L, "plank")} opacity={0.5} />
      <rect x={x + 10} y={y - h + 14} width={w / 2 - 14} height={h - 70} fill={m.lit} stroke={m.edge} strokeWidth={2} />
      <rect x={x + w / 2 + 4} y={y - h + 14} width={w / 2 - 14} height={h - 70} fill={m.shade} stroke={m.edge} strokeWidth={2} />
      <rect x={x + w * 0.5 - 8} y={y - h * 0.5} width={5} height={36} rx={2} fill="#d8b24a" /><rect x={x + w * 0.5 + 3} y={y - h * 0.5} width={5} height={36} rx={2} fill="#d8b24a" />
      <rect x={x + 8} y={y - 40} width={w - 16} height={30} fill={m.deep} opacity={0.6} />
      <path d={`M ${x + 20},${y - h + 30} l 30,0 M ${x + 20},${y - h + 50} l 20,0`} stroke="#fff" strokeOpacity={0.2} strokeWidth={3} />
    </g>
  );
};

export const TinTrunk: React.FC<{ x: number; y: number; w?: number; color?: string }> = ({ x, y, w = 150, color = "#4f7a9a" }) => {
  const L = useLight();
  const m = mat(L, color);
  return (
    <g>
      <rect x={x} y={y - 80} width={w} height={80} rx={6} fill={m.mid} stroke={m.edge} strokeWidth={2.4} />
      <path d={`M ${x},${y - 80} q ${w / 2},-36 ${w},0`} fill={m.top} stroke={m.edge} strokeWidth={2.4} />
      <rect x={x + w * 0.45} y={y - 56} width={14} height={18} fill="#d8b24a" stroke="#6a5420" strokeWidth={1.4} />
      <path d={`M ${x + 14},${y - 70} h ${w - 28} M ${x + 14},${y - 12} h ${w - 28}`} stroke={m.deep} strokeWidth={3} />
      <path d={`M ${x + w * 0.2},${y - 50} q 10,-14 20,0 q -10,14 -20,0`} fill="#f6d27a" opacity={0.8} />
    </g>
  );
};

export const CeilingFan: React.FC<{ x: number; y: number; f: number; spin?: boolean; len?: number }> = ({ x, y, f, spin = true, len = 60 }) => {
  const a = spin ? f * 38 : 0;
  return (
    <g>
      <path d={`M ${x},${y} v ${len}`} stroke="#6a6a6e" strokeWidth={5} />
      <ellipse cx={x} cy={y + len + 6} rx={22} ry={8} fill="#888c90" stroke="#4a4e52" strokeWidth={1.6} />
      <g transform={`translate(${x},${y + len + 4})`}>
        {[0, 120, 240].map((d) => <g key={d} transform={`rotate(${a + d})`}>
          <ellipse cx={80} cy={0} rx={80} ry={3.4 + (spin ? 0 : 2)} fill="#c9ccc8" stroke="#6a6e6a" strokeWidth={1.2} opacity={spin ? 0.5 : 0.95} />
        </g>)}
      </g>
    </g>
  );
};

export const WallClock: React.FC<{ x: number; y: number; r?: number; f: number }> = ({ x, y, r = 34, f }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r + 5} fill="#4a3a2a" /><circle r={r} fill="#f6f2e4" stroke="#2a1f16" strokeWidth={1.6} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-r + 4} x2={0} y2={-r + (i % 3 ? 8 : 12)} stroke="#2a1f16" strokeWidth={i % 3 ? 1.4 : 2.4} transform={`rotate(${i * 30})`} />)}
    <line x2={0} y2={-r * 0.5} stroke="#2a1f16" strokeWidth={3.6} strokeLinecap="round" transform={`rotate(${f / 40 + 140})`} />
    <line x2={0} y2={-r * 0.78} stroke="#2a1f16" strokeWidth={2.4} strokeLinecap="round" transform={`rotate(${f / 4 + 20})`} />
    <line x2={0} y2={-r * 0.82} stroke="#c0392b" strokeWidth={1.2} transform={`rotate(${(f * 6) % 360})`} />
  </g>
);

export const Calendar: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <rect width={74} height={108} fill="#f6f1e2" stroke="#6a5a3a" strokeWidth={2} />
    <rect width={74} height={38} fill="#c8402a" />
    <text x={37} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill="#fff8e0">বৈশাখ</text>
    {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 7 }).map((__, c) => <rect key={r + "" + c} x={6 + c * 9.4} y={46 + r * 11} width={6} height={6} fill="#6a5a3a" opacity={0.6} />))}
    <circle cx={37} cy={-6} r={3} fill="#555" />
  </g>
);

export const ClayPot: React.FC<{ x: number; y: number; s?: number; kind?: "kolshi" | "hari" | "matka"; water?: boolean }> = ({ x, y, s = 1, kind = "kolshi" }) => {
  const L = useLight();
  const m = mat(L, "#b66a44");
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={38} ry={6} fill="#000" opacity={0.2} />
      {kind === "kolshi" ? (
        <g>
          <path d="M -14,-120 Q -16,-96 -44,-70 Q -56,-30 -22,-2 H 22 Q 56,-30 44,-70 Q 16,-96 14,-120 Z" fill={m.mid} stroke={m.edge} strokeWidth={2} />
          <path d="M -14,-120 Q -16,-96 -44,-70 Q -56,-30 -22,-2 H -4 Q -34,-34 -26,-72 Q -6,-96 -6,-120 Z" fill={m.top} opacity={L.dir > 0 ? 0.5 : 0.1} />
          <ellipse cx={0} cy={-120} rx={19} ry={6} fill={m.deep} stroke={m.edge} strokeWidth={1.6} />
          <path d="M -40,-60 q 40,14 80,0" stroke={m.deep} strokeWidth={2} fill="none" opacity={0.6} />
        </g>
      ) : (
        <g>
          <path d="M -30,-70 Q -52,-34 -24,-2 H 24 Q 52,-34 30,-70 Z" fill={m.mid} stroke={m.edge} strokeWidth={2} />
          <ellipse cx={0} cy={-70} rx={30} ry={7} fill={m.deep} stroke={m.edge} strokeWidth={1.6} />
          <path d="M -44,-40 q 44,12 88,0" stroke={m.deep} strokeWidth={2} fill="none" opacity={0.6} />
        </g>
      )}
    </g>
  );
};

export const Pidi: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 84 }) => {
  const L = useLight();
  const m = mat(L, "#a47a48");
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w * 0.58} ry={7} fill="#000" opacity={0.2} />
      <rect x={x - w * 0.5} y={y - 44} width={w} height={14} rx={5} fill={m.top} stroke={m.edge} strokeWidth={2} />
      <rect x={x - w * 0.42} y={y - 30} width={10} height={30} fill={m.mid} stroke={m.edge} strokeWidth={1.6} />
      <rect x={x + w * 0.32} y={y - 30} width={10} height={30} fill={m.shade} stroke={m.edge} strokeWidth={1.6} />
      <path d={`M ${x - w * 0.4},${y - 38} h ${w * 0.8}`} stroke={m.deep} strokeWidth={1.4} opacity={0.5} />
    </g>
  );
};

// ═════════ বাজারের পণ্য ═════════
export const FishTray: React.FC<{ x: number; y: number; w?: number; kind?: "ilish" | "rui" | "small" | "koi"; f: number; seed?: number }> = ({ x, y, w = 190, kind = "ilish", f, seed = 1 }) => {
  const L = useLight();
  const tray = mat(L, "#b8bfc2");
  const n = kind === "small" ? 22 : kind === "koi" ? 9 : 5;
  const col = kind === "ilish" ? "#cfd8e0" : kind === "rui" ? "#a8a89a" : kind === "koi" ? "#8a6a4a" : "#c9b88a";
  return (
    <g>
      <ellipse cx={x + w / 2} cy={y + 2} rx={w * 0.58} ry={12} fill="#000" opacity={0.2} />
      <path d={`M ${x},${y - 18} h ${w} l -10,18 h -${w - 20} Z`} fill={tray.mid} stroke={tray.edge} strokeWidth={2} />
      <path d={`M ${x + 6},${y - 18} h ${w - 12}`} stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
      {/* বরফের কুচি */}
      {Array.from({ length: 14 }).map((_, i) => <rect key={"i" + i} x={x + 8 + frand("ic" + seed, i) * (w - 24)} y={y - 24 + frand("id" + seed, i) * 10} width={9} height={7} rx={2} fill="#eaf6fb" opacity={0.85} />)}
      {Array.from({ length: n }).map((_, i) => {
        const fx = x + 14 + (i / n) * (w - 50) + (kind === "small" ? 0 : 6);
        const fl = kind === "small" ? 22 : kind === "koi" ? 34 : 52;
        const rot = (frand("fr" + seed, i) - 0.5) * 30 + (kind === "small" ? (i % 2) * 50 - 25 : -8);
        return (
          <g key={i} transform={`translate(${fx},${y - 28 + (i % 2) * 4}) rotate(${rot})`}>
            <path d={`M 0,0 C ${fl * 0.3},${-fl * 0.28} ${fl * 0.8},${-fl * 0.2} ${fl},0 C ${fl * 0.8},${fl * 0.2} ${fl * 0.3},${fl * 0.28} 0,0 Z`} fill={col} stroke="#4a5a62" strokeWidth={1.1} />
            <path d={`M ${fl},0 l ${fl * 0.25},-${fl * 0.2} v ${fl * 0.4} Z`} fill={col} stroke="#4a5a62" strokeWidth={1} />
            <path d={`M ${fl * 0.2},${-fl * 0.12} q ${fl * 0.3},${-fl * 0.06} ${fl * 0.6},0`} stroke="#fff" strokeOpacity={0.5} strokeWidth={2} fill="none" />
            <circle cx={fl * 0.14} cy={-fl * 0.03} r={2} fill="#111" />
          </g>
        );
      })}
      {f < 0 && null}
    </g>
  );
};

export const VegHeap: React.FC<{ x: number; y: number; w?: number; kind: "tomato" | "potato" | "chili" | "eggplant" | "greens" | "pumpkin" | "onion" | "banana" | "lemon" | "cauli"; seed?: number }> = ({ x, y, w = 130, kind, seed = 1 }) => {
  const L = useLight();
  const colors: Record<string, string[]> = { tomato: ["#e0442f", "#c8341f"], potato: ["#c9a46e", "#b38f58"], chili: ["#3f9a3a", "#d9382a"], eggplant: ["#5a2a6a", "#3f1a52"], greens: ["#4fa045", "#6bbd55"], pumpkin: ["#e8932a", "#d27a1a"], onion: ["#b44a5a", "#c8647a"], banana: ["#f0cd46", "#d4b030"], lemon: ["#b8d640", "#9ab82a"], cauli: ["#f2efdf", "#d4d9c0"] };
  const cs = colors[kind];
  const n = Math.round(w / 12);
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w * 0.58} ry={9} fill="#000" opacity={0.18} />
      {Array.from({ length: n * 3 }).map((_, i) => {
        const row = Math.floor(i / n);
        const px = x - w / 2 + (i % n) * (w / n) + row * 5 + (frand("vh" + seed, i) - 0.5) * 6;
        const py = y - 8 - row * 14 * (1 - Math.abs((i % n) - n / 2) / n * 0.8) - (frand("vi" + seed, i)) * 5;
        const c = mat(L, cs[i % 2]);
        if (kind === "chili") return <path key={i} d={`M ${px},${py} q 8,10 2,28`} stroke={c.mid} strokeWidth={5} fill="none" strokeLinecap="round" />;
        if (kind === "banana") return <path key={i} d={`M ${px - 12},${py} q 14,14 28,-2`} stroke={c.mid} strokeWidth={8} fill="none" strokeLinecap="round" />;
        if (kind === "greens") return <path key={i} d={`M ${px},${py + 6} q -12,-20 4,-26 q 14,8 -4,26`} fill={c.mid} stroke={c.edge} strokeWidth={0.8} />;
        const r = kind === "pumpkin" ? 15 : kind === "cauli" ? 13 : kind === "eggplant" ? 10 : 8;
        return <g key={i}><ellipse cx={px} cy={py} rx={kind === "eggplant" ? 8 : r} ry={kind === "eggplant" ? 14 : r * 0.88} fill={c.mid} stroke={c.edge} strokeWidth={1} /><ellipse cx={px - r * 0.3} cy={py - r * 0.35} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity={0.3} /></g>;
      })}
    </g>
  );
};

/** বাঁশের দাঁড়িপাল্লা */
export const Daripalla: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M 0,0 V 30" stroke="#4a3a2a" strokeWidth={2.4} />
    <g transform={`rotate(${Math.sin(f / 26) * 3})`}>
      <path d="M -62,30 H 62" stroke="#6a4a2a" strokeWidth={5} strokeLinecap="round" />
      {[-62, 62].map((dx, i) => <g key={i}><path d={`M ${dx},30 L ${dx - 24},96 M ${dx},30 L ${dx + 24},96`} stroke="#3a3a3e" strokeWidth={1.8} /><ellipse cx={dx} cy={98} rx={28} ry={6} fill="#aab2b6" stroke="#555" strokeWidth={1.6} /></g>)}
    </g>
  </g>
);

/** ভেসাল জাল (পানির ওপর মাচা, ত্রিভুজ বাঁশের ফ্রেম, জালের থলি) */
export const VesalNet: React.FC<{ x: number; y: number; f: number; s?: number; lifted?: number }> = ({ x, y, f, s = 1, lifted = 0 }) => {
  const L = useLight();
  const bm = mat(L, "#b39a58");
  const lift = lifted || (Math.sin(f / 90) * 0.5 + 0.5);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={200} h={260} soft={0.5} />
      {/* মাচা – বাঁশের খুঁটি ও পাটাতন */}
      {[-70, 70].map((dx) => <path key={dx} d={`M ${dx},40 V -120`} stroke={bm.mid} strokeWidth={10} strokeLinecap="round" />)}
      <rect x={-100} y={-130} width={200} height={10} rx={4} fill={bm.mid} stroke={bm.edge} strokeWidth={1.4} />
      {/* হেলানো লম্বা বাঁশ ও জাল */}
      <g transform={`rotate(${-22 + lift * 14} 70 -120)`}>
        <path d="M 70,-120 L 260,-60 M 70,-120 L 210,-250" stroke={bm.mid} strokeWidth={8} strokeLinecap="round" />
        <path d="M 260,-60 L 210,-250" stroke={bm.mid} strokeWidth={6} strokeLinecap="round" />
        <path d="M 260,-60 Q 280,-10 236,20 Q 200,30 190,-20 L 210,-250 Z" fill="#cfd8d0" fillOpacity={0.35} stroke="#8a9a90" strokeWidth={1.6} />
        {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M ${210 + i * 7},${-250 + i * 40} L ${262 - i * 4},${-60 + i * 12}`} stroke="#8a9a90" strokeWidth={1} opacity={0.6} />)}
      </g>
      <path d="M 70,-120 L 0,-150" stroke={bm.edge} strokeWidth={3} />
    </g>
  );
};
