import React from "react";
import type { SceneDef } from "../types";
import { Cumulus, Sky, mix, useLight } from "../bd/light";
import { FLOOR } from "../bd/world";
import { frand } from "../math";
import { Flock, FlyingBird } from "../bd/fauna";

// ═════════════════════════════════════════════════════════════════════════════
//  ড্রোন-ভিউ ও বিশ্রামের শট (cutaway): নাটকীয় মুহূর্তের পরে চোখ জুড়ানো দৃশ্য।
//  সত্যিকারের পারস্পেক্টিভ প্রজেকশন: মাটির প্রতিটি টুকরো (X,Z) → পর্দা; ক্যামেরা সামনে উড়ে যায়।
// ═════════════════════════════════════════════════════════════════════════════
type Kind = "paddy" | "mustard" | "river" | "eye" | "sky";
interface Cfg { H: number; hz: number; F: number; speed: number; drift: number; cell: number }
const CFG: Record<Kind, Cfg> = {
  paddy: { H: 300, hz: 330, F: 1000, speed: 6, drift: 160, cell: 500 },
  mustard: { H: 260, hz: 360, F: 1000, speed: 5, drift: 120, cell: 460 },
  river: { H: 340, hz: 320, F: 1000, speed: 6, drift: 200, cell: 500 },
  eye: { H: 90, hz: 560, F: 1000, speed: 1.6, drift: 30, cell: 260 },
  sky: { H: 300, hz: 760, F: 1000, speed: 2, drift: 50, cell: 500 },
};

const PADDY = ["#6fb04a", "#5fa63e", "#86c05a", "#7ab552", "#9cc958"];
const GOLD = ["#d4b84c", "#c9ab44", "#dcc15a", "#bfa23c"];
const MUSTARD = ["#f4d62a", "#ecc81e", "#f7de48", "#e6c020"];

const AerialWorld: React.FC<{ f: number; kind: Kind }> = ({ f, kind }) => {
  const L = useLight();
  const c = CFG[kind];
  const cz = f * c.speed;
  const cx = Math.sin(f / 150) * c.drift;
  const hazeC = L.haze;
  const proj = (X: number, Z: number): [number, number, number] => {
    const dz = Math.max(60, Z - cz);
    const s = c.F / dz;
    return [960 + (X - cx) * s, c.hz + c.H * s, s];
  };
  const fog = (dz: number) => Math.max(0, Math.min(0.85, (dz - 1200) / 7500));
  const iz0 = Math.floor(cz / c.cell) + 1;
  const NZ = kind === "eye" ? 20 : 17;
  const NX = kind === "eye" ? 9 : 9;
  const out: React.ReactNode[] = [];
  const riverX = (Z: number) => Math.sin(Z / 2600) * 700 + Math.sin(Z / 900) * 90;
  const gold = L.env.season === "winter" || kind === "eye";
  for (let iz = iz0 + NZ; iz >= iz0; iz--) {
    for (let ix = -NX; ix <= NX; ix++) {
      const X0 = ix * c.cell, X1 = X0 + c.cell, Z0 = iz * c.cell, Z1 = Z0 + c.cell;
      const key = `${ix}_${iz}`;
      const r = frand("ae" + kind, ix * 131 + iz * 17);
      const dzm = (Z0 + Z1) / 2 - cz;
      const fg = fog(dzm);
      const mixF = (col: string) => mix(col, hazeC, fg);
      const [ax, ay] = proj(X0, Z0), [bx, by] = proj(X1, Z0), [cx2, cy2] = proj(X1, Z1), [dx, dy] = proj(X0, Z1);
      // দূরের ক্ষুদ্র ঘর ইত্যাদি এড়াতে খুব কাছের/বাইরের ঘর বাদ
      if (Math.max(ay, by) < c.hz - 2) continue;
      const centerX = (X0 + X1) / 2;
      const isRiver = kind === "river" && Math.abs(centerX - riverX(Z0 + c.cell / 2)) < c.cell * 0.9;
      const isRoad = iz % 7 === 0;
      let top = "";
      let base = "";
      const parts: React.ReactNode[] = [];
      if (isRiver) {
        base = mixF("#6aa9c4");
        parts.push(<polygon key="w" points={`${ax},${ay} ${bx},${by} ${cx2},${cy2} ${dx},${dy}`} fill={base} />);
        const [mx, my, ms] = proj(centerX, (Z0 + Z1) / 2);
        for (let k = 0; k < 4; k++) {
          const gx = mx + (frand("rg", ix + iz * 9 + k) - 0.5) * c.cell * ms * 0.8;
          const gy = my + (frand("rh", ix + iz * 9 + k) - 0.5) * c.cell * ms * 0.4;
          parts.push(<path key={"g" + k} d={`M ${gx},${gy} h ${40 * ms * (1 + Math.sin(f / 12 + k))}`} stroke="#fff" strokeOpacity={0.55 * (1 - fg)} strokeWidth={Math.max(0.6, 3 * ms)} />);
        }
      } else if (kind === "river" && Math.abs(centerX - riverX(Z0 + c.cell / 2)) < c.cell * 1.5) {
        // বালুচর + কাশফুল
        base = mixF("#d9c79a");
        parts.push(<polygon key="s" points={`${ax},${ay} ${bx},${by} ${cx2},${cy2} ${dx},${dy}`} fill={base} />);
        const [mx, my, ms] = proj(centerX, (Z0 + Z1) / 2);
        for (let k = 0; k < (ms > 0.7 ? 0 : 14); k++) {
          const gx = mx + (frand("kx", ix + iz * 9 + k) - 0.5) * c.cell * ms * 1.1;
          const gy = my + (frand("ky", ix + iz * 9 + k) - 0.4) * c.cell * ms * 0.5;
          const sw = Math.sin(f / 18 + k + ix) * 4 * ms;
          parts.push(<g key={"k" + k}><path d={`M ${gx},${gy} q ${sw},${-60 * ms} ${sw * 2},${-110 * ms}`} stroke={mix("#8aa05a", hazeC, fg)} strokeWidth={Math.max(0.8, 3.4 * ms)} fill="none" strokeLinecap="round" /><ellipse cx={gx + sw * 2} cy={gy - 120 * ms} rx={Math.max(0.8, 6 * ms)} ry={Math.max(1.6, 24 * ms)} fill={mix("#f6f1e6", hazeC, fg * 0.8)} transform={`rotate(${sw * 5} ${gx + sw * 2} ${gy - 120 * ms})`} /></g>);
        }
      } else if (isRoad && kind !== "eye") {
        base = mixF("#b69a74");
        parts.push(<polygon key="rd" points={`${ax},${ay} ${bx},${by} ${cx2},${cy2} ${dx},${dy}`} fill={base} />);
        const [mx, my, ms] = proj(centerX, (Z0 + Z1) / 2);
        parts.push(<ellipse key="rs" cx={mx} cy={my} rx={c.cell * 0.5 * ms} ry={Math.max(0.5, 10 * ms)} fill="#8a6a4a" opacity={0.25 * (1 - fg)} />);
      } else {
        // জমি: আলে-ঘেরা খণ্ড
        const kindCell = kind === "mustard" ? (r < 0.62 ? "m" : r < 0.82 ? "p" : r < 0.9 ? "pond" : "v") : r < 0.1 ? "pond" : r < 0.2 ? "v" : "p";
        const dike = mixF("#a38a5a");
        parts.push(<polygon key="dk" points={`${ax},${ay} ${bx},${by} ${cx2},${cy2} ${dx},${dy}`} fill={dike} />);
        const ins = 0.05;
        const ix0 = X0 + c.cell * ins, ix1 = X1 - c.cell * ins, iz1 = Z0 + c.cell * ins, iz2 = Z1 - c.cell * ins;
        const [pa, pb] = proj(ix0, iz1), [pc, pd] = proj(ix1, iz1), [pe, pf] = proj(ix1, iz2), [pg, ph] = proj(ix0, iz2);
        if (kindCell === "pond") {
          base = mixF("#5a9bb8");
          parts.push(<polygon key="p" points={`${pa},${pb} ${pc},${pd} ${pe},${pf} ${pg},${ph}`} fill={base} />);
          const [mx, my, ms] = proj(centerX, (Z0 + Z1) / 2);
          parts.push(<ellipse key="pe" cx={mx} cy={my} rx={c.cell * 0.36 * ms} ry={c.cell * 0.2 * ms * 0.5 + 1} fill="#fff" opacity={0.18 * (1 - fg)} />);
          if (r < 0.04) parts.push(<ellipse key="sh" cx={mx + c.cell * 0.1 * ms} cy={my} rx={c.cell * 0.12 * ms} ry={c.cell * 0.05 * ms + 0.5} fill="#e87aa0" opacity={0.75 * (1 - fg)} />);
        } else {
          const pal = kindCell === "m" ? MUSTARD : gold || (r > 0.55 && kind === "paddy") ? GOLD : PADDY;
          const col = pal[Math.floor(frand("pc" + kind, ix * 7 + iz * 3) * pal.length)];
          const wave = 0.5 + 0.5 * Math.sin(ix * 0.8 + iz * 0.5 - f / 16);
          base = mixF(mix(col, "#ffffff", wave * 0.1));
          parts.push(<polygon key="cr" points={`${pa},${pb} ${pc},${pd} ${pe},${pf} ${pg},${ph}`} fill={base} />);
          // সারি-রেখা (দিগন্তের দিকে মিলে যায়)
          const rows = kind === "eye" ? 8 : 7;
          for (let k = 1; k < rows; k++) {
            const X = ix0 + ((ix1 - ix0) * k) / rows;
            const [lx0, ly0] = proj(X, iz1), [lx1, ly1, ls] = proj(X, iz2);
            parts.push(<line key={"r" + k} x1={lx0} y1={ly0} x2={lx1} y2={ly1} stroke={mix(kindCell === "m" ? "#8aa020" : "#3f6f2a", hazeC, fg)} strokeOpacity={0.35} strokeWidth={Math.max(0.5, 2.6 * ls)} />);
          }
          if (kindCell === "m") {
            const [mx, my, ms] = proj(centerX, (Z0 + Z1) / 2);
            parts.push(<ellipse key="mh" cx={mx} cy={my} rx={c.cell * 0.4 * ms} ry={c.cell * 0.1 * ms + 0.4} fill="#fff7a0" opacity={0.22 * (1 - fg)} />);
          }
          if (kindCell === "v") {
            const [mx, my, ms] = proj(centerX, (Z0 + Z1) / 2);
            const trees = 5;
            for (let k = 0; k < trees; k++) {
              const tx = mx + (frand("tx", ix + iz * 11 + k) - 0.5) * c.cell * ms * 0.8;
              const ty = my + (frand("ty", ix + iz * 11 + k) - 0.5) * c.cell * ms * 0.34;
              const tr = (50 + frand("tr", ix + iz + k) * 40) * ms;
              parts.push(
                <g key={"t" + k}>
                  <ellipse cx={tx + tr * 0.25} cy={ty + tr * 0.2} rx={tr * 1.1} ry={tr * 0.45} fill="#1c2a18" opacity={0.3 * (1 - fg)} />
                  <circle cx={tx} cy={ty - tr * 0.9} r={tr} fill={mix("#3f7a3a", hazeC, fg)} />
                  <circle cx={tx - tr * 0.3} cy={ty - tr * 1.15} r={tr * 0.6} fill={mix("#6aa648", hazeC, fg)} />
                </g>
              );
            }
            for (let k = 0; k < 2; k++) {
              const hx = mx + (k ? 1 : -1) * c.cell * ms * 0.18;
              const hw = 70 * ms, hh = 34 * ms;
              parts.push(
                <g key={"h" + k}>
                  <rect x={hx - hw / 2} y={my - hh * 0.6} width={hw} height={hh * 0.7} fill={mix("#c9b08a", hazeC, fg)} />
                  <polygon points={`${hx - hw * 0.62},${my - hh * 0.55} ${hx + hw * 0.62},${my - hh * 0.55} ${hx + hw * 0.4},${my - hh * 1.3} ${hx - hw * 0.4},${my - hh * 1.3}`} fill={mix("#a9b4b8", hazeC, fg)} stroke={mix("#6a747a", hazeC, fg)} strokeWidth={Math.max(0.4, ms * 2)} />
                  {Array.from({ length: 4 }).map((_, q) => <line key={q} x1={hx - hw * 0.4 + q * hw * 0.27} y1={my - hh * 1.3} x2={hx - hw * 0.55 + q * hw * 0.36} y2={my - hh * 0.55} stroke="#fff" strokeOpacity={0.35} strokeWidth={Math.max(0.3, ms * 1.4)} />)}
                </g>
              );
            }
          }
        }
        // মাঠের ধারে তাল/নারকেল গাছ
        if (r > 0.93 && kindCell !== "pond") {
          const [tx, ty, ts] = proj(X0 + c.cell * 0.05, Z0 + c.cell * 0.5);
          parts.push(<g key="palm"><path d={`M ${tx},${ty} l ${5 * ts},${-300 * ts}`} stroke={mix("#6f6254", hazeC, fg)} strokeWidth={Math.max(1, 9 * ts)} />{[-80, -50, -20, 10, 40, 70].map((a, q) => <path key={q} d={`M ${tx + 5 * ts},${ty - 300 * ts} q ${Math.sin((a * Math.PI) / 180) * 70 * ts},${-Math.cos((a * Math.PI) / 180) * 40 * ts - 20 * ts} ${Math.sin((a * Math.PI) / 180) * 120 * ts},${-Math.cos((a * Math.PI) / 180) * 20 * ts + 30 * ts}`} stroke={mix("#4f7f3e", hazeC, fg)} strokeWidth={Math.max(0.8, 6 * ts)} fill="none" strokeLinecap="round" />)}</g>);
        }
      }
      void top;
      out.push(<g key={key}>{parts}</g>);
    }
  }
  return <g>{out}</g>;
};

const AerialBack = (kind: Kind): SceneDef["Back"] =>
  ({ ctx }) => {
    const f = ctx.f;
    const L = useLight();
    const c = CFG[kind];
    return (
      <g>
        <Sky x0={0} w={1920} h={c.hz + 40} clouds={kind === "sky" ? 8 : 4} horizon={c.hz} />
        {[0, 1, 2].map((i) => <Cumulus key={i} x={300 + i * 700} y={120 + (i % 2) * 70} s={1.6 + i * 0.3} f={f} speed={0.1} seed={i + 3} />)}
        {kind !== "sky" && (
          <g>
            <rect x={0} y={c.hz - 6} width={1920} height={1080 - c.hz + 6} fill={mix("#8fbf5a", L.haze, 0.5)} />
            {/* দিগন্তের গাছের সারি */}
            {Array.from({ length: 70 }).map((_, i) => <ellipse key={i} cx={i * 29 - 20} cy={c.hz - 2} rx={20 + frand("hz", i) * 18} ry={9 + frand("hy", i) * 10} fill={mix("#3f7a3a", L.haze, 0.55)} />)}
            <AerialWorld f={f} kind={kind} />
            <rect x={0} y={c.hz - 10} width={1920} height={70} fill={L.haze} opacity={0.35} />
          </g>
        )}
        {kind === "sky" && (
          <g>
            <rect x={0} y={c.hz} width={1920} height={400} fill="#0f2418" opacity={0.0} />
            {/* নিচে তালগাছ আর নারকেল গাছের সিলুয়েট */}
            {Array.from({ length: 22 }).map((_, i) => {
              const px = i * 92 + frand("sp", i) * 40;
              const h = 300 + frand("sh", i) * 320;
              const sw = Math.sin(f / 50 + i) * 4;
              return <g key={i} opacity={0.92}><path d={`M ${px},1090 q ${sw},${-h * 0.5} ${sw * 2 + (i % 3) * 8},${-h + 1090 - 1090}`} transform={`translate(0,0)`} stroke="#10200f" strokeWidth={9} fill="none" /><path d={`M ${px},1090 L ${px + sw * 2},${1090 - h}`} stroke="#10200f" strokeWidth={8} />{[-70, -35, 0, 35, 70].map((a, q) => <path key={q} d={`M ${px + sw * 2},${1090 - h} q ${a * 0.9},${-30 - Math.abs(a) * 0.2} ${a * 1.5},${24 + Math.abs(a) * 0.3}`} stroke="#10200f" strokeWidth={7} fill="none" strokeLinecap="round" />)}</g>;
            })}
            <rect x={0} y={900} width={1920} height={200} fill="#10200f" opacity={0.9} />
            <rect x={0} y={700} width={1920} height={220} fill="url(#sky-glow)" opacity={0.0} />
          </g>
        )}
        <Flock y={kind === "sky" ? 300 : 190} f={f} n={7} kind="egret" period={1500} ph={0.25} s={kind === "eye" ? 0.8 : 0.5} />
        <FlyingBird y={120} f={f} kind="kite" period={2100} ph={0.4} s={0.8} dir={-1} wobble={50} />
        {kind === "eye" && <EyeLevelForeground f={f} />}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#aer-vig)" />
        <defs>
          <radialGradient id="aer-vig" cx="50%" cy="50%" r="75%">
            <stop offset="0.6" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.28} />
          </radialGradient>
        </defs>
      </g>
    );
  };

/** মাটির-কাছাকাছি চোখের উচ্চতার ধানক্ষেত: সামনে দুলন্ত ধানের শীষ, কাশফুল, ফড়িং */
const EyeLevelForeground: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {Array.from({ length: 150 }).map((_, i) => {
      const x = (i / 150) * 2100 - 90 + (frand("st", i) - 0.5) * 30;
      const len = 260 + frand("sl", i) * 260;
      const sw = Math.sin(f / 20 + i * 0.4 + x / 200) * (14 + len * 0.04);
      const y0 = 1100;
      const hx = x + sw + 40, hy = y0 - len + 30;
      return (
        <g key={i}>
          <path d={`M ${x},${y0} Q ${x + sw * 0.3},${y0 - len * 0.6} ${x + sw},${y0 - len}`} stroke={["#7a9a2c", "#9aa92f", "#6a8a28"][i % 3]} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M ${x + sw},${y0 - len} q 22,-10 40,16 q 4,18 -8,34`} stroke="#d9b94a" strokeWidth={6} fill="none" strokeLinecap="round" />
          {Array.from({ length: 5 }).map((_, k) => <ellipse key={k} cx={x + sw + 12 + k * 6} cy={y0 - len + 6 + k * 9} rx={3.4} ry={7} fill="#e6c85a" transform={`rotate(${20 + k * 8} ${x + sw + 12 + k * 6} ${y0 - len + 6 + k * 9})`} />)}
          <path d={`M ${x},${y0 - 40} q ${sw * 0.2 - 40},${-120} ${sw * 0.5 - 90},${-160}`} stroke="#8aa030" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.0} />
          {void hx}{void hy}
        </g>
      );
    })}
    {[0, 1, 2].map((i) => {
      const x = ((f * (1.2 + i * 0.5) + i * 700) % 2200) - 150;
      const y = 700 + Math.sin(f / 14 + i * 2) * 40 + i * 50;
      return (
        <g key={i} transform={`translate(${x},${y})`}>
          <path d="M 0,0 h 40" stroke="#c9402a" strokeWidth={4} strokeLinecap="round" />
          <circle cx={42} cy={0} r={4} fill="#c9402a" />
          <ellipse cx={14} cy={-8} rx={20} ry={4} fill="#fff" opacity={0.6} transform={`rotate(${Math.sin(f * 2) * 12} 14 -4)`} />
          <ellipse cx={26} cy={-8} rx={18} ry={4} fill="#fff" opacity={0.6} transform={`rotate(${-Math.sin(f * 2) * 12} 26 -4)`} />
        </g>
      );
    })}
  </g>
);

const cutaway = (id: SceneDef["id"], name: string, en: string, blurb: string, kind: Kind, env: NonNullable<SceneDef["defaultEnv"]>): SceneDef => ({
  id,
  name,
  en,
  blurb,
  time: "—",
  floor: FLOOR,
  defaultEnv: env,
  bounds: { x0: 0, x1: 1920 },
  spots: [],
  blocked: [],
  points: { sky: { x: 960, y: 200 }, horizon: { x: 960, y: CFG[kind].hz } },
  entrances: {},
  Back: AerialBack(kind),
  layers: () => [],
  grade: { warm: "rgba(255,240,200,0.04)", dark: 0.0 },
});

export const aerialPaddy = cutaway("aerial-paddy", "ড্রোন ভিউ · ধানক্ষেত", "Drone · paddy fields", "আকাশ থেকে সামনে-উড়ে-চলা ড্রোনের চোখে সবুজ-সোনালি ধানক্ষেতের চৌখুপি, আল, পুকুর, টিনের চালের ঘর ও গাছের ঝোপ।", "paddy", { tod: "afternoon" });
export const aerialMustard = cutaway("aerial-mustard", "ড্রোন ভিউ · সরিষা ক্ষেত", "Drone · mustard fields", "হলুদ সরিষা-ক্ষেত আর সবুজ ধানের চৌখুপি, শীতের কুয়াশামাখা সকালে ড্রোনের ভাসমান শট।", "mustard", { tod: "morning", season: "winter" });
export const aerialRiver = cutaway("aerial-river", "ড্রোন ভিউ · নদী ও কাশবন", "Drone · river & kash", "বাঁকা নদী, বালুচরে দুলন্ত সাদা কাশফুল আর দুই পাশে ফসলের মাঠ।", "river", { tod: "afternoon" });
export const paddyEye = cutaway("paddy-eye", "ধানক্ষেত · চোখের উচ্চতা", "Paddy · eye level", "মাটির কাছ থেকে সোনালি ধানের শীষ দুলছে, ফড়িং উড়ছে, দূরে গ্রামের গাছের সারি, আকাশে বক।", "eye", { tod: "afternoon", season: "winter" });
export const skyPeace = cutaway("sky-peace", "শান্ত আকাশ · গোধূলি", "Peaceful dusk sky", "মেঘ ভেসে যাচ্ছে, উড়ন্ত বক, নিচে তাল-নারকেলের সিলুয়েট — নাটকের পর চোখের বিশ্রাম।", "sky", { tod: "dusk" });
