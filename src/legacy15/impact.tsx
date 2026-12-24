import React from "react";
import type { Pt } from "./types";
import type { Timeline } from "./timeline";
import { geo, headWorld } from "./perform";
import { COMBAT, isCombat, CombatKind } from "./combatPose";
import { FONT } from "./fonts";

// ═════════════════════════════════════════════════════════════════════════
//  v10 · ইমপ্যাক্ট: আঘাতের মুহূর্তে (হিট-ফ্রেম) যা যা দেখা যায়
//   ১) বিস্ফোরণ-তারা + ধ্বনি-লেখা (ঠাস! ধুম! ধপাস! ঠকাস!)  ২) সাদা ঝিলিক  ৩) ক্যামেরা-কাঁপুনি
//   ৪) ঝিমঝিম-তারা (মাথায় বাড়ি)  ৫) লুটিয়ে পড়ার ধুলো  ৬) চলার-রেখা (স্পিড-লাইন)
//  সবই (টাইমলাইন, ফ্রেম) এর খাঁটি ফাংশন।
// ═════════════════════════════════════════════════════════════════════════
const INK = "#2b1d33";

export interface Impact {
  kind: CombatKind;
  who: string; // আক্রমণকারী
  to: string; // ভিক্টিম
  hitF: number; // আঘাতের ফ্রেম
  d: number; // আঘাতের পর কত ফ্রেম
  at: Pt; // আঘাতের বিন্দু (বিশ্ব-স্থানাঙ্ক)
  dir: 1 | -1; // আঘাতের দিক
  power: 1 | 2 | 3;
  word: string;
  feet: Pt; // ভিক্টিমের পায়ের গোড়া
}

const IMPACT_LIFE = 30;

/** এই ফ্রেমে চলমান সব ইমপ্যাক্ট */
export function impactsAt(tl: Timeline, f: number): Impact[] {
  const out: Impact[] = [];
  for (const a of tl.extras.acts) {
    if (!isCombat(a.kind) || !a.to) continue;
    const sp = COMBAT[a.kind];
    const hitF = Math.round(a.f0 + sp.hitU * (a.f1 - a.f0));
    const d = f - hitF;
    if (d < -1 || d > IMPACT_LIFE + 40) continue;
    const gv = geo(tl, a.to, hitF);
    const ga = geo(tl, a.who, hitF);
    const head = headWorld(tl, a.to, hitF);
    const at = sp.target === "head" ? { x: head.x, y: head.y - 6 * gv.s } : { x: gv.x, y: gv.y - 150 * gv.s };
    const dir: 1 | -1 = gv.x >= ga.x ? 1 : -1;
    out.push({ kind: a.kind, who: a.who, to: a.to, hitF, d, at: { x: at.x - dir * 22 * gv.s, y: at.y }, dir, power: sp.power, word: sp.word, feet: { x: gv.x, y: gv.y } });
  }
  return out;
}

/** ক্যামেরা-কাঁপুনি (পিক্সেল) */
export function impactShake(tl: Timeline, f: number): { dx: number; dy: number; flash: number } {
  let dx = 0, dy = 0, flash = 0;
  for (const im of impactsAt(tl, f)) {
    if (im.d < 0 || im.d > 18) continue;
    const amp = im.power * 7 * Math.exp(-im.d / 4.2);
    dx += Math.sin(im.d * 2.9) * amp * im.dir;
    dy += Math.cos(im.d * 3.7) * amp * 0.7;
    if (im.d < 3) flash = Math.max(flash, (im.power / 3) * 0.42 * (1 - im.d / 3));
    // ভারী লাথি-ধপাসের দ্বিতীয় ঝাঁকুনি (মাটিতে আছড়ে পড়া)
    if (im.kind === "kick") {
      const d2 = im.d - 14;
      if (d2 >= 0 && d2 < 12) { dy += Math.sin(d2 * 2.4) * 8 * Math.exp(-d2 / 3); }
    }
  }
  return { dx, dy, flash };
}

const star = (n: number, ro: number, ri: number, rot = 0) =>
  Array.from({ length: n * 2 }).map((_, i) => {
    const r = i % 2 ? ri : ro;
    const a = (i / (n * 2)) * Math.PI * 2 + rot;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

const Burst: React.FC<{ im: Impact }> = ({ im }) => {
  const { d, power, kind } = im;
  if (d < 0 || d > 16) return null;
  const grow = Math.min(1, (d + 1) / 3);
  const fade = d > 9 ? 1 - (d - 9) / 7 : 1;
  const R = (46 + power * 22) * (0.55 + 0.45 * grow) * (1 + Math.max(0, d - 3) * 0.015);
  const wob = Math.sin(d * 2.2) * 0.06;
  return (
    <g transform={`translate(${im.at.x},${im.at.y}) rotate(${im.dir * -8})`} opacity={fade}>
      {/* গতির রেখা – আঘাতের দিকে */}
      {Array.from({ length: 5 + power * 2 }).map((_, i) => {
        const a = (i / (5 + power * 2)) * Math.PI * 2 + 0.3;
        const r0 = R * (0.8 + grow * 0.2), r1 = R * (1.35 + 0.35 * grow + (i % 2) * 0.28);
        return <path key={i} d={`M ${Math.cos(a) * r0},${Math.sin(a) * r0} L ${Math.cos(a) * r1},${Math.sin(a) * r1}`} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />;
      })}
      <polygon points={star(9 + power * 2, R * (1 + wob), R * 0.56, d * 0.05)} fill="#ffd23a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <polygon points={star(9 + power * 2, R * 0.66, R * 0.36, d * 0.05 + 0.2)} fill="#fff4b0" stroke="#e8761f" strokeWidth={3} strokeLinejoin="round" />
      {kind === "clubhit" && [0, 1, 2, 3].map((i) => <path key={i} d={`M ${(i - 1.5) * 16},${-R * 0.7} l ${(i - 1.5) * 12},${-24 - i * 4} l 6,6 Z`} fill="#d8b552" stroke={INK} strokeWidth={2.4} transform={`translate(0,${d * 2})`} />)}
      <text x={0} y={R * 0.12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30 + power * 9} fill="#d9262c" stroke="#fff" strokeWidth={7} paintOrder="stroke" transform={`rotate(${im.dir * 6}) scale(${0.8 + 0.3 * grow})`}>
        {im.word}
      </text>
    </g>
  );
};

const Dizzy: React.FC<{ im: Impact; tl: Timeline; f: number }> = ({ im, tl, f }) => {
  if (!(im.kind === "headhit" || im.kind === "clubhit") || im.d < 6 || im.d > 56) return null;
  const head = headWorld(tl, im.to, f);
  const s = geo(tl, im.to, f).s;
  const fade = Math.min(1, (56 - im.d) / 14);
  return (
    <g transform={`translate(${head.x},${head.y - 118 * s})`} opacity={fade}>
      {[0, 1, 2].map((i) => {
        const a = f * 0.17 + (i / 3) * Math.PI * 2;
        return <text key={i} x={Math.cos(a) * 46 * s} y={Math.sin(a) * 12 * s} textAnchor="middle" fontSize={34 * s} fill="#ffd23a" stroke={INK} strokeWidth={1.6} opacity={0.6 + 0.4 * Math.sin(a)}>★</text>;
      })}
    </g>
  );
};

const Dust: React.FC<{ im: Impact; tl: Timeline; f: number }> = ({ im, tl, f }) => {
  if (im.kind !== "kick") return null;
  const d2 = im.d - 12; // মাটিতে আছড়ে পড়ার মুহূর্ত
  if (d2 < 0 || d2 > 24) return null;
  const g = geo(tl, im.to, f);
  const u = d2 / 24;
  return (
    <g transform={`translate(${g.x - im.dir * 20 * g.s},${g.y - 6})`} opacity={1 - u}>
      {Array.from({ length: 6 }).map((_, i) => {
        const side = i % 2 ? 1 : -1;
        const r = (16 + (i % 3) * 8) * (0.5 + u * 1.2) * g.s * 1.6;
        return <circle key={i} cx={side * (10 + u * (34 + i * 9)) * g.s} cy={-u * (10 + i * 3) * g.s} r={r} fill="#e8dcc0" stroke="#bfb08a" strokeWidth={2} opacity={0.85} />;
      })}
    </g>
  );
};

/** গালে লাল পাঞ্জার ছাপ (থাপ্পড়) — হিটের পর ফুটে ওঠে, ধীরে মিলায় */
const Cheek: React.FC<{ im: Impact; tl: Timeline; f: number }> = ({ im, tl, f }) => {
  if (im.kind !== "slap" || im.d < 2 || im.d > 100) return null;
  const head = headWorld(tl, im.to, f);
  const s = geo(tl, im.to, f).s;
  const a = Math.min(1, (im.d - 2) / 5) * (1 - Math.max(0, (im.d - 40) / 60));
  return (
    <g transform={`translate(${head.x - im.dir * 36 * s},${head.y + 10 * s}) rotate(${im.dir * -12})`} opacity={a * 0.62}>
      <ellipse rx={20 * s} ry={26 * s} fill="#e0403a" />
      {[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M ${i * 7 * s},${-6 * s} l ${i * 2 * s},${-26 * s}`} stroke="#b02a26" strokeWidth={5 * s} strokeLinecap="round" />)}
    </g>
  );
};
/** আঘাতে ছিটকে-ওঠা ফোঁটা (ঘাম/থুতু) — আঘাতের দিকে, মাধ্যাকর্ষণে নামে; ও হাতের সোয়াশ-আর্ক */
const Spray: React.FC<{ im: Impact }> = ({ im }) => {
  if (im.kind === "kick" || im.d < 0 || im.d > 26) return null;
  const k = im.d;
  return (
    <g transform={`translate(${im.at.x},${im.at.y})`}>
      {im.d < 6 && <path d={`M ${-im.dir * 90},${-34 + im.d * 4} Q ${-im.dir * 30},${-86} ${im.dir * 14},${-4}`} stroke="#fff" strokeWidth={9 - im.d} strokeLinecap="round" fill="none" opacity={0.75 - im.d * 0.1} />}
      {Array.from({ length: 6 + im.power * 2 }).map((_, i) => {
        const v = 5 + ((i * 7) % 5) * 1.6, ang = -0.5 + (i % 4) * 0.28;
        return <ellipse key={i} cx={im.dir * Math.cos(ang) * v * k} cy={-Math.sin(ang) * v * k * 0.9 + 0.5 * 0.7 * k * k} rx={3.4} ry={4.6} fill="#e8f6fb" stroke="#4b7f95" strokeWidth={1.2} opacity={1 - k / 26} />;
      })}
      <ellipse rx={20 + im.d * 9} ry={(20 + im.d * 9) * 0.6} fill="none" stroke="#fff" strokeWidth={5} opacity={Math.max(0, 0.7 - im.d * 0.07)} />
    </g>
  );
};
export const ImpactLayer: React.FC<{ tl: Timeline; f: number }> = ({ tl, f }) => {
  const list = impactsAt(tl, f);
  if (!list.length) return null;
  return (
    <g>
      {list.map((im, i) => (
        <g key={i}>
          <Dust im={im} tl={tl} f={f} />
          <Cheek im={im} tl={tl} f={f} />
          <Spray im={im} />
          <Dizzy im={im} tl={tl} f={f} />
          <Burst im={im} />
        </g>
      ))}
    </g>
  );
};

/** v15 · HIT-STOP: আঘাতের ফ্রেমে দুনিয়া ২–৪ ফ্রেম "জমে যায়", তারপর মসৃণভাবে ধরে ফেলে — আঘাত *ওজন* পায় (টাইমলাইন সরে না, সংযোগ ফিরে আসে) */
export function hitStopOffset(tl: Timeline, f: number): number {
  let off = 0;
  for (const a of tl.extras.acts) {
    if (!isCombat(a.kind)) continue;
    const sp = COMBAT[a.kind];
    const hitF = Math.round(a.f0 + sp.hitU * (a.f1 - a.f0));
    const d = f - hitF;
    const hold = sp.power >= 3 ? 4 : sp.power === 2 ? 3 : 2;
    if (d < 0 || d > hold + 22) continue;
    const x = Math.max(0, Math.min(1, (d - hold) / 22));
    off = Math.max(off, d <= hold ? d : hold * (1 - x * x * (3 - 2 * x)));
  }
  return off;
}
