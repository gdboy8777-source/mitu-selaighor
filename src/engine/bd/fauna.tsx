import React, { useId } from "react";
import { frand } from "../math";
import { mat, mix, useLight } from "./light";
import { kk } from "./world";
import { ENGINE } from "../fx";

/** v9: র‍্যান্ডম বিরল ঘটনা (খুব কম সময়ে) — (ফ্রেম, বীজ)-এর খাঁটি ফাংশন। period ফ্রেমের প্রতিটি "স্লটে" p সম্ভাবনায় dur ফ্রেমের ঘটনা ঘটে। */
export function slot(f: number, key: string, ph: number, period: number, p: number, dur: number): { u: number; k: number } | null {
  const k = Math.floor((f + ph * 131) / period);
  const sd = ENGINE.vseed * 7 + ph * 13;
  if (frand(key + sd, k) > p) return null;
  const start = k * period + frand(key + "o" + sd, k) * Math.max(1, period - dur) - ph * 131;
  const u = (f - start) / dur;
  return u >= 0 && u <= 1 ? { u, k } : null;
}

// ═════════════════════════════════════════════════════════════════════════════════════
//  বাস্তব স্কেল (Real-world scale): ১ মিটার ≈ 223px (মানুষ ১.৬৫ মি ≈ ৩৬৮px, depth-scale কে = ১.০ এ)
//  প্রতিটি প্রাণী নিজের আসল উচ্চতা (মি) থেকে স্কেল পায় এবং গভীরতা অনুযায়ী মানুষের মতোই ছোট-বড় হয়।
// ═════════════════════════════════════════════════════════════════════════════════════
export const PX_PER_M = 223;
export const REAL = {
  human: 1.65, cow: 1.08, calf: 0.75, dog: 0.5, puppy: 0.28, cat: 0.28, goat: 0.7, kid: 0.42, hen: 0.4, rooster: 0.55, chick: 0.12, duck: 0.38,
  crow: 0.42, myna: 0.24, doyel: 0.2, pigeon: 0.3, sparrow: 0.13, parrot: 0.32, egret: 0.95, kingfisher: 0.18, kite: 0.5, fish: 0.3,
} as const;

/** পাশ থেকে হেঁটে-থেমে-ফিরে-আসা (patrol): ফ্রেম f থেকে অবস্থান, দিক, চলছে কি না, কোন "থামা"-য় আছে */
export function patrol(f: number, a: number, b: number, speed = 0.5, pause = 140, ph = 0) {
  const L = Math.abs(b - a) || 1;
  const mv = L / speed;
  const T = 2 * (mv + pause);
  const raw = f + ph * 97;
  const cyc = Math.floor(raw / T);
  const t = ((raw % T) + T) % T;
  const sg = Math.sign(b - a) || 1;
  if (t < mv) return { x: a + sg * speed * t, dir: sg as 1 | -1, moving: true, stop: cyc * 2, idle: 0, u: t / mv };
  if (t < mv + pause) return { x: b, dir: sg as 1 | -1, moving: false, stop: cyc * 2 + 1, idle: t - mv, u: 1 };
  if (t < 2 * mv + pause) return { x: b - sg * speed * (t - mv - pause), dir: (-sg) as 1 | -1, moving: true, stop: cyc * 2 + 1, idle: 0, u: 1 - (t - mv - pause) / mv };
  return { x: a, dir: (-sg) as 1 | -1, moving: false, stop: cyc * 2 + 2, idle: t - 2 * mv - pause, u: 0 };
}

const safeId = (s: string) => s.replace(/[^a-zA-Z0-9]/g, "");
const INKC = "#2b1d33";

/** প্রাণীর আসল উচ্চতা → পর্দার স্কেল + নরম ছায়া */
export const Fauna: React.FC<{ x: number; y: number; dir?: 1 | -1; real: number; local: number; k?: number; sw?: number; children: React.ReactNode; noShadow?: boolean }> = ({ x, y, dir = 1, real, local, k = 1, sw = 70, children, noShadow }) => {
  const L = useLight();
  const gid = "fs" + safeId(useId());
  const sc = ((real * PX_PER_M) / local) * kk(y) * k;
  const a = Math.min(0.75, 0.3 + L.shadowA * 0.7);
  return (
    <g transform={`translate(${x},${y})`}>
      {!noShadow && (
        <g transform={`scale(${sc})`}>
          <defs>
            <radialGradient id={gid}>
              <stop offset="0" stopColor={mix("#14182e", L.amb, 0.25)} stopOpacity={0.7} />
              <stop offset="0.6" stopColor={mix("#14182e", L.amb, 0.25)} stopOpacity={0.28} />
              <stop offset="1" stopColor="#14182e" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={L.dir * L.len * local * 0.35} cy={4} rx={sw * (1.1 + L.len * 0.8)} ry={Math.max(9, sw * 0.17)} fill={`url(#${gid})`} opacity={a + 0.2} />
          <ellipse cx={0} cy={2} rx={sw * 0.72} ry={Math.max(6, sw * 0.1)} fill={`url(#${gid})`} opacity={0.95} />
        </g>
      )}
      <g transform={`scale(${dir * sc},${sc})`}>{children}</g>
    </g>
  );
};

// ═════════════════════════════ গরু ═════════════════════════════
export type CowBreed = "deshi" | "red" | "white" | "black" | "dun" | "holstein" | "brindle" | "calico";
const COW_BASE: Record<CowBreed, string> = { deshi: "#b98a58", red: "#a9532f", white: "#ece4d4", black: "#403632", dun: "#cfa874", holstein: "#efe9dc", brindle: "#8e6a44", calico: "#d9b98a" };

const CowLeg: React.FC<{ x: number; ang: number; back?: boolean; m: ReturnType<typeof mat>; hock?: boolean }> = ({ x, ang, back, m, hock }) => (
  <g transform={`rotate(${ang} ${x} -96)`}>
    <path d={hock ? `M ${x - 16},-100 Q ${x - 20},-56 ${x - 8},-40 L ${x - 10},-14 h 21 L ${x + 11},-40 Q ${x + 18},-60 ${x + 16},-100 Z` : `M ${x - 15},-100 L ${x - 10},-14 h 21 L ${x + 15},-100 Z`} fill={back ? m.shade : m.mid} stroke={m.edge} strokeWidth={1.8} strokeLinejoin="round" />
    <path d={`M ${x - 10},-14 h 21 l 2,14 h -25 Z`} fill="#2a2220" />
    <path d={`M ${x - 9},-30 h 19`} stroke={m.deep} strokeWidth={2} opacity={0.5} />
  </g>
);

export interface CowProps {
  x: number; y: number; f: number; dir?: 1 | -1; k?: number;
  breed?: CowBreed; horns?: "short" | "long" | "lyre" | "none"; bell?: boolean; rope?: boolean; female?: boolean;
  /** patrol পরিসর (px) – 0 হলে এক জায়গায় */ range?: number; ph?: number;
  mode?: "auto" | "graze" | "stand" | "walk" | "lie" | "drink";
  calf?: boolean; hump?: number;
  /** v9: বিরল আচরণ — "dung" (গোবর ছাড়া) ও তার অগ্রগতি */ act?: string; actU?: number;
}
export const CowX: React.FC<CowProps> = ({ x, y, f, dir = 1, k = 1, breed = "deshi", horns = "short", bell, rope, female = true, range = 0, ph = 0, mode = "auto", calf, hump = 1, act, actU = 0 }) => {
  const L = useLight();
  const m = mat(L, COW_BASE[breed]);
  let px = x, d: 1 | -1 = dir, moving = mode === "walk";
  let grazeU = mode === "graze" || mode === "drink" ? 1 : 0;
  if (mode === "auto") {
    if (range > 0) {
      const p = patrol(f, x - range / 2, x + range / 2, 0.32, 260, ph);
      px = p.x; d = p.dir; moving = p.moving;
      grazeU = p.moving ? 0 : Math.min(1, p.idle / 30) * (p.idle < 210 ? 1 : Math.max(0, 1 - (p.idle - 210) / 30));
    } else grazeU = (Math.sin(f / 150 + ph) > -0.2 ? 1 : 0) * 0.95;
  }
  const lying = mode === "lie";
  const t = f * 0.15;
  const sw = moving ? 20 : 0;
  const chew = (!moving && grazeU < 0.4) || lying ? Math.sin(f * 0.42 + ph * 3) * 2.4 : grazeU > 0.8 ? Math.abs(Math.sin(f * 0.3)) * 1.4 : 0;
  const breath = Math.sin(f / 26 + ph) * 1.6;
  const earFlick = Math.max(0, Math.sin(f / 33 + ph * 5)) ** 8 * 18;
  const dungging = act === "dung";
  const tail = dungging ? -46 * Math.min(1, actU * 6) * (actU > 0.8 ? (1 - actU) * 5 : 1) + Math.sin(f / 3) * 2 : Math.sin(f / 10 + ph) * 14 + Math.sin(f / 4) * 3;
  // v9: ঘাড় ছোট (আসল গরুর মতো); ঘাস খেতে ঘাড় সামনে-নিচে নেমে মুখ মাটি ছোঁয়, সামনের কাঁধ সামান্য নামে
  const headA = 16 + grazeU * 56 + (moving ? Math.sin(t * 2) * 3 : 0);
  const S = { x: 118, y: -172 + breath * 0.3 + (lying ? 60 : 0) + grazeU * 16 };
  const Ln = 56 + grazeU * 34;
  const H = { x: S.x + Math.cos((headA * Math.PI) / 180) * Ln * (1 - grazeU * 0.12), y: S.y + Math.sin((headA * Math.PI) / 180) * Ln };
  const patch = (c: string, o = 0.92) => <g fill={c} opacity={o}>{[[-70, -150, 44, 30, -14], [10, -138, 34, 24, 20], [86, -176, 26, 17, 0], [-122, -120, 22, 24, 10], [60, -110, 20, 14, 30]].map(([cx, cy, rx, ry, r], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${r} ${cx} ${cy})`} />)}</g>;
  const body = "M -152,-130 C -160,-196 -80,-206 -30,-196 C 20,-210 96,-208 138,-176 C 166,-156 164,-110 140,-90 C 100,-78 40,-72 -20,-76 C -80,-72 -140,-76 -152,-130 Z";
  const bid = "cb" + safeId(useId());
  const hornEl =
    horns === "none" ? null : horns === "long" ? (
      <path d="M -14,-20 C -32,-34 -34,-62 -18,-78 C -20,-56 -8,-40 2,-30 Z" fill="#e8e0cc" stroke="#6a5a3a" strokeWidth={1.6} />
    ) : horns === "lyre" ? (
      <path d="M -14,-20 C -40,-24 -44,-60 -24,-82 C -26,-56 -12,-44 0,-34 Z" fill="#e8e0cc" stroke="#6a5a3a" strokeWidth={1.6} />
    ) : (
      <path d="M -12,-20 C -22,-30 -24,-44 -14,-52 C -14,-40 -6,-32 0,-28 Z" fill="#e8e0cc" stroke="#6a5a3a" strokeWidth={1.6} />
    );
  return (
    <Fauna x={px} y={y} dir={d} real={REAL.cow} local={206} k={k} sw={150}>
      {/* লেজ */}
      <g transform={`rotate(${tail} -150 -160)`}>
        <path d="M -150,-160 Q -176,-110 -166,-40" stroke={m.deep} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M -166,-44 q -16,18 -4,52 q 16,-8 12,-52 Z" fill={m.deep} stroke={m.edge} strokeWidth={1.2} />
      </g>
      {!lying && (
        <>
          <CowLeg x={-100} ang={Math.sin(t + 3.1) * sw * 0.55} back m={m} hock />
          <CowLeg x={86} ang={Math.sin(t + 0.1) * sw * 0.55} back m={m} />
        </>
      )}
      {lying && <path d="M -120,-30 Q 0,-10 120,-34 L 130,-4 L -126,-4 Z" fill={m.shade} stroke={m.edge} strokeWidth={1.6} />}
      <g transform={lying ? "translate(0,52)" : undefined}>
        <clipPath id={bid}><path d={body} /></clipPath>
        <path d={body} fill={m.mid} stroke={m.edge} strokeWidth={2.4} strokeLinejoin="round" />
        <g clipPath={`url(#${bid})`}>
          {breed === "holstein" && patch("#2c2624")}
          {breed === "calico" && patch("#8a5a38", 0.85)}
          {breed === "brindle" && <g stroke={m.deep} strokeWidth={3} opacity={0.55}>{Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M ${-140 + i * 18},-196 q 8,40 ${(i % 3) * 4 - 4},84`} fill="none" />)}</g>}
          {/* পেটের ছায়া, পিঠের হাইলাইট, লোমের আঁচড় */}
          <path d="M -156,-110 C -90,-86 40,-84 160,-104 L 160,-60 L -160,-60 Z" fill={m.shade} opacity={0.65} />
          <ellipse cx={20} cy={-200} rx={130} ry={14} fill={m.top} opacity={0.5} />
          {Array.from({ length: 36 }).map((_, i) => <path key={i} d={`M ${-140 + frand("cf", i) * 280},${-190 + frand("cg", i) * 100} l 8,${5 + frand("ch", i) * 4}`} stroke={m.deep} strokeWidth={1.2} opacity={0.3} />)}
          <path d="M -100,-150 q 40,16 90,0 M 20,-160 q 40,10 80,-4" stroke={m.deep} strokeWidth={2} fill="none" opacity={0.25} />
        </g>
        {/* কাঁধের কুঁজ (zebu hump) */}
        <path d={`M 56,-196 C 70,${-196 - 36 * hump} 118,${-196 - 40 * hump} 134,-176 C 110,-186 80,-188 56,-196 Z`} fill={m.mid} stroke={m.edge} strokeWidth={2.2} strokeLinejoin="round" />
        {female && <path d="M -86,-84 q 10,22 28,6 q 10,-8 -2,-10 Z" fill={mat(L, "#e4a8a0").mid} stroke={m.edge} strokeWidth={1.4} />}
        {/* গলকম্বল */}
        <path d={`M ${S.x - 10},${S.y + 34} Q ${S.x + 14},${S.y + 90} ${S.x + 26},${S.y + 104 + grazeU * 6} Q ${S.x - 10},${S.y + 80} ${S.x - 30},${S.y + 54} Z`} fill={m.shade} stroke={m.edge} strokeWidth={1.6} opacity={0.9} />
        {/* ঘাড় */}
        <path d={`M ${S.x},${S.y} L ${H.x},${H.y}`} stroke={m.edge} strokeWidth={64} strokeLinecap="round" />
        <path d={`M ${S.x},${S.y} L ${H.x},${H.y}`} stroke={m.mid} strokeWidth={58} strokeLinecap="round" />
        {rope && <path d={`M ${H.x - 12},${H.y - 22} Q ${H.x + 10},${H.y + 20} ${H.x + 24},${grazeU > 0.5 ? -4 : H.y + 56}`} stroke="#8a6a3a" strokeWidth={3} fill="none" />}
        {bell && <g transform={`translate(${(S.x + H.x) / 2 + 4},${(S.y + H.y) / 2 + 30}) rotate(${Math.sin(f / 7) * 10})`}><path d="M -8,0 L 8,0 L 11,20 L -11,20 Z" fill="#d9a83a" stroke="#6a4a10" strokeWidth={1.4} /><circle cy={22} r={3} fill="#6a4a10" /></g>}
      </g>
      {/* মাথা */}
      <g transform={`translate(${H.x},${H.y + (lying ? 52 : 0)}) rotate(${headA + 20}) scale(0.95)`}>
        {hornEl}
        <g transform={`rotate(${-earFlick} -14 -12)`}>
          <ellipse cx={-26} cy={-14} rx={24} ry={10} fill={m.shade} stroke={m.edge} strokeWidth={1.6} transform="rotate(-24 -26 -14)" />
          <ellipse cx={-26} cy={-14} rx={14} ry={5} fill={mat(L, "#d9a89a").mid} opacity={0.7} transform="rotate(-24 -26 -14)" />
        </g>
        <path d="M -22,-28 C 10,-40 46,-26 62,-8 C 74,2 76,20 62,28 L 12,34 C -14,32 -30,10 -22,-28 Z" fill={m.lit} stroke={m.edge} strokeWidth={2.2} strokeLinejoin="round" />
        <ellipse cx={64} cy={10 + chew} rx={20} ry={17} fill={mat(L, "#d6a496").mid} stroke={m.edge} strokeWidth={1.8} />
        <ellipse cx={76} cy={6} rx={3.4} ry={4.6} fill="#2a1a1a" />
        <path d={`M 48,${24 + chew} Q 64,${32 + chew} 78,${20 + chew}`} stroke={m.edge} strokeWidth={2} fill="none" />
        <circle cx={14} cy={-8} r={6.6} fill="#1b1612" />
        <circle cx={15.6} cy={-9.6} r={2.2} fill="#fff" />
        <path d="M 6,-16 q 8,-5 16,0" stroke={m.deep} strokeWidth={2} fill="none" />
      </g>
      {grazeU > 0.45 && !lying && (
        <g transform={`translate(${H.x + 34},-2)`}>
          {[-14, -6, 2, 10, 18].map((o, i) => <path key={i} d={`M ${o},0 q ${Math.sin(f / 9 + i) * 3 + (i - 2) * 2},-14 ${(i - 2) * 3},-${18 - Math.abs(i - 2) * 3}`} stroke="#4f9a3a" strokeWidth={3} fill="none" strokeLinecap="round" />)}
        </g>
      )}
      {dungging && actU > 0.25 && actU < 0.9 && (
        <g>
          {[0, 1, 2].map((i) => {
            const u2 = Math.min(1, Math.max(0, (actU - 0.25 - i * 0.07) / 0.3));
            return <ellipse key={i} cx={-160 - i * 4} cy={-96 + u2 * 92} rx={9} ry={7} fill="#5a3f22" opacity={u2 > 0 ? 1 : 0} />;
          })}
        </g>
      )}
      {!lying && (
        <>
          <CowLeg x={-60} ang={Math.sin(t + 1.6) * sw * 0.55} m={m} hock />
          <CowLeg x={122} ang={Math.sin(t + 4.7) * sw * 0.55} m={m} />
        </>
      )}
      {calf && null}
    </Fauna>
  );
};

/** বাছুর – মায়ের দুধ খাচ্ছে (nursing) বা লাফিয়ে-ছুটে বেড়াচ্ছে */
export const Calf: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; breed?: CowBreed; mode?: "nurse" | "hop" | "stand"; ph?: number }> = ({ x, y, f, dir = 1, k = 1, breed = "deshi", mode = "stand", ph = 0 }) => {
  const L = useLight();
  const m = mat(L, COW_BASE[breed]);
  const nurse = mode === "nurse";
  const hop = mode === "hop" ? Math.abs(Math.sin(f / 16 + ph)) * 5 : 0; // v16: বাছুর লাফায় না — ধীর, ছোট খেলা-দুলকি
  const bunt = nurse ? Math.sin(f / 5 + ph) * 3 : 0;
  const legs = [-70, -48, 52, 74];
  return (
    <Fauna x={x} y={y} dir={dir} real={REAL.calf} local={150} k={k} sw={100}>
      <g transform={`translate(0,${-hop})`}>
        <path d={`M -96,-100 q -22,${10 + Math.sin(f / 5 + ph) * 8},-20,60`} stroke={m.deep} strokeWidth={5} fill="none" strokeLinecap="round" />
        {legs.map((lx, i) => <path key={i} d={`M ${lx - 9},-70 L ${lx - 6 + (mode === "hop" ? Math.sin(f / 16 + i) * 3 : 0)},-10 h 13 L ${lx + 9},-70 Z`} fill={i % 2 ? m.mid : m.shade} stroke={m.edge} strokeWidth={1.4} />)}
        {legs.map((lx, i) => <rect key={"h" + i} x={lx - 7} y={-10} width={14} height={10} fill="#2a2220" />)}
        <path d="M -100,-96 C -104,-140 -30,-148 10,-140 C 60,-146 96,-132 100,-100 C 96,-78 40,-66 -10,-70 C -60,-66 -98,-76 -100,-96 Z" fill={m.mid} stroke={m.edge} strokeWidth={2} />
        <path d="M -98,-90 C -60,-70 40,-66 98,-92 L 98,-80 C 40,-60 -60,-62 -98,-80 Z" fill={m.shade} opacity={0.6} />
        <g transform={`translate(90,-104) rotate(${nurse ? 62 + bunt * 4 : 22})`}>
          <path d="M -8,-22 C 24,-26 44,-10 48,8 L 40,24 L 0,22 C -14,14 -14,-12 -8,-22 Z" fill={m.lit} stroke={m.edge} strokeWidth={1.8} />
          <ellipse cx={44} cy={12} rx={13} ry={10} fill={mat(L, "#d6a496").mid} stroke={m.edge} strokeWidth={1.4} />
          <circle cx={10} cy={-6} r={5} fill="#1b1612" /><circle cx={11.4} cy={-7.4} r={1.6} fill="#fff" />
          <ellipse cx={-14} cy={-12} rx={16} ry={7} fill={m.shade} stroke={m.edge} strokeWidth={1.2} transform="rotate(-20 -14 -12)" />
        </g>
      </g>
    </Fauna>
  );
};

/** মা-গরু ও দুধ-খাওয়া বাছুর একসাথে */
export const CowAndCalf: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; breed?: CowBreed; ph?: number }> = ({ x, y, f, dir = 1, k = 1, breed = "deshi", ph = 0 }) => (
  <g>
    <CowX x={x} y={y} f={f} dir={dir} k={k} breed={breed} mode="stand" ph={ph} horns="short" />
    <Calf x={x - dir * 70 * kk(y) * 1.1 * k + dir * 0} y={y + 6} f={f} dir={dir} k={k} breed={breed} mode="nurse" ph={ph} />
  </g>
);

// ═════════════════════════════ কুকুর ═════════════════════════════
export type DogBreed = "deshi" | "black" | "white" | "spotted" | "grey" | "red" | "puppy" | "cream" | "tricolor";
export { DogX } from "./dog2";

// ═════════════════════════════ বিড়াল ═════════════════════════════
export const CatX: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; color?: "tabby" | "white" | "black" | "orange" | "calico"; mode?: "sit" | "lick" | "sleep" | "walk" | "auto"; ph?: number; range?: number }> = ({ x, y, f, dir = 1, k = 1, color = "tabby", mode = "auto", ph = 0, range = 0 }) => {
  const L = useLight();
  const base = { tabby: "#9a8168", white: "#f1ece2", black: "#2d2a2e", orange: "#d98e48", calico: "#efe6d6" }[color];
  const m = mat(L, base);
  let px = x, d: 1 | -1 = dir;
  let md: "sit" | "lick" | "sleep" | "walk" = mode === "auto" ? "sit" : mode;
  if (mode === "auto") {
    if (range > 0) {
      const p = patrol(f, x - range / 2, x + range / 2, 0.5, 260, ph);
      px = p.x; d = p.dir; md = p.moving ? "walk" : (["sit", "lick", "sleep"] as const)[p.stop % 3];
    } else md = (["sit", "lick", "sleep"] as const)[Math.floor((f / 260 + ph) % 3)];
  }
  const tail = Math.sin(f / 14 + ph) * 12;
  const t = f * 0.3;
  const stripes = color === "tabby" || color === "orange";
  const fur = (cx: number, cy: number, w: number, h: number) => stripes ? <g stroke={m.deep} strokeWidth={2.6} opacity={0.5} strokeLinecap="round">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${cx - w / 2 + (i * w) / 4},${cy - h / 2} q 3,${h * 0.4} -2,${h}`} fill="none" />)}</g> : null;
  const headEl = (hx: number, hy: number, tilt = 0, eyeClosed = false) => (
    <g transform={`translate(${hx},${hy}) rotate(${tilt})`}>
      <path d="M -22,-8 L -18,-36 L -6,-20 L 8,-20 L 20,-36 L 24,-8 C 26,12 12,22 0,22 C -14,22 -24,12 -22,-8 Z" fill={m.mid} stroke={m.edge} strokeWidth={2} strokeLinejoin="round" />
      <path d="M -16,-12 L -15,-28 L -8,-18 Z M 16,-12 L 17,-28 L 10,-18 Z" fill="#e8a8a0" opacity={0.7} />
      {eyeClosed ? <path d="M -13,-2 q 6,5 12,0 M 6,-2 q 6,5 12,0" stroke={INKC} strokeWidth={2.4} fill="none" strokeLinecap="round" /> : <g><ellipse cx={-8} cy={-3} rx={5} ry={6} fill="#d8e060" stroke={INKC} strokeWidth={1.4} /><ellipse cx={13} cy={-3} rx={5} ry={6} fill="#d8e060" stroke={INKC} strokeWidth={1.4} /><rect x={-9} y={-8} width={2.4} height={10} rx={1.2} fill={INKC} /><rect x={12} y={-8} width={2.4} height={10} rx={1.2} fill={INKC} /></g>}
      <path d="M 1,6 l -3,-3 h 6 Z" fill="#d98a8a" />
      <path d="M 1,6 q -4,6 -8,3 M 1,6 q 4,6 8,3" stroke={INKC} strokeWidth={1.4} fill="none" />
      <path d="M -22,4 h -16 M -22,9 l -15,4 M 24,4 h 16 M 24,9 l 15,4" stroke="#fff" strokeWidth={1.2} opacity={0.8} />
    </g>
  );
  return (
    <Fauna x={px} y={y} dir={d} real={REAL.cat} local={70} k={k} sw={50}>
      {md === "sleep" ? (
        <g>
          <path d="M -44,0 C -54,-34 -10,-46 28,-40 C 56,-34 56,-4 40,0 Z" fill={m.mid} stroke={m.edge} strokeWidth={2} />
          {fur(0, -24, 70, 26)}
          <path d={`M 40,-6 C 60,4 30,10 -30,4`} stroke={m.mid} strokeWidth={9} fill="none" strokeLinecap="round" />
          <g transform={`translate(0,${Math.sin(f / 24) * 1})`}>{headEl(30, -22, 70, true)}</g>
        </g>
      ) : md === "walk" ? (
        <g>
          {[-30, -16, 22, 36].map((lx, i) => <path key={i} d={`M ${lx - 5},-26 L ${lx - 4 + Math.sin(t + i * 1.6) * 8},-2 h 10 L ${lx + 5},-26 Z`} fill={i % 2 ? m.mid : m.shade} stroke={m.edge} strokeWidth={1.4} />)}
          <path d={`M -48,-36 Q -70,${-60 + tail} -60,${-76 + tail}`} stroke={m.mid} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M -50,-30 C -52,-56 30,-60 48,-40 C 52,-24 40,-20 10,-22 L -38,-22 C -48,-22 -50,-26 -50,-30 Z" fill={m.mid} stroke={m.edge} strokeWidth={2} />
          {fur(-2, -42, 80, 22)}
          {headEl(52, -48 + Math.sin(t * 2) * 1.2, 6)}
        </g>
      ) : (
        <g>
          <path d={`M -34,0 C -52,-10 -64,${-4 + tail * 0.2} -50,8`} stroke={m.mid} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M -34,0 C -44,-44 -10,-60 8,-60 C 28,-58 32,-26 30,0 Z" fill={m.mid} stroke={m.edge} strokeWidth={2.2} />
          {fur(-4, -30, 40, 36)}
          <ellipse cx={-12} cy={-6} rx={20} ry={8} fill={m.shade} stroke={m.edge} strokeWidth={1.6} />
          <path d="M 22,-4 L 28,0 L 14,0 Z" fill={m.lit} stroke={m.edge} strokeWidth={1.4} />
          {md === "lick" ? (
            <g>
              <path d={`M 12,-30 L ${24 + Math.sin(f * 0.5) * 3},-58`} stroke={m.edge} strokeWidth={13} strokeLinecap="round" />
              <path d={`M 12,-30 L ${24 + Math.sin(f * 0.5) * 3},-58`} stroke={m.mid} strokeWidth={9} strokeLinecap="round" />
              {headEl(18 + Math.sin(f * 0.5) * 2, -64, 28 + Math.sin(f * 0.5) * 4, true)}
            </g>
          ) : (
            headEl(16, -70, Math.sin(f / 50 + ph) * 4)
          )}
        </g>
      )}
    </Fauna>
  );
};

// ═════════════════════════════ ছাগল ও ছাগলছানা ═════════════════════════════
export const GoatX: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; color?: "white" | "black" | "brown" | "spotted"; kid?: boolean; range?: number; ph?: number; go?: boolean }> = ({ x, y, f, dir = 1, k = 1, color = "white", kid, range = 0, ph = 0, go }) => {
  const L = useLight();
  const m = mat(L, { white: "#efe8dc", black: "#3a3331", brown: "#9a6a44", spotted: "#e8dcc8" }[color]);
  let px = x, d: 1 | -1 = dir, moving = !!go, graze = 0;
  if (go) graze = 0;
  else if (range > 0) {
    const p = patrol(f, x - range / 2, x + range / 2, 0.45, 200, ph);
    px = p.x; d = p.dir; moving = p.moving; graze = p.moving ? 0 : Math.min(1, p.idle / 25);
  } else graze = Math.sin(f / 90 + ph) > 0 ? 1 : 0;
  const hop = kid ? Math.abs(Math.sin(f / 14 + ph)) ** 3 * (moving ? 3 : 4) * (Math.sin(f / 240 + ph) > 0.7 ? 1 : 0) : 0; // v16: ছাগলছানা র‍্যান্ডমলি লাফায় না (আগে ২২px)
  const t = f * 0.25;
  const chew = Math.sin(f * 0.5) * 1.6;
  const legs = [-40, -26, 34, 48];
  return (
    <Fauna x={px} y={y} dir={d} real={kid ? REAL.kid : REAL.goat} local={118} k={k} sw={kid ? 60 : 80}>
      <g transform={`translate(0,${-hop})`}>
        {legs.map((lx, i) => <g key={i} transform={`rotate(${moving ? Math.sin(t + i * 1.7) * 24 : 0} ${lx} -66)`}><path d={`M ${lx - 6},-70 L ${lx - 4},-8 h 9 L ${lx + 6},-70 Z`} fill={i % 2 ? m.mid : m.shade} stroke={m.edge} strokeWidth={1.5} /><rect x={lx - 5} y={-9} width={11} height={9} fill="#2a2220" /></g>)}
        <path d={`M -66,-84 q -14,${-10 + Math.sin(f / 6) * 5} -10,-26`} stroke={m.mid} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M -68,-72 C -72,-104 -20,-112 20,-106 C 58,-108 66,-86 56,-68 C 30,-58 -30,-56 -62,-62 Z" fill={m.mid} stroke={m.edge} strokeWidth={2} />
        {color === "spotted" && <g fill="#8a5a38" opacity={0.85}><ellipse cx={-30} cy={-88} rx={18} ry={12} /><ellipse cx={20} cy={-78} rx={12} ry={9} /></g>}
        <path d="M -60,-70 C -20,-60 30,-62 54,-72" stroke={m.shade} strokeWidth={8} fill="none" opacity={0.6} />
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M ${-56 + i * 9},${-100 + (i % 3) * 6} l 3,9`} stroke={m.deep} strokeWidth={1.2} opacity={0.35} />)}
        <path d={`M 44,-96 L ${68 + graze * 8},${-92 + graze * 50}`} stroke={m.edge} strokeWidth={26} strokeLinecap="round" />
        <path d={`M 44,-96 L ${68 + graze * 8},${-92 + graze * 50}`} stroke={m.mid} strokeWidth={22} strokeLinecap="round" />
        <g transform={`translate(${70 + graze * 8},${-94 + graze * 52}) rotate(${graze * 52})`}>
          {!kid && <path d="M -6,-16 C -22,-40 -36,-34 -40,-52 C -26,-46 -12,-40 2,-18 Z" fill="#d8cdb4" stroke="#6a5a3a" strokeWidth={1.4} />}
          <path d="M -14,-14 C 6,-26 28,-14 32,2 L 28,16 C 16,20 -6,18 -12,10 Z" fill={m.lit} stroke={m.edge} strokeWidth={1.8} />
          <ellipse cx={28} cy={10 + chew} rx={8} ry={7} fill={mat(L, "#d6a496").mid} stroke={m.edge} strokeWidth={1.2} />
          <circle cx={6} cy={-3} r={3.6} fill="#c9a43a" stroke={INKC} strokeWidth={1.2} /><rect x={4.6} y={-4.4} width={2.8} height={2.8} fill={INKC} />
          {!kid && <path d="M 20,18 q 2,16 -6,22 q -6,-8 -4,-20 Z" fill={m.shade} stroke={m.edge} strokeWidth={1.2} />}
          <ellipse cx={-16} cy={-6} rx={16} ry={6} fill={m.shade} stroke={m.edge} strokeWidth={1.2} transform="rotate(24 -16 -6)" />
        </g>
      </g>
    </Fauna>
  );
};

// ═════════════════════════════ মুরগি, মোরগ, বাচ্চা, হাঁস ═════════════════════════════
export const HenX: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; kind?: "hen" | "rooster" | "chick" | "brown-hen"; range?: number; ph?: number; go?: boolean }> = ({ x, y, f, dir = 1, k = 1, kind = "hen", range = 90, ph = 0, go }) => {
  const L = useLight();
  const col = kind === "rooster" ? "#b5532f" : kind === "chick" ? "#f3d36a" : kind === "brown-hen" ? "#8a5a3a" : "#d8c9a8";
  const m = mat(L, col);
  const p = go ? { x, dir, moving: true, idle: 0 } : range > 0 ? patrol(f, x - range / 2, x + range / 2, 0.4, 70 + (ph % 3) * 20, ph) : { x, dir, moving: false, idle: 0 };
  const peck = !p.moving ? Math.max(0, Math.sin(f / 5 + ph * 2)) ** 2 * 26 : 0;
  const t = f * 0.45;
  const s = kind === "chick" ? 0.5 : 1;
  const rooster = kind === "rooster";
  return (
    <Fauna x={p.x} y={y} dir={p.dir} real={kind === "chick" ? REAL.chick * 2.2 : rooster ? REAL.rooster : REAL.hen} local={kind === "chick" ? 50 : 86} k={k} sw={34 * s}>
      <g transform={`scale(${s})`}>
        {[-6, 8].map((lx, i) => <g key={i} transform={`rotate(${p.moving ? Math.sin(t + i * 3) * 24 : 0} ${lx} -22)`}><path d={`M ${lx},-24 V -2 M ${lx},-2 l 9,2 M ${lx},-2 l -6,3`} stroke="#d9a02a" strokeWidth={3.6} strokeLinecap="round" fill="none" /></g>)}
        {rooster ? (
          <g>{[0, 1, 2, 3].map((i) => <path key={i} d={`M -28,-42 Q ${-56 - i * 6},${-82 - i * 10 + Math.sin(f / 12 + i) * 3} ${-46 + i * 2},${-110 + i * 6}`} stroke={["#2a5a4a", "#1f3a8a", "#c9573b", "#2a5a4a"][i]} strokeWidth={9 - i} fill="none" strokeLinecap="round" />)}</g>
        ) : (
          <path d="M -30,-38 Q -52,-74 -32,-82 Q -36,-56 -18,-48 Z" fill={m.deep} stroke={m.edge} strokeWidth={1.4} />
        )}
        <path d="M -34,-36 C -40,-64 4,-72 26,-54 C 34,-42 24,-18 -4,-18 C -22,-18 -32,-26 -34,-36 Z" fill={m.mid} stroke={m.edge} strokeWidth={1.8} />
        {kind !== "chick" && <path d="M -20,-40 q 10,-16 30,-8 q -10,22 -30,8 Z" fill={m.shade} stroke={m.edge} strokeWidth={1.2} opacity={0.9} />}
        {kind !== "chick" && Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M ${-24 + i * 6},${-52 + (i % 2) * 8} q 3,5 0,9`} stroke={m.deep} strokeWidth={1.1} opacity={0.45} fill="none" />)}
        <g transform={`translate(26,${-62 + peck * 0.6}) rotate(${peck * 1.6})`}>
          <path d="M 0,-14 C 12,-16 18,-6 16,6 C 12,14 -6,14 -10,4 C -12,-6 -8,-12 0,-14 Z" fill={m.lit} stroke={m.edge} strokeWidth={1.6} />
          <path d="M 14,-2 L 28,3 L 14,8 Z" fill="#e8a82a" stroke="#8a5a10" strokeWidth={1.2} />
          <circle cx={6} cy={-3} r={2.4} fill={INKC} />
          {kind !== "chick" && <path d={`M -4,-14 q 0,-${rooster ? 14 : 8} 5,-${rooster ? 12 : 6} q 2,-6 6,0 q 4,-4 5,4 q -8,6 -16,2 Z`} fill="#d9402f" stroke={INKC} strokeWidth={1.2} />}
          {kind !== "chick" && <path d="M 12,8 q 2,10 -3,12 q -6,-4 -2,-12 Z" fill="#d9402f" stroke={INKC} strokeWidth={1} />}
        </g>
      </g>
    </Fauna>
  );
};

/** মা-মুরগি পেছনে ছানার সারি */
export const HenBrood: React.FC<{ x: number; y: number; f: number; k?: number; range?: number; ph?: number }> = ({ x, y, f, k = 1, range = 120, ph = 0 }) => {
  const p = patrol(f, x - range / 2, x + range / 2, 0.4, 90, ph);
  return (
    <g>
      <HenX x={x} y={y} f={f} k={k} kind="brown-hen" range={range} ph={ph} />
      {[0, 1, 2, 3].map((i) => (
        <HenX key={i} x={p.x - p.dir * (40 + i * 22) * kk(y)} y={y + (i % 2) * 6} f={f + i * 7} k={k} kind="chick" range={0} dir={p.dir} ph={i} />
      ))}
    </g>
  );
};

export const DuckX: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; color?: string; swim?: boolean; range?: number; ph?: number }> = ({ x, y, f, dir = 1, k = 1, color = "#f4efe2", swim, range = 0, ph = 0 }) => {
  const L = useLight();
  const m = mat(L, color);
  const p = range > 0 ? patrol(f, x - range / 2, x + range / 2, swim ? 0.3 : 0.5, 60, ph) : { x, dir, moving: false, idle: 0 };
  const wad = p.moving && !swim ? Math.sin(f * 0.4 + ph) : 0;
  const dip = !p.moving && swim ? Math.max(0, Math.sin(f / 30 + ph * 2)) ** 3 : 0;
  const bob = swim ? Math.sin(f / 16 + ph) * 1.4 : 0;
  return (
    <Fauna x={p.x} y={y + bob} dir={p.dir} real={REAL.duck} local={72} k={k} sw={44} noShadow={swim}>
      {swim && <g><ellipse cx={0} cy={4} rx={44} ry={6} fill="#fff" opacity={0.4} /><ellipse cx={-30} cy={5} rx={24 + Math.sin(f / 8) * 3} ry={3} fill="none" stroke="#fff" strokeWidth={1.4} opacity={0.5} /></g>}
      <g transform={`rotate(${wad * 5} 0 0) translate(0,${-Math.abs(wad) * 2})`}>
        {!swim && [-6, 10].map((lx, i) => <path key={i} d={`M ${lx},-8 V 2 l 10,3 l -4,-4 l -6,-1`} stroke="#e0902a" strokeWidth={3.2} fill="#e0902a" strokeLinejoin="round" transform={`rotate(${wad * (i ? 20 : -20)} ${lx} -8)`} />)}
        <path d="M -36,-12 C -44,-36 -8,-44 18,-34 C 34,-30 40,-16 32,-8 C 12,2 -22,2 -36,-12 Z" fill={m.mid} stroke={m.edge} strokeWidth={1.6} />
        <path d="M -32,-12 C -18,-2 12,0 30,-10 C 10,-14 -16,-14 -32,-12 Z" fill={m.shade} opacity={0.6} />
        <path d="M -30,-24 C -14,-30 6,-28 18,-24 C 4,-18 -14,-18 -30,-24 Z" fill={m.deep} opacity={0.5} />
        <path d="M -36,-16 l -16,-12 l 6,14 Z" fill={m.mid} stroke={m.edge} strokeWidth={1.4} />
        <g transform={`translate(18,-34) rotate(${dip * 70})`}>
          <path d={`M 0,0 q 8,-18 18,-20`} stroke={m.edge} strokeWidth={13} strokeLinecap="round" fill="none" />
          <path d={`M 0,0 q 8,-18 18,-20`} stroke={m.mid} strokeWidth={10} strokeLinecap="round" fill="none" />
          <circle cx={20} cy={-24} r={10} fill={m.lit} stroke={m.edge} strokeWidth={1.4} />
          <path d="M 28,-26 q 14,1 18,6 q -12,4 -18,-1 Z" fill="#f0a22a" stroke="#8a5a10" strokeWidth={1.2} />
          <circle cx={23} cy={-27} r={2} fill="#111" />
        </g>
      </g>
    </Fauna>
  );
};

export const DuckFlock: React.FC<{ x: number; y: number; f: number; n?: number; k?: number; swim?: boolean; range?: number; ph?: number }> = ({ x, y, f, n = 4, k = 1, swim, range = 160, ph = 0 }) => {
  const p = patrol(f, x - range / 2, x + range / 2, swim ? 0.3 : 0.5, 60, ph);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => (
        <DuckX key={i} x={p.x - p.dir * i * 58 * kk(y)} y={y + (i % 2) * 7} f={f + i * 5} dir={p.dir} k={k * (1 - i * 0.03)} swim={swim} ph={i + ph} color={i === 2 ? "#d9cdb0" : i === 3 ? "#8a7a5a" : "#f4efe2"} />
      ))}
    </g>
  );
};

// ═════════════════════════════ পাখি ═════════════════════════════
const BirdLegs: React.FC<{ y?: number; c?: string; hop?: number }> = ({ y = 0, c = "#d98a2a", hop = 0 }) => (
  <g stroke={c} strokeWidth={2.6} strokeLinecap="round" fill="none"><path d={`M -4,${y - 10 + hop} V ${y} l 6,2 M 6,${y - 10 + hop} V ${y} l 6,2`} /></g>
);

/** শালিক – মাটিতে লাফিয়ে-লাফিয়ে চলে, মাথা কাত করে */
export const Shalik: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; ph?: number; range?: number; perch?: boolean; go?: boolean }> = ({ x, y, f, dir = 1, k = 1, ph = 0, range = 0, perch, go }) => {
  const L = useLight();
  const p = go ? { x, dir, moving: true, idle: 0 } : range > 0 ? patrol(f, x - range / 2, x + range / 2, 0.9, 50, ph) : { x, dir, moving: false, idle: 0 };
  const hop = p.moving ? Math.abs(Math.sin(f * 0.35 + ph)) * 8 : 0;
  const cock = !p.moving ? Math.sin(f / 18 + ph) * 14 : 0;
  const body = mat(L, "#6b4a36");
  return (
    <Fauna x={p.x} y={y} dir={p.dir} real={REAL.myna * 1.3} local={66} k={k} sw={22} noShadow={perch}>
      <g transform={`translate(0,${-hop})`}>
        <BirdLegs c="#e0b02a" hop={0} />
        <path d="M -26,-18 L -50,-8 L -26,-8 Z" fill="#3a2a22" stroke={body.edge} strokeWidth={1} />
        <path d="M -24,-14 C -28,-40 8,-46 22,-32 C 28,-20 14,-8 -8,-8 C -18,-8 -22,-10 -24,-14 Z" fill={body.mid} stroke={body.edge} strokeWidth={1.4} />
        <path d="M -12,-26 q 14,-8 26,2 q -10,10 -26,-2 Z" fill={body.shade} />
        <path d="M -4,-22 q 6,-4 12,0" stroke="#f5f2ea" strokeWidth={3} fill="none" strokeLinecap="round" />
        <g transform={`translate(18,-40) rotate(${cock})`}>
          <circle r={10} fill="#1c1a1e" stroke="#000" strokeWidth={1} />
          <path d="M 6,-2 L 20,2 L 6,6 Z" fill="#f2c02a" stroke="#8a6a10" strokeWidth={1} />
          <path d="M -2,-6 q 6,-6 12,0 q -4,8 -12,0 Z" fill="#f2c02a" />
          <circle cx={3} cy={-2} r={2} fill="#111" />
        </g>
      </g>
    </Fauna>
  );
};

/** দোয়েল – লেজ খাড়া করে নাচায় */
export const DoyelX: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; ph?: number; ground?: boolean }> = ({ x, y, f, dir = 1, k = 1, ph = 0, ground }) => {
  const flick = Math.max(0, Math.sin(f / 16 + ph)) * 26;
  const sing = Math.max(0, Math.sin(f / 60 + ph * 3)) > 0.7;
  return (
    <Fauna x={x} y={y} dir={dir} real={REAL.doyel * 1.6} local={74} k={k} sw={22} noShadow={!ground}>
      <BirdLegs c="#4a4044" />
      <g transform={`rotate(${-flick - 20} -10 -18)`}><path d="M -10,-18 L -56,-20 L -52,-10 L -10,-8 Z" fill="#14141a" stroke="#000" strokeWidth={1} /><path d="M -44,-20 l 0,10" stroke="#fff" strokeWidth={4} /></g>
      <path d="M -16,-12 C -22,-44 20,-54 32,-32 C 34,-14 12,-4 -8,-6 Z" fill="#17171c" stroke="#000" strokeWidth={1.2} />
      <path d="M 2,-30 C 20,-34 30,-22 22,-8 C 12,-4 -2,-8 -2,-16 Z" fill="#f6f6f2" />
      <g transform={`translate(24,-46) rotate(${sing ? -24 : 0})`}>
        <circle r={13} fill="#17171c" stroke="#000" strokeWidth={1} />
        <path d={sing ? "M 10,-4 L 28,-8 L 10,2 Z" : "M 10,-2 L 26,2 L 10,6 Z"} fill="#26262a" />
        {sing && <path d="M 10,4 L 26,10 L 10,6 Z" fill="#26262a" />}
        <circle cx={5} cy={-4} r={2.4} fill="#fff" /><circle cx={5.6} cy={-4} r={1.2} fill="#111" />
      </g>
    </Fauna>
  );
};

/** টিয়া – তারে বসে */
export const Parrot: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; ph?: number }> = ({ x, y, f, dir = 1, k = 1, ph = 0 }) => {
  const L = useLight();
  const m = mat(L, "#4fae3f");
  const sway = Math.sin(f / 30 + ph) * 3;
  return (
    <Fauna x={x} y={y} dir={dir} real={REAL.parrot * 1.2} local={74} k={k} sw={16} noShadow>
      <path d="M -10,-24 L -34,-4 L -26,2 L -2,-10 Z" fill="#3f9a3a" stroke={m.edge} strokeWidth={1} transform={`rotate(${sway} -10 -24)`} />
      <path d="M -12,-30 C -18,-60 18,-70 24,-44 C 24,-24 10,-12 -2,-12 Z" fill={m.mid} stroke={m.edge} strokeWidth={1.4} />
      <path d="M -8,-36 q 12,-4 16,10 q -8,10 -20,2 Z" fill="#2f8a30" />
      <circle cx={16} cy={-58} r={13} fill={m.lit} stroke={m.edge} strokeWidth={1.4} />
      <path d="M 24,-64 q 14,0 12,12 q -6,4 -10,-2 q -2,-6 -2,-10 Z" fill="#e0402a" stroke="#7a1a10" strokeWidth={1.2} />
      <path d="M 10,-52 q 8,-2 14,-2" stroke="#d93a30" strokeWidth={3} fill="none" />
      <circle cx={19} cy={-62} r={2.4} fill="#111" /><circle cx={19.6} cy={-62.6} r={0.9} fill="#fff" />
      <path d="M 0,-12 v 10 M 8,-12 v 10" stroke="#9a8a7a" strokeWidth={3} />
    </Fauna>
  );
};

export const Sparrow: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; ph?: number; perch?: boolean }> = ({ x, y, f, dir = 1, k = 1, ph = 0, perch }) => {
  const hop = Math.max(0, Math.sin(f / 9 + ph * 4)) ** 8 * 8;
  const turn = Math.sin(f / 40 + ph) > 0.8 ? -1 : 1;
  return (
    <Fauna x={x} y={y - hop} dir={(dir * turn) as 1 | -1} real={REAL.sparrow * 1.4} local={46} k={k} sw={12} noShadow={perch}>
      <path d="M -14,-14 L -32,-8 L -16,-8 Z" fill="#6a4a30" />
      <path d="M -14,-12 C -18,-34 14,-38 22,-22 C 22,-8 6,-4 -6,-6 Z" fill="#9a6a44" stroke="#4a3220" strokeWidth={1} />
      <path d="M -6,-26 q 10,-6 18,4" stroke="#5a3a24" strokeWidth={3} fill="none" />
      <path d="M 4,-14 q 8,2 14,-4 q 2,10 -10,12 Z" fill="#e6dccb" />
      <circle cx={18} cy={-30} r={8} fill="#8a6a50" stroke="#4a3220" strokeWidth={1} />
      <path d="M 12,-33 q 6,-4 10,2 q -6,2 -10,-2 Z" fill="#5a3a24" />
      <path d="M 24,-30 l 8,3 l -8,3 Z" fill="#e0b050" />
      <circle cx={20} cy={-31} r={1.5} fill="#111" />
      <path d="M -2,-6 v 6 M 6,-6 v 6" stroke="#b08a60" strokeWidth={1.8} />
    </Fauna>
  );
};

export const Pigeon: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; ph?: number; range?: number; go?: boolean }> = ({ x, y, f, dir = 1, k = 1, ph = 0, range = 60, go }) => {
  const p = go ? { x, dir, moving: true } : range > 0 ? patrol(f, x - range / 2, x + range / 2, 0.35, 60, ph) : { x, dir, moving: false };
  const bob = p.moving ? Math.sin(f * 0.5) * 4 : 0;
  return (
    <Fauna x={p.x} y={y} dir={p.dir} real={REAL.pigeon * 1.5} local={80} k={k} sw={26}>
      <path d="M -6,-8 v 8 l 6,2 M 8,-8 v 8 l 6,2" stroke="#d9707a" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M -30,-30 L -52,-20 L -30,-16 Z" fill="#6f747c" stroke="#3a3e44" strokeWidth={1} />
      <path d="M -30,-24 C -34,-52 10,-54 26,-40 C 32,-22 14,-10 -10,-10 C -22,-10 -28,-16 -30,-24 Z" fill="#9aa0a8" stroke="#4a4e54" strokeWidth={1.4} />
      <path d="M -18,-34 q 16,-8 32,2 q -14,14 -32,-2 Z" fill="#7d838b" />
      <path d="M -14,-32 l 6,12 M -6,-34 l 6,12" stroke="#2f3338" strokeWidth={2.6} opacity={0.7} />
      <g transform={`translate(24,${-52 + bob * 0.5}) rotate(${bob})`}>
        <circle r={11} fill="#7c8aa0" stroke="#4a4e54" strokeWidth={1.2} />
        <ellipse cx={-4} cy={9} rx={9} ry={6} fill="#4f9a8a" opacity={0.75} />
        <path d="M 8,-3 l 12,3 l -12,3 Z" fill="#d8c6b0" stroke="#7a6a5a" strokeWidth={1} />
        <circle cx={3} cy={-3} r={3} fill="#e0702a" /><circle cx={3.4} cy={-3} r={1.4} fill="#111" />
      </g>
    </Fauna>
  );
};

/** মাছরাঙা – খুঁটি/ডালে বসে, মাঝে মাঝে পানিতে ডাইভ */
export const Machranga: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; ph?: number; water?: number }> = ({ x, y, f, dir = 1, k = 1, ph = 0, water }) => {
  const T = 300;
  const q = (f + ph * 61) % T;
  const dv = q > 262 && q < 300 ? Math.sin(((q - 262) / 38) * Math.PI) : 0;
  const dy = water !== undefined ? (water - y) * dv : 0;
  const hb = Math.sin(f / 30 + ph) * 1.2;
  return (
    <Fauna x={x + dir * dv * 60 * kk(y)} y={y + dy} dir={dir} real={REAL.kingfisher * 1.7} local={80} k={k} sw={14} noShadow>
      <g transform={`rotate(${dv * 55} 0 -20)`}>
        <path d="M -8,-12 L -22,6 L -12,8 L 0,-4 Z" fill="#1a8ab0" stroke="#0e5a74" strokeWidth={1.2} />
        <path d="M -12,-18 C -16,-52 28,-56 30,-28 C 28,-8 8,-4 -4,-8 Z" fill="#1fa3c9" stroke="#0e5a74" strokeWidth={1.4} />
        <path d="M -4,-18 C -2,-40 16,-46 22,-32" stroke="#6fe8f0" strokeWidth={3} fill="none" opacity={0.7} />
        <path d="M 6,-22 C 24,-26 32,-12 24,-4 C 12,-2 4,-10 6,-22 Z" fill="#e8872a" stroke="#8a4a10" strokeWidth={1.2} />
        <g transform={`translate(16,${-50 + hb})`}>
          <ellipse rx={17} ry={14} fill="#1fa3c9" stroke="#0e5a74" strokeWidth={1.4} />
          <ellipse cx={-2} cy={8} rx={9} ry={5} fill="#f4f1ea" opacity={0.9} />
          <path d="M 12,-2 L 46,2 L 12,8 Z" fill="#241812" stroke="#000" strokeWidth={1} />
          <circle cx={6} cy={-4} r={3} fill="#111" /><circle cx={7} cy={-5} r={1} fill="#fff" />
          <path d="M 2,-8 q 6,-4 10,2" stroke="#d9702a" strokeWidth={3} fill="none" />
        </g>
        <path d="M -2,-6 v 8 M 6,-6 v 8" stroke="#d9503f" strokeWidth={2.4} />
      </g>
    </Fauna>
  );
};

export const EgretX: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; ph?: number; wade?: boolean; hunt?: boolean }> = ({ x, y, f, dir = 1, k = 1, ph = 0, wade, hunt = true }) => {
  // v9: বক সবসময় ঠোকর মারে না — খুব মাঝে মাঝে (র‍্যান্ডম স্লট) ওত পেতে থেকে হঠাৎ পানি থেকে মাছ ধরে, ওপরে ছুড়ে গিলে ফেলে
  const h = hunt ? slot(f, "egs", ph, 700, 0.22, 120) : null;
  const u = h ? h.u : -1;
  const sm2 = (a: number, b: number, v: number) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  let strike = 0;
  if (u >= 0) strike = u < 0.3 ? -0.18 * sm2(0, 0.3, u) : u < 0.4 ? -0.18 + 1.18 * sm2(0.3, 0.4, u) : u < 0.56 ? 1 - sm2(0.4, 0.56, u) : 0;
  const hasFish = u >= 0.4 && u < 0.66;
  const gulp = u >= 0.66 && u < 0.86 ? sm2(0.66, 0.86, u) : -1;
  const calm = u >= 0 && u < 0.6 ? 0 : 1;
  const step = wade ? Math.sin(f / 40 + ph) * 8 * calm : 0;
  const tipX = 28 + strike * 26, tipY = -136 + strike * 70;
  const tossed = u >= 0.6 && u < 0.7 ? Math.sin(sm2(0.6, 0.7, u) * Math.PI) : 0;
  return (
    <Fauna x={x + (wade ? step * 1.5 : 0)} y={y} dir={dir} real={REAL.egret} local={150} k={k} sw={40} noShadow={wade}>
      <path d={`M 0,-70 V 0 M 14,-70 V ${wade ? -(Math.max(0, Math.sin(f / 40 + ph)) * 16 * calm) : 0}`} stroke="#3a3a30" strokeWidth={3.6} />
      <path d="M -34,-80 C -46,-100 -10,-106 20,-96 C 34,-90 32,-72 12,-68 C -12,-62 -30,-66 -34,-80 Z" fill="#fafaf6" stroke="#8a8a80" strokeWidth={1.4} />
      <path d="M -34,-82 Q -64,-86 -74,-70" stroke="#fafaf6" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M 20,-92 C 40,-110 34,-130 ${tipX},${tipY}`} stroke="#8a8a80" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={`M 20,-92 C 40,-110 34,-130 ${tipX},${tipY}`} stroke="#fafaf6" strokeWidth={6} fill="none" strokeLinecap="round" />
      {gulp >= 0 && <circle cx={34 - gulp * 12} cy={-128 + gulp * 34} r={6.5} fill="#e8eef0" stroke="#8a8a80" strokeWidth={1.2} opacity={0.9} />}
      <g transform={`translate(${tipX},${tipY - tossed * 26}) rotate(${strike * 50 - tossed * 60})`}>
        <ellipse rx={8} ry={6} fill="#fafaf6" stroke="#8a8a80" strokeWidth={1.2} />
        <path d="M 6,0 L 34,4 L 6,5 Z" fill="#e8b82a" stroke="#8a6a10" strokeWidth={1} />
        <circle cx={2} cy={-1.4} r={1.8} fill="#111" />
        {hasFish && (
          <g transform={`translate(24,${5 + Math.sin(f * 0.9) * 2}) rotate(${80 + Math.sin(f * 0.8) * 22})`}>
            <path d="M -18,0 Q -4,-9 14,0 Q -4,9 -18,0 Z" fill="#cfd8dc" stroke="#6a7a80" strokeWidth={1.3} />
            <path d="M 14,0 L 24,-7 L 22,0 L 24,7 Z" fill="#aab6bb" stroke="#6a7a80" strokeWidth={1.1} />
            <circle cx={-11} cy={-1.4} r={1.3} fill="#111" /><path d="M -14,-4 q 4,-3 10,-2" stroke="#fff" strokeWidth={1.2} opacity={0.7} fill="none" />
          </g>
        )}
      </g>
      {wade && u >= 0.36 && u < 0.7 && (
        <g fill="none" stroke="#e8f4ff" strokeWidth={2} opacity={Math.max(0, 1 - (u - 0.36) / 0.34)}>
          <ellipse cx={54} cy={6} rx={8 + (u - 0.36) * 120} ry={3 + (u - 0.36) * 24} />
          <ellipse cx={54} cy={6} rx={3 + (u - 0.36) * 70} ry={1.4 + (u - 0.36) * 12} />
          {u < 0.5 && [0, 1, 2, 3].map((i) => <circle key={i} cx={40 + i * 9} cy={-6 - Math.abs(Math.sin(i * 2.3)) * 24 * (1 - (u - 0.36) / 0.14)} r={2} fill="#e8f4ff" stroke="none" />)}
        </g>
      )}
    </Fauna>
  );
};

export const CrowX: React.FC<{ x: number; y: number; f: number; dir?: 1 | -1; k?: number; ph?: number; perch?: boolean }> = ({ x, y, f, dir = 1, k = 1, ph = 0, perch = true }) => {
  const caw = Math.max(0, Math.sin(f / 70 + ph)) ** 8;
  const tilt = Math.sin(f / 18 + ph) * 8 - caw * 20;
  const hop = Math.pow(Math.max(0, Math.sin(f / 40 + ph)), 6) * 8;
  return (
    <Fauna x={x} y={y - hop} dir={dir} real={REAL.crow * 1.5} local={100} k={k} sw={28} noShadow={perch}>
      <path d="M -6,-12 v 12 M 8,-12 v 12" stroke="#2a2630" strokeWidth={3.4} />
      <path d="M -26,-34 L -62,-20 L -52,-12 L -22,-20 Z" fill="#26222c" stroke="#000" strokeWidth={1.2} />
      <path d="M -30,-30 C -34,-64 18,-70 30,-48 C 34,-26 12,-14 -12,-14 C -24,-14 -30,-22 -30,-30 Z" fill="#2a2630" stroke="#000" strokeWidth={1.4} />
      <path d="M -16,-44 q 20,-14 38,4" stroke="#5a5470" strokeWidth={3} fill="none" opacity={0.6} />
      <g transform={`translate(26,-62) rotate(${tilt})`}>
        <circle r={13} fill="#2a2630" stroke="#000" strokeWidth={1.2} />
        <path d={caw > 0.2 ? "M 10,-6 L 32,-8 L 10,0 Z M 10,2 L 28,8 L 10,2 Z" : "M 10,-4 L 32,2 L 10,6 Z"} fill="#4a4550" stroke="#000" strokeWidth={1} />
        <circle cx={4} cy={-3} r={2.8} fill="#fff" /><circle cx={4.6} cy={-3} r={1.4} fill="#111" />
      </g>
    </Fauna>
  );
};

/** উড়ন্ত পাখি – পর্দার এপার-ওপার (ক্রো / বক / চিল) */
export const FlyingBird: React.FC<{ y: number; f: number; kind?: "crow" | "egret" | "kite"; x0?: number; x1?: number; period?: number; ph?: number; s?: number; dir?: 1 | -1; wobble?: number }> = ({ y, f, kind = "egret", x0 = -100, x1 = 2020, period = 900, ph = 0, s = 1, dir = 1, wobble = 18 }) => {
  const u = (((f + ph * period) % period) + period) % period / period;
  const x = dir > 0 ? x0 + (x1 - x0) * u : x1 - (x1 - x0) * u;
  const flap = kind === "kite" ? Math.sin(f / 22 + ph) * 0.18 : Math.sin(f * (kind === "crow" ? 0.55 : 0.33) + ph * 3);
  const yy = y + Math.sin(u * 14 + ph) * wobble;
  const col = kind === "crow" ? "#26222c" : kind === "kite" ? "#6a5238" : "#fafaf6";
  const edge = kind === "egret" ? "#8a8a80" : "#000";
  const sz = kind === "kite" ? 1.35 : kind === "crow" ? 0.9 : 1.1;
  const wing = (s2: 1 | -1) => (
    <g transform={`rotate(${s2 * flap * 40} 0 -4)`}>
      <path d={`M 0,-4 C ${s2 * 14},-${34 * flap + 30} ${s2 * 40},-${34 * flap + 34} ${s2 * 66},-${18 * flap + 6} C ${s2 * 44},-8 ${s2 * 20},0 0,2 Z`} fill={col} stroke={edge} strokeWidth={1.2} strokeLinejoin="round" transform="scale(1,1)" />
    </g>
  );
  return (
    <g transform={`translate(${x},${yy}) scale(${dir * s * sz},${s * sz}) rotate(${-4 + Math.cos(u * 14 + ph) * 3})`} opacity={0.96}>
      {kind === "egret" && <path d="M -30,6 L -70,12" stroke="#4a4a40" strokeWidth={3} />}
      <path d={kind === "kite" ? "M -26,0 L -52,6 L -50,-2 Z" : "M -24,0 L -44,4 L -42,-4 Z"} fill={col} stroke={edge} strokeWidth={1} />
      {wing(-1)}
      <ellipse rx={28} ry={8} fill={col} stroke={edge} strokeWidth={1.2} />
      {kind === "egret" && <path d="M 22,-2 q 12,-8 18,-2" stroke="#fafaf6" strokeWidth={5} fill="none" strokeLinecap="round" />}
      <circle cx={kind === "egret" ? 42 : 28} cy={-2} r={kind === "egret" ? 4 : 6} fill={col} stroke={edge} strokeWidth={1} />
      <path d={`M ${kind === "egret" ? 46 : 33},-2 l 12,2 l -12,2 Z`} fill={kind === "crow" ? "#4a4550" : "#e8b82a"} />
      {wing(1)}
    </g>
  );
};

export const Flock: React.FC<{ y: number; f: number; n?: number; kind?: "crow" | "egret" | "kite"; period?: number; ph?: number; dir?: 1 | -1; s?: number }> = ({ y, f, n = 5, kind = "egret", period = 1100, ph = 0, dir = 1, s = 0.8 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const row = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
      return <FlyingBird key={i} kind={kind} y={y + Math.abs(row) * 16 + (i === 0 ? 0 : 6)} f={f + i * 6} x0={-120 - Math.abs(row) * 50} x1={2040 - Math.abs(row) * 50} period={period} ph={ph - Math.abs(row) * 0.012} dir={dir} s={s * (1 - i * 0.04)} wobble={10} />;
    })}
  </g>
);

// ═════════════════════════════ পানি: মাছ, ঢেউ, প্রতিবিম্ব ═════════════════════════════
const Ring: React.FC<{ cx: number; cy: number; u: number; r?: number }> = ({ cx, cy, u, r = 40 }) =>
  u > 0 && u < 1 ? (
    <g fill="none" stroke="#fff" opacity={0.75 * (1 - u)}>
      <ellipse cx={cx} cy={cy} rx={6 + u * r} ry={(6 + u * r) * 0.24} strokeWidth={2.4 * (1 - u) + 0.6} />
      <ellipse cx={cx} cy={cy} rx={3 + u * r * 0.6} ry={(3 + u * r * 0.6) * 0.24} strokeWidth={1.6 * (1 - u) + 0.4} />
    </g>
  ) : null;

/** পানি থেকে লাফিয়ে-ওঠা মাছ (রুই/কই/পুঁটি) – আকার মাত্র ~৩০ সেমি, বড় নয় */
export const JumpingFish: React.FC<{ x: number; y: number; f: number; k?: number; period?: number; ph?: number; dist?: number; kind?: "rui" | "koi" | "puti" | "ilish" }> = ({ x, y, f, k = 1, period = 260, ph = 0, dist = 150, kind = "rui" }) => {
  const L = useLight();
  const dur = 34;
  const T = period + Math.floor(frand("jf", Math.floor((f + ph * 71) / period)) * 80);
  const q = (f + ph * 71) % period;
  const sc = kk(y) * k;
  const real = kind === "puti" ? 0.12 : kind === "koi" ? 0.16 : 0.3;
  const len = real * PX_PER_M * sc;
  const dirSign = frand("jd", Math.floor((f + ph * 71) / period)) > 0.5 ? 1 : -1;
  void T;
  const col = kind === "koi" ? "#6a6a52" : kind === "puti" ? "#cfd6d2" : kind === "ilish" ? "#dfe6ea" : "#a4a89c";
  const belly = kind === "koi" ? "#c4b48a" : "#f1ece0";
  let fish: React.ReactNode = null;
  if (q < dur) {
    const u = q / dur;
    const px = x + dirSign * dist * (u - 0.5) * sc;
    const py = y - 4 * 70 * sc * u * (1 - u) * (kind === "puti" ? 0.7 : 1);
    const dx = dirSign * dist * sc;
    const dy = -4 * 70 * sc * (1 - 2 * u);
    const ang = (Math.atan2(dy / dur, dx / dur) * 180) / Math.PI;
    const wig = Math.sin(f * 1.4) * 14;
    const m = mat(L, col);
    fish = (
      <g transform={`translate(${px},${py}) rotate(${dirSign > 0 ? ang : ang + 180}) scale(${dirSign > 0 ? 1 : 1})`}>
        <g transform={`scale(${len / 60})`}>
          <path d={`M -30,0 L -50,${-12 + wig * 0.4} L -46,0 L -50,${12 + wig * 0.4} Z`} fill={m.shade} stroke={m.edge} strokeWidth={1.2} />
          <path d="M -32,0 C -22,-16 16,-18 30,-2 C 18,14 -20,14 -32,0 Z" fill={m.mid} stroke={m.edge} strokeWidth={1.4} />
          <path d="M -28,3 C -10,12 14,10 28,1 C 14,13 -18,14 -28,3 Z" fill={belly} opacity={0.9} />
          <path d="M -10,-16 q 10,-12 20,-6 l -6,10 Z" fill={m.shade} stroke={m.edge} strokeWidth={1} />
          {[-14, -4, 6, 16].map((sx) => <path key={sx} d={`M ${sx},-10 q 4,8 0,16`} stroke="#fff" strokeOpacity={0.45} strokeWidth={1.2} fill="none" />)}
          <circle cx={20} cy={-3} r={2.8} fill="#111" /><circle cx={20.8} cy={-3.8} r={1} fill="#fff" />
          <path d="M 12,-12 l 8,18" stroke={m.edge} strokeWidth={1} opacity={0.6} />
        </g>
        {/* পানির ফোঁটা */}
        {u > 0.05 && u < 0.95 && [0, 1, 2, 3].map((i) => <circle key={i} cx={-18 - i * 10} cy={(i % 2 ? 8 : -6) + i * 2} r={2.2 - i * 0.3} fill="#dff4ff" opacity={0.85 - i * 0.15} />)}
      </g>
    );
  }
  const exitX = x - dirSign * dist * 0.5 * sc;
  const enterX = x + dirSign * dist * 0.5 * sc;
  return (
    <g>
      {/* পানির নিচে ছায়া-মাছ */}
      {q > dur + 6 && q < period - 30 && <ellipse cx={enterX + dirSign * (q - dur) * 0.3 * sc} cy={y + 8} rx={len * 0.45} ry={len * 0.08} fill="#1c3a4a" opacity={0.25} />}
      <Ring cx={exitX} cy={y} u={q < 50 ? q / 50 : 0} r={46 * sc} />
      <Ring cx={enterX} cy={y} u={q > dur && q < dur + 60 ? (q - dur) / 60 : 0} r={56 * sc} />
      {q > dur && q < dur + 14 && <g fill="#e8f6ff" opacity={1 - (q - dur) / 14}>{[-10, -4, 4, 10].map((o, i) => <path key={i} d={`M ${enterX + o * sc},${y} q ${o * 0.3 * sc},${-(18 - Math.abs(o)) * sc * (1 - (q - dur) / 14)} ${o * 0.6 * sc},0 Z`} />)}</g>}
      {fish}
    </g>
  );
};

/** পানির ওপরের জিনিসের উল্টো প্রতিবিম্ব (ঢেউয়ে কাঁপে) */
export const Reflect: React.FC<{ y: number; f: number; o?: number; x0?: number; w?: number; depth?: number; children: React.ReactNode }> = ({ y, f, o = 0.3, x0 = -200, w = 2400, depth = 260, children }) => {
  const id = "rf" + safeId(useId());
  return (
    <g>
      <defs>
        <clipPath id={id + "c"}><rect x={x0} y={y} width={w} height={depth} /></clipPath>
        <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency={`0.006 ${0.05 + (Math.floor(f / 6) % 3) * 0.004}`} numOctaves={1} seed={3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={14} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <g transform={`translate(0,${2 * y}) scale(1,-1)`} opacity={o} filter={`url(#${id})`}>{children}</g>
      </g>
    </g>
  );
};

/** পানির মৃদু ঢেউ-রেখা ও ঝিলিক */
export const WaterGlint: React.FC<{ x: number; y: number; w: number; h: number; f: number; n?: number }> = ({ x, y, w, h, f, n = 30 }) => (
  <g stroke="#fff" strokeLinecap="round" fill="none">
    {Array.from({ length: n }).map((_, i) => {
      const px = x + frand("wgx", i) * w;
      const py = y + frand("wgy", i) * h;
      const len = 10 + frand("wgl", i) * 26 * (0.5 + (py - y) / h);
      const tw = 0.3 + 0.5 * Math.abs(Math.sin(f / (16 + frand("wgt", i) * 20) + i));
      return <path key={i} d={`M ${px},${py} q ${len / 2},${-2} ${len},0`} strokeWidth={1.6 + (py - y) / h * 1.4} opacity={tw * 0.6} />;
    })}
  </g>
);
