import React from "react";
import { frand } from "../math";
import { mix, useLight } from "./light";

// ───────── আগুন (চুলা/কুপি/হারিকেন) ─────────
export const Flame: React.FC<{ x: number; y: number; s?: number; f: number; ph?: number; glow?: boolean }> = ({ x, y, s = 1, f, ph = 0, glow = true }) => {
  const L = useLight();
  const fl = (k: number) => Math.sin(f * 0.55 * k + ph) * 0.5 + Math.sin(f * 1.31 * k + ph * 2) * 0.5;
  const tongue = (w: number, h: number, sway: number) => `M ${-w},0 C ${-w * 1.1},${-h * 0.35} ${-w * 0.2 + sway},${-h * 0.7} ${sway * 1.6},${-h} C ${w * 0.3 + sway},${-h * 0.65} ${w * 1.1},${-h * 0.35} ${w},0 Z`;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {glow && <circle r={90} cy={-24} fill={`url(#${L.uid}-fglow)`} opacity={0.75 + fl(1) * 0.15} />}
      <path d={tongue(18, 60 + fl(1) * 8, fl(1.2) * 5)} fill="#ff7a1c" />
      <path d={tongue(13, 48 + fl(1.4) * 7, fl(0.9) * 4)} fill="#ffb02e" />
      <path d={tongue(8, 32 + fl(1.8) * 5, fl(1.6) * 3)} fill="#ffe27a" />
      <path d={tongue(4, 17, 0)} fill="#fffbe6" opacity={0.9} />
      {[0, 1, 2].map((i) => {
        const t = ((f * 0.03 + i / 3 + ph) % 1 + 1) % 1;
        return <circle key={i} cx={Math.sin(t * 9 + i) * 14} cy={-30 - t * 70} r={2.2 * (1 - t)} fill="#ffd45a" opacity={1 - t} />;
      })}
    </g>
  );
};

export const FxDefs: React.FC = () => {
  const L = useLight();
  return (
    <defs>
      <radialGradient id={`${L.uid}-fglow`}>
        <stop offset={0} stopColor="#ffb44a" stopOpacity={0.9} />
        <stop offset={0.4} stopColor="#ff9a3a" stopOpacity={0.28} />
        <stop offset={1} stopColor="#ff9a3a" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${L.uid}-lglow`}>
        <stop offset={0} stopColor="#fff2c8" stopOpacity={0.95} />
        <stop offset={0.3} stopColor="#ffe29a" stopOpacity={0.4} />
        <stop offset={1} stopColor="#ffe29a" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${L.uid}-cool`}>
        <stop offset={0} stopColor="#cfe0ff" stopOpacity={0.8} />
        <stop offset={1} stopColor="#cfe0ff" stopOpacity={0} />
      </radialGradient>
    </defs>
  );
};

/** আলোর বলয় – 'screen' ব্লেন্ডে, তাই অন্ধকারেও উজ্জ্বল */
export const Glow: React.FC<{ x: number; y: number; r: number; o?: number; cool?: boolean; f?: number; flicker?: number }> = ({ x, y, r, o = 1, cool, f = 0, flicker = 0 }) => {
  const L = useLight();
  const k = 1 + Math.sin(f * 0.7 + x) * flicker * 0.5 + Math.sin(f * 1.9 + x * 2) * flicker * 0.5;
  return <circle cx={x} cy={y} r={r * (1 + (k - 1) * 0.1)} fill={`url(#${L.uid}-${cool ? "cool" : "lglow"})`} opacity={o * Math.min(1, k)} style={{ mixBlendMode: "screen" }} />;
};

// ───────── ধোঁয়া / ভাপ ─────────
export const Smoke: React.FC<{ x: number; y: number; f: number; n?: number; s?: number; color?: string; rise?: number; drift?: number }> = ({ x, y, f, n = 6, s = 1, color = "#e3e1dd", rise = 260, drift = 1 }) => {
  const L = useLight();
  const c = L.night ? mix(color, "#3b4670", 0.6) : mix(color, L.sun, 0.2);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const t = (((f * 0.012 + i / n) % 1) + 1) % 1;
        const wob = Math.sin(t * 7 + i * 2) * 20 * s + t * 60 * drift;
        return <ellipse key={i} cx={x + wob} cy={y - t * rise * s} rx={(16 + t * 46) * s} ry={(13 + t * 36) * s} fill={c} opacity={Math.sin(t * Math.PI) * 0.5} />;
      })}
    </g>
  );
};

export const MugSteam: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="none" stroke="#fff" strokeLinecap="round" strokeWidth={3.2}>
    {[0, 1, 2].map((i) => {
      const t = (((f * 0.018 + i / 3) % 1) + 1) % 1;
      const o = Math.sin(t * Math.PI) * 0.7;
      return <path key={i} d={`M ${(i - 1) * 9},${-t * 40} q 6,-9 0,-18 q -6,-9 0,-18`} opacity={o} />;
    })}
  </g>
);

// ───────── বৃষ্টি ─────────
/** স্ক্রিন-ভরা বৃষ্টির রেখা; slant = হাওয়ায় কাত। splashY: মাটির ওপর ছিটকে পড়া ফোঁটা */
export const RainSheet: React.FC<{ f: number; x?: number; y?: number; w?: number; h?: number; n?: number; speed?: number; o?: number; slant?: number; seed?: string; len?: number }> = ({ f, x = -100, y = -50, w = 2120, h = 1200, n = 170, speed = 34, o = 0.5, slant = 0.22, seed = "rn", len = 70 }) => {
  const L = useLight();
  const col = L.night ? "#b8c9ee" : "#e8f1f7";
  return (
    <g stroke={col} strokeLinecap="round" strokeWidth={2.2} opacity={o}>
      {Array.from({ length: n }).map((_, i) => {
        const t = ((f * speed * (0.8 + frand(seed + "s", i) * 0.5) + frand(seed + "t", i) * h * 2) % (h + len)) - len;
        const px = x + frand(seed + "x", i) * w - t * slant * 0.5;
        const l = len * (0.6 + frand(seed + "l", i) * 0.7);
        return <line key={i} x1={px} y1={y + t} x2={px + l * slant} y2={y + t + l} opacity={0.35 + frand(seed + "o", i) * 0.65} />;
      })}
    </g>
  );
};

export const RainRings: React.FC<{ f: number; x: number; y: number; w: number; h: number; n?: number; seed?: string }> = ({ f, x, y, w, h, n = 14, seed = "rr" }) => {
  const L = useLight();
  if (L.env.weather !== "rain") return null;
  return (
    <g fill="none" stroke={L.night ? "#cfe0ff" : "#ffffff"} strokeWidth={1.8}>
      {Array.from({ length: n }).map((_, i) => {
        const t = (((f * 0.045 + frand(seed + "p", i) * 3) % 1) + 1) % 1;
        const cx = x + frand(seed + "x", i + Math.floor(f * 0.045 + frand(seed + "p", i) * 3)) * w;
        const cy = y + frand(seed + "y", i + Math.floor(f * 0.045 + frand(seed + "p", i) * 3)) * h;
        return <ellipse key={i} cx={cx} cy={cy} rx={4 + t * 26} ry={(4 + t * 26) * 0.32} opacity={(1 - t) * 0.75} />;
      })}
    </g>
  );
};

// ───────── পানি ─────────
export const Water: React.FC<{ x: number; y: number; w: number; h: number; f: number; tint?: string; flow?: number; reflect?: boolean; id?: string }> = ({ x, y, w, h, f, tint = "#5f9a8f", flow = 0.4, id = "w" }) => {
  const L = useLight();
  const g = `${L.uid}-${id}`;
  const top = mix(tint, L.sky[2], 0.55);
  const mid = mix(tint, L.sky[1], 0.3);
  const deep = mix(tint, "#12303a", L.night ? 0.8 : 0.35);
  const lines = Math.max(10, Math.round(h / 12));
  return (
    <g>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor={top} />
          <stop offset={0.45} stopColor={mid} />
          <stop offset={1} stopColor={deep} />
        </linearGradient>
        <clipPath id={g + "c"}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${g})`} />
      <g clipPath={`url(#${g}c)`}>
        {/* সূর্য/চাঁদের ঝিলিক */}
        {L.sunXY && L.env.weather !== "rain" && (
          <g opacity={L.night ? 0.5 : 0.7}>
            {Array.from({ length: 26 }).map((_, i) => {
              const k = i / 26;
              const yy = y + 6 + k * (h - 12);
              const wob = Math.sin(f * 0.07 + i * 1.7) * 18;
              const spread = 30 + k * 120;
              return <rect key={i} x={L.sunXY!.x + wob - spread / 2 + (frand("sh", i) - 0.5) * 30} y={yy} width={spread * (0.4 + frand("sw", i) * 0.6)} height={2.6} rx={1.3} fill={L.night ? "#dfe8ff" : "#fffbe8"} opacity={0.45 * (1 - k * 0.5)} />;
            })}
          </g>
        )}
        {/* ঢেউয়ের রেখা */}
        {Array.from({ length: lines }).map((_, i) => {
          const k = i / lines;
          const yy = y + 8 + k * (h - 10);
          const off = ((f * flow * (0.4 + k) + i * 83) % 260) - 130;
          return (
            <g key={i} opacity={0.18 + k * 0.2} stroke={k % 0.2 > 0.1 ? "#ffffff" : "#0d2a2e"} strokeWidth={1.6 + k * 1.4} fill="none" strokeLinecap="round">
              {Array.from({ length: Math.ceil(w / 230) + 1 }).map((__, j) => (
                <path key={j} d={`M ${x + j * 230 + off},${yy} q ${28 + k * 20},${-4 - k * 3} ${56 + k * 40},0`} />
              ))}
            </g>
          );
        })}
      </g>
      <RainRings f={f} x={x} y={y} w={w} h={h} n={Math.round(w / 40)} seed={id} />
    </g>
  );
};

export const Puddle: React.FC<{ x: number; y: number; w: number; f: number; seed?: number }> = ({ x, y, w, f, seed = 1 }) => {
  const L = useLight();
  const wet = L.wet > 0 ? 1 : 0.8;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w / 2 + 5} ry={w * 0.1 + 3} fill="#3a2f26" opacity={0.2 * wet} />
      <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.095} fill={mix(L.sky[1], "#6e5a46", 0.3)} opacity={0.9} />
      <ellipse cx={x - w * 0.12} cy={y - w * 0.02} rx={w * 0.26} ry={w * 0.03} fill="#fff" opacity={0.45} />
      <path d={`M ${x - w * 0.3},${y + w * 0.03} q ${w * 0.3},${-w * 0.04} ${w * 0.6},0`} stroke="#fff" strokeOpacity={0.3} strokeWidth={2} fill="none" />
      <RainRings f={f + seed * 9} x={x - w * 0.42} y={y - w * 0.06} w={w * 0.84} h={w * 0.12} n={4} seed={"pd" + seed} />
    </g>
  );
};

// ───────── বাতাসে ভাসা ছোট জিনিস ─────────
export const Fireflies: React.FC<{ f: number; x?: number; y?: number; w?: number; h?: number; n?: number }> = ({ f, x = 0, y = 500, w = 1920, h = 420, n = 22 }) => {
  const L = useLight();
  if (!L.night || L.env.weather === "rain") return null;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const px = x + ((frand("ffx", i) * w + Math.sin(f * 0.02 + i * 3) * 60) % w);
        const py = y + frand("ffy", i) * h + Math.cos(f * 0.027 + i * 2) * 34;
        const on = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(f * 0.09 + i * 1.9)), 2);
        return (
          <g key={i} opacity={on}>
            <circle cx={px} cy={py} r={9} fill="#d9ff7a" opacity={0.25} />
            <circle cx={px} cy={py} r={2.6} fill="#f4ffb0" />
          </g>
        );
      })}
    </g>
  );
};

export const Dust: React.FC<{ f: number; x?: number; y?: number; w?: number; h?: number; n?: number }> = ({ f, x = 0, y = 200, w = 1920, h = 700, n = 26 }) => {
  const L = useLight();
  if (L.night || L.env.weather === "rain" || L.env.weather === "fog") return null;
  return (
    <g fill={L.sun}>
      {Array.from({ length: n }).map((_, i) => (
        <circle key={i} cx={x + ((frand("dux", i) * w + f * (0.25 + frand("dus", i) * 0.4)) % w)} cy={y + frand("duy", i) * h + Math.sin(f * 0.03 + i) * 10} r={1 + frand("dur", i) * 1.8} opacity={0.22 + 0.35 * Math.abs(Math.sin(f * 0.04 + i))} />
      ))}
    </g>
  );
};

export const GroundMist: React.FC<{ f: number; y: number; x0?: number; w?: number; k?: number }> = ({ f, y, x0 = -400, w = 2800, k = 1 }) => {
  const L = useLight();
  const a = (L.env.weather === "fog" ? 0.55 : L.env.season === "winter" && (L.env.tod === "morning" || L.env.tod === "dusk" || L.env.tod === "night") ? 0.4 : 0.0) * k;
  if (a < 0.02) return null;
  return (
    <g opacity={a} fill={L.night ? "#6b7aa6" : "#f2f6f6"}>
      {Array.from({ length: 9 }).map((_, i) => (
        <ellipse key={i} cx={x0 + ((i * 380 + f * (0.3 + (i % 3) * 0.12)) % w)} cy={y + (i % 3) * 22} rx={360} ry={46} opacity={0.55} />
      ))}
    </g>
  );
};

/** জানালা/ছাউনির ফাঁক দিয়ে ঢোকা আলোর রেখা */
export const LightShaft: React.FC<{ x: number; y: number; w: number; len: number; o?: number }> = ({ x, y, w, len, o = 0.2 }) => {
  const L = useLight();
  if (L.night || L.env.weather === "rain") return null;
  const dx = -L.dir * len * 0.55;
  return <path d={`M ${x},${y} L ${x + w},${y} L ${x + w + dx + w * 0.4},${y + len} L ${x + dx - w * 0.2},${y + len} Z`} fill={L.sun} opacity={o * (L.env.weather === "clear" ? 1 : 0.4)} style={{ mixBlendMode: "screen" }} />;
};
