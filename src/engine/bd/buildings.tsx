import React from "react";
import { frand } from "../math";
import { FONT } from "../fonts";
import { Contact, CastShadow, Light, bright, mat, mix, pat, useLight } from "./light";
import { Flame, Smoke } from "./fx";

type WallKind = "mud" | "tin" | "brick" | "bamboo" | "plaster" | "jute";

// ═════════ দেয়াল – টেক্সচার, ভেজা দাগ, প্লাস্টার খসা, বাচ্চাদের আঁকিবুকি ═════════
export const Wall: React.FC<{ x: number; y: number; w: number; h: number; kind: WallKind; color?: string; seed?: number; damp?: boolean; peel?: boolean; scribble?: boolean; eave?: number; rust?: boolean }> = ({ x, y, w, h, kind, color, seed = 1, damp = true, peel = false, scribble = false, eave = 46, rust }) => {
  const L = useLight();
  const base = color ?? (kind === "mud" ? "#c9a47a" : kind === "tin" ? "#a8b3b6" : kind === "brick" ? "#b4694e" : kind === "bamboo" ? "#c3a463" : kind === "jute" ? "#b59a62" : "#e6dcc6");
  const m = mat(L, base);
  const id = `${L.uid}-wl${seed}${Math.round(x)}${Math.round(y)}`;
  const top = y - h;
  const pt = kind === "mud" ? "mud" : kind === "tin" ? "tin" : kind === "brick" ? "brick" : kind === "bamboo" || kind === "jute" ? "bamboo" : "plaster";
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor="#0b1228" stopOpacity={L.night ? 0.2 : 0.34} />
          <stop offset={Math.min(0.5, eave / h)} stopColor="#0b1228" stopOpacity={0} />
          <stop offset={0.86} stopColor="#0b1228" stopOpacity={0} />
          <stop offset={1} stopColor="#0b1228" stopOpacity={0.22} />
        </linearGradient>
        <clipPath id={id + "c"}><rect x={x} y={top} width={w} height={h} /></clipPath>
      </defs>
      <rect x={x} y={top} width={w} height={h} fill={m.mid} />
      <g clipPath={`url(#${id}c)`}>
        <rect x={x} y={top} width={w} height={h} fill={pat(L, pt)} />
        {(kind === "mud" || kind === "plaster" || kind === "brick") && <rect x={x} y={top} width={w} height={h} fill={pat(L, "plaster")} />}
        <rect x={x} y={top} width={w} height={h} fill={pat(L, "stain")} opacity={kind === "tin" ? 0.5 : L.interior ? 0.25 : 0.8} />
        {/* আলো পড়া দিক */}
        <rect x={L.dir > 0 ? x : x + w * 0.7} y={top} width={w * 0.3} height={h} fill={m.top} opacity={0.12} />
        {peel &&
          Array.from({ length: 4 }).map((_, i) => {
            const px = x + 40 + frand("pl" + seed, i) * (w - 130);
            const py = top + h * 0.3 + frand("pm" + seed, i) * h * 0.45;
            return <path key={i} d={`M ${px},${py} l 36,-12 l 22,16 l -6,32 l -34,8 l -22,-18 Z`} fill={kind === "mud" ? m.shade : "#b36a4e"} opacity={0.85} stroke={m.deep} strokeWidth={1.2} />;
          })}
        {rust && Array.from({ length: 6 }).map((_, i) => <rect key={i} x={x + frand("rs" + seed, i) * w} y={top + frand("rt" + seed, i) * h * 0.5} width={10} height={60 + frand("ru" + seed, i) * 140} fill="#9b5b2e" opacity={0.2} />)}
        {damp && (
          <g>
            <rect x={x} y={y - 54} width={w} height={54} fill="#2a3a22" opacity={0.18} />
            {Array.from({ length: Math.round(w / 30) }).map((_, i) => <ellipse key={i} cx={x + i * 30 + 12} cy={y - 40 - frand("dm" + seed, i) * 20} rx={24} ry={18 + frand("dn" + seed, i) * 10} fill="#2d4a2a" opacity={0.12} />)}
            <path d={`M ${x},${y - 56} q ${w * 0.1},-12 ${w * 0.2},0 t ${w * 0.2},-2 t ${w * 0.2},3 t ${w * 0.2},-4 t ${w * 0.2},2`} stroke="#2a3a22" strokeOpacity={0.3} strokeWidth={2.4} fill="none" />
          </g>
        )}
        {scribble && (
          <g stroke="#f6f1e2" strokeOpacity={0.85} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${x + w * 0.1},${y - 190})`}>
            <circle cx={20} cy={20} r={11} />
            <path d="M 20,0 v-8 M 38,20 h8 M 2,20 h-8 M 32,6 l6,-6 M 8,6 l-6,-6" />
            <circle cx={104} cy={40} r={8} stroke="#4a3e8a" />
            <path d="M 104,48 v 28 M 104,56 l -14,12 M 104,56 l 14,12 M 104,76 l -10,22 M 104,76 l 10,22" stroke="#4a3e8a" />
            <path d="M 160,98 v -40 l 28,-22 l 28,22 v 40 Z M 180,98 v -22 h 16 v 22" stroke="#e0b8c8" />
            <text x={14} y={96} fontFamily={FONT} fontSize={30} fontWeight={700} fill="#f6f1e2" stroke="none" opacity={0.8}>অ আ ক খ</text>
          </g>
        )}
        <rect x={x} y={top} width={w} height={h} fill={`url(#${id})`} />
      </g>
    </g>
  );
};

// ═════════ ছাদ ═════════
export const HipRoof: React.FC<{ x: number; y: number; w: number; h: number; over?: number; kind?: "tin" | "thatch" | "tile"; color?: string; seed?: number; sideD?: number }> = ({ x, y, w, h, over = 60, kind = "tin", color, seed = 1, sideD = 110 }) => {
  const L = useLight();
  const base = color ?? (kind === "tin" ? "#a9b4b8" : kind === "thatch" ? "#c3a85e" : "#b4633f");
  const m = mat(L, base);
  const lit = L.dir > 0 ? "L" : "R";
  const pFront = `M ${x - over},${y + 14} L ${x + w + over},${y + 14} L ${x + w * 0.86},${y - h} L ${x + w * 0.14},${y - h} Z`;
  const pLeft = `M ${x - over},${y + 14} L ${x + w * 0.14},${y - h} L ${x + w * 0.14 - sideD * 0.4},${y - h + 24} L ${x - over - sideD * 0.5},${y + 26} Z`;
  const pRight = `M ${x + w + over},${y + 14} L ${x + w * 0.86},${y - h} L ${x + w * 0.86 + sideD * 0.4},${y - h + 24} L ${x + w + over + sideD * 0.5},${y + 26} Z`;
  const id = `${L.uid}-rf${seed}${Math.round(x)}`;
  const pt = kind === "tin" ? "tin" : kind === "thatch" ? "thatch" : "brick";
  return (
    <g>
      <defs>
        <clipPath id={id}><path d={pFront} /></clipPath>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor="#fff" stopOpacity={0.14} />
          <stop offset={1} stopColor="#000" stopOpacity={0.14} />
        </linearGradient>
      </defs>
      <path d={pLeft} fill={lit === "L" ? m.top : m.shade} />
      <path d={pRight} fill={lit === "R" ? m.top : m.shade} />
      <path d={pFront} fill={m.mid} />
      <g clipPath={`url(#${id})`}>
        <path d={pFront} fill={pat(L, pt)} />
        <path d={pFront} fill={`url(#${id}g)`} />
        {kind === "tin" && (
          <g>
            {/* মরিচার দাগ, ঝলসানো/নতুন টিনের পাতা */}
            {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={x + frand("rr" + seed, i) * w} y={y - h} width={14 + frand("rw" + seed, i) * 24} height={h * (0.4 + frand("rh" + seed, i) * 0.6)} fill="#a65a2a" opacity={0.16} />)}
            {Array.from({ length: 3 }).map((_, i) => <rect key={"n" + i} x={x + w * (0.12 + i * 0.3)} y={y - h} width={88} height={h + 14} fill="#fff" opacity={0.1} />)}
            {Array.from({ length: Math.round(w / 56) }).map((_, i) => <circle key={"b" + i} cx={x - over + 30 + i * 56 + (i % 2) * 6} cy={y + 2} r={2} fill="#4a4a4a" opacity={0.6} />)}
          </g>
        )}
        {kind === "thatch" && Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${x - over},${y - 6 - i * (h / 7)} q ${(w + over * 2) / 2},${-14} ${w + over * 2},${-6}`} stroke="#000" strokeOpacity={0.18} strokeWidth={3} fill="none" />)}
      </g>
      <path d={pFront} fill="none" stroke={m.edge} strokeWidth={1.6} />
      {/* আলগা কানিশ ও নিচের ছায়া */}
      <rect x={x - over} y={y + 12} width={w + over * 2} height={9} fill={m.deep} />
      <rect x={x - over} y={y + 21} width={w + over * 2} height={22} fill="#0b1228" opacity={0.18} />
      <path d={`M ${x + w * 0.14 - 4},${y - h - 2} L ${x + w * 0.86 + 4},${y - h - 2}`} stroke={m.top} strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${x + w * 0.14},${y - h + 5} L ${x + w * 0.86},${y - h + 5}`} stroke={m.deep} strokeWidth={3} opacity={0.6} />
    </g>
  );
};

export const GableRoof: React.FC<{ x: number; y: number; w: number; h: number; over?: number; kind?: "tin" | "thatch"; seed?: number }> = ({ x, y, w, h, over = 40, kind = "tin", seed = 1 }) => {
  const L = useLight();
  const m = mat(L, kind === "tin" ? "#a9b4b8" : "#c3a85e");
  const p = `M ${x - over},${y + 8} L ${x + w / 2},${y - h} L ${x + w + over},${y + 8} Z`;
  const id = `${L.uid}-gr${seed}${Math.round(x)}`;
  return (
    <g>
      <defs><clipPath id={id}><path d={p} /></clipPath></defs>
      <path d={p} fill={m.mid} />
      <g clipPath={`url(#${id})`}>
        <path d={p} fill={pat(L, kind)} />
        <path d={`M ${x + w / 2},${y - h} L ${x + w + over},${y + 8} L ${x + w / 2},${y + 8} Z`} fill={L.dir > 0 ? m.shade : m.top} opacity={0.4} />
      </g>
      <path d={p} fill="none" stroke={m.edge} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

// ═════════ দরজা-জানালা ═════════
export const Door: React.FC<{ x: number; y: number; w: number; h: number; color?: string; open?: number; lock?: boolean; curtain?: string; seed?: number }> = ({ x, y, w, h, color = "#6d8a7f", open = 0, lock = true, curtain, seed = 1 }) => {
  const L = useLight();
  const m = mat(L, color);
  const inner = L.night ? "#161c30" : "#241f2b";
  return (
    <g>
      <rect x={x - 10} y={y - h - 10} width={w + 20} height={h + 10} fill={mat(L, "#8a6a44").mid} />
      <rect x={x} y={y - h} width={w} height={h} fill={inner} />
      {curtain && <path d={`M ${x},${y - h} h ${w} v ${h * 0.76} q ${-w * 0.25},12 ${-w * 0.5},0 t ${-w * 0.5},0 Z`} fill={curtain} opacity={0.82} />}
      {/* পাল্লা (দুই কপাট) */}
      {[0, 1].map((k) => {
        const lw = (w / 2) * (1 - open * 0.8);
        const lx = k === 0 ? x : x + w - lw;
        return (
          <g key={k}>
            <rect x={lx} y={y - h} width={lw} height={h} fill={m.mid} stroke={m.edge} strokeWidth={2} />
            <rect x={lx + 8} y={y - h + 10} width={lw - 16} height={h * 0.4} fill="none" stroke={m.deep} strokeWidth={3} opacity={0.5} />
            <rect x={lx + 8} y={y - h * 0.5} width={lw - 16} height={h * 0.46} fill="none" stroke={m.deep} strokeWidth={3} opacity={0.5} />
            <rect x={lx} y={y - h} width={lw} height={h} fill={pat(L, "plank")} opacity={0.8} />
          </g>
        );
      })}
      {lock && open < 0.1 && (
        <g>
          <path d={`M ${x + w / 2 - 14},${y - h * 0.5} h 28`} stroke="#3a3a3a" strokeWidth={4} />
          <rect x={x + w / 2 - 6} y={y - h * 0.5 + 2} width={12} height={14} rx={2} fill="#c9a24a" stroke="#6b5420" strokeWidth={1.4} />
        </g>
      )}
      <rect x={x - 10} y={y - 8} width={w + 20} height={8} fill={mat(L, "#8a8a84").shade} />
      {seed < 0 && null}
    </g>
  );
};

export const Window: React.FC<{ x: number; y: number; w: number; h: number; kind?: "bars" | "shutter" | "glass"; light?: boolean; color?: string; curtain?: string }> = ({ x, y, w, h, kind = "bars", light, color = "#6e8f86", curtain }) => {
  const L = useLight();
  const m = mat(L, color);
  const glow = light && L.lamp > 0.3;
  return (
    <g>
      <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} fill={mat(L, "#8a6a44").mid} />
      <rect x={x} y={y} width={w} height={h} fill={glow ? "#ffe9a8" : kind === "glass" ? mix(L.sky[1], "#222a3a", 0.5) : L.night ? "#10162a" : "#2a2630"} />
      {kind === "glass" && <path d={`M ${x},${y + h * 0.7} L ${x + w * 0.5},${y} L ${x + w * 0.7},${y} L ${x},${y + h * 0.95} Z`} fill="#fff" opacity={0.16} />}
      {curtain && <path d={`M ${x},${y} h ${w} v ${h * 0.5} q ${-w * 0.2},8 ${-w * 0.4},0 t ${-w * 0.6},0 Z`} fill={curtain} opacity={0.85} />}
      {kind === "bars" && Array.from({ length: Math.max(3, Math.round(w / 26)) }).map((_, i, a) => <line key={i} x1={x + ((i + 0.5) * w) / a.length} x2={x + ((i + 0.5) * w) / a.length} y1={y} y2={y + h} stroke="#7a7a72" strokeWidth={5} />)}
      {kind === "bars" && <path d={`M ${x},${y + h * 0.5} h ${w}`} stroke="#7a7a72" strokeWidth={4} />}
      {kind === "glass" && <path d={`M ${x + w / 2},${y} v ${h} M ${x},${y + h / 2} h ${w}`} stroke="#3a3a3a" strokeWidth={3} />}
      {kind === "shutter" && (
        <g>
          <path d={`M ${x},${y} L ${x - w * 0.34},${y + 14} L ${x - w * 0.34},${y + h - 6} L ${x},${y + h} Z`} fill={m.shade} stroke={m.edge} strokeWidth={2} />
          <path d={`M ${x + w},${y} L ${x + w + w * 0.34},${y + 14} L ${x + w + w * 0.34},${y + h - 6} L ${x + w},${y + h} Z`} fill={m.lit} stroke={m.edge} strokeWidth={2} />
        </g>
      )}
      <rect x={x - 12} y={y + h + 6} width={w + 24} height={8} fill={mat(L, "#9a9a92").shade} />
    </g>
  );
};

// ═════════ সাইনবোর্ড ═════════
export const Signboard: React.FC<{ x: number; y: number; w: number; h: number; text: string; bg?: string; fg?: string; size?: number; rot?: number; sub?: string; lit?: boolean }> = ({ x, y, w, h, text, bg = "#2e6fb3", fg = "#fff8e6", size = 40, rot = 0, sub, lit }) => {
  const L = useLight();
  const m = mat(L, bg);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <rect x={3} y={4} width={w} height={h} fill="#000" opacity={0.18} />
      <rect width={w} height={h} fill={m.mid} stroke={m.deep} strokeWidth={3} />
      <rect y={0} width={w} height={h * 0.45} fill="#fff" opacity={0.08} />
      <rect x={6} y={6} width={w - 12} height={h - 12} fill="none" stroke={fg} strokeWidth={1.6} opacity={0.5} />
      <text x={w / 2} y={sub ? h * 0.55 : h * 0.66} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill={fg}>{text}</text>
      {sub && <text x={w / 2} y={h * 0.86} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={size * 0.5} fill={fg} opacity={0.9}>{sub}</text>}
      {lit && L.lamp > 0.3 && <rect width={w} height={h} fill="#fff6c8" opacity={0.18} />}
      {/* মরিচা/বৃষ্টির দাগ */}
      <path d={`M ${w * 0.2},${h} v 12 M ${w * 0.7},${h} v 18`} stroke="#6a4a2a" strokeOpacity={0.3} strokeWidth={4} />
    </g>
  );
};

// ═════════ মাটির/টিনের/বাঁশের ঘর (ভিটা, দাওয়া, চৌচালা) ═════════
export const Ghar: React.FC<{ x: number; y: number; w?: number; wallH?: number; walls?: WallKind; roof?: "tin" | "thatch"; roofColor?: string; wallColor?: string; seed?: number; veranda?: boolean; doorColor?: string; f: number; scribble?: boolean; peel?: boolean; dark?: boolean; lampOn?: boolean }> = ({ x, y, w = 780, wallH = 470, walls = "mud", roof = "tin", wallColor, seed = 1, veranda = true, doorColor = "#6d8a7f", f, scribble, peel, lampOn }) => {
  const L = useLight();
  const plinth = 62;
  const gy = y - plinth; // ঘরের মেঝে/দেয়ালের গোড়া
  const pm = mat(L, "#b98d68");
  const wm = mat(L, wallColor ?? (walls === "mud" ? "#c9a47a" : "#a8b3b6"));
  void wm;
  const doorW = 132;
  const doorX = x + w * 0.58;
  return (
    <g>
      <CastShadow x={x + w / 2} y={y} w={w} h={wallH + 190} soft={1.1} />
      {/* ভিটা – উঁচু মাটির পাড়, গোবর-নিকানো, আলকাতরার রেখা */}
      <path d={`M ${x - 30},${y} L ${x + w + 30},${y} L ${x + w + 8},${gy} L ${x - 8},${gy} Z`} fill={pm.mid} />
      <path d={`M ${x - 30},${y} L ${x + w + 30},${y} L ${x + w + 8},${gy} L ${x - 8},${gy} Z`} fill={pat(L, "mud")} />
      <rect x={x - 8} y={gy} width={w + 16} height={12} fill={pm.top} opacity={0.9} />
      <rect x={x - 30} y={y - 10} width={w + 60} height={10} fill={pm.deep} opacity={0.45} />
      <Wall x={x} y={gy} w={w} h={wallH} kind={walls} color={wallColor} seed={seed} peel={peel} scribble={scribble} rust={walls === "tin"} />
      {/* জানালা ও দরজা */}
      <Window x={x + w * 0.14} y={gy - wallH * 0.68} w={130} h={150} kind="shutter" color="#6f8f84" />
      <Door x={doorX} y={gy} w={doorW} h={350} color={doorColor} lock seed={seed} />
      {veranda && (
        <g>
          {/* দাওয়ার ছাউনির নিচের ছায়া + খুঁটি + বাঁশের রেলিং */}
          <rect x={x} y={gy - wallH} width={w} height={36} fill="#0b1228" opacity={0.16} />
          {[x + 14, x + w * 0.34, x + w * 0.74, x + w - 26].map((px, i) => {
            const pm2 = mat(L, "#9b7a4c");
            return (
              <g key={i}>
                <rect x={px} y={gy - wallH + 8} width={18} height={wallH + 4} fill={pm2.mid} stroke={pm2.edge} strokeWidth={1.4} />
                <rect x={px + (L.dir > 0 ? 9 : 0)} y={gy - wallH + 8} width={9} height={wallH + 4} fill={pm2.shade} opacity={0.8} />
              </g>
            );
          })}
          <rect x={x + 14} y={gy - 110} width={w - 40} height={8} fill={mat(L, "#a98856").mid} stroke={mat(L, "#a98856").edge} strokeWidth={1.2} />
          <rect x={x + 14} y={gy - 56} width={w - 40} height={8} fill={mat(L, "#a98856").mid} stroke={mat(L, "#a98856").edge} strokeWidth={1.2} />
        </g>
      )}
      <HipRoof x={x} y={gy - wallH} w={w} h={190} over={74} kind={roof} seed={seed} color={roof === "tin" ? undefined : undefined} />
      {/* উঠানের দিকের সিঁড়ি */}
      <path d={`M ${doorX - 10},${y + 10} h ${doorW + 20} v -12 h -${doorW + 20} Z`} fill={pm.top} />
      <path d={`M ${doorX},${y} h ${doorW} v -${plinth * 0.5} h -${doorW} Z`} fill={pm.lit} />
      {lampOn && L.lamp > 0.2 && null}
      {/* কাকের/কবুতরের বসা – ঝুলন্ত মরিচ-রসুন দরজার পাশে */}
      <g transform={`translate(${doorX - 40},${gy - 330}) rotate(${Math.sin(f / 30 + seed) * 2})`}>
        <line y2={80} stroke="#3a2f26" strokeWidth={2} />
        {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${i % 2 ? 4 : -4},${10 + i * 12} q ${i % 2 ? 11 : -11},5 0,16`} fill="#d33d2f" stroke="#7a1d14" strokeWidth={1.2} />)}
      </g>
    </g>
  );
};

// ═════════ রান্নাঘর (আলগা, নিচু, খোলা, চুলার ধোঁয়া) ═════════
export const KitchenHut: React.FC<{ x: number; y: number; w?: number; f: number; fire?: boolean; seed?: number }> = ({ x, y, w = 520, f, fire = true, seed = 1 }) => {
  const L = useLight();
  const wallH = 330;
  const gy = y - 34;
  const pm = mat(L, "#a98a68");
  return (
    <g>
      <CastShadow x={x + w / 2} y={y} w={w} h={wallH + 150} />
      <rect x={x - 14} y={gy} width={w + 28} height={34} fill={pm.mid} />
      <rect x={x - 14} y={gy} width={w + 28} height={34} fill={pat(L, "mud")} />
      <Wall x={x} y={gy} w={w} h={wallH} kind="jute" color="#b9a06a" seed={seed + 7} damp />
      {/* খোলা সামনে – ভেতরটা অন্ধকার, চুলার আগুনে আলোকিত */}
      <rect x={x + 90} y={gy - 270} width={w - 180} height={270} fill={L.night ? "#0a0e1c" : "#2a241f"} />
      <rect x={x + 90} y={gy - 270} width={w - 180} height={270} fill={pat(L, "mud")} opacity={0.5} />
      {/* তাকে হাঁড়ি-থালা */}
      <rect x={x + 110} y={gy - 200} width={w - 220} height={8} fill="#6b4a2a" />
      {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={x + 140 + i * 46} cy={gy - 214} rx={20} ry={12} fill={i % 2 ? "#a9b2b6" : "#c8cfd2"} stroke="#4a4f52" strokeWidth={1.4} />)}
      {[0, 1, 2].map((i) => <path key={i} d={`M ${x + 144 + i * 56},${gy - 192} v 26 M ${x + 134 + i * 56},${gy - 166} h 20`} stroke="#8a8f92" strokeWidth={3} />)}
      {/* মাটির চুলা + হাঁড়ি */}
      <g transform={`translate(${x + w / 2 + 40},${gy})`}>
        <path d="M -62,0 Q -66,-52 -40,-62 H 40 Q 66,-52 62,0 Z" fill={mat(L, "#a9825c").mid} stroke="#5a3e24" strokeWidth={2} />
        <path d="M -62,0 Q -66,-52 -40,-62 H -10 V 0 Z" fill={mat(L, "#a9825c").top} opacity={0.4} />
        <ellipse cx={0} cy={-10} rx={26} ry={22} fill="#1b1410" />
        {fire && <Flame x={0} y={-10} s={0.9} f={f} ph={seed} />}
        <path d="M -34,-62 q 34,-48 68,0 Z" fill="#2c2c2e" stroke="#111" strokeWidth={2} />
        <ellipse cx={0} cy={-62} rx={36} ry={7} fill="#3b3b3e" stroke="#111" strokeWidth={2} />
      </g>
      {/* জ্বালানি কাঠ ও পিঁড়ি */}
      <g transform={`translate(${x + 24},${gy})`}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={(i % 3) * 20} y={-14 - Math.floor(i / 3) * 14} width={52} height={11} rx={5} fill={mat(L, "#8b6a44").mid} stroke="#4a3520" strokeWidth={1.2} />)}
      </g>
      <HipRoof x={x} y={gy - wallH} w={w} h={150} over={56} kind="thatch" color="#b89a54" seed={seed + 3} sideD={80} />
      <Smoke x={x + w / 2 + 40} y={gy - wallH - 130} f={f} n={7} s={1.3} color="#cfcac3" rise={340} />
    </g>
  );
};

// ═════════ পাকা বিল্ডিং ═════════
export const Pucca: React.FC<{ x: number; y: number; w?: number; floors?: number; seed?: number; color?: string; f: number; shops?: boolean; trim?: string; rods?: boolean; tank?: boolean }> = ({ x, y, w = 560, floors = 3, seed = 1, color, f, shops = true, trim = "#e8e2d2", rods = true, tank = true }) => {
  const L = useLight();
  const palette = ["#d8cdb4", "#cfae8a", "#b9c8c2", "#d9b1a1", "#c4c7d2", "#e3d3a0"];
  const base = color ?? palette[Math.floor(frand("pc" + seed, 1) * palette.length)];
  const m = mat(L, base);
  const fh = 238;
  const H = fh * floors + (shops ? 40 : 0);
  const top = y - H;
  const sd = 110;
  const sideRight = L.dir > 0; // কোন পাশের দেয়াল দেখা যাবে
  return (
    <g>
      <CastShadow x={x + w / 2} y={y} w={w} h={H + 60} soft={1.1} />
      {/* পাশের দেয়াল – 2.5D গভীরতা */}
      <path d={sideRight ? `M ${x + w},${y} L ${x + w + sd},${y - 16} L ${x + w + sd},${top - 16} L ${x + w},${top} Z` : `M ${x},${y} L ${x - sd},${y - 16} L ${x - sd},${top - 16} L ${x},${top} Z`} fill={sideRight ? m.shade : m.lit} />
      <path d={sideRight ? `M ${x + w},${y} L ${x + w + sd},${y - 16} L ${x + w + sd},${top - 16} L ${x + w},${top} Z` : `M ${x},${y} L ${x - sd},${y - 16} L ${x - sd},${top - 16} L ${x},${top} Z`} fill={pat(L, "stain")} opacity={0.6} />
      <Wall x={x} y={y} w={w} h={H} kind="plaster" color={base} seed={seed} peel={seed % 2 === 0} eave={30} />
      <rect x={x} y={y - H} width={w} height={H} fill={pat(L, "plaster")} />
      {/* পাইপ ও বৈদ্যুতিক মিটার */}
      <rect x={x + w - 34} y={top + 20} width={10} height={H - 30} fill="#8a8f8f" opacity={0.85} />
      {Array.from({ length: floors }).map((_, fl) => {
        const fy = y - (shops ? 40 : 0) - fl * fh;
        const wy = fy - fh + 60;
        return (
          <g key={fl}>
            <rect x={x - 4} y={fy - fh + 6} width={w + 8} height={14} fill={mat(L, trim).mid} stroke={mat(L, trim).edge} strokeWidth={1.2} />
            {[0.14, 0.5, 0.78].map((u, i) => {
              const wx = x + w * u - 52;
              const lit = frand("lw" + seed, fl * 3 + i) > 0.45;
              const hasAC = frand("ac" + seed, fl * 3 + i) > 0.6;
              const bal = i === 1 && fl > 0;
              return (
                <g key={i}>
                  {bal ? (
                    <g>
                      <rect x={wx - 24} y={fy - 60} width={176} height={14} fill={mat(L, trim).mid} stroke={mat(L, trim).edge} strokeWidth={1.4} />
                      <rect x={wx - 24} y={fy - 56} width={176} height={14} fill={mat(L, trim).shade} opacity={0.7} />
                      {Array.from({ length: 12 }).map((__, k) => <line key={k} x1={wx - 20 + k * 15} x2={wx - 20 + k * 15} y1={fy - 160} y2={fy - 60} stroke="#4c5a5a" strokeWidth={3.2} />)}
                      <path d={`M ${wx - 24},${fy - 160} h 176`} stroke="#4c5a5a" strokeWidth={5} />
                      <Window x={wx + 12} y={wy} w={92} h={150} kind="glass" light={lit} />
                      {/* শুকোতে দেওয়া কাপড় */}
                      <g transform={`translate(${wx + 2},${fy - 154})`}>
                        <path d="M 0,0 q 70,10 140,0" stroke="#555" strokeWidth={2} fill="none" />
                        {[18, 54, 96].map((px, k) => <path key={k} d={`M ${px},4 l -6,52 q 14,6 28,0 l -2,-52 Z`} fill={["#d9503f", "#3b6ea5", "#e8c04a"][k]} transform={`rotate(${Math.sin(f / 20 + k) * 3} ${px} 4)`} opacity={0.95} />)}
                      </g>
                    </g>
                  ) : (
                    <Window x={wx + 14} y={wy} w={86} h={140} kind={frand("wk" + seed, fl * 3 + i) > 0.5 ? "glass" : "bars"} light={lit} curtain={frand("cu" + seed, fl * 3 + i) > 0.5 ? ["#c04a5a", "#4a78b8", "#e0b84a"][(i + fl) % 3] : undefined} />
                  )}
                  {hasAC && !bal && (
                    <g transform={`translate(${wx + 90},${wy + 80})`}>
                      <rect width={56} height={44} fill={mat(L, "#e8ecec").mid} stroke="#7a8284" strokeWidth={1.6} />
                      <circle cx={28} cy={22} r={15} fill="none" stroke="#7a8284" strokeWidth={2} />
                      <path d={`M 28,22 l ${Math.cos(f * 0.9) * 13},${Math.sin(f * 0.9) * 13}`} stroke="#7a8284" strokeWidth={2.4} />
                      <path d="M 10,44 v 16" stroke="#3a6aa8" strokeOpacity={0.5} strokeWidth={3} />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
      {shops && <rect x={x} y={y - 40} width={w} height={40} fill={mat(L, "#7a7f84").mid} />}
      {/* ছাদের পার্শ্বপ্রাচীর, বেরিয়ে থাকা রড, পানির ট্যাংক, ডিশ অ্যান্টেনা */}
      <rect x={x - 8} y={top - 22} width={w + 16} height={26} fill={m.top} stroke={m.edge} strokeWidth={1.6} />
      <rect x={x - 8} y={top - 22} width={w + 16} height={26} fill={pat(L, "stain")} opacity={0.6} />
      {rods && Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M ${x + 30 + i * 38},${top - 22} v -${34 + (i % 3) * 14}`} stroke="#6a4a3a" strokeWidth={3.4} />)}
      {tank && (
        <g transform={`translate(${x + w * 0.62},${top - 22})`}>
          <rect x={-40} y={-10} width={80} height={10} fill="#8a8f8f" />
          <rect x={-34} y={-86} width={68} height={76} rx={10} fill={mat(L, "#2f5fa8").mid} stroke="#1a3a6a" strokeWidth={2} />
          <rect x={-34} y={-86} width={30} height={76} rx={10} fill="#fff" opacity={L.dir > 0 ? 0.2 : 0.03} />
          <rect x={-34} y={-62} width={68} height={6} fill="#1a3a6a" opacity={0.4} />
          <ellipse cx={0} cy={-86} rx={34} ry={7} fill={mat(L, "#2f5fa8").top} />
        </g>
      )}
      <g transform={`translate(${x + w * 0.22},${top - 22})`}>
        <path d="M 0,0 v -30 M 0,-30 q 20,-26 50,-14" stroke="#555" strokeWidth={3} fill="none" />
        <ellipse cx={34} cy={-44} rx={20} ry={14} fill="#d8dcdc" stroke="#6a6e6e" strokeWidth={1.6} transform="rotate(-24 34 -44)" />
      </g>
      <Contact x={x + w / 2} y={y} w={w + 40} o={0.28} />
    </g>
  );
};

// ═════════ মসজিদ ═════════
export const Mosque: React.FC<{ x: number; y: number; s?: number; f: number; color?: string }> = ({ x, y, s = 1, f, color = "#efe9d6" }) => {
  const L = useLight();
  const m = mat(L, color);
  const g = mat(L, "#2e8b6a");
  const dome = mat(L, "#2f9a74");
  const lampOn = L.lamp > 0.25;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={620} h={420} soft={1.1} />
      {/* মিনার ×২ */}
      {[-300, 300].map((mx, i) => (
        <g key={i} transform={`translate(${mx},0)`}>
          <rect x={-34} y={-620} width={68} height={620} fill={m.mid} />
          <rect x={L.dir > 0 ? 0 : -34} y={-620} width={34} height={620} fill={m.shade} />
          <rect x={-34} y={-620} width={68} height={620} fill={pat(L, "stain")} opacity={0.7} />
          {[-300, -430, -520].map((yy) => <rect key={yy} x={-42} y={yy} width={84} height={14} fill={g.mid} stroke={g.deep} strokeWidth={1.4} />)}
          <path d="M -40,-620 q 40,-130 80,0 Z" fill={dome.mid} stroke={dome.deep} strokeWidth={2} />
          <path d="M 0,-690 v -50" stroke="#c9a24a" strokeWidth={4} />
          <path d="M -10,-742 a 14,14 0 1 0 14,-14 a 11,11 0 1 1 -14,14 Z" fill="#e5c25c" />
          {/* মাইক */}
          <g transform="translate(36,-560)"><path d="M 0,0 l 28,-6 l 4,18 l -28,6 Z" fill="#6a6e72" stroke="#2a2d30" strokeWidth={1.4} /><path d="M 0,6 l -10,-2" stroke="#2a2d30" strokeWidth={2} /></g>
          {Array.from({ length: 4 }).map((_, k) => <rect key={k} x={-8} y={-560 + k * 110} width={16} height={34} rx={8} fill={lampOn ? "#ffe9a0" : "#2a3a3a"} stroke={m.edge} strokeWidth={1.2} />)}
        </g>
      ))}
      {/* মূল ভবন */}
      <rect x={-250} y={-300} width={500} height={300} fill={m.mid} />
      <rect x={L.dir > 0 ? 80 : -250} y={-300} width={170} height={300} fill={m.shade} opacity={0.55} />
      <rect x={-250} y={-300} width={500} height={300} fill={pat(L, "plaster")} />
      <rect x={-250} y={-300} width={500} height={300} fill={pat(L, "stain")} opacity={0.6} />
      <rect x={-250} y={-74} width={500} height={74} fill={g.mid} opacity={0.85} />
      <rect x={-262} y={-312} width={524} height={22} fill={g.mid} stroke={g.deep} strokeWidth={2} />
      {/* খিলান-জানালা ও দরজা */}
      {[-180, -90, 90, 180].map((ax) => (
        <g key={ax}>
          <path d={`M ${ax - 32},-110 V -210 a 32,40 0 0 1 64,0 V -110 Z`} fill={lampOn ? "#ffe39a" : "#314a44"} stroke={m.edge} strokeWidth={3} />
          <path d={`M ${ax},-250 V -110 M ${ax - 32},-170 h 64`} stroke={g.deep} strokeWidth={3} />
        </g>
      ))}
      <path d="M -50,0 V -170 a 50,66 0 0 1 100,0 V 0 Z" fill="#1d2a28" stroke={g.deep} strokeWidth={4} />
      <path d="M -50,0 V -170 a 50,66 0 0 1 100,0" fill="none" stroke={m.top} strokeWidth={8} />
      {/* মূল গম্বুজ + ছোট গম্বুজ */}
      <path d="M -150,-312 C -150,-480 150,-480 150,-312 Z" fill={dome.mid} stroke={dome.deep} strokeWidth={3} />
      <path d="M -150,-312 C -150,-480 0,-480 0,-312 Z" fill={dome.top} opacity={L.dir > 0 ? 0.35 : 0.0} />
      <path d={L.dir > 0 ? "M 20,-312 C 40,-440 140,-440 150,-312 Z" : "M -20,-312 C -40,-440 -140,-440 -150,-312 Z"} fill={dome.shade} opacity={0.6} />
      <path d="M 0,-452 v -64" stroke="#c9a24a" strokeWidth={5} />
      <circle cy={-466} r={7} fill="#e5c25c" /><circle cy={-492} r={5} fill="#e5c25c" />
      <path d="M -12,-540 a 20,20 0 1 0 20,-20 a 16,16 0 1 1 -20,20 Z" fill="#e5c25c" />
      {[-200, 200].map((dx) => <g key={dx}><path d={`M ${dx - 46},-312 C ${dx - 46},-390 ${dx + 46},-390 ${dx + 46},-312 Z`} fill={dome.mid} stroke={dome.deep} strokeWidth={2.4} /><path d={`M ${dx},-370 v -34`} stroke="#c9a24a" strokeWidth={3} /></g>)}
      {/* পতাকা ডালে ওড়া সবুজ ফিতা */}
      <path d={`M 262,-312 q 20,${-8 + Math.sin(f / 10) * 4} 40,0 t 40,0`} stroke="#2e8b6a" strokeWidth={4} fill="none" />
      <Contact x={0} y={0} w={640} o={0.3} />
    </g>
  );
};

export const School: React.FC<{ x: number; y: number; w?: number; f: number }> = ({ x, y, w = 920, f }) => {
  const L = useLight();
  const wm = mat(L, "#e9e2cf");
  const blue = mat(L, "#3a73b5");
  const H = 410;
  return (
    <g>
      <CastShadow x={x + w / 2} y={y} w={w} h={H + 120} />
      <rect x={x - 10} y={y - 50} width={w + 20} height={50} fill={mat(L, "#a39d90").mid} />
      <Wall x={x} y={y - 50} w={w} h={H - 50} kind="plaster" color="#ebe3cf" seed={4} scribble={false} peel />
      <rect x={x} y={y - 140} width={w} height={90} fill={blue.mid} opacity={0.9} />
      <rect x={x} y={y - 140} width={w} height={90} fill={pat(L, "plaster")} />
      {Array.from({ length: 5 }).map((_, i) => <Window key={i} x={x + 56 + i * 172} y={y - 330} w={110} h={134} kind="bars" color="#3a73b5" light={i % 2 === 0} />)}
      <Door x={x + w * 0.45} y={y - 50} w={110} h={250} color="#3a73b5" lock={false} open={0.5} />
      {/* বারান্দার খিলান */}
      <rect x={x - 10} y={y - H} width={w + 20} height={30} fill={wm.top} stroke={wm.edge} strokeWidth={1.4} />
      <HipRoof x={x} y={y - H + 6} w={w} h={120} over={70} kind="tin" color="#8fa1a8" seed={9} />
      <Signboard x={x + w * 0.3} y={y - H + 40} w={w * 0.4} h={64} text="সরকারি প্রাথমিক বিদ্যালয়" bg="#f3efe0" fg="#25507f" size={30} />
      {/* পতাকা-দণ্ড */}
      <g transform={`translate(${x + w + 70},${y})`}>
        <rect x={-4} y={-520} width={8} height={520} fill="#9a9a96" />
        <path d={`M 4,-520 q 36,${Math.sin(f / 9) * 6} 72,0 t 0,0 v 46 q -36,${-Math.sin(f / 9) * 6} -72,0 Z`} fill="#0b6e4f" />
        <circle cx={36} cy={-497} r={13} fill="#d93a3a" />
      </g>
    </g>
  );
};

// ═════════ নলকূপ ═════════
export const Tubewell: React.FC<{ x: number; y: number; s?: number; f: number; bucket?: boolean; dyn?: { ang: number | null; flow: number; hitY: number } }> = ({ x, y, s = 1, f, bucket = true, dyn }) => {
  const L = useLight();
  const m = mat(L, "#3d6f8f");
  const c = mat(L, "#b9b4a6");
  const IDLE = Math.atan2(42.8, -86.1), A0 = Math.atan2(-6, -96);
  const handleA = (((dyn?.ang ?? IDLE) - A0) * 180) / Math.PI + 30; // v15: হাতল চরিত্রের হাতের সাথে ওঠে-নামে (আগে স্থির ছিল)
  const flow = dyn?.flow ?? 0;
  const hitY = dyn?.hitY ?? -52;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <CastShadow x={0} y={0} w={80} h={190} soft={0.9} />
      <path d="M -88,0 L 88,0 L 70,-26 L -70,-26 Z" fill={c.mid} stroke={c.edge} strokeWidth={1.6} />
      <path d="M -88,0 L 88,0 L 70,-26 L -70,-26 Z" fill={pat(L, "stain")} opacity={0.8} />
      <path d={L.dir > 0 ? "M 10,0 L 88,0 L 70,-26 L 10,-26 Z" : "M -10,0 L -88,0 L -70,-26 L -10,-26 Z"} fill={c.shade} opacity={0.5} />
      <ellipse cx={0} cy={-24} rx={42} ry={8} fill="#2a2f33" opacity={0.35} />
      <rect x={-12} y={-130} width={24} height={106} fill={m.mid} stroke={m.edge} strokeWidth={1.6} />
      <rect x={L.dir > 0 ? 2 : -12} y={-130} width={10} height={106} fill={m.shade} opacity={0.7} />
      <path d="M -26,-130 h 52 l -8,-32 h -36 Z" fill={m.lit} stroke={m.edge} strokeWidth={1.6} />
      <path d="M 20,-146 q 28,-4 40,10 v 10" stroke={m.edge} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M 20,-146 q 28,-4 40,10 v 10" stroke={m.mid} strokeWidth={5} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${-30 + handleA} 0 -150)`}>
        <path d="M 0,-150 L -96,-156" stroke="#2c2c2e" strokeWidth={8} strokeLinecap="round" />
        <circle cx={-98} cy={-157} r={6} fill="#4a4a4e" />
      </g>
      {flow > 0.02 && (
        <g>
          <path d={`M 60,-124 Q 70,-110 ${78 - 2},${hitY}`} stroke="#bfe6f4" strokeWidth={4 + flow * 7} fill="none" strokeLinecap="round" opacity={0.92} />
          <path d={`M 60,-124 Q 70,-110 ${78 - 2},${hitY}`} stroke="#4b7f95" strokeWidth={1.3} fill="none" strokeDasharray="5 7" strokeDashoffset={-f * 4} opacity={0.7} />
          <ellipse cx={76} cy={hitY} rx={10 + flow * 14 + ((f * 2) % 14)} ry={3 + flow * 2} fill="none" stroke="#f2fbf6" strokeWidth={2} opacity={0.8 - ((f * 2) % 14) / 20} />
          {[0, 1, 2, 3, 4].map((i) => { const t = ((f * 1.7 + i * 5) % 16) / 16; return <circle key={i} cx={76 + (i - 2) * 6 * t * 2} cy={hitY - 18 * Math.sin(t * Math.PI) * flow} r={2.2} fill="#e8f6fb" stroke="#4b7f95" strokeWidth={0.8} opacity={1 - t} />; })}
        </g>
      )}
      {bucket && (
        <g transform="translate(78,0)">
          <path d="M -26,-52 L 26,-52 L 21,0 L -21,0 Z" fill={mat(L, "#d9503f").mid} stroke={mat(L, "#d9503f").edge} strokeWidth={1.6} />
          <path d="M -26,-52 q 26,-22 52,0" stroke="#3a3a3a" strokeWidth={2.4} fill="none" />
          <ellipse cx={0} cy={-52} rx={26} ry={5} fill="#7fb4cf" opacity={0.7} />
        </g>
      )}
    </g>
  );
};

// ═════════ বাজারের দোকান (সামনের দৃশ্য) ═════════
export type ShopKind = "mudi" | "pharmacy" | "salon" | "sweets" | "electric" | "cloth" | "shoe" | "tea" | "tailor" | "grocery" | "mobile";
const SHOP_DEF: Record<ShopKind, { name: string; sub?: string; bg: string; wall: string; awn: [string, string] }> = {
  mudi: { name: "মা-বাবার দোয়া মুদি স্টোর", bg: "#2f7a4a", wall: "#d6c9a3", awn: ["#2f7a4a", "#e9e0c0"] },
  pharmacy: { name: "আল-আমিন ফার্মেসি", sub: "ডাক্তার বসেন সন্ধ্যা ৬টা", bg: "#1f8f5a", wall: "#e4ebe2", awn: ["#1f8f5a", "#f4f4ea"] },
  salon: { name: "নিউ স্টাইল জেন্টস পার্লার", sub: "হেয়ার কাট · সেভ", bg: "#a8364f", wall: "#dcc9c0", awn: ["#a8364f", "#f0e0d0"] },
  sweets: { name: "রসগোল্লা মিষ্টান্ন ভান্ডার", bg: "#d4592a", wall: "#efdcb8", awn: ["#d4592a", "#f6e6c2"] },
  electric: { name: "রহমান ইলেকট্রিক এন্ড হার্ডওয়্যার", bg: "#2d5fa8", wall: "#cfd5d8", awn: ["#2d5fa8", "#e6e9ea"] },
  cloth: { name: "সুমাইয়া বস্ত্রালয়", sub: "শাড়ি · থ্রি-পিস · পাঞ্জাবি", bg: "#7b3a8c", wall: "#e8d7d0", awn: ["#7b3a8c", "#f1e2c8"] },
  shoe: { name: "ফ্যাশন জুতা ঘর", bg: "#3a3a46", wall: "#d8d0c2", awn: ["#3a3a46", "#d9c28a"] },
  tea: { name: "রহিমের চায়ের দোকান", sub: "দুধ চা · লাল চা", bg: "#8a5a2c", wall: "#d9c8a4", awn: ["#8a5a2c", "#e8d6a8"] },
  tailor: { name: "রাজ টেইলার্স", sub: "অর্ডার নেওয়া হয়", bg: "#2a6a7a", wall: "#dfd6c4", awn: ["#2a6a7a", "#eadfc0"] },
  grocery: { name: "ভাই ভাই ডিপার্টমেন্টাল", bg: "#b8552a", wall: "#e2d4b0", awn: ["#b8552a", "#efe0b8"] },
  mobile: { name: "টেক ওয়ার্ল্ড মোবাইল সার্ভিসিং", sub: "ফ্লেক্সিলোড · বিকাশ", bg: "#d6336c", wall: "#dcd6d0", awn: ["#d6336c", "#f1e6e6"] },
};

export const Shop: React.FC<{ x: number; y: number; w?: number; h?: number; kind: ShopKind; f: number; seed?: number; open?: boolean; sign?: boolean }> = ({ x, y, w = 300, h = 400, kind, f, seed = 1, open = true, sign = true }) => {
  const L = useLight();
  const d = SHOP_DEF[kind];
  const wm = mat(L, d.wall);
  const awnY = y - h + 86;
  const lit = L.lamp > 0.3;
  const stripes = Math.round(w / 34);
  return (
    <g>
      <Wall x={x} y={y} w={w} h={h} kind="plaster" color={d.wall} seed={seed} damp peel={seed % 3 === 0} eave={50} />
      {/* ভেতরের অংশ */}
      <rect x={x + 14} y={awnY + 46} width={w - 28} height={y - awnY - 46} fill={lit ? "#ffe7a8" : L.night ? "#2a2f48" : "#6b5a48"} opacity={open ? 1 : 0.2} />
      {open && lit && <rect x={x + 14} y={awnY + 46} width={w - 28} height={y - awnY - 46} fill="#fff6c8" opacity={0.25} />}
      {/* তাক ও পণ্য */}
      {[0, 1, 2].map((r) => <rect key={r} x={x + 18} y={awnY + 108 + r * 62} width={w - 36} height={6} fill="#7a5a36" />)}
      <ShopGoods kind={kind} x={x + 18} y={awnY + 46} w={w - 36} h={y - awnY - 46} f={f} seed={seed} />
      {/* শাটার (উঠানো) + ছাউনি */}
      <rect x={x + 6} y={awnY + 24} width={w - 12} height={22} fill={mat(L, "#8e9498").mid} stroke="#4c5254" strokeWidth={1.4} />
      <rect x={x + 6} y={awnY + 24} width={w - 12} height={22} fill={pat(L, "tin")} />
      <path d={`M ${x - 12},${awnY - 20} L ${x + w + 12},${awnY - 20} L ${x + w + 24},${awnY + 34} L ${x - 24},${awnY + 34} Z`} fill={mat(L, d.awn[1]).mid} />
      {Array.from({ length: stripes }).map((_, i) => (
        <path key={i} d={`M ${x - 12 + (i * (w + 24)) / stripes},${awnY - 20} L ${x + 12 + ((i + 1) * (w + 24)) / stripes - 24},${awnY - 20} L ${x - 24 + ((i + 1) * (w + 48)) / stripes},${awnY + 34} L ${x - 24 + (i * (w + 48)) / stripes},${awnY + 34} Z`} fill={i % 2 ? "none" : mat(L, d.awn[0]).mid} opacity={0.92} />
      ))}
      <path d={`M ${x - 24},${awnY + 34} ${Array.from({ length: stripes * 2 }).map((_, i) => `q ${(w + 48) / stripes / 4},12 ${(w + 48) / stripes / 2},0`).join(" ")}`} stroke={mat(L, d.awn[0]).deep} strokeWidth={2.4} fill="none" transform={`translate(0,0)`} />
      <path d={`M ${x - 12},${awnY - 20} L ${x + w + 12},${awnY - 20} L ${x + w + 24},${awnY + 34} L ${x - 24},${awnY + 34} Z`} fill="#0b1228" opacity={0.08} />
      {sign && <Signboard x={x + 10} y={y - h + 6} w={w - 20} h={64} text={d.name} sub={d.sub} bg={d.bg} size={d.name.length > 18 ? 22 : 28} lit={lit} />}
      {/* তারের জটলা + মিটার */}
      <g transform={`translate(${x + w - 26},${y - h + 90})`}><rect width={20} height={28} fill="#d8dcdc" stroke="#6a6e6e" strokeWidth={1.2} /><circle cx={10} cy={11} r={6} fill="#fff" stroke="#6a6e6e" strokeWidth={1} /></g>
    </g>
  );
};

const ShopGoods: React.FC<{ kind: ShopKind; x: number; y: number; w: number; h: number; f: number; seed: number }> = ({ kind, x, y, w, h, f, seed }) => {
  const rnd = (k: string, i: number) => frand(k + seed, i);
  const rows = [y + 100, y + 162, y + 224];
  const cols = ["#d9503f", "#e3a83b", "#3b6ea5", "#4f8a4a", "#8e5aa8", "#e87a9a", "#f0ede0"];
  const n = Math.floor(w / 34);
  switch (kind) {
    case "mudi":
    case "grocery":
      return (
        <g>
          {rows.map((ry, r) => Array.from({ length: n }).map((_, i) => <rect key={r + "-" + i} x={x + 6 + i * 34} y={ry - 38 + (i % 2) * 6} width={26} height={38 - (i % 2) * 6} rx={3} fill={cols[Math.floor(rnd("g" + r, i) * cols.length)]} stroke="#3a2f26" strokeWidth={1.2} />))}
          {/* ঝুলন্ত চিপসের প্যাকেট */}
          {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M ${x + 16 + i * 34},${y + 4} v 22 l -10,6 v 26 h 20 v -26 l -10,-6`} fill={cols[i % 7]} stroke="#3a2f26" strokeWidth={1.2} transform={`rotate(${Math.sin(f / 16 + i) * 4} ${x + 16 + i * 34} ${y + 4})`} />)}
          {/* চালের বস্তা */}
          <g transform={`translate(${x + 4},${y + h - 2})`}>{[0, 1, 2].map((i) => <path key={i} d={`M ${i * 56},0 v -52 q 26,-14 50,0 v 52 Z`} fill="#e8dcb8" stroke="#6a5a3a" strokeWidth={1.6} />)}</g>
        </g>
      );
    case "pharmacy":
      return (
        <g>
          {rows.map((ry, r) => Array.from({ length: n }).map((_, i) => <rect key={r + "-" + i} x={x + 6 + i * 34} y={ry - 30} width={24} height={30} fill={["#f4f4ea", "#9fd0e8", "#e8b06a", "#f0f0f0"][Math.floor(rnd("p" + r, i) * 4)]} stroke="#3a4a3a" strokeWidth={1.2} />))}
          <g transform={`translate(${x + w - 40},${y + 24})`}><rect width={30} height={30} fill="#1f8f5a" /><path d="M 15,6 v 18 M 6,15 h 18" stroke="#fff" strokeWidth={6} /></g>
        </g>
      );
    case "sweets":
      return (
        <g>
          {[0, 1].map((r) => Array.from({ length: Math.floor(w / 70) }).map((_, i) => <g key={r + "-" + i} transform={`translate(${x + 36 + i * 70},${y + 120 + r * 70})`}><ellipse rx={30} ry={9} fill="#d8d8d4" stroke="#6a6a66" strokeWidth={1.4} /><ellipse cy={-9} rx={24} ry={11} fill={["#f6e6c0", "#e8a35a", "#c8553a", "#f0d8d8"][(i + r) % 4]} stroke="#6a4a2a" strokeWidth={1.2} /><ellipse cx={-8} cy={-13} rx={6} ry={3} fill="#fff" opacity={0.5} /></g>))}
          <g transform={`translate(${x + w / 2},${y + 56})`}><ellipse rx={36} ry={10} fill="#b8bcbc" stroke="#5a5e5e" strokeWidth={1.6} /><path d="M -36,0 q 36,40 72,0" fill="#c9cdcd" stroke="#5a5e5e" strokeWidth={1.6} /></g>
        </g>
      );
    case "salon":
      return (
        <g>
          <rect x={x + 10} y={y + 20} width={w * 0.5} height={150} fill="#cfe4ee" stroke="#5a6a70" strokeWidth={4} />
          <path d={`M ${x + 20},${y + 150} L ${x + 60},${y + 24} h 30 L ${x + 50},${y + 150} Z`} fill="#fff" opacity={0.35} />
          <g transform={`translate(${x + w * 0.62},${y + 150})`}><rect x={-6} width={12} height={80} fill="#555" /><path d="M -34,0 h 68 v -50 q -34,-26 -68,0 Z" fill="#a8364f" stroke="#3a1a22" strokeWidth={2} /><rect x={-40} y={80} width={80} height={10} fill="#333" /></g>
          <g transform={`translate(${x + w - 36},${y + 28})`}><rect width={16} height={64} rx={8} fill="#fff" stroke="#444" strokeWidth={1.6} /><path d="M 0,10 l 16,-8 M 0,26 l 16,-8 M 0,42 l 16,-8" stroke="#d93a3a" strokeWidth={4} /></g>
        </g>
      );
    case "electric":
      return (
        <g>
          {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={x + 24 + i * 40} cy={y + 28 + (i % 2) * 6} rx={16} ry={20} fill="#f4efd8" stroke="#6a6a50" strokeWidth={1.4} />)}
          {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M ${x + 20 + i * 44},${y + 70} q 16,40 0,80`} stroke={["#d93a3a", "#222", "#3b6ea5", "#e3a83b", "#4f8a4a"][i]} strokeWidth={6} fill="none" />)}
          <g transform={`translate(${x + 20},${y + h - 140})`}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 78},0)`}><circle r={30} cy={-30} fill="none" stroke="#3a3f46" strokeWidth={4} /><path d="M 0,-30 L 20,-44" stroke="#3a3f46" strokeWidth={3} /><rect x={-20} y={-6} width={40} height={14} fill="#4a4f56" /></g>)}</g>
        </g>
      );
    case "cloth":
      return (
        <g>
          {Array.from({ length: 6 }).map((_, i) => <g key={i} transform={`translate(${x + 26 + i * 40},${y + 8})`}><path d="M -14,0 h 28" stroke="#6a4a2a" strokeWidth={3} /><path d={`M -14,0 l -6,100 q 20,10 40,0 l -6,-100 Z`} fill={["#d9503f", "#3b6ea5", "#e3a83b", "#4f8a4a", "#8e5aa8", "#e87a9a"][i]} stroke="#3a2f26" strokeWidth={1.2} /><path d="M -10,70 h 20 M -12,84 h 24" stroke="#fff" strokeWidth={3} opacity={0.6} /></g>)}
          <g transform={`translate(${x + w - 60},${y + h - 150})`}><ellipse cy={-40} rx={13} ry={15} fill="#d9a98a" /><path d="M -20,-24 h 40 l 14,110 h -68 Z" fill="#c43a6a" stroke="#6a1a3a" strokeWidth={1.6} /><rect x={-3} y={86} width={6} height={50} fill="#444" /></g>
        </g>
      );
    case "shoe":
      return (
        <g>
          {rows.map((ry, r) => Array.from({ length: Math.floor(w / 50) }).map((_, i) => <path key={r + "-" + i} d={`M ${x + 8 + i * 50},${ry} v -14 q 16,-12 26,-4 h 14 q 4,10 -2,18 Z`} fill={["#3a2a22", "#c8a050", "#e8e0d0", "#2a3a5a", "#8a3a2a"][Math.floor(rnd("s" + r, i) * 5)]} stroke="#1a1a1a" strokeWidth={1.4} />))}
        </g>
      );
    case "mobile":
      return (
        <g>
          {Array.from({ length: 6 }).map((_, i) => <g key={i} transform={`translate(${x + 26 + i * 44},${y + 120 - (i % 2) * 6})`}><rect x={-12} y={-44} width={24} height={44} rx={4} fill="#1a1a22" stroke="#555" strokeWidth={1.4} /><rect x={-9} y={-40} width={18} height={32} fill={cols[i % 7]} opacity={0.7} /></g>)}
          <rect x={x + 20} y={y + 26} width={w - 40} height={44} fill="#e6336c" opacity={0.85} />
        </g>
      );
    case "tailor":
      return (
        <g>
          {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M ${x + 20 + i * 52},${y + 8} l -8,70 h 32 l -8,-70 Z`} fill={cols[i]} stroke="#3a2f26" strokeWidth={1.2} />)}
          <g transform={`translate(${x + w * 0.3},${y + h - 120})`}><rect x={-60} width={120} height={14} fill="#6b4a2a" /><rect x={-50} y={14} width={10} height={86} fill="#4a3520" /><rect x={40} y={14} width={10} height={86} fill="#4a3520" /><rect x={-20} y={-34} width={44} height={34} fill="#3a3f46" stroke="#111" strokeWidth={1.6} /><circle cx={30} cy={-24} r={14} fill="none" stroke="#2a2d32" strokeWidth={4} /></g>
        </g>
      );
    case "tea":
      return (
        <g>
          {Array.from({ length: 5 }).map((_, i) => <g key={i} transform={`translate(${x + 28 + i * 46},${y + 96})`}><rect x={-14} y={-40} width={28} height={40} rx={5} fill="#d8e0e0" fillOpacity={0.6} stroke="#555" strokeWidth={1.4} /><path d="M -12,-24 h 24" stroke="#c88a3a" strokeWidth={10} opacity={0.7} /></g>)}
          <g transform={`translate(${x + w * 0.5},${y + h - 90})`}><path d="M -24,0 h 48 l -4,-52 h -40 Z" fill="#b8bcbc" stroke="#555" strokeWidth={1.6} /><path d="M 24,-40 q 22,-6 26,-24" stroke="#555" strokeWidth={6} fill="none" /></g>
        </g>
      );
  }
};
export { Flame as _Flame, bright as _bright };
export type { Light as _Light };
