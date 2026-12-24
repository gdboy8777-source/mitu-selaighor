import React from "react";
import type { Timeline } from "../timeline";
import type { ActorFrame } from "../perform";
import type { SceneDef, Spot, Rect, Story } from "../types";
import { depthScale } from "../skeleton";
import { CowX } from "../bd/fauna";

// ════════════════════════════════════════════════════════════════════════════════════════
//  v17 · WORK-SITES (কাজের স্টেশন) — "শূন্যে রান্না / গরু ছাড়া দুধ-দোয়ানো / গাছ ছাড়া জল-দেওয়া" চিরতরে বন্ধ।
//  নীতি: বস্তু-নির্ভর কাজ (রান্না, কোটা, মাখা, বাটা, দুধ-দোয়ানো, গাছে জল, ধান রোপণ/কাটা, কাপড় শুকানো)
//    ১. দৃশ্যে একটি **স্থির স্টেশন** আছে (চুলা, রান্নার-পাটাতন, গরু+খুঁটি, তুলসীমঞ্চ, ধানখেত, কাপড়ের দড়ি);
//    ২. স্টেশন গল্পের **শুরু থেকেই** আছে (কাজ শুরুর মুহূর্তে উদয় হয় না, হাতে বয়ে আনা হয় না);
//    ৩. চরিত্র আগে স্টেশনের দাঁড়ানোর জায়গায় হেঁটে যায় (PLACE-GUARD), তারপর কাজ;
//    ৪. যে দৃশ্যে স্টেশন নেই সেখানে অ্যাক্ট বাদ + সতর্কতা (হাওয়ায় নয়)।
//  নতুন বস্তু-নির্ভর ক্লিপ যোগ করলে `CLIP_SITE`-এ এক লাইন + `SITE_DEFS`-এ দৃশ্যের জায়গা + এখানে ফিক্সচার।
// ════════════════════════════════════════════════════════════════════════════════════════

export type SiteKind = "chula" | "counter" | "cow" | "plant" | "crop" | "line";
export interface ActiveSite { kind: SiteKind; x: number; y: number; face: 1 | -1; idx: number[] }

/** ক্লিপ → (স্টেশন-ধরন, স্টেশন-নম্বর) · নম্বর = সামনের দিকে ১৪০px করে সরে */
export const CLIP_SITE: Record<string, { kind: SiteKind; idx: number; why: string }> = {
  stir_pot: { kind: "chula", idx: 0, why: "হাঁড়ি চুলার ওপর না থাকলে নাড়া যায় না" },
  wok_toss_cook: { kind: "chula", idx: 1, why: "কড়াই চুলার ওপর না থাকলে ভাজা যায় না" },
  cook_roti: { kind: "chula", idx: 2, why: "রুটি তাওয়ায় সেঁকা হয়" },
  chop_veg: { kind: "counter", idx: 0, why: "কোটার জন্য বোর্ড ও রান্নার পাটাতন চাই" },
  knead_dough: { kind: "counter", idx: 1, why: "আটা মাখতে থালা/পাটাতন চাই" },
  grind_spice: { kind: "counter", idx: 2, why: "মশলা বাটতে শিল-নোড়া চাই" },
  cow_milk_squat: { kind: "cow", idx: 0, why: "দুধ দুইতে গরু ও বালতি চাই" },
  water_plant: { kind: "plant", idx: 0, why: "জল দিতে গাছ/তুলসীমঞ্চ চাই" },
  plant_rice: { kind: "crop", idx: 0, why: "ধান রোপণ কাদাজলের খেতে" },
  harvest_sickle: { kind: "crop", idx: 0, why: "কাস্তে দিয়ে কাটতে দাঁড়ানো ধানগাছ চাই" },
  hang_laundry: { kind: "line", idx: 0, why: "কাপড় শুকাতে দড়ি/তার চাই" },
};
export const isSiteClip = (k: string) => !!CLIP_SITE[k];
const STEP = 140;
const REF_Y = 935; // এই গভীরতায় চরিত্র-স্কেল ০.৭২ ধরে নিচের সব মাপ নেওয়া (হাত-উচ্চতা `scripts/_hand.ts` থেকে মাপা)

/** দৃশ্য-ভিত্তিক স্টেশনের দাঁড়ানোর জায়গা (চরিত্রের পায়ের বিন্দু; face = যেদিকে মুখ করে কাজ করে, স্টেশন সেদিকেই) */
export const SITE_DEFS: Record<string, Partial<Record<SiteKind, { x: number; y: number; face: 1 | -1 }>>> = {
  courtyard: {
    chula: { x: 1180, y: 990, face: 1 },
    counter: { x: 330, y: 990, face: 1 },
    cow: { x: 1890, y: 1010, face: -1 },
    plant: { x: 90, y: 1005, face: 1 },
    crop: { x: 880, y: 1045, face: 1 },
    line: { x: 820, y: 900, face: 1 },
  },
};

export const siteSpotId = (kind: SiteKind, idx: number) => `site-${kind}-${idx}`;

// ───────── গল্প থেকে কোন স্টেশন লাগবে ─────────
function walkActs(a: any, out: string[]) {
  if (!a) return;
  if (Array.isArray(a)) { a.forEach((x) => walkActs(x, out)); return; }
  if (a.t === "act" && typeof a.kind === "string") out.push(a.kind);
  if (a.actions) walkActs(a.actions, out);
  if (a.beats) walkActs(a.beats, out);
}
export function siteClipsOf(story: Story): string[] {
  const out: string[] = []; walkActs((story as any).beats, out);
  return out.filter(isSiteClip);
}

/** compile()-এর শুরুতে: গল্পে যে স্টেশন-নির্ভর কাজ আছে তার জন্য দৃশ্যে স্পট + বাধা বসায় (মূল দৃশ্য অপরিবর্তিত থাকে) */
export function withSites(scene: SceneDef, story: Story): SceneDef {
  const clips = siteClipsOf(story);
  const defs = SITE_DEFS[scene.id];
  if (!clips.length || !defs) return scene;
  const byKind = new Map<SiteKind, Set<number>>();
  for (const c of clips) { const s = CLIP_SITE[c]; if (!defs[s.kind]) continue; if (!byKind.has(s.kind)) byKind.set(s.kind, new Set()); byKind.get(s.kind)!.add(s.idx); }
  if (!byKind.size) return scene;
  const spots: Spot[] = [...scene.spots], blocked: Rect[] = [...scene.blocked], sites: ActiveSite[] = [];
  byKind.forEach((set, kind) => {
    const d = defs[kind]!; const idx = [...set].sort((a, b) => a - b);
    sites.push({ kind, x: d.x, y: d.y, face: d.face, idx });
    for (const i of idx) spots.push({ id: siteSpotId(kind, i), kind: "stand", x: d.x + d.face * i * STEP, y: d.y, face: d.face, why: `${kind}-স্টেশনে কাজ করছে`, roles: ["*"] });
    // স্টেশনের ভেতরের অংশ — অন্যরা হেঁটে ঢুকবে না
    const x0 = d.x + d.face * (70 + idx[0] * STEP), x1 = d.x + d.face * (idx[idx.length - 1] * STEP + (kind === "crop" ? 300 : kind === "cow" ? 240 : 150));
    blocked.push({ x: Math.min(x0, x1), y: d.y - 16, w: Math.abs(x1 - x0), h: 22 });
  });
  return { ...scene, spots, blocked, sites };
}

// ───────── PLACE-GUARD-এর অনুরোধ ─────────
export function siteReq(kind: string, scene: SceneDef): { scenes: string[]; spots: string[]; r: number; why: string } | undefined {
  const s = CLIP_SITE[kind]; if (!s) return undefined;
  const id = siteSpotId(s.kind, s.idx);
  if (scene.spots.some((q) => q.id === id)) return { scenes: [scene.id], spots: [id], r: 36, why: s.why };
  if (s.kind === "chula" && kind === "stir_pot" && scene.work?.cook) return { scenes: [scene.id], spots: [scene.work.cook.spot], r: 110, why: s.why };
  return { scenes: [], spots: [], r: 0, why: `${s.why} — এই দৃশ্যে (${scene.id}) সে স্টেশন নেই` };
}

const kOf = (sc: SceneDef, y: number) => depthScale(sc, y) / depthScale(sc, REF_Y);

/** রান্নার স্টেশনের হাঁড়ি-মুখ: v17 চুলা থাকলে সেটা, নইলে দৃশ্যের নিজস্ব (work.cook) */
export function cookStationFor(tl: Timeline, kind: string): { x: number; rimY: number; rx: number; ry: number } | null {
  const sc = tl.scene; const si = sc.sites?.find((s) => s.kind === "chula"); const cs = CLIP_SITE[kind];
  if (si && cs?.kind === "chula") {
    const k = kOf(sc, si.y);
    return { x: si.x + si.face * (cs.idx * STEP + 84) * k, rimY: si.y - (cs.idx === 2 ? 158 : 175) * k, rx: 46 * k, ry: 11 * k };
  }
  return sc.work?.cook ?? null;
}

// ───────── আঁকা ─────────
const INK = "#2b1d33";
const S = { stroke: INK, strokeWidth: 3.4, strokeLinejoin: "round" as const };
const rnd = (k: number) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const MUD = "#b98d5e", MUD_D = "#8f6a44", MUD_L = "#d0a676";

export interface SiteItem { key: string; y: number; node: React.ReactNode }
type Act = { a: ActorFrame; u: number; kind: string } | null;

const Flame: React.FC<{ x: number; y: number; f: number; s?: number; o?: number }> = ({ x, y, f, s = 1, o = 1 }) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M -16,0 Q ${-14 + Math.sin(f / 2) * 3},-30 ${Math.sin(f / 3) * 4},-46 Q ${14 + Math.cos(f / 2) * 3},-26 16,0 Z`} fill="#ff9a2a" stroke="#d9503f" strokeWidth={1.6} />
    <path d={`M -8,0 Q ${-6 + Math.cos(f / 2) * 2},-18 ${Math.sin(f / 2.5) * 2},-28 Q 8,-14 8,0 Z`} fill="#ffe27a" />
  </g>
);

// চুলা: লম্বা মাটির পাটাতন, প্রতিটি স্টেশনে একটি মুখ (আগুন-কোটর) + ওপরে হাঁড়ি/কড়াই/তাওয়া
function chulaNodes(site: ActiveSite, f: number, act: (idx: number) => Act): { back: React.ReactNode; front: React.ReactNode } {
  const last = site.idx[site.idx.length - 1];
  const len = last * STEP + 150;
  const back = (
    <g>
      <rect x={18} y={-118} width={len - 18} height={118} fill={MUD} {...S} />
      {site.idx.map((i) => {
        const cx = i * STEP + 84, A = act(i), on = !!A, h = i === 2 ? 158 : 118;
        return (
          <g key={i}>
            {i === 2 && <rect x={cx - 66} y={-h} width={132} height={h - 118 + 2} fill={MUD_L} {...S} />}
            {on && Array.from({ length: 3 }).map((_, j) => { const p = ((f * 0.8 + j * 20) % 60) / 60; return <circle key={j} cx={cx + Math.sin(p * 6 + j) * 10} cy={-h - 40 - p * 70} r={8 + p * 12} fill="#ddd" opacity={0.42 * (1 - p)} />; })}
            {i === 0 && (
              <g>
                <ellipse cx={cx} cy={-175} rx={46} ry={11} fill="#2a2326" {...S} />
                <ellipse cx={cx} cy={-169} rx={39} ry={8} fill="#b8602a" stroke="#6a3416" strokeWidth={2} />
                {on && Array.from({ length: 6 }).map((_, j) => { const p = ((f * 0.7 + j * 11) % 30) / 30; return <circle key={j} cx={cx + (rnd(j + 3) - 0.5) * 60} cy={-170 + (rnd(j + 9) - 0.5) * 8} r={2 + p * 3.5} fill="#e8a060" stroke="#7a3c18" strokeWidth={1.2} opacity={1 - p * 0.8} />; })}
              </g>
            )}
            {i === 1 && (
              <g>
                <ellipse cx={cx} cy={-175} rx={50} ry={12} fill="#2a2326" {...S} />
                <ellipse cx={cx} cy={-172} rx={42} ry={8} fill="#3a3033" />
                {on && <ellipse cx={cx} cy={-172} rx={30} ry={5} fill="#c9532e" opacity={0.7} />}
              </g>
            )}
            {i === 2 && (
              <g>
                <ellipse cx={cx} cy={-h - 3} rx={54} ry={9} fill="#3b3b40" {...S} />
                <ellipse cx={cx} cy={-h - 5} rx={46} ry={6} fill="#55555c" />
                {!on && <ellipse cx={cx - 14} cy={-h - 8} rx={15} ry={3} fill="#f1dfae" stroke="#bfa56a" strokeWidth={1.4} />}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
  const front = (
    <g>
      {site.idx.map((i) => {
        const cx = i * STEP + 84, on = !!act(i);
        return (
          <g key={i}>
            {i === 0 && <path d={`M ${cx - 48},-175 Q ${cx - 56},-140 ${cx - 36},-118 L ${cx + 36},-118 Q ${cx + 56},-140 ${cx + 48},-175 Q ${cx},-153 ${cx - 48},-175 Z`} fill="#8e969f" {...S} />}
            {i === 0 && <path d={`M ${cx - 48},-175 Q ${cx},-153 ${cx + 48},-175`} fill="none" stroke="#d9e0e6" strokeWidth={3} />}
            {i === 0 && !on && <path d={`M ${cx - 46},-176 Q ${cx},-206 ${cx + 46},-176 Z`} fill="#a2aab2" {...S} />}
            {i === 1 && <path d={`M ${cx - 50},-175 Q ${cx - 40},-132 ${cx - 14},-118 L ${cx + 14},-118 Q ${cx + 40},-132 ${cx + 50},-175 Q ${cx},-150 ${cx - 50},-175 Z`} fill="#4d4a52" {...S} />}
            <path d={`M ${cx - 32},0 L ${cx - 32},-44 Q ${cx},-82 ${cx + 32},-44 L ${cx + 32},0 Z`} fill="#241410" {...S} />
            <Flame x={cx} y={-6} f={f + i * 7} s={on ? 1 : 0.38} o={on ? 1 : 0.8} />
            {[0, 1, 2].map((j) => <line key={j} x1={cx - 30 + j * 4} y1={-4 - j * 7} x2={cx - 56 + j * 2} y2={2 - j * 2} stroke="#6a4a2a" strokeWidth={5} strokeLinecap="round" />)}
          </g>
        );
      })}
    </g>
  );
  return { back, front };
}

// কোটা/মাখা/বাটার পাটাতন
function counterNodes(site: ActiveSite, f: number, act: (idx: number) => Act): { back: React.ReactNode; front: React.ReactNode } {
  const last = site.idx[site.idx.length - 1], len = last * STEP + 150, TOP = 118;
  const back = (
    <g>
      <rect x={18} y={-TOP} width={len - 18} height={TOP} fill="#a97c52" {...S} />
      <rect x={14} y={-TOP - 7} width={len - 10} height={9} rx={3} fill="#d2ab78" {...S} />
      {site.idx.map((i) => {
        const cx = i * STEP + 78, A = act(i), u = A?.u ?? 0, y0 = -TOP - 7;
        if (i === 0) {
          const n = A ? Math.floor(cl((u - 0.1) / 0.8) * 9) : 3;
          return (
            <g key={i}>
              <rect x={cx - 44} y={y0 - 9} width={88} height={10} rx={3} fill="#c99a5c" {...S} />
              <g>{Array.from({ length: n }).map((_, j) => <ellipse key={j} cx={cx - 30 + (j % 9) * 8} cy={y0 - 13 - (j % 2) * 2} rx={3.6} ry={3} fill={j % 3 === 0 ? "#e9e2c8" : j % 3 === 1 ? "#7fb04a" : "#c4553a"} stroke={INK} strokeWidth={1.2} />)}</g>
              <g><ellipse cx={cx + 62} cy={y0 - 9} rx={12} ry={9} fill="#d8c8a0" {...S} /><path d={`M ${cx + 56},${y0 - 14} q 6,-8 12,0`} stroke="#7fb04a" strokeWidth={3} fill="none" /></g>
            </g>
          );
        }
        if (i === 1) {
          const sq = A ? 0.82 + Math.abs(Math.sin(u * Math.PI * 7)) * 0.2 : 1;
          return (
            <g key={i}>
              <ellipse cx={cx} cy={y0 - 4} rx={58} ry={10} fill="#d9b042" {...S} />
              <ellipse cx={cx} cy={y0 - 6} rx={48} ry={6} fill="#efd277" />
              <ellipse cx={cx - 4} cy={y0 - 14} rx={32} ry={14 * sq} fill="#f3e8cf" stroke="#bfa56a" strokeWidth={2.4} />
              {A && Array.from({ length: 5 }).map((_, j) => <circle key={j} cx={cx + (rnd(j + Math.floor(f / 6)) - 0.5) * 80} cy={y0 - 24 - ((f * 1.2 + j * 9) % 18)} r={1.6} fill="#fff" opacity={0.6} />)}
            </g>
          );
        }
        return (
          <g key={i}>
            <path d={`M ${cx - 60},${y0} L ${cx - 54},${y0 - 12} L ${cx + 54},${y0 - 12} L ${cx + 60},${y0} Z`} fill="#8d9094" {...S} />
            <ellipse cx={cx} cy={y0 - 12} rx={54} ry={6} fill="#a6a9ad" stroke={INK} strokeWidth={2.6} />
            <ellipse cx={cx - 10} cy={y0 - 13} rx={A ? 16 + Math.min(14, u * 18) : 12} ry={3.6} fill="#8aa83a" opacity={0.9} />
            <ellipse cx={cx + 30} cy={y0 - 13} rx={9} ry={2.6} fill="#c4553a" opacity={0.85} />
          </g>
        );
      })}
    </g>
  );
  const front = (
    <g>
      {Array.from({ length: Math.floor(len / 60) }).map((_, j) => <line key={j} x1={30 + j * 60} y1={-TOP + 6} x2={30 + j * 60} y2={-4} stroke="#7e5a38" strokeWidth={2} opacity={0.5} />)}
    </g>
  );
  return { back, front };
}

export function siteItems(actors: ActorFrame[], f: number, tl: Timeline | undefined): SiteItem[] {
  const sc = tl?.scene; if (!tl || !sc?.sites?.length) return [];
  const out: SiteItem[] = [];
  for (const site of sc.sites) {
    const k = kOf(sc, site.y);
    const actFor = (kind: SiteKind) => (idx: number): Act => {
      for (const a of actors) {
        if (!a.visible || !a.clip) continue;
        const cs = CLIP_SITE[a.clip.kind];
        if (cs && cs.kind === kind && cs.idx === idx) return { a, u: a.clip.u, kind: a.clip.kind };
      }
      return null;
    };
    const wrap = (key: string, y: number, n: React.ReactNode) => out.push({ key: `site-${site.kind}-${key}`, y, node: <g transform={`translate(${site.x} ${site.y}) scale(${site.face * k} ${k})`}>{n}</g> });
    if (site.kind === "chula") { const n = chulaNodes(site, f, actFor("chula")); wrap("b", site.y - 0.8, n.back); wrap("f", site.y + 0.7, n.front); }
    else if (site.kind === "counter") { const n = counterNodes(site, f, actFor("counter")); wrap("b", site.y - 0.8, n.back); wrap("f", site.y + 0.7, n.front); }
    else {
      const A = actFor(site.kind)(0);
      const o = extraNodes(site, f, A, sc, k);
      if (o.back) wrap("b", site.y - 0.8, o.back);
      if (o.world) out.push({ key: `site-${site.kind}-w`, y: site.y - 0.4, node: o.world });
      if (o.front) wrap("f", site.y + 0.7, o.front);
    }
  }
  return out;
}

// গরু · তুলসীমঞ্চ · ধানখেত · কাপড়ের দড়ি
function extraNodes(site: ActiveSite, f: number, A: Act, sc: SceneDef, k: number): { back?: React.ReactNode; front?: React.ReactNode; world?: React.ReactNode } {
  const u = A?.u ?? 0, on = !!A;
  if (site.kind === "cow") {
    const cx = site.x + site.face * 150 * k, cy = site.y - 6 * k;
    const fill = cl((u - 0.1) / 0.8);
    return {
      world: (
        <g>
          <ellipse cx={cx} cy={cy + 10} rx={150 * k} ry={14 * k} fill="#6a9a45" opacity={0.55} />
          <CowX x={cx} y={cy} f={f} dir={site.face} k={0.74 * k} breed="deshi" horns="short" bell rope={false} mode="stand" range={0} ph={2} />
          <path d={`M ${cx + site.face * 150 * k},${cy + 4} L ${cx + site.face * 150 * k},${cy - 62 * k}`} stroke="#7a5a36" strokeWidth={7} strokeLinecap="round" />
        </g>
      ),
      front: (
        <g>
          <path d={`M 76,-48 L 82,0 L 124,0 L 130,-48 Z`} fill="#b9c0c8" {...S} />
          <ellipse cx={103} cy={-48} rx={27} ry={7} fill="#2a2326" {...S} />
          <ellipse cx={103} cy={-47 + (1 - fill) * 14} rx={23} ry={5} fill="#f7f3e8" />
          {on && <g opacity={0.95}><line x1={95} y1={-76} x2={95} y2={-48 + (1 - fill) * 14} stroke="#fbf8ee" strokeWidth={3} strokeDasharray="5 4" strokeDashoffset={-f * 2} /><line x1={111} y1={-76} x2={111} y2={-48 + (1 - fill) * 14} stroke="#fbf8ee" strokeWidth={3} strokeDasharray="5 4" strokeDashoffset={-(f * 2 + 3)} /></g>}
        </g>
      ),
    };
  }
  if (site.kind === "plant") {
    const sway = Math.sin(f / 18) * 2;
    return {
      back: (
        <g>
          <path d="M 70,0 L 76,-76 L 138,-76 L 144,0 Z" fill={MUD_L} {...S} />
          <path d="M 84,-8 L 86,-44 Q 107,-62 128,-44 L 130,-8 Z" fill="#6b4a32" opacity={0.55} />
          <rect x={64} y={-84} width={86} height={11} rx={3} fill={MUD} {...S} />
          <ellipse cx={107} cy={-84} rx={36} ry={6} fill="#5a3b26" />
          {[-22, -10, 0, 12, 22].map((dx, i) => <path key={i} d={`M ${107 + dx * 0.3},-84 Q ${107 + dx * 1.5 + sway},${-112 - i * 4} ${107 + dx * 2.1 + sway * 1.5},${-136 - (i % 2) * 14}`} stroke="#3d7a2c" strokeWidth={5} fill="none" strokeLinecap="round" />)}
          {[-34, -20, -6, 8, 22, 36].map((dx, i) => <ellipse key={i} cx={107 + dx + sway} cy={-118 - (i % 3) * 12 - Math.abs(dx) * 0.25} rx={11} ry={6} fill={i % 2 ? "#4f9a3a" : "#3d7a2c"} stroke={INK} strokeWidth={1.8} transform={`rotate(${dx * 1.1} ${107 + dx + sway} ${-118 - (i % 3) * 12})`} />)}
        </g>
      ),
    };
  }
  if (site.kind === "crop") {
    const mode = A ? (A.kind === "plant_rice" ? "green" : "gold") : "green";
    const cols = 12;
    const clump = (rx: number, ry: number, i: number, j: number) => {
      const h = mode === "gold" ? 92 + rnd(i * 7 + j) * 18 : 24 + rnd(i * 5 + j) * 8; const sw = Math.sin(f / 22 + i * 0.7 + j) * (mode === "gold" ? 5 : 2);
      const c = mode === "gold" ? "#d8b54a" : "#5fa83a";
      return <g key={`${i}-${j}`}>{[-6, 0, 6].map((d, q) => <path key={q} d={`M ${rx + d},${ry} Q ${rx + d + sw * 0.5},${ry - h * 0.6} ${rx + d * 2 + sw + (mode === "gold" ? 6 : 0)},${ry - h}`} stroke={c} strokeWidth={mode === "gold" ? 3.4 : 2.6} fill="none" strokeLinecap="round" />)}{mode === "gold" && <ellipse cx={rx + sw + 8} cy={ry - h} rx={9} ry={3} fill="#e8c860" transform={`rotate(-30 ${rx + sw + 8} ${ry - h})`} />}</g>;
    };
    return {
      back: (
        <g>
          <path d="M 40,6 Q 40,-16 160,-18 Q 310,-18 330,2 Q 320,26 170,28 Q 50,28 40,6 Z" fill="#8a6a44" {...S} />
          <path d="M 52,4 Q 56,-10 165,-12 Q 300,-12 318,2 Q 306,18 168,20 Q 62,20 52,4 Z" fill={mode === "green" ? "#7d8f72" : "#9a8452"} opacity={0.95} />
          {mode === "green" && <path d="M 90,0 q 30,-4 60,0 M 200,8 q 30,-4 60,0" stroke="#d6e6f0" strokeWidth={2} fill="none" opacity={0.7} />}
          {Array.from({ length: cols }).map((_, i) => clump(82 + i * 21, -6, i, 0))}
        </g>
      ),
      front: (
        <g>
          {[1, 2].map((j) => Array.from({ length: cols }).map((__, i) => clump(88 + i * 21 + j * 6, -6 + j * 9, i, j)))}
        </g>
      ),
    };
  }
  if (site.kind === "line") {
    const sag = (t: number) => -326 + Math.sin(t * Math.PI) * 28;
    const cloth = (t: number, w: number, h: number, c: string, key: number) => {
      const x = -74 + t * 278, y = sag(t) + 2, sw = Math.sin(f / 16 + key) * 3;
      return <path key={key} d={`M ${x - w / 2},${y} L ${x + w / 2},${y} L ${x + w / 2 + sw},${y + h} Q ${x + sw},${y + h + 6} ${x - w / 2 + sw},${y + h} Z`} fill={c} {...S} />;
    };
    return {
      back: (
        <g>
          <line x1={-70} y1={0} x2={-74} y2={-334} stroke={INK} strokeWidth={11} strokeLinecap="round" /><line x1={-70} y1={0} x2={-74} y2={-334} stroke="#a2824a" strokeWidth={6} strokeLinecap="round" />
          <line x1={200} y1={0} x2={204} y2={-334} stroke={INK} strokeWidth={11} strokeLinecap="round" /><line x1={200} y1={0} x2={204} y2={-334} stroke="#a2824a" strokeWidth={6} strokeLinecap="round" />
          <path d={`M -74,-326 Q 65,-298 204,-326`} stroke={INK} strokeWidth={4} fill="none" />
          {cloth(0.16, 46, 96, "#e8e0cf", 1)}{cloth(0.32, 38, 70, "#4a78b8", 2)}{cloth(0.82, 50, 110, "#c4553a", 3)}{cloth(0.94, 34, 60, "#6aa05a", 4)}
        </g>
      ),
    };
  }
  void sc;
  return {};
}
