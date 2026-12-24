import React, { createContext, useContext, useId } from "react";
import { frand } from "../math";

// ═════════════ পরিবেশ: সময় · আবহাওয়া · মৌসুম ═════════════
export type Tod = "morning" | "noon" | "afternoon" | "dusk" | "night";
export type Weather = "clear" | "cloudy" | "rain" | "fog";
export type Season = "summer" | "winter";
export interface Env {
  tod: Tod;
  weather: Weather;
  season: Season;
}
export const DEFAULT_ENV: Env = { tod: "noon", weather: "clear", season: "summer" };
export const TOD_LABEL: Record<Tod, string> = { morning: "সকাল", noon: "দুপুর", afternoon: "বিকেল", dusk: "গোধূলি", night: "রাত" };
export const WEATHER_LABEL: Record<Weather, string> = { clear: "পরিষ্কার", cloudy: "মেঘলা", rain: "বৃষ্টি", fog: "কুয়াশা" };
export const SEASON_LABEL: Record<Season, string> = { summer: "গ্রীষ্ম/বর্ষা", winter: "শীত" };

// ───────── রং-গণিত ─────────
const hx = (h: string) => {
  const s = h.replace("#", "");
  const v = s.length === 3 ? s.split("").map((c) => c + c).join("") : s;
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
};
const toHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
export const mix = (a: string, b: string, t: number) => {
  if (!a.startsWith("#") || !b.startsWith("#")) return a;
  const A = hx(a);
  const B = hx(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
};
export const bright = (a: string, k: number) => {
  if (!a.startsWith("#")) return a;
  const A = hx(a);
  return toHex(A[0] * k, A[1] * k, A[2] * k);
};

export interface Light {
  env: Env;
  sky: [string, string, string];
  sun: string;
  amb: string;
  dir: 1 | -1;
  len: number;
  shadowA: number;
  sunXY: { x: number; y: number } | null;
  moon: boolean;
  grade: string; // গোটা ছবির মাল্টিপ্লাই টিন্ট
  gradeA: number;
  haze: string;
  hazeA: number;
  night: boolean;
  lamp: number; // কৃত্রিম আলো 0..1
  wet: number;
  cloudy: number; // 0..1
  uid: string;
  f: number;
  interior: boolean;
}

const BASE: Record<Tod, Omit<Light, "env" | "uid" | "f" | "interior" | "wet" | "cloudy" | "night" | "lamp">> = {
  morning: { sky: ["#74b9ec", "#b4dcf3", "#f6f1dc"], sun: "#fff3d2", amb: "#8fa9cc", dir: 1, len: 1.15, shadowA: 0.3, sunXY: { x: 360, y: 250 }, moon: false, grade: "#fff6e2", gradeA: 0.0, haze: "#eaf3f2", hazeA: 0.16 },
  noon: { sky: ["#3f9fe6", "#86c6f0", "#dff1f6"], sun: "#fffdf0", amb: "#8aa2c0", dir: 1, len: 0.28, shadowA: 0.34, sunXY: { x: 1020, y: 70 }, moon: false, grade: "#ffffff", gradeA: 0.0, haze: "#eef7f8", hazeA: 0.1 },
  afternoon: { sky: ["#63aee6", "#a6d2ee", "#fbeccd"], sun: "#ffe9b9", amb: "#8a9ec6", dir: -1, len: 0.95, shadowA: 0.32, sunXY: { x: 1560, y: 250 }, moon: false, grade: "#ffeed0", gradeA: 0.1, haze: "#fbf0dc", hazeA: 0.14 },
  dusk: { sky: ["#4f6cb5", "#b690b8", "#f5c79f"], sun: "#ffd2a6", amb: "#6f73ac", dir: -1, len: 1.6, shadowA: 0.3, sunXY: { x: 1660, y: 540 }, moon: false, grade: "#f3d4d9", gradeA: 0.2, haze: "#f1cfc4", hazeA: 0.2 },
  night: { sky: ["#070c2a", "#14204c", "#2a3a70"], sun: "#a9bdf5", amb: "#27336a", dir: -1, len: 0.7, shadowA: 0.2, sunXY: { x: 1380, y: 150 }, moon: true, grade: "#4a5fa8", gradeA: 0.5, haze: "#2a3a70", hazeA: 0.1 },
};

export function makeLight(env: Env, f: number, uid: string, interior = false): Light {
  const b = BASE[env.tod];
  let sky = [...b.sky] as [string, string, string];
  let shadowA = b.shadowA;
  let sunXY = b.sunXY;
  let gradeA = b.gradeA;
  let hazeA = b.hazeA;
  let cloudy = 0.25;
  let wet = 0;
  const night = env.tod === "night";
  const greyTo = night ? "#2b3350" : "#aab6bf";
  if (env.weather === "cloudy") {
    sky = sky.map((c) => mix(c, greyTo, 0.55)) as [string, string, string];
    shadowA *= 0.3;
    cloudy = 0.8;
    gradeA = Math.max(gradeA, 0.06);
  } else if (env.weather === "rain") {
    sky = sky.map((c) => mix(c, night ? "#1b2238" : "#7d8a96", 0.72)) as [string, string, string];
    shadowA *= 0.1;
    cloudy = 1;
    wet = 1;
    sunXY = night ? sunXY : null;
    gradeA = Math.max(gradeA, 0.16);
    hazeA = Math.max(hazeA, 0.28);
  } else if (env.weather === "fog") {
    sky = sky.map((c) => mix(c, night ? "#3a4566" : "#dde4e4", 0.7)) as [string, string, string];
    shadowA *= 0.25;
    cloudy = 0.6;
    hazeA = 0.62;
  }
  if (env.season === "winter") {
    sky = sky.map((c) => mix(c, "#e4ecf2", 0.22)) as [string, string, string];
    if (env.tod === "morning" || env.tod === "dusk") hazeA = Math.max(hazeA, 0.34);
    gradeA += 0.03;
  }
  const lamp = night ? 1 : env.weather === "rain" ? 0.35 : env.tod === "dusk" ? 0.55 : 0;
  return { ...b, env, sky, shadowA, sunXY, gradeA, hazeA, night, lamp, wet, cloudy, uid, f, interior };
}

// ═════════════ কনটেক্সট ═════════════
export const LightCtx = createContext<Light>(makeLight(DEFAULT_ENV, 0, "x"));
export const useLight = () => useContext(LightCtx);

export const LightProvider: React.FC<{ env: Env; f: number; interior?: boolean; children: React.ReactNode }> = ({ env, f, interior = false, children }) => {
  const uid = "L" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return <LightCtx.Provider value={makeLight(env, f, uid, interior)}>{children}</LightCtx.Provider>;
};

/** একটি বস্তুর রঙ → আলোর দিক অনুযায়ী ৪ টোন (আলোকিত দিক, ছায়ার দিক, উপরের তল, মাঝারি) */
export function useMat(base: string) {
  const L = useLight();
  const dayK = L.night ? 0.92 : 1;
  const lit = mix(bright(base, 1.05 * dayK), L.sun, 0.13);
  const top = mix(bright(base, 1.12 * dayK), L.sun, 0.22);
  const shade = mix(bright(base, 0.74), L.amb, 0.36);
  const deep = mix(bright(base, 0.55), L.amb, 0.5);
  const mid = mix(base, L.sun, 0.05);
  return { lit, top, shade, deep, mid, edge: mix(bright(base, 0.5), L.amb, 0.4) };
}
export const mat = (L: Light, base: string) => {
  const lit = mix(bright(base, 1.05), L.sun, 0.13);
  const top = mix(bright(base, 1.12), L.sun, 0.22);
  const shade = mix(bright(base, 0.74), L.amb, 0.36);
  const deep = mix(bright(base, 0.55), L.amb, 0.5);
  return { lit, top, shade, deep, mid: base, edge: mix(bright(base, 0.5), L.amb, 0.4) };
};

/** টেক্সচার প্যাটার্ন – সব কালো/সাদা স্বচ্ছ ওভারলে, তাই যেকোনো রঙের ওপর বসে */
export const pat = (L: Light, n: "tin" | "thatch" | "brick" | "plank" | "mud" | "bamboo" | "tile" | "stain" | "grass" | "road" | "plaster") => `url(#${L.uid}-${n})`;

export const Patterns: React.FC = () => {
  const { uid } = useLight();
  return (
    <defs>
      <pattern id={`${uid}-tin`} width={22} height={60} patternUnits="userSpaceOnUse">
        <rect width={22} height={60} fill="none" />
        <rect x={0} width={4} height={60} fill="#fff" opacity={0.22} />
        <rect x={4} width={6} height={60} fill="#fff" opacity={0.07} />
        <rect x={11} width={5} height={60} fill="#000" opacity={0.17} />
        <rect x={16} width={2} height={60} fill="#000" opacity={0.07} />
      </pattern>
      <pattern id={`${uid}-thatch`} width={26} height={30} patternUnits="userSpaceOnUse">
        <path d="M2,0 L6,30 M10,0 L12,30 M17,0 L22,30 M24,0 L25,30" stroke="#000" strokeOpacity={0.16} strokeWidth={2} />
        <path d="M0,10 L26,9 M0,22 L26,24" stroke="#fff" strokeOpacity={0.12} strokeWidth={2.5} />
      </pattern>
      <pattern id={`${uid}-brick`} width={64} height={30} patternUnits="userSpaceOnUse">
        <path d="M0,0.5 H64 M0,15.5 H64 M0,0 V15 M32,15 V30 M64,0 V15" stroke="#000" strokeOpacity={0.2} strokeWidth={1.6} fill="none" />
        <rect x={5} y={3} width={20} height={9} fill="#fff" opacity={0.05} />
        <rect x={38} y={18} width={22} height={9} fill="#000" opacity={0.05} />
      </pattern>
      <pattern id={`${uid}-plank`} width={120} height={36} patternUnits="userSpaceOnUse">
        <path d="M0,35 H120" stroke="#000" strokeOpacity={0.3} strokeWidth={2} />
        <path d="M6,8 q30,-5 60,0 t50,2 M0,22 q40,5 80,0 t40,-2" stroke="#000" strokeOpacity={0.1} strokeWidth={1.6} fill="none" />
        <path d="M70,0 V35" stroke="#000" strokeOpacity={0.12} strokeWidth={1.5} />
      </pattern>
      <pattern id={`${uid}-mud`} width={90} height={90} patternUnits="userSpaceOnUse">
        <g fill="#000" opacity={0.06}>
          <ellipse cx={12} cy={14} rx={7} ry={3} />
          <ellipse cx={60} cy={30} rx={10} ry={4} />
          <ellipse cx={34} cy={66} rx={8} ry={3} />
          <ellipse cx={78} cy={78} rx={6} ry={3} />
        </g>
        <g fill="#fff" opacity={0.07}>
          <ellipse cx={40} cy={20} rx={9} ry={3} />
          <ellipse cx={12} cy={58} rx={6} ry={2.5} />
          <ellipse cx={70} cy={56} rx={8} ry={3} />
        </g>
        <path d="M20,40 l8,6 l-3,9 M64,8 l-6,10 l5,8" stroke="#000" strokeOpacity={0.1} strokeWidth={1.4} fill="none" />
      </pattern>
      <pattern id={`${uid}-bamboo`} width={26} height={90} patternUnits="userSpaceOnUse">
        <rect x={0} width={3} height={90} fill="#fff" opacity={0.16} />
        <rect x={12} width={2} height={90} fill="#000" opacity={0.2} />
        <path d="M0,30 H26 M0,74 H26" stroke="#000" strokeOpacity={0.22} strokeWidth={2} />
      </pattern>
      <pattern id={`${uid}-tile`} width={34} height={34} patternUnits="userSpaceOnUse">
        <path d="M0,0.5 H34 M0.5,0 V34" stroke="#000" strokeOpacity={0.14} strokeWidth={1.4} />
        <rect x={2} y={2} width={14} height={14} fill="#fff" opacity={0.06} />
      </pattern>
      <pattern id={`${uid}-plaster`} width={140} height={140} patternUnits="userSpaceOnUse">
        <g fill="#000" opacity={0.045}>
          <ellipse cx={30} cy={30} rx={26} ry={12} />
          <ellipse cx={100} cy={90} rx={30} ry={14} />
        </g>
        <g fill="#fff" opacity={0.05}>
          <ellipse cx={90} cy={26} rx={22} ry={9} />
          <ellipse cx={30} cy={110} rx={24} ry={10} />
        </g>
      </pattern>
      <pattern id={`${uid}-stain`} width={200} height={260} patternUnits="userSpaceOnUse">
        <path d="M30,0 q-6,60 4,120 q8,40 -2,90 M120,0 q8,40 -2,80 q-6,30 4,70 M170,20 q-4,50 2,90" stroke="#3b3b2a" strokeOpacity={0.12} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M30,0 q-6,60 4,120" stroke="#8a4a2a" strokeOpacity={0.12} strokeWidth={3} fill="none" />
      </pattern>
      <pattern id={`${uid}-grass`} width={60} height={40} patternUnits="userSpaceOnUse">
        <path d="M6,34 l-3,-14 M10,34 l2,-18 M14,34 l5,-12 M36,30 l-3,-12 M41,30 l1,-16 M46,30 l5,-11" stroke="#1d4a14" strokeOpacity={0.3} strokeWidth={2} strokeLinecap="round" />
      </pattern>
      <pattern id={`${uid}-road`} width={120} height={80} patternUnits="userSpaceOnUse">
        <g fill="#fff" opacity={0.06}>
          <circle cx={14} cy={12} r={2} />
          <circle cx={70} cy={30} r={2.4} />
          <circle cx={100} cy={64} r={2} />
          <circle cx={36} cy={58} r={2.2} />
        </g>
        <g fill="#000" opacity={0.08}>
          <circle cx={50} cy={10} r={2} />
          <circle cx={22} cy={40} r={2.6} />
          <circle cx={90} cy={46} r={2} />
        </g>
        <path d="M0,70 q40,-8 70,0 t50,-4" stroke="#000" strokeOpacity={0.08} strokeWidth={1.5} fill="none" />
      </pattern>
    </defs>
  );
};

// ═════════════ আকাশ ═════════════
export const Cumulus: React.FC<{ x: number; y: number; s?: number; f: number; speed?: number; seed?: number }> = ({ x, y, s = 1, f, speed = 0.12, seed = 1 }) => {
  const L = useLight();
  const dx = ((x + f * speed + 700) % 3000) - 700;
  const top = mix("#ffffff", L.sun, 0.35);
  const body = mix("#f4f8fb", L.sky[1], 0.25);
  const under = mix("#c4d0dc", L.amb, L.night ? 0.8 : 0.4);
  const tone = (c: string) => (L.night ? mix(c, "#2c3a66", 0.72) : L.env.weather === "rain" || L.env.weather === "cloudy" ? mix(c, "#9aa6b0", 0.45) : c);
  const puffs = Array.from({ length: 7 }).map((_, i) => ({ cx: (i - 3) * 62 + (frand("cu" + seed, i) - 0.5) * 36, cy: -Math.abs(i - 3) * 16 + (frand("cv" + seed, i) - 0.5) * 18, r: 60 - Math.abs(i - 3) * 8 + frand("cr" + seed, i) * 16 }));
  return (
    <g transform={`translate(${dx},${y}) scale(${s})`}>
      {puffs.map((p, i) => <ellipse key={"u" + i} cx={p.cx + 6} cy={p.cy + 22} rx={p.r * 1.05} ry={p.r * 0.7} fill={tone(under)} />)}
      {puffs.map((p, i) => <ellipse key={"b" + i} cx={p.cx} cy={p.cy} rx={p.r} ry={p.r * 0.74} fill={tone(body)} />)}
      {puffs.map((p, i) => <ellipse key={"t" + i} cx={p.cx - L.dir * 10} cy={p.cy - p.r * 0.24} rx={p.r * 0.7} ry={p.r * 0.4} fill={tone(top)} opacity={0.9} />)}
    </g>
  );
};

export const Sky: React.FC<{ x0?: number; w?: number; h?: number; clouds?: number; horizon?: number }> = ({ x0 = -800, w = 3600, h = 900, clouds = 5, horizon = 640 }) => {
  const L = useLight();
  const g = `${L.uid}-sky`;
  const f = L.f;
  return (
    <g>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor={L.sky[0]} />
          <stop offset={0.62} stopColor={L.sky[1]} />
          <stop offset={1} stopColor={L.sky[2]} />
        </linearGradient>
        <radialGradient id={`${g}-sun`}>
          <stop offset={0} stopColor={L.sun} stopOpacity={0.95} />
          <stop offset={0.18} stopColor={L.sun} stopOpacity={0.5} />
          <stop offset={1} stopColor={L.sun} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x0} y={-400} width={w} height={h + 400} fill={`url(#${g})`} />
      {L.night && (
        <g fill="#fff">
          {Array.from({ length: 70 }).map((_, i) => (
            <circle key={i} cx={x0 + frand("st", i) * w} cy={-100 + frand("sy", i) * (horizon - 20)} r={0.8 + frand("sr", i) * 1.6} opacity={0.35 + 0.65 * Math.abs(Math.sin(f / 30 + i))} />
          ))}
        </g>
      )}
      {L.sunXY && L.env.weather !== "rain" && (
        <g>
          <circle cx={L.sunXY.x} cy={L.sunXY.y} r={L.moon ? 260 : 380} fill={`url(#${g}-sun)`} opacity={L.env.weather === "cloudy" ? 0.4 : L.env.weather === "fog" ? 0.5 : 1} />
          {L.moon ? (
            <g>
              <circle cx={L.sunXY.x} cy={L.sunXY.y} r={46} fill="#eef2ff" />
              <circle cx={L.sunXY.x + 14} cy={L.sunXY.y - 6} r={40} fill="#d5dcf3" opacity={0.0} />
              <g fill="#bfc8e6" opacity={0.6}>
                <circle cx={L.sunXY.x - 14} cy={L.sunXY.y - 8} r={8} />
                <circle cx={L.sunXY.x + 12} cy={L.sunXY.y + 14} r={11} />
              </g>
            </g>
          ) : (
            <circle cx={L.sunXY.x} cy={L.sunXY.y} r={L.env.weather === "clear" ? 44 : 38} fill="#fffef4" opacity={L.env.weather === "clear" ? 1 : 0.7} />
          )}
        </g>
      )}
      {Array.from({ length: Math.round(clouds * (0.4 + L.cloudy)) }).map((_, i) => (
        <Cumulus key={i} x={-400 + i * 560 + frand("cl", i) * 200} y={90 + frand("cy", i) * 250} s={0.9 + frand("cs", i) * 0.9} f={f} speed={0.07 + frand("sp", i) * 0.1} seed={i + 1} />
      ))}
      {L.env.weather === "rain" && <rect x={x0} y={-400} width={w} height={horizon + 380} fill={L.night ? "#0c1224" : "#6e7a86"} opacity={0.5} />}
    </g>
  );
};

/** দিগন্তের কুয়াশা/ধোঁয়াশা – দূরের স্তর আর কাছের স্তরের মাঝে গভীরতা আনে */
export const Haze: React.FC<{ x0?: number; w?: number; y: number; h: number; k?: number }> = ({ x0 = -800, w = 3600, y, h, k = 1 }) => {
  const L = useLight();
  const g = `${L.uid}-hz${Math.round(y)}`;
  return (
    <g>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor={L.haze} stopOpacity={0} />
          <stop offset={1} stopColor={L.haze} stopOpacity={Math.min(0.95, L.hazeA * k * 2.2)} />
        </linearGradient>
      </defs>
      <rect x={x0} y={y} width={w} height={h} fill={`url(#${g})`} />
    </g>
  );
};

// ═════════════ ছায়া ═════════════
/** খাড়া বস্তুর মাটিতে পড়া ছায়া: ভিত (x±w/2, y) থেকে উচ্চতা h পর্যন্ত, সূর্যের উল্টো দিকে হেলে */
export const CastShadow: React.FC<{ x: number; y: number; w: number; h: number; soft?: number; roundTop?: boolean }> = ({ x, y, w, h, soft = 1, roundTop }) => {
  const L = useLight();
  const dx = L.dir * L.len * h;
  const a = L.shadowA * soft;
  if (a < 0.02) return <ellipse cx={x} cy={y} rx={w * 0.62} ry={8} fill={L.amb} opacity={0.22 * soft} />;
  const dy = Math.min(h * 0.16, 60);
  const col = mix("#1c2340", L.amb, 0.5);
  return roundTop ? (
    <g opacity={a}>
      <ellipse cx={x + dx * 0.55} cy={y - dy * 0.3} rx={w / 2 + Math.abs(dx) * 0.45} ry={Math.max(10, dy * 0.7 + w * 0.08)} fill={col} />
    </g>
  ) : (
    <path d={`M ${x - w / 2},${y} L ${x + w / 2},${y} L ${x + w / 2 + dx},${y - dy} L ${x - w / 2 + dx},${y - dy} Z`} fill={col} opacity={a} />
  );
};

/** মাটির সাথে লাগার জায়গার কালচে ছায়া (Ambient Occlusion) */
export const Contact: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 0.35 }) => {
  const L = useLight();
  return <ellipse cx={x} cy={y} rx={w / 2} ry={Math.max(5, w * 0.05)} fill={mix("#1c2340", L.amb, 0.4)} opacity={o} />;
};

/** গাছের পাতার ফাঁক দিয়ে পড়া আলো-ছায়ার ছোপ (dappled light) */
export const Dapple: React.FC<{ x: number; y: number; w: number; h: number; seed?: number; n?: number }> = ({ x, y, w, h, seed = 1, n = 26 }) => {
  const L = useLight();
  if (L.shadowA < 0.1) return null;
  return (
    <g opacity={L.shadowA * 1.05} fill={mix("#10261a", L.amb, 0.45)}>
      {Array.from({ length: n }).map((_, i) => {
        const px = x + frand("dpx" + seed, i) * w;
        const py = y + frand("dpy" + seed, i) * h;
        return <ellipse key={i} cx={px} cy={py} rx={20 + frand("dpr" + seed, i) * 46} ry={6 + frand("dps" + seed, i) * 14} transform={`rotate(${frand("dpa" + seed, i) * 30 - 15} ${px} ${py})`} />;
      })}
    </g>
  );
};
