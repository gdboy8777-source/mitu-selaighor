import React from "react";
import type { Timeline } from "../timeline";
import type { ActorFrame } from "../perform";
import { actorFrame, handWorldOf } from "../perform";
import { headCenterY } from "../skeleton";
import { CLIPS } from "./kit";
import { DYN, BATH_BUCKET } from "./dynState";
import { cookStationFor } from "./sites";

// ════════════════════════════════════════════════════════════════════════════════════════
//  v15 · PHYSICAL RIGS — "হাওয়ায় অ্যাকশন" বন্ধ।
//  প্রতিটি রিগ হাতের *আসল* বিশ্ব-অবস্থান (আগের/পরের ফ্রেম সহ) থেকে বস্তুর অবস্থান হিসাব করে:
//    • ছিপ: বাঁকা রড → ঝোলা সুতো → ভাসা/ডোবা ফাতনা → পানিতে ঢেউ → মাছ জল ছেড়ে ওঠে
//    • জাল: ভাঁজ করা গুচ্ছ → ছোড়া → বৃত্তে খুলে যায় → পানিতে পড়ে ঢেউ/ছিটা → ডুবে যায় → দড়ি টানে
//    • সাঁতার: নতুন নীল ব্লক নয়; শরীরের নিচের অংশ ঢেকে *জলরেখা* (নদীর রঙে) + ঢেউ + হাত-ঢোকার ছিটা
//    • দাঁড়: গলুইয়ের কাঁটায় পিভট; হাত ↔ ব্লেড লিভার; টানার সময় জলে, ফেরার সময় জলের ওপরে
//    • রান্না: হাঁড়ির *ভেতরে* খুন্তি (হাত→টিপ), সামনের দেয়াল খুন্তির নিচের অংশ ঢাকে
//    • কাপড় কাচা: পাথর, ঝোলা কাপড় (হাতের ইতিহাস), আছড়ানোর ছিটা, ভেজা দাগ, ফেনা
//    • নলকূপ/গোসল: হাতল হাতের সাথে ওঠে-নামে, পানি তখনই আসে; মগ বালতি থেকে ওঠে, মাথায় ঢালা হয়
//  সবই (timeline, frame)-এর খাঁটি ফাংশন।
// ════════════════════════════════════════════════════════════════════════════════════════

const INK = "#2b1d33";
type Pt = { x: number; y: number };
export interface RigOut { back?: React.ReactNode; mid?: React.ReactNode; front?: React.ReactNode; keepFx?: boolean; keepTool?: boolean }
export interface RC {
  a: ActorFrame; f: number; u: number; tl: Timeline; S: number; fc: 1 | -1; kind: string; dur: number;
  at: (df: number) => ActorFrame;
  hand: (h: "D" | "O", df?: number) => Pt;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const E = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const EO = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (u: number, a: number, b: number) => clamp01((u - a) / (b - a));
const P = (x: number, y: number): Pt => ({ x, y });
const lerpP = (p: Pt, q: Pt, t: number): Pt => P(lerp(p.x, q.x, t), lerp(p.y, q.y, t));
const rnd = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const qpath = (a: Pt, c: Pt, b: Pt) => `M ${a.x.toFixed(1)},${a.y.toFixed(1)} Q ${c.x.toFixed(1)},${c.y.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;

export function makeRC(a: ActorFrame, f: number, tl: Timeline, kind: string, dur: number): RC {
  const cache = new Map<number, ActorFrame>();
  const at = (df: number) => {
    const k = Math.round(df);
    if (k === 0) return a;
    let v = cache.get(k);
    if (!v) { v = actorFrame(tl, a.id, Math.max(0, f + k)); cache.set(k, v); }
    return v;
  };
  const dom = a.prof.dominant;
  const other = dom === "R" ? "L" : "R";
  const hand = (h: "D" | "O", df = 0) => handWorldOf(at(df), h === "D" ? dom : other);
  return { a, f, u: a.clip?.u ?? 0, tl, S: a.s, fc: a.face, kind, dur, at, hand };
}

// ───────── পানির উপাদান ─────────
const Rings: React.FC<{ x: number; y: number; age: number; rx?: number; n?: number; S: number; o?: number }> = ({ x, y, age, rx = 38, n = 3, S, o = 0.85 }) => {
  if (age < 0 || age > 70) return null;
  return (
    <g fill="none" strokeLinecap="round">
      {Array.from({ length: n }).map((_, i) => {
        const t = age - i * 7;
        if (t < 0 || t > 56) return null;
        const r = (6 + t * 1.5) * S * (rx / 38);
        const al = (1 - t / 56) * o;
        return (
          <g key={i}>
            <ellipse cx={x} cy={y + 1.5} rx={r} ry={r * 0.27} stroke="#1f3a33" strokeWidth={2.2 * S + 1} opacity={al * 0.35} />
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.27} stroke="#f2fbf6" strokeWidth={2.4 * S + 0.8} opacity={al} />
          </g>
        );
      })}
    </g>
  );
};
const Drops: React.FC<{ x: number; y: number; age: number; n?: number; seed?: number; power?: number; S: number; dirX?: number; col?: string }> = ({ x, y, age, n = 9, seed = 1, power = 1, S, dirX = 0, col = "#e8f6fb" }) => {
  if (age < 0 || age > 30) return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const ang = (rnd(seed * 31 + i) - 0.5) * 2.1 + dirX * 0.4;
        const v = (3.2 + rnd(seed * 17 + i * 3) * 4.2) * power * S;
        const px = x + Math.sin(ang) * v * age;
        const py = y - Math.cos(ang) * v * age * 1.05 + 0.5 * 0.62 * S * age * age;
        const al = 1 - age / 30;
        return <ellipse key={i} cx={px} cy={py} rx={(2.4 + rnd(i + seed) * 1.6) * S} ry={(3 + rnd(i + seed) * 1.8) * S} fill={col} stroke="#4b7f95" strokeWidth={1.1} opacity={al} />;
      })}
    </g>
  );
};
/** শর্তটি সত্য হওয়ার সবচেয়ে সাম্প্রতিক "ধাপ-পরিবর্তন" কত ফ্রেম আগে — স্প্ল্যাশ/ঢেউয়ের বয়স (-১ = ঘটেনি) */
function lastEvent(test: (df: number) => boolean, span = 16): number {
  for (let k = 0; k <= span; k++) if (test(-k) && !test(-k - 1)) return k;
  return -1;
}
const Fish: React.FC<{ x: number; y: number; rot: number; S: number; flop?: number }> = ({ x, y, rot, S, flop = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${S * 0.95})`}>
    <g transform={`rotate(${flop})`}>
      <path d="M -34,0 Q -8,-22 28,-2 Q -8,20 -34,0 Z" fill="#b8c8d8" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <path d="M -30,2 Q -6,14 24,2 Q -6,18 -30,2 Z" fill="#eef3f6" opacity={0.9} />
      <path d="M 26,-1 L 48,-16 L 44,0 L 48,16 Z" fill="#9fb2c4" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
      <path d="M -8,-14 L 0,-26 L 10,-12" fill="#9fb2c4" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <circle cx={-22} cy={-3} r={3} fill="#fff" stroke={INK} strokeWidth={1.6} /><circle cx={-22.6} cy={-3} r={1.2} fill={INK} />
    </g>
  </g>
);

/** জলরেখার পাতলা, দুই-পাশে মিলিয়ে-যাওয়া স্তর (নদীর নিজের রঙ) — আয়তক্ষেত্র নয় */
const WaterVeil: React.FC<{ id: string; cx: number; y: number; hw: number; depth: number; f: number; S: number; tint?: string; a?: number }> = ({ id, cx, y, hw, depth, f, S, tint = "#4f8c84", a = 0.8 }) => {
  const n = 14;
  const pts = Array.from({ length: n + 1 }).map((_, i) => {
    const x = cx - hw + (i / n) * hw * 2;
    const yy = y + Math.sin(f / 4.2 + i * 1.3) * 2.6 * S + Math.sin(f / 7 + i * 0.7) * 1.8 * S;
    return `${i ? "L" : "M"} ${x.toFixed(1)},${yy.toFixed(1)}`;
  });
  const line = pts.join(" ");
  return (
    <g>
      <defs>
        <linearGradient id={`wv-g-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tint} stopOpacity={a} /><stop offset="0.55" stopColor="#2f6a66" stopOpacity={a * 0.92} /><stop offset="1" stopColor="#1f4a4a" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`wv-h-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.22" stopColor="#fff" stopOpacity={1} /><stop offset="0.78" stopColor="#fff" stopOpacity={1} /><stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id={`wv-m-${id}`}><rect x={cx - hw} y={y - 20 * S} width={hw * 2} height={depth + 40 * S} fill={`url(#wv-h-${id})`} /></mask>
      </defs>
      <g mask={`url(#wv-m-${id})`}>
        <path d={`${line} L ${cx + hw},${y + depth} L ${cx - hw},${y + depth} Z`} fill={`url(#wv-g-${id})`} />
        <path d={line} fill="none" stroke="#143a36" strokeWidth={1.6} opacity={0.25} transform="translate(0,3)" />
        <path d={line} fill="none" stroke="#e8f8f2" strokeWidth={2.6 * S + 0.8} opacity={0.85} />
        {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${cx - hw * 0.8 + i * hw * 0.3},${y + 9 * S + (i % 2) * 8 * S} q 14,-4 28,0`} stroke="#d7f1ea" strokeWidth={1.8} fill="none" opacity={0.45 + 0.2 * Math.sin(f / 5 + i)} />)}
      </g>
    </g>
  );
};

// ═════════ ১. ছিপে মাছ ধরা ═════════
function fishingRig(c: RC, wait: boolean): RigOut {
  const { a, S, fc, u, f, dur } = c;
  const L = 240 * S;
  const phiOf = (fr: ActorFrame) => ((wait ? 62 : 50) + (fr.clip?.tr ?? 0) * 0.9) * Math.PI / 180;
  const tipOf = (df: number) => {
    const fr = c.at(df);
    const grip = c.hand("D", df);
    const phi = phiOf(fr);
    const d = P(fc * Math.sin(phi), -Math.cos(phi));
    return { grip, d, butt: P(grip.x - d.x * 44 * S, grip.y - d.y * 44 * S), tip: P(grip.x + d.x * L, grip.y + d.y * L) };
  };
  const cur = tipOf(0);
  const Wp = P(a.x + fc * (wait ? 330 : 400) * S, a.y - 70 * S);
  const uR = 0.25, uL = 0.4;
  const hump = (t: number) => Math.max(0, Math.sin(clamp01(t) * Math.PI));
  let B: Pt; let sag = 30 * S; let taut = 0; let fishAt: Pt | null = null; let fishRot = 0; let under = false;
  const rings: { x: number; y: number; age: number; rx?: number; n?: number }[] = [];
  const drops: { x: number; y: number; age: number; n: number; seed: number; power: number }[] = [];
  if (wait) {
    const nib = u > 0.58 && u < 0.7 ? hump((u - 0.58) / 0.06) * 11 * S : 0;
    B = P(Wp.x, Wp.y + Math.sin(f / 9) * 2.2 * S + nib);
    rings.push({ x: Wp.x, y: Wp.y + 4 * S, age: f % 80, n: 2, rx: 30 });
    if (u > 0.58 && u < 0.78) rings.push({ x: Wp.x, y: Wp.y + 4 * S, age: (u - 0.58) * dur, n: 3, rx: 40 });
    sag = 34 * S;
  } else if (u < uR) {
    const t = tipOf(-3);
    B = P(t.tip.x - fc * 9 * S + Math.sin(f / 5) * 4 * S, t.tip.y + 64 * S); sag = 6 * S;
  } else if (u < uL) {
    const tau = seg(u, uR, uL);
    const rel = tipOf(Math.round((uR - u) * dur)).tip;
    const pos = lerpP(rel, Wp, EO(tau * 1.05));
    B = P(pos.x, pos.y - Math.sin(tau * Math.PI) * 120 * S); sag = 40 * S * (1 - tau) + 8 * S;
  } else {
    const land = (u - uL) * dur;
    rings.push({ x: Wp.x, y: Wp.y + 4 * S, age: land, n: 3, rx: 44 });
    drops.push({ x: Wp.x, y: Wp.y, age: land, n: 7, seed: 3, power: 0.7 });
    const nib = (u > 0.5 && u < 0.54 ? hump((u - 0.5) / 0.04) : 0) * 9 * S + (u > 0.55 && u < 0.6 ? hump((u - 0.55) / 0.05) : 0) * 12 * S;
    B = P(Wp.x, Wp.y + Math.sin(f / 8) * 2 * S + nib);
    sag = 30 * S;
    if (u > 0.5 && u < 0.6) rings.push({ x: Wp.x, y: Wp.y + 4 * S, age: (u - 0.5) * dur, n: 2, rx: 30 });
    if (u >= 0.6) {
      taut = E(seg(u, 0.6, 0.64)); sag = lerp(30 * S, 2 * S, taut);
      under = u < 0.66;
      B = P(Wp.x, Wp.y + 14 * S);
      rings.push({ x: Wp.x, y: Wp.y + 4 * S, age: (u - 0.6) * dur, n: 3, rx: 56 });
      const tf = seg(u, 0.64, 0.84);
      if (tf > 0) {
        const hang = P(cur.tip.x - fc * 5 * S + Math.sin(f / 3) * 5 * S, cur.tip.y + 66 * S);
        const k = E(tf);
        fishAt = P(lerp(Wp.x, hang.x, k), lerp(Wp.y + 12 * S, hang.y, k) - Math.sin(tf * Math.PI) * 38 * S);
        fishRot = fc * (-30 + 80 * k) + Math.sin(f * 0.9) * 18 * (1 - k * 0.4);
        B = fishAt; under = tf < 0.18;
        if (tf < 0.5) drops.push({ x: Wp.x, y: Wp.y, age: tf * dur * 0.9, n: 10, seed: 9, power: 1.2 });
        else drops.push({ x: fishAt.x, y: fishAt.y + 26 * S, age: (f * 2) % 28, n: 3, seed: 4, power: 0.2 });
        taut = 1; sag = 3 * S;
      }
    }
  }
  const mid = lerpP(cur.tip, B, 0.5);
  const lineC = P(mid.x, mid.y + sag);
  // রডের বাঁক: ভার (টান) যত বেশি, তত বাঁকা — সবসময় নিচের দিকে
  const load = taut * 0.9 + (fishAt ? 0.7 : 0);
  const bend = (6 + load * 22) * S;
  const rdx = cur.tip.x - cur.butt.x, rdy = cur.tip.y - cur.butt.y; const rl = Math.hypot(rdx, rdy) || 1;
  let nx = -rdy / rl, ny = rdx / rl; if (ny < 0) { nx = -nx; ny = -ny; }
  const rodC = P((cur.butt.x + cur.tip.x) / 2 + nx * bend, (cur.butt.y + cur.tip.y) / 2 + ny * bend);
  const rodD = qpath(cur.butt, rodC, cur.tip);
  const lineD = qpath(cur.tip, lineC, B);
  const front = (
    <g>
      <path d={rodD} stroke={INK} strokeWidth={8 * S + 2} fill="none" strokeLinecap="round" />
      <path d={rodD} stroke="#8a6a34" strokeWidth={5.4 * S + 1} fill="none" strokeLinecap="round" />
      <circle cx={cur.grip.x - fc * 4 * S} cy={cur.grip.y + 5 * S} r={7 * S} fill="#4a4a50" stroke={INK} strokeWidth={2.6} />
      <circle cx={cur.tip.x} cy={cur.tip.y} r={2.6 * S + 1} fill={INK} />
      <path d={lineD} stroke={INK} strokeWidth={2.4 * S + 1} fill="none" opacity={0.3} />
      <path d={lineD} stroke="#f8f5e6" strokeWidth={2.4 * S + 0.8} fill="none" />
      {!fishAt && !under && (
        <g transform={`translate(${B.x},${B.y})`}>
          <ellipse cx={0} cy={3 * S} rx={8 * S} ry={2.5 * S} fill="#1f3a33" opacity={0.3} />
          <path d={`M 0,${-18 * S} L ${8 * S},0 L ${-8 * S},0 Z`} fill="#f4f1e2" stroke={INK} strokeWidth={2} />
          <path d={`M ${-8 * S},0 L ${8 * S},0 Q ${8 * S},${11 * S} 0,${11 * S} Q ${-8 * S},${11 * S} ${-8 * S},0 Z`} fill="#d9503f" stroke={INK} strokeWidth={2} />
        </g>
      )}
      {fishAt && <Fish x={fishAt.x} y={fishAt.y + 20 * S} rot={fishRot + 90 * (fishAt.y < Wp.y - 20 * S ? 1 : 0.4)} S={S * 0.8} flop={Math.sin(f * 1.1) * 14} />}
    </g>
  );
  const back = (
    <g>
      {rings.map((r, i) => <Rings key={i} x={r.x} y={r.y} age={r.age} rx={r.rx} n={r.n} S={S} />)}
      {under && <ellipse cx={Wp.x} cy={Wp.y + 8 * S} rx={26 * S} ry={7 * S} fill="#143a36" opacity={0.28} />}
      {drops.map((d, i) => <Drops key={i} {...d} S={S} />)}
    </g>
  );
  return { back, front };
}

// ═════════ ২. জাল ছোড়া (ভেসাল/ঝাঁকি জাল) ═════════
const NetDisc: React.FC<{ c: Pt; r: number; sq: number; rot: number; open: number; alpha: number; S: number; f: number }> = ({ c, r, sq, rot, open, alpha, S, f }) => {
  const N = 16;
  const rim = Array.from({ length: N }).map((_, i) => {
    const t = (i / N) * Math.PI * 2;
    const scal = 1 + 0.045 * Math.sin(t * N * 0.5 + f / 6) * open;
    return P(Math.cos(t) * r * scal, Math.sin(t) * r * sq * scal);
  });
  const ringAt = (k: number) => rim.map((p) => P(p.x * k, p.y * k));
  const poly = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") + " Z";
  return (
    <g transform={`translate(${c.x},${c.y}) rotate(${rot})`} opacity={alpha}>
      <path d={poly(rim)} fill="rgba(205,222,196,0.30)" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
      {[0.72, 0.46, 0.22].map((k, i) => <path key={i} d={poly(ringAt(k))} fill="none" stroke="#efe8cf" strokeWidth={1.6 * S + 0.6} opacity={0.85} />)}
      {rim.map((p, i) => <path key={i} d={`M 0,0 L ${p.x.toFixed(1)},${p.y.toFixed(1)}`} stroke="#efe8cf" strokeWidth={1.3 * S + 0.5} opacity={0.75} />)}
      {rim.map((p, i) => <circle key={"w" + i} cx={p.x} cy={p.y} r={3.2 * S + 0.8} fill="#6f7780" stroke={INK} strokeWidth={1.4} />)}
      <circle r={5 * S + 2} fill="#c9a86a" stroke={INK} strokeWidth={2.2} />
    </g>
  );
};
function castNetRig(c: RC): RigOut {
  const { a, S, fc, u, f, dur } = c;
  const hD = c.hand("D"), hO = c.hand("O");
  const grip = lerpP(hD, hO, 0.5);
  const Wp = P(a.x + fc * 400 * S, a.y - 140 * S);
  const uR = 0.55, uL = 0.74, uS = 0.8, uH = 0.93;
  const R0 = 150 * S;
  let net: React.ReactNode = null; let rope: React.ReactNode = null; let back: React.ReactNode = null; let center: Pt = grip;
  const ropeTo = (p: Pt, slack: number) => <path d={qpath(grip, P((grip.x + p.x) / 2, (grip.y + p.y) / 2 + slack), p)} stroke="#c9a86a" strokeWidth={2.6 * S + 0.8} fill="none" strokeLinecap="round" />;
  if (u < uR) {
    const lag = c.hand("D", -4);
    const sw = (lag.x - hD.x) * 0.9;
    const sp = E(seg(u, 0.36, uR));
    const bottom = P(grip.x + sw * 0.8 - fc * 8 * S, grip.y + (74 - 20 * sp) * S);
    const w = lerp(22, 52, sp) * S;
    net = (
      <g>
        <path d={`M ${grip.x},${grip.y} L ${bottom.x - w},${bottom.y} Q ${bottom.x},${bottom.y + 16 * S} ${bottom.x + w},${bottom.y} Z`} fill="rgba(205,222,196,0.55)" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        {[-0.6, -0.2, 0.2, 0.6].map((k, i) => <path key={i} d={`M ${grip.x},${grip.y} L ${bottom.x + k * w},${bottom.y + 4 * S}`} stroke="#efe8cf" strokeWidth={1.4} opacity={0.8} />)}
        {Array.from({ length: 7 }).map((_, i) => <circle key={i} cx={bottom.x - w + (i / 6) * w * 2} cy={bottom.y + (1 - Math.pow((i - 3) / 3, 2)) * 15 * S - 1} r={3.6 * S + 0.6} fill="#6f7780" stroke={INK} strokeWidth={1.4} />)}
      </g>
    );
    center = bottom;
  } else if (u < uL) {
    const tau = seg(u, uR, uL);
    const rel = c.hand("D", Math.round((uR - u) * dur));
    const pos = lerpP(P(rel.x + fc * 12 * S, rel.y - 8 * S), Wp, EO(tau * 1.02));
    center = P(pos.x, pos.y - Math.sin(tau * Math.PI) * 130 * S);
    const open = E(seg(tau, 0, 0.55));
    const r = lerp(34 * S, R0, open);
    const sq = lerp(0.9, 0.3, E(seg(tau, 0.4, 1)));
    net = <NetDisc c={center} r={r} sq={sq} rot={-fc * lerp(40, 4, open)} open={open} alpha={1} S={S} f={f} />;
    rope = ropeTo(center, 26 * S * (1 - tau) + 6 * S);
  } else {
    const age = (u - uL) * dur;
    const sink = E(seg(u, uS, uH));
    center = P(Wp.x, Wp.y + sink * 16 * S);
    const r = lerp(R0, R0 * 0.55, sink);
    back = (
      <g>
        <Rings x={Wp.x} y={Wp.y} age={age} rx={96} n={4} S={S} />
        <Drops x={Wp.x} y={Wp.y} age={age} n={14} seed={5} power={1.3} S={S} />
        {u > uS && u < uH + 0.03 && <Rings x={Wp.x} y={Wp.y} age={(u - uS) * dur} rx={70} n={2} S={S} o={0.6} />}
      </g>
    );
    net = <NetDisc c={center} r={r} sq={0.3} rot={0} open={1 - sink} alpha={1 - sink * 0.55} S={S} f={f} />;
    if (u > uH) {
      const k = E(seg(u, uH, 1));
      const pos = lerpP(Wp, P(grip.x + fc * 70 * S, grip.y + 20 * S), k);
      net = (
        <g>
          <path d={`M ${pos.x - 26 * S},${pos.y} Q ${pos.x},${pos.y - 36 * S} ${pos.x + 26 * S},${pos.y} L ${pos.x + 18 * S},${pos.y + 22 * S} L ${pos.x - 18 * S},${pos.y + 22 * S} Z`} fill="rgba(205,222,196,0.6)" stroke={INK} strokeWidth={3} />
          <Fish x={pos.x + 4 * S} y={pos.y + 6 * S} rot={20} S={S * 0.5} flop={Math.sin(f) * 18} />
        </g>
      );
      center = pos;
    }
    rope = ropeTo(center, lerp(4, 24, 1 - sink) * S);
  }
  return { back, front: <g>{rope}{net}</g> };
}

// ═════════ ৩. সাঁতার — নদীর জলের ভেতরেই ═════════
function swimRig(c: RC): RigOut {
  const { a, S, fc, f, kind } = c;
  const back = kind === "swim_backstroke";
  const W = a.y - 150 * S + (back ? 12 * S : 0);
  const splashes = (["D", "O"] as const).map((h, i) => {
    const age = lastEvent((df) => c.hand(h, df).y > W - 4 * S, 14);
    return age >= 0 ? { x: c.hand(h, -age).x, y: W, age, seed: i + 2 } : null;
  }).filter(Boolean) as { x: number; y: number; age: number; seed: number }[];
  const wake = (
    <g>
      <Rings x={a.x} y={W + 6 * S} age={f % 64} rx={90} n={3} S={S} o={0.7} />
      <Rings x={a.x - fc * 60 * S} y={W + 12 * S} age={(f + 30) % 64} rx={120} n={2} S={S} o={0.45} />
      <path d={`M ${a.x - fc * 40 * S},${W + 4} l ${-fc * 150 * S},${-10 * S} M ${a.x - fc * 40 * S},${W + 4} l ${-fc * 150 * S},${22 * S}`} stroke="#eaf8f2" strokeWidth={2.2} opacity={0.5} fill="none" strokeLinecap="round" />
    </g>
  );
  const front = (
    <g>
      <WaterVeil id={a.id} cx={a.x} y={W} hw={230 * S} depth={150 * S} f={f} S={S} />
      {splashes.map((s, i) => <Drops key={i} x={s.x} y={s.y} age={s.age} n={8} seed={s.seed} power={1.1} S={S} />)}
      <Drops x={a.x - fc * 70 * S} y={W} age={(f * 2) % 24} n={5} seed={7} power={0.6} S={S} />
    </g>
  );
  return { back: wake, front };
}

// ═════════ ৪. দাঁড় টানা — গলুইয়ের কাঁটায় পিভট ═════════
function rowRig(c: RC): RigOut {
  const { a, S, fc, f } = c;
  const water = a.y + 16 * S;
  const pivot = P(a.x - fc * 2 * S, a.y - 38 * S);
  const hD = c.hand("D"), hO = c.hand("O");
  const H = lerpP(hD, hO, 0.5);
  const hp = lerpP(c.hand("D", -2), c.hand("O", -2), 0.5);
  const vel = (H.x - hp.x) * fc; // + = হাত সামনে (ঠেলা → ব্লেড পেছনে সরে)
  const drive = E((vel + 1) / 5);
  let dx = pivot.x - H.x, dy = pivot.y - H.y; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
  if (dy < 0.35) { dy = 0.35; const k = Math.hypot(dx, dy); dx /= k; dy /= k; }
  const dep = lerp(-34 * S, 30 * S, drive);
  const t = Math.min(240 * S, Math.max(40 * S, (water + dep - pivot.y) / dy));
  const Bc = P(pivot.x + dx * t, pivot.y + dy * t);
  const tail = P(H.x - dx * 26 * S, H.y - dy * 26 * S);
  const bladeA = P(Bc.x - dx * 34 * S, Bc.y - dy * 34 * S), bladeB = P(Bc.x + dx * 34 * S, Bc.y + dy * 34 * S);
  const nx = -dy, ny = dx;
  const inWater = Bc.y > water - 2 * S;
  const dv = (df: number) => (c.hand("D", df).x - c.hand("D", df - 2).x) * fc;
  const catchAge = lastEvent((df) => dv(df) > 0.5, 12);
  const exitAge = lastEvent((df) => dv(df) <= 0.5, 12);
  const front = (
    <g>
      <rect x={pivot.x - 16 * S} y={pivot.y + 3 * S} width={32 * S} height={8 * S} rx={3} fill="#6b4a2a" stroke={INK} strokeWidth={2.6} />
      <rect x={pivot.x - 3 * S} y={pivot.y - 12 * S} width={6 * S} height={16 * S} rx={2} fill="#4a3320" stroke={INK} strokeWidth={2} />
      <line x1={tail.x} y1={tail.y} x2={bladeA.x} y2={bladeA.y} stroke={INK} strokeWidth={8 * S + 2} strokeLinecap="round" />
      <line x1={tail.x} y1={tail.y} x2={bladeA.x} y2={bladeA.y} stroke="#9a6a3a" strokeWidth={5 * S + 1} strokeLinecap="round" />
      <path d={`M ${bladeA.x + nx * 11 * S},${bladeA.y + ny * 11 * S} L ${bladeB.x + nx * 15 * S},${bladeB.y + ny * 15 * S} L ${bladeB.x - nx * 15 * S},${bladeB.y - ny * 15 * S} L ${bladeA.x - nx * 11 * S},${bladeA.y - ny * 11 * S} Z`} fill="#c9a24a" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" opacity={inWater ? 0.88 : 1} />
      {inWater && <path d={`M ${Bc.x - 46 * S},${water} L ${Bc.x + 46 * S},${water} L ${Bc.x + 46 * S},${water + 52 * S} L ${Bc.x - 46 * S},${water + 52 * S} Z`} fill="#2f6a66" opacity={0.16} />}
      {inWater && <ellipse cx={Bc.x} cy={water + 1} rx={26 * S} ry={6 * S} fill="none" stroke="#f2fbf6" strokeWidth={2.4} opacity={0.85} />}
      {catchAge >= 0 && <Drops x={Bc.x} y={water} age={catchAge} n={8} seed={11} power={0.9} S={S} />}
      {exitAge >= 0 && <Drops x={Bc.x} y={water} age={exitAge} n={9} seed={12} power={1.2} S={S} dirX={-fc} />}
      {!inWater && Array.from({ length: 4 }).map((_, i) => { const t2 = ((f * 1.6 + i * 6) % 22) / 22; return <ellipse key={i} cx={bladeB.x + (i - 1.5) * 4 * S} cy={bladeB.y + t2 * 40 * S} rx={1.8 * S + 0.6} ry={3 * S + 0.8} fill="#e8f6fb" stroke="#4b7f95" strokeWidth={1} opacity={1 - t2} />; })}
    </g>
  );
  const back = (
    <g>
      <Rings x={Bc.x} y={water + 2} age={catchAge >= 0 ? catchAge * 2 : (f * 1.5) % 60} rx={60} n={2} S={S} o={0.65} />
      <path d={`M ${a.x - fc * 120 * S},${water + 4 * S} q ${-fc * 80},-5 ${-fc * 190},0 M ${a.x - fc * 100 * S},${water + 14 * S} q ${-fc * 80},4 ${-fc * 170},0`} stroke="#eaf8f2" strokeWidth={2.2} fill="none" opacity={0.45} strokeDasharray="14 12" strokeDashoffset={f * 3 * fc} />
    </g>
  );
  return { back, front };
}

// ═════════ ৫. রান্না — হাঁড়ির ভেতরে খুন্তি ═════════
const meanHand = (c: RC, h: "D" | "O", n = 8, step = 3): Pt => {
  let x = 0, y = 0;
  for (let i = 0; i < n; i++) { const p = c.hand(h, -i * step); x += p.x; y += p.y; }
  return P(x / n, y / n);
};
function stirRig(c: RC): RigOut {
  const { a, S, fc, f } = c;
  const G = c.hand("D");
  const Hm = meanHand(c, "D", 7, 3);
  const st = cookStationFor(c.tl, c.kind); // v17: স্থির চুলা (বা দৃশ্যের নিজস্ব স্টেশন) — হাতে-বওয়া হাঁড়ি নয়
  const C = st ? P(st.x, st.rimY) : P(Hm.x + fc * 6 * S, Hm.y + 22 * S);
  const rx = st ? st.rx : 50 * S, ry = st ? st.ry : 14 * S;
  const soupY = C.y + ry * 0.55;
  const th = Math.atan2((G.y - Hm.y) * 2.2, G.x - Hm.x);
  const tip = P(C.x + Math.cos(th) * rx * 0.42, soupY + 8 * S + Math.sin(th) * ry * 0.35);
  let dx = tip.x - G.x, dy = tip.y - G.y; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
  const hit = P(G.x + dx * Math.max(0, (soupY - G.y) / Math.max(0.2, dy)), soupY);
  const sh0 = P(G.x - dx * 18 * S, G.y - dy * 18 * S);
  const own = !st;
  const potBack = own ? (
    <g>
      <path d={`M ${C.x - rx * 0.95},${a.y - 2 * S} L ${C.x - rx * 0.78},${C.y + 54 * S} L ${C.x + rx * 0.78},${C.y + 54 * S} L ${C.x + rx * 0.95},${a.y - 2 * S} Z`} fill="#a86a48" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={C.x} cy={a.y - 14 * S} rx={rx * 0.3} ry={9 * S} fill={INK} />
      <path d={`M ${C.x - 12 * S},${a.y - 8 * S} q ${4 + Math.sin(f / 2) * 3},${-18 * S} ${12 * S},${-30 * S} q 6,${14 * S} ${10 * S},${24 * S} Z`} fill="#ff9a2a" opacity={0.95} />
      <ellipse cx={C.x} cy={C.y} rx={rx} ry={ry} fill="#2a2326" stroke={INK} strokeWidth={4} />
      <ellipse cx={C.x} cy={soupY} rx={rx * 0.86} ry={ry * 0.72} fill="#b8602a" stroke="#6a3416" strokeWidth={2} />
      {Array.from({ length: 6 }).map((_, i) => { const p = ((f * 0.7 + i * 11) % 30) / 30; return <circle key={i} cx={C.x + (rnd(i + 3) - 0.5) * rx * 1.3} cy={soupY + (rnd(i + 9) - 0.5) * ry * 0.8} r={(2 + p * 4) * S} fill="#e8a060" stroke="#7a3c18" strokeWidth={1.2} opacity={1 - p * 0.8} />; })}
    </g>
  ) : null;
  const potFront = own ? (
    <g>
      <path d={`M ${C.x - rx},${C.y} Q ${C.x - rx * 1.08},${C.y + 40 * S} ${C.x - rx * 0.62},${C.y + 56 * S} L ${C.x + rx * 0.62},${C.y + 56 * S} Q ${C.x + rx * 1.08},${C.y + 40 * S} ${C.x + rx},${C.y} Q ${C.x},${C.y + ry * 2.1} ${C.x - rx},${C.y} Z`} fill="#6a6f78" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${C.x - rx * 0.8},${C.y + 18 * S} Q ${C.x - rx * 0.9},${C.y + 40 * S} ${C.x - rx * 0.5},${C.y + 52 * S}`} stroke="#aab2ba" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d={`M ${C.x - rx},${C.y} Q ${C.x},${C.y + ry * 2.1} ${C.x + rx},${C.y}`} fill="none" stroke="#c9d0d8" strokeWidth={3.6} />
    </g>
  ) : null;
  const ladle = (
    <g>
      <ellipse cx={tip.x} cy={soupY + 2} rx={(12 + Math.sin(f / 2) * 2) * S} ry={3.4 * S} fill="none" stroke="#f6d8a8" strokeWidth={2} opacity={0.8} />
      <line x1={sh0.x} y1={sh0.y} x2={hit.x} y2={hit.y} stroke={INK} strokeWidth={7 * S + 2} strokeLinecap="round" />
      <line x1={sh0.x} y1={sh0.y} x2={hit.x} y2={hit.y} stroke="#b9c0c8" strokeWidth={4.2 * S + 1} strokeLinecap="round" />
    </g>
  );
  return { back: potBack, mid: ladle, front: potFront, keepFx: true };
}
function rotiRig(c: RC): RigOut {
  const { a, S, fc, f, u } = c;
  const Hm = meanHand(c, "D", 8, 3);
  const C = P(Hm.x + fc * 4 * S, Hm.y + 30 * S);
  const r = lerp(16, 44, E(u * 1.6)) * S;
  const rollX = c.hand("D").x - Hm.x;
  const back = (
    <g>
      <path d={`M ${C.x - 70 * S},${a.y - 2 * S} L ${C.x - 62 * S},${C.y + 14 * S} L ${C.x + 62 * S},${C.y + 14 * S} L ${C.x + 70 * S},${a.y - 2 * S} Z`} fill="#8a5a3a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={C.x} cy={C.y + 8 * S} rx={74 * S} ry={13 * S} fill="#d1a85a" stroke={INK} strokeWidth={3.4} />
      <ellipse cx={C.x} cy={C.y + 7 * S} rx={r} ry={r * 0.26} fill="#f4e8c8" stroke="#bfa56a" strokeWidth={2} />
    </g>
  );
  const pin = (
    <g>
      <rect x={C.x + rollX * 0.6 - 48 * S} y={C.y - 2 * S} width={96 * S} height={9 * S} rx={4.5} fill="#d9b25a" stroke={INK} strokeWidth={3} />
      {Array.from({ length: 4 }).map((_, i) => <circle key={i} cx={C.x + (rnd(i + Math.floor(f / 8)) - 0.5) * 60 * S} cy={C.y - 8 * S - ((f * 1.3 + i * 9) % 20)} r={1.8 * S + 0.6} fill="#fff" opacity={0.6} />)}
    </g>
  );
  return { back, mid: pin };
}
function wokRig(c: RC): RigOut {
  const { a, S, fc, f } = c;
  const G = c.hand("D");
  const Hm = meanHand(c, "D", 6, 2);
  const ang = (G.y - Hm.y) * -0.9 + 6;
  const wc = P(G.x + fc * 40 * S, G.y + 6 * S);
  const vy = G.y - c.hand("D", -2).y;
  const sx = Hm.x + fc * 40 * S;
  const back = (
    <g>
      <path d={`M ${sx - 56 * S},${a.y - 2 * S} L ${sx - 44 * S},${a.y - 46 * S} L ${sx + 44 * S},${a.y - 46 * S} L ${sx + 56 * S},${a.y - 2 * S} Z`} fill="#a86a48" stroke={INK} strokeWidth={3} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${sx + (i - 1) * 22 * S},${a.y - 46 * S} q ${3 + Math.sin(f / 2 + i) * 3},${-22 * S} ${(i - 1) * 4},${-(36 + (i % 2) * 14) * S} q 8,${16 * S} 0,${34 * S} Z`} fill="#ff9a2a" stroke="#d9503f" strokeWidth={1.6} opacity={0.9} />)}
    </g>
  );
  const items = Array.from({ length: 6 }).map((_, i) => {
    const air = clamp01(-vy / 6);
    const hh = (22 + rnd(i) * 30) * S * air;
    return <circle key={i} cx={wc.x + (i - 2.5) * 9 * S + Math.sin(f / 2 + i) * 2} cy={wc.y - 14 * S - hh} r={(3.4 + rnd(i + 4) * 2) * S} fill={["#6aa84f", "#e8a03a", "#d9503f", "#f4e8c8", "#6aa84f", "#e8a03a"][i]} stroke={INK} strokeWidth={1.2} />;
  });
  const front = (
    <g transform={`translate(${wc.x},${wc.y}) scale(${fc},1) rotate(${ang})`}>
      <path d={`M ${-40 * S},${-2 * S} Q 0,${34 * S} ${40 * S},${-2 * S} Z`} fill="#3a3a42" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      <path d={`M ${-30 * S},${6 * S} Q 0,${22 * S} ${30 * S},${6 * S}`} stroke="#6a6a74" strokeWidth={3} fill="none" opacity={0.7} />
      <line x1={-40 * S} y1={-2 * S} x2={-76 * S} y2={-4 * S} stroke={INK} strokeWidth={7 * S + 2} strokeLinecap="round" />
      <line x1={-40 * S} y1={-2 * S} x2={-76 * S} y2={-4 * S} stroke="#555" strokeWidth={4 * S + 1} strokeLinecap="round" />
    </g>
  );
  return { back, mid: <g>{items}</g>, front, keepFx: true };
}

// ═════════ ৬. কাপড় কাচা (আছড়ে) — পাথর, ঝোলা কাপড়, ছিটা, ভেজা দাগ ═════════
function washRig(c: RC): RigOut {
  const { a, S, fc, f } = c;
  const hD = c.hand("D"), hO = c.hand("O");
  const grip = lerpP(hD, hO, 0.5);
  // পাথর হাতের নাগালের সর্বনিম্ন বিন্দুর নিচে: প্রতি আছড়ানোয় কাপড় সত্যিই পাথরে পড়ে
  let lowY = -1e9, sumX = 0;
  for (let i = 0; i < 12; i++) { const g = c.hand("D", -i * 1.5); lowY = Math.max(lowY, g.y); sumX += g.x; }
  const stone = { x: sumX / 12 + fc * 64 * S, y: lowY + 44 * S };
  const N = 5;
  const chain: Pt[] = [grip];
  for (let i = 1; i <= N; i++) {
    const base = lerpP(c.hand("D", -i * 2.2), c.hand("O", -i * 2.2), 0.5);
    chain.push(P(base.x + fc * i * 8 * S, base.y + i * 24 * S));
  }
  const slamAge = lastEvent((df) => c.hand("D", df).y > lowY - 14 * S, 14);
  const flat = slamAge >= 0 && slamAge < 6 ? 1.6 : 1;
  const pts = chain.map((p) => P(p.x, Math.min(p.y, stone.y - 8 * S)));
  const wd = (i: number) => (14 + i * 6) * S * flat;
  const left = pts.map((p, i) => P(p.x - wd(i), p.y));
  const right = pts.map((p, i) => P(p.x + wd(i), p.y)).reverse();
  const poly = [...left, ...right].map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") + " Z";
  const wet = clamp01(f / 90);
  const back = (
    <g>
      <path d={`M ${stone.x - 78 * S},${stone.y + 24 * S} L ${stone.x - 70 * S},${stone.y} L ${stone.x + 70 * S},${stone.y} L ${stone.x + 82 * S},${stone.y + 24 * S} Z`} fill="#9a9a96" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <path d={`M ${stone.x - 70 * S},${stone.y} L ${stone.x + 70 * S},${stone.y} L ${stone.x + 60 * S},${stone.y - 11 * S} L ${stone.x - 58 * S},${stone.y - 11 * S} Z`} fill="#bdbdb6" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <ellipse cx={stone.x} cy={stone.y - 6 * S} rx={(34 + wet * 22) * S} ry={4.4 * S} fill="#4a5a58" opacity={0.35 + wet * 0.25} />
      {Array.from({ length: 7 }).map((_, i) => <circle key={i} cx={stone.x - 46 * S + rnd(i) * 92 * S} cy={stone.y - 8 * S - rnd(i + 5) * 5 * S} r={(2.6 + rnd(i + 2) * 3.6) * S} fill="#fff" stroke="#a8c8d8" strokeWidth={1.2} opacity={0.9} />)}
      <g transform={`translate(${stone.x + 120 * S},${a.y})`}>
        <path d={`M ${-24 * S},0 L ${-20 * S},${-44 * S} L ${20 * S},${-44 * S} L ${24 * S},0 Z`} fill="#3f7ab0" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <ellipse cx={0} cy={-44 * S} rx={20 * S} ry={5 * S} fill="#9ad4ee" stroke={INK} strokeWidth={2.4} />
        <rect x={-46 * S} y={-8 * S} width={18 * S} height={8 * S} rx={3} fill="#f4e4a0" stroke="#8a7a2a" strokeWidth={1.8} />
      </g>
    </g>
  );
  const front = (
    <g>
      <path d={poly} fill="#6aa5d9" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <path d={pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")} stroke="#3f6f9f" strokeWidth={2} fill="none" opacity={0.6} strokeDasharray="8 7" />
      {slamAge >= 0 && <Drops x={stone.x - fc * 10 * S} y={stone.y - 10 * S} age={slamAge} n={14} seed={21} power={1.5} S={S} dirX={-fc} />}
      {slamAge >= 0 && slamAge < 8 && <g stroke={INK} strokeWidth={3.4} strokeLinecap="round" opacity={1 - slamAge / 8}>{[-1, 0, 1].map((k) => <line key={k} x1={stone.x + k * 30 * S} y1={stone.y - 16 * S} x2={stone.x + k * 44 * S} y2={stone.y - 34 * S} />)}</g>}
    </g>
  );
  return { back, front };
}

// ═════════ ৭. গোসল: মগ বালতি থেকে ওঠে, মাথায় ঢালা হয় ═════════
function pourRig(c: RC): RigOut {
  const { a, S, fc, f, u } = c;
  const G = c.hand("D");
  const kHead = E(seg(u, 0.38, 0.52)) * (1 - E(seg(u, 0.82, 0.94)));
  const tilt = kHead * 108;
  const dipping = u < 0.24;
  const flowing = tilt > 58;
  const head = P(a.x, a.y + headCenterY(a.d, a.P) * S);
  const water = BATH_BUCKET.waterY(DYN.bucket.level);
  const headTop = P(head.x + fc * 2 * S, head.y - 38 * S);
  const sx = G.x + fc * 34 * S, sy = G.y - 44 * S;
  const mug = (
    <g transform={`translate(${G.x},${G.y}) scale(${fc * 2},2) rotate(${tilt})`}>
      <path d={`M ${-14 * S},${-26 * S} L ${-11 * S},${2 * S} L ${11 * S},${2 * S} L ${14 * S},${-26 * S} Z`} fill="#e3a83b" stroke="#7a5a1a" strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={0} cy={-26 * S} rx={14 * S} ry={3.4 * S} fill="#9ad4ee" stroke="#7a5a1a" strokeWidth={2.2} />
      <path d={`M ${14 * S},${-20 * S} q ${14 * S},${2 * S} 0,${12 * S}`} stroke="#7a5a1a" strokeWidth={3} fill="none" />
    </g>
  );
  const drip = !dipping && !flowing && u < 0.45 ? <Drops x={G.x} y={G.y} age={(f * 2) % 26} n={3} seed={51} power={0.2} S={S} /> : null;
  const stream = flowing ? (
    <g>
      <path d={`M ${sx},${sy} Q ${sx + fc * 6 * S},${(sy + headTop.y) / 2 + 6 * S} ${headTop.x},${headTop.y}`} stroke="#bfe6f4" strokeWidth={5 * S + 1.5} fill="none" strokeLinecap="round" opacity={0.92} />
      <path d={`M ${sx},${sy} Q ${sx + fc * 6 * S},${(sy + headTop.y) / 2 + 6 * S} ${headTop.x},${headTop.y}`} stroke="#4b7f95" strokeWidth={1.2} fill="none" opacity={0.6} strokeDasharray="6 8" strokeDashoffset={-f * 4} />
      {[-1, 0, 1].map((k) => <path key={k} d={`M ${head.x + k * 22 * S},${head.y - 20 * S} q ${k * 8 * S},${50 * S} ${k * 4 * S},${110 * S}`} stroke="#bfe6f4" strokeWidth={3 * S + 1} fill="none" strokeLinecap="round" opacity={0.5} strokeDasharray="10 12" strokeDashoffset={-f * 3} />)}
      <Drops x={headTop.x} y={headTop.y} age={(f * 2) % 22} n={7} seed={31} power={0.8} S={S} />
      <Drops x={a.x - fc * 28 * S} y={a.y - 120 * S} age={(f * 2 + 9) % 24} n={5} seed={33} power={0.6} S={S} dirX={-1} />
      <ellipse cx={a.x} cy={a.y + 4 * S} rx={(40 + ((f * 2) % 40)) * S} ry={10 * S} fill="none" stroke="#e8f6fb" strokeWidth={2.4} opacity={0.5} />
    </g>
  ) : null;
  const dip = dipping ? (
    <g>
      <Rings x={BATH_BUCKET.x + 2} y={water} age={f % 40} rx={26} n={2} S={BATH_BUCKET.s} />
      {G.y > water - 14 * S && <Drops x={G.x} y={water} age={(f * 2) % 24} n={4} seed={41} power={0.5} S={S} />}
    </g>
  ) : null;
  return { mid: <g>{stream}{mug}{drip}{dip}</g>, keepFx: false };
}


// ═════════ v17 · স্থির চুলার কড়াই (ভাজা) — কড়াই চুলাতেই, খুন্তি কড়াইয়ে, উপাদান লাফায় ═════════
function wokRig17(c: RC): RigOut {
  const o = stirRig(c);
  const st = cookStationFor(c.tl, c.kind);
  if (!st) return o;
  const { f, S } = c;
  const bits = (
    <g>
      {Array.from({ length: 7 }).map((_, j) => {
        const p = (f * 0.07 + j / 7) % 1, h = 4 * p * (1 - p) * 30 * S;
        const col = ["#7fb04a", "#c4553a", "#e9e2c8", "#d9a441"][j % 4];
        return <ellipse key={j} cx={st.x + (rnd(j + 3) - 0.5) * st.rx * 1.2} cy={st.rimY - 4 * S - h} rx={4 * S + 0.8} ry={3 * S + 0.6} fill={col} stroke={INK} strokeWidth={1.2} />;
      })}
    </g>
  );
  return { ...o, mid: <g>{o.mid}{bits}</g> };
}
// ═════════ v17 · রুটি — তাওয়ায় রুটি, হাতে বেলুন (বেলনা) ═════════
function rotiRig17(c: RC): RigOut {
  const { f, S, u } = c;
  const st = cookStationFor(c.tl, c.kind);
  if (!st) return rotiRig(c);
  const D = c.hand("D"), O = c.hand("O");
  const mx = (D.x + O.x) / 2, my = (D.y + O.y) / 2;
  const dx = D.x - O.x, dy = D.y - O.y, L = Math.hypot(dx, dy) || 1;
  const r = lerp(14, 40, E(u * 1.5)) * S, puff = u > 0.7 ? Math.sin((u - 0.7) * 10) * 3 * S : 0;
  const pin = (
    <g strokeLinecap="round">
      <line x1={mx - (dx / L) * 46 * S} y1={my - (dy / L) * 46 * S} x2={mx + (dx / L) * 46 * S} y2={my + (dy / L) * 46 * S} stroke={INK} strokeWidth={9 * S + 2} />
      <line x1={mx - (dx / L) * 46 * S} y1={my - (dy / L) * 46 * S} x2={mx + (dx / L) * 46 * S} y2={my + (dy / L) * 46 * S} stroke="#d9b25a" strokeWidth={6 * S + 1} />
    </g>
  );
  const roti = (
    <g>
      <ellipse cx={st.x} cy={st.rimY - 6 * S - puff} rx={r} ry={r * 0.22} fill="#f4e8c8" stroke="#bfa56a" strokeWidth={2} />
      {u > 0.5 && <ellipse cx={st.x + 6} cy={st.rimY - 7 * S - puff} rx={r * 0.35} ry={r * 0.07} fill="#c98a42" opacity={0.7} />}
      {Array.from({ length: 4 }).map((_, i) => <circle key={i} cx={st.x + (rnd(i + Math.floor(f / 8)) - 0.5) * 50 * S} cy={st.rimY - 14 * S - ((f * 1.3 + i * 9) % 20)} r={1.8 * S + 0.6} fill="#fff" opacity={0.55} />)}
    </g>
  );
  return { mid: <g>{roti}{pin}</g>, keepFx: true };
}
// ═════════ v17 · গাছে জল — ঝারি/জগের ঠোঁট থেকে ধারা সোজা মঞ্চের গাছে ═════════
function waterPlantRig(c: RC): RigOut {
  const { f, S, u, fc, a } = c;
  const si = c.tl.scene.sites?.find((q) => q.kind === "plant");
  if (!si) return { keepTool: true };
  const G = c.hand("D");
  const k = (a.s / 0.72);
  const tx = si.x + si.face * 107 * k, ty = si.y - 128 * k;
  const sx = G.x + fc * 40 * S, sy = G.y + 4 * S;
  const run = u > 0.25 && u < 0.88;
  const mid = run ? (
    <g>
      <path d={`M ${sx},${sy} Q ${(sx + tx) / 2 + fc * 6},${sy + 30 * S} ${tx},${ty}`} stroke="#bfe0f2" strokeWidth={3.6 * S + 1} fill="none" strokeLinecap="round" strokeDasharray="7 5" strokeDashoffset={-f * 2.5} opacity={0.92} />
      {Array.from({ length: 4 }).map((_, j) => { const p = ((f * 0.9 + j * 6) % 20) / 20; return <circle key={j} cx={tx + (j - 1.5) * 9 * k + fc * p * 6} cy={ty + 6 - Math.sin(p * Math.PI) * 14 * k} r={2.4 * S + 0.6} fill="#bfe0f2" opacity={0.85 * (1 - p)} />; })}
    </g>
  ) : null;
  return { mid, keepTool: true, keepFx: true };
}

// ═════════ রেজিস্ট্রি ═════════
type RigFn = (c: RC) => RigOut;
const CLIP_RIGS: Record<string, RigFn> = {
  fishing_cast_reel: (c) => fishingRig(c, false),
  fishing_wait_float: (c) => fishingRig(c, true),
  cast_net_jal: castNetRig,
  swim_freestyle: swimRig, swim_breaststroke: swimRig, swim_backstroke: swimRig, swim_butterfly: swimRig,
  row_boat: rowRig, nouka_baich_cheer: rowRig,
  stir_pot: stirRig, cook_roti: rotiRig17, wok_toss_cook: wokRig17, water_plant: waterPlantRig,
  wash_clothes: washRig,
};
const ACT_RIGS: Record<string, RigFn> = { pour: pourRig };
export const RIG_CLIP_IDS = Object.keys(CLIP_RIGS);

export interface RigItem { key: string; y: number; node: React.ReactNode }
/** এই ফ্রেমে ফিজিক্যাল রিগ আছে এমন ক্লিপ/অ্যাকশনের আইটেম + কোন অভিনেতার ডিফল্ট টুল/ইফেক্ট বাদ যাবে */
export function rigItems(actors: ActorFrame[], f: number, tl: Timeline | undefined): { items: RigItem[]; skipTool: Set<string>; skipFx: Set<string> } {
  const items: RigItem[] = [];
  const skipTool = new Set<string>(), skipFx = new Set<string>();
  if (!tl) return { items, skipTool, skipFx };
  for (const a of actors) {
    if (!a.visible) continue;
    let out: RigOut | null = null;
    if (a.clip && CLIP_RIGS[a.clip.kind]) {
      const kind = a.clip.kind;
      out = CLIP_RIGS[kind](makeRC(a, f, tl, kind, CLIPS[kind].dur));
      if (!out.keepTool) skipTool.add(a.id);
      if (!out.keepFx) skipFx.add(a.id);
    } else {
      const act = tl.extras.acts.find((q) => q.who === a.id && ACT_RIGS[q.kind] && f >= q.f0 && f <= q.f1);
      if (act) {
        const u = (f - act.f0) / Math.max(1, act.f1 - act.f0);
        const rc = makeRC(a, f, tl, act.kind, act.f1 - act.f0);
        rc.u = u;
        out = ACT_RIGS[act.kind](rc);
      }
    }
    if (!out) continue;
    const ay = a.y + a.sit * 34; // বসা চরিত্র সিটের লেয়ারে আঁকা হয় — রিগ তার সামনে/পেছনে ঠিক সেই হিসাবে
    if (out.back) items.push({ key: `rig-b-${a.id}`, y: ay - 0.2, node: out.back });
    if (out.mid) items.push({ key: `rig-m-${a.id}`, y: ay + 0.55, node: out.mid });
    if (out.front) items.push({ key: `rig-f-${a.id}`, y: ay + 0.7, node: out.front });
  }
  return { items, skipTool, skipFx };
}
