import React from "react";
import { mat, useLight } from "./light";
import { Fauna, REAL, patrol, slot } from "./fauna";
import type { DogBreed } from "./fauna";
import { frand } from "../math";

// ═════════════════════════════════════════════════════════════════════════
//  v9 · নতুন কুকুর — দেশি রাস্তার কুকুরের গড়ন: চিকন কোমর, সরু মুখ, ঝুলে-থাকা কান,
//  বাঁকানো লেজ, দু-গিঁটের পা (হক), বুকে সাদা ছোপ, পাঁজরের আভাস।
//  ভঙ্গি: দাঁড়ানো / হাঁটা / বসা / ঘুম (গুটিসুটি) / কান-চুলকানো / ঘেউ (মুখ খোলা, শরীর ঝাঁকুনি) /
//         ঘ্রাণ-শোঁকা / পা তুলে প্রস্রাব (বিরল)
// ═════════════════════════════════════════════════════════════════════════
type Md = "walk" | "sit" | "sleep" | "scratch" | "bark" | "stand" | "sniff" | "pee";
const PAL: Record<DogBreed, { base: string; chest: string; mask: string; sock: boolean; spots?: string; ear: string }> = {
  deshi: { base: "#c4955a", chest: "#efe0c0", mask: "#6b4a2a", sock: true, ear: "#8a5f32" },
  black: { base: "#34302f", chest: "#8a8480", mask: "#1c1918", sock: false, ear: "#1c1918" },
  white: { base: "#eee7da", chest: "#fffaf0", mask: "#d8c7aa", sock: false, ear: "#d2b98e" },
  spotted: { base: "#ece2cd", chest: "#fffaf0", mask: "#b08a5c", sock: false, spots: "#7a5232", ear: "#7a5232" },
  grey: { base: "#8c8782", chest: "#d9d4cb", mask: "#4f4b48", sock: true, ear: "#5a5652" },
  red: { base: "#a8602e", chest: "#e6c9a0", mask: "#4a2a14", sock: true, ear: "#6e3a18" },
  puppy: { base: "#d6ab72", chest: "#f3e6c8", mask: "#8a6232", sock: true, ear: "#9a7040" },
  cream: { base: "#e2cfa6", chest: "#fbf3df", mask: "#9a8058", sock: false, ear: "#bfa478" },
  tricolor: { base: "#3a3330", chest: "#f2ebdc", mask: "#c4955a", sock: true, spots: "#c4955a", ear: "#c4955a" },
};

export const DogX: React.FC<{
  x: number; y: number; f: number; dir?: 1 | -1; k?: number; breed?: DogBreed;
  mode?: "auto" | "walk" | "sit" | "sleep" | "scratch" | "bark" | "stand" | "sniff" | "pee";
  range?: number; ph?: number; collar?: boolean; act?: string; actU?: number;
}> = ({ x, y, f, dir = 1, k = 1, breed = "deshi", mode = "auto", range = 0, ph = 0, collar, act, actU = 0 }) => {
  const L = useLight();
  const pal = PAL[breed];
  const m = mat(L, pal.base);
  const chest = mat(L, pal.chest);
  const mask = mat(L, pal.mask);
  const pup = breed === "puppy";
  let px = x, d: 1 | -1 = dir;
  let md: Md = mode === "auto" ? "stand" : (mode as Md);
  if (mode === "auto") {
    if (range > 0) {
      const p = patrol(f, x - range / 2, x + range / 2, 0.7, 220, ph);
      px = p.x; d = p.dir;
      const r = frand("dg" + ph, p.stop);
      md = p.moving ? "walk" : r < 0.42 ? "stand" : r < 0.72 ? "sit" : r < 0.9 ? "sleep" : "scratch";
    } else {
      const r = frand("dg" + ph, Math.floor(f / 260 + ph));
      md = r < 0.45 ? "stand" : r < 0.75 ? "sit" : r < 0.93 ? "sleep" : "scratch";
    }
    // বিরল: ঘ্রাণ শোঁকা / পা তুলে প্রস্রাব (স্লট-ভিত্তিক, ~৫%)
    if (md !== "walk" && md !== "sleep") {
      const sn = slot(f, "dsn", ph, 900, 0.1, 120);
      if (sn) md = "sniff";
    }
  }
  if (act === "bark") md = "bark";
  else if (act === "pee") md = "pee";
  else if (act === "sniff") md = "sniff";
  const wag = Math.sin(f * (md === "sleep" ? 0.05 : md === "bark" ? 1.1 : 0.6)) * (md === "sleep" ? 2 : md === "bark" ? 6 : 16);
  const t = f * 0.34;
  const bob = md === "walk" ? Math.abs(Math.sin(t)) * 3 : 0;
  const breath = Math.sin(f / 14 + ph) * 1.2;
  const pant = Math.abs(Math.sin(f * 0.5));
  const barkU = md === "bark" ? Math.max(0, Math.sin(f * 0.55)) : 0;
  const kick = md === "bark" ? Math.max(0, Math.sin(f * 0.55 + 0.4)) * 3 : 0;

  const head = (hx: number, hy: number, tilt: number, open: number, sniffing = false) => (
    <g transform={`translate(${hx},${hy}) rotate(${tilt})`}>
      {/* ঘাড়ের কলার */}
      {collar && <path d="M -22,8 Q -10,24 6,20" stroke="#d9503f" strokeWidth={6} fill="none" />}
      {/* নিচের চোয়াল + জিভ */}
      <g transform={`rotate(${open * 26} 14 14)`}>
        <path d="M 12,12 L 48,12 C 56,12 58,18 50,20 L 16,22 Z" fill={m.shade} stroke={m.edge} strokeWidth={1.8} strokeLinejoin="round" />
        {(open > 0.2 || md === "walk" || md === "scratch") && <path d={`M 28,15 q 8,${5 + pant * 9} 17,${2 + pant * 9} q 3,-6 -2,-8 Z`} fill="#e07080" stroke={m.edge} strokeWidth={1} />}
      </g>
      {/* খুলি + সরু মুখ */}
      <path d="M -20,-20 C -4,-34 24,-30 34,-12 C 44,-8 58,-4 64,4 C 68,10 62,16 52,16 L 14,16 C -12,16 -28,0 -20,-20 Z" fill={m.lit} stroke={m.edge} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 30,-4 C 44,-4 58,-2 64,4 C 68,10 62,16 52,16 L 26,16 Z" fill={mask.mid} opacity={0.55} />
      <path d="M 34,12 C 44,14 54,13 60,8" stroke={m.edge} strokeWidth={1.4} fill="none" opacity={0.7} />
      {open > 0.2 && <path d="M 30,13 L 58,12" stroke="#fff" strokeWidth={2} opacity={0.85} />}
      <ellipse cx={64} cy={3.5} rx={6.4} ry={5} fill="#171210" /><ellipse cx={62} cy={1.6} rx={2} ry={1.2} fill="#fff" opacity={0.5} />
      <circle cx={18} cy={-7} r={5} fill="#fffaf0" stroke={m.edge} strokeWidth={1} /><circle cx={19.2} cy={-6.6} r={3.4} fill="#1a1210" /><circle cx={20.4} cy={-8} r={1.2} fill="#fff" />
      <path d={`M 10,-15 q 8,${md === "bark" ? -7 : -4} 17,-1`} stroke={m.deep} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {/* ঝুলে-থাকা কান */}
      <g transform={`rotate(${md === "bark" ? -14 : md === "scratch" ? Math.sin(f) * 8 : sniffing ? 10 : 0} -8 -18)`}>
        <path d="M -8,-24 C -28,-30 -38,-6 -28,16 C -18,12 -10,2 -4,-10 Z" fill={pal.ear} stroke={m.edge} strokeWidth={1.8} strokeLinejoin="round" />
      </g>
      {sniffing && [0, 1].map((i) => <circle key={i} cx={74 + ((f * 0.6 + i * 6) % 12)} cy={2 - i * 4} r={1.4} fill="#fff" opacity={0.5} />)}
    </g>
  );
  const fleg = (lx: number, a: number, back = false) => (
    <g transform={`rotate(${a} ${lx} -54)`}>
      <path d={`M ${lx - 8},-60 L ${lx - 5},-8 L ${lx + 8},-8 L ${lx + 9},-60 Z`} fill={back ? m.shade : m.mid} stroke={m.edge} strokeWidth={1.7} strokeLinejoin="round" />
      <ellipse cx={lx + 3} cy={-4} rx={11} ry={5.6} fill={pal.sock ? chest.lit : m.lit} stroke={m.edge} strokeWidth={1.4} />
      <path d={`M ${lx - 3},-5 v 4 M ${lx + 3},-5 v 4 M ${lx + 9},-5 v 4`} stroke={m.edge} strokeWidth={1} opacity={0.6} />
    </g>
  );
  const hleg = (lx: number, a: number, back = false, lift = 0) => (
    <g transform={`rotate(${a + lift} ${lx} -58)`}>
      <path d={`M ${lx - 16},-66 Q ${lx - 26},-44 ${lx - 9},-32 L ${lx - 12},-8 L ${lx + 5},-8 L ${lx + 4},-32 Q ${lx + 16},-46 ${lx + 12},-66 Z`} fill={back ? m.shade : m.mid} stroke={m.edge} strokeWidth={1.7} strokeLinejoin="round" />
      <ellipse cx={lx - 2} cy={-4} rx={11} ry={5.6} fill={pal.sock ? chest.lit : m.lit} stroke={m.edge} strokeWidth={1.4} />
    </g>
  );
  const tailSickle = (ox: number, oy: number, w: number, up = 1) => (
    <g transform={`rotate(${w} ${ox} ${oy})`}>
      <path d={`M ${ox},${oy} q -22,${-8 * up} -26,${-36 * up} q 12,${10 * up} 22,${14 * up}`} stroke={m.edge} strokeWidth={11} fill="none" strokeLinecap="round" />
      <path d={`M ${ox},${oy} q -22,${-8 * up} -26,${-36 * up}`} stroke={m.mid} strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
  const torso = (lift = 0) => (
    <g>
      <path d={`M -68,-58 C -70,-84 -34,-92 -4,-88 C 24,-92 50,-90 60,-72 C 66,-58 58,-44 42,-42 C 22,-34 -10,-44 -30,-42 C -52,-38 -66,-44 -68,-58 Z`} fill={m.mid} stroke={m.edge} strokeWidth={2.3} strokeLinejoin="round" transform={`translate(0,${lift})`} />
      <path d="M 40,-70 C 58,-66 60,-48 44,-42 C 34,-44 30,-56 40,-70 Z" fill={chest.mid} opacity={0.9} transform={`translate(0,${lift})`} />
      <path d="M -22,-48 C 0,-40 22,-42 38,-48" stroke={m.shade} strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" transform={`translate(0,${lift})`} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-4 + i * 12},${-64 + lift} q 6,8 4,16`} stroke={m.deep} strokeWidth={1.3} opacity={0.28} fill="none" />)}
      <ellipse cx={-4} cy={-88 + lift} rx={46} ry={6} fill={m.top} opacity={0.5} />
      {pal.spots && <g fill={pal.spots} opacity={0.9} transform={`translate(0,${lift})`}><ellipse cx={-30} cy={-68} rx={17} ry={11} /><ellipse cx={14} cy={-60} rx={10} ry={8} /><ellipse cx={-52} cy={-56} rx={8} ry={7} /></g>}
    </g>
  );
  const pupK = pup ? 0.62 : 1;
  const hl = md === "walk" ? Math.sin(t) * 28 : 0;
  const peeLift = md === "pee" ? -64 * Math.min(1, actU * 6) * (actU > 0.85 ? (1 - actU) * 6.6 : 1) : 0;
  return (
    <Fauna x={px} y={y} dir={d} real={pup ? REAL.puppy : REAL.dog} local={100} k={k} sw={80 * pupK}>
      <g transform={`scale(${pupK})`}>
        {md === "sleep" ? (
          <g>
            <path d="M -64,0 C -76,-44 -24,-60 28,-54 C 62,-48 72,-14 56,0 Z" fill={m.mid} stroke={m.edge} strokeWidth={2.3} />
            <path d="M -30,-34 C -6,-26 22,-30 40,-40" stroke={m.shade} strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" />
            <path d="M -62,-6 q -30,-4 -34,-26 q 22,-6 34,10" fill={m.deep} stroke={m.edge} strokeWidth={1.6} />
            <ellipse cx={-6} cy={-50 + breath} rx={46} ry={5} fill={m.top} opacity={0.4} />
            <g transform={`translate(46,-24) rotate(${Math.sin(f / 30) * 2 + 18})`}>
              <path d="M -18,-16 C 2,-26 28,-16 34,0 L 46,6 C 50,14 42,18 32,18 L 4,18 C -14,14 -24,-4 -18,-16 Z" fill={m.lit} stroke={m.edge} strokeWidth={2} />
              <path d="M 8,-4 q 6,4 12,0" stroke="#2b1d33" strokeWidth={2.4} fill="none" strokeLinecap="round" />
              <ellipse cx={44} cy={6} rx={5} ry={4} fill="#171210" />
              <path d="M -12,-18 C -26,-14 -28,6 -18,16 C -12,8 -8,-2 -6,-10 Z" fill={pal.ear} stroke={m.edge} strokeWidth={1.4} />
            </g>
            {[0, 1].map((i) => <text key={i} x={76 + i * 12} y={-64 - i * 14 - ((f / 3 + i * 8) % 22)} fontSize={16 - i * 3} fill="#fff" opacity={0.7 - ((f / 3 + i * 8) % 22) / 36} fontWeight={700}>z</text>)}
          </g>
        ) : md === "sit" || md === "scratch" ? (
          <g>
            {tailSickle(-52, -8, wag * 0.3, -0.2)}
            <path d={`M -60,0 Q -70,-52 -26,-72 L 22,-90 L 44,-40 L 44,0 Z`} fill={m.mid} stroke={m.edge} strokeWidth={2.3} strokeLinejoin="round" />
            <path d="M 14,-84 L 40,-34 L 38,-4 L 54,-4 L 50,-38 Z" fill={m.shade} stroke={m.edge} strokeWidth={1.7} strokeLinejoin="round" />
            <path d="M 20,-86 C 44,-84 52,-60 44,-34 C 36,-48 26,-66 20,-86 Z" fill={chest.mid} opacity={0.9} />
            <ellipse cx={-30} cy={-8} rx={32} ry={10} fill={m.shade} stroke={m.edge} strokeWidth={1.8} />
            {md === "scratch" ? (
              <g transform={`rotate(${Math.sin(f * 1.7) * 18} -18 -42)`}>
                <path d="M -18,-42 L 34,-74" stroke={m.edge} strokeWidth={14} strokeLinecap="round" />
                <path d="M -18,-42 L 34,-74" stroke={m.shade} strokeWidth={10} strokeLinecap="round" />
              </g>
            ) : null}
            {head(34 + (md === "scratch" ? 6 : 0), -108, md === "scratch" ? 24 + Math.sin(f * 1.7) * 3 : -10, 0)}
          </g>
        ) : (
          <g transform={`translate(${-kick * 0.4},${-bob})`}>
            {md !== "pee" ? hleg(-46, -hl, true) : hleg(-46, 0, true)}
            {fleg(30, hl, true)}
            {md === "sniff" ? tailSickle(-64, -62, wag * 0.6, 0.6) : tailSickle(-64, -62, wag + (md === "bark" ? -10 : 0), 1)}
            {torso(breath * 0.4)}
            {md !== "pee" ? hleg(-28, hl) : <g>{hleg(-28, 0, false, peeLift)}</g>}
            {fleg(48, -hl)}
            {md === "pee" && actU > 0.15 && actU < 0.85 && (
              <g>
                <path d={`M -64,${-46 + peeLift * 0.2} q -26,2 -36,${40 + 4}`} stroke="#e8d85a" strokeWidth={3} fill="none" strokeDasharray="5 3" strokeDashoffset={-f * 2} opacity={0.85} />
                <ellipse cx={-100} cy={1} rx={Math.min(24, (actU - 0.2) * 60)} ry={4} fill="#c9b83a" opacity={0.55} />
              </g>
            )}
            {md === "sniff"
              ? head(76, -42, 46, 0, true)
              : md === "bark"
              ? head(72 + kick, -96 - barkU * 4, -22 - barkU * 8, 0.35 + barkU * 0.6)
              : head(70 + (md === "walk" ? Math.sin(t * 2) * 1.5 : 0), -86 - bob * 0, md === "walk" ? 6 : md === "pee" ? 4 : -4, 0)}
            {md === "bark" && (
              <g transform={`translate(122,-118) scale(${0.9 + barkU * 0.3})`} opacity={0.4 + barkU * 0.6}>
                <path d="M -8,0 L 12,-14 M -10,8 L 18,8 M -8,16 L 12,28" stroke="#2b1d33" strokeWidth={3.4} strokeLinecap="round" />
                <text x={30} y={14} fontSize={30} fontWeight={800} fill="#fff" stroke="#2b1d33" strokeWidth={4} paintOrder="stroke" fontFamily="'Hind Siliguri',sans-serif">ঘেউ!</text>
              </g>
            )}
          </g>
        )}
      </g>
    </Fauna>
  );
};
