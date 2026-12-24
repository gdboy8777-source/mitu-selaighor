import React from "react";
import type { Timeline } from "./timeline";
import type { SceneId } from "./types";
import { geo } from "./perform";
import { ENGINE } from "./fx";
import { ACT_DUR } from "./extras";
import { Grass } from "./bd/nature";
import { CatX, CowX, DogX, DuckFlock, GoatX, HenX, Pigeon, Shalik, CrowX, patrol } from "./bd/fauna";
import { rng } from "./math";
import { faunaPlan, type FaunaKind, type FaunaPlan } from "./fauna-policy";
import { FAUNA18 } from "./cinema/rules";

// ═════════════════════════════════════════════════════════════════════════
//  v8 · জীবন্ত পশু-পাখি: মানুষ কাছে এলে তারা সরে যায় (পায়ের নিচে পড়ে না)
//   • পাখি (শালিক/কবুতর/কাক) → ডানা ঝাপটে উড়ে যায়, কিছুক্ষণ পরে ফিরে এসে বসে
//   • মুরগি/হাঁস/ছাগল → ছুটে সরে যায়          • কুকুর/বিড়াল → দৌড়ে সরে যায়
//   • গরু → ধীরে ঘুরে সরে দাঁড়ায় (মানুষ "হুশ!" ভঙ্গি করে)
//  সবটাই (টাইমলাইন, ফ্রেম)-এর খাঁটি ফাংশন – একবার হিসাব করে ক্যাশ হয়।
// ═════════════════════════════════════════════════════════════════════════

export type CState = { x: number; y: number; dir: 1 | -1; moving: boolean; mode: "idle" | "flee" | "fly" | "gone" | "land"; alt: number; hop: number; act?: string; actU?: number };
interface Fly { color: string; k: number; kind: "bird" | "crow" }
export interface CritterDef {
  id: string;
  label: string;
  x: number;
  y: number;
  range: number;
  speed: number;
  pause: number;
  ph: number;
  dir: 1 | -1;
  R: number; // মানুষ এই দূরত্বে এলে সরে
  D: number; // কতটা সরে
  v: number; // পালানোর গতি px/frame
  fly?: Fly;
  kind?: "cow" | "dog" | "cat" | "bird" | "other";
  draw: (s: CState, f: number) => React.ReactNode;
}

const MV = (s: CState) => s.moving;
const D = (o: Partial<CritterDef> & Pick<CritterDef, "id" | "label" | "x" | "y" | "draw">): CritterDef => ({ range: 0, speed: 0.4, pause: 120, ph: 0, dir: 1, R: 140, D: 200, v: 5, ...o });

type R = ReturnType<typeof rng>;
const COW_BREEDS = ["deshi", "red", "white", "black", "dun", "holstein", "brindle", "calico"] as const;
const DOG_BREEDS = ["deshi", "black", "white", "spotted", "grey", "red", "cream", "tricolor"] as const;
const CAT_COLORS = ["tabby", "white", "black", "orange", "calico"] as const;
const GOAT_COLORS = ["white", "black", "brown", "spotted"] as const;
const chicks = [[44, 10], [70, 2], [26, 16]] as const;

// ───────── v9: প্রজাতি-ভিত্তিক "পুল" — প্রতিটি ভিডিওতে (সিড অনুযায়ী) আলাদা জাত/রং/সংখ্যা/জায়গা ─────────
type Spot = { x: number; y: number; range?: number };
const jit = (r: R, p: Spot, spread = 90): Spot => ({ x: p.x + r.range(-spread, spread), y: p.y + r.range(-8, 8), range: p.range });
// ───────── v16 · LIVESTOCK-RULE: গরু/ছাগল (বড় প্রাণী) গ্রামে খুঁটিতে বাঁধা থাকে — মানুষের কাজের জায়গায় ঘোরে না, লাফায় না,
// পালায় না; ঘাসের ওপর দাঁড়িয়ে ঘাস খায়/জাবর কাটে। দৃশ্যের "পশুর কোণা" (action-zone-এর বাইরে, গাছের নিচে) নির্দিষ্ট।
// ডক: docs/FAUNA_AND_LIVESTOCK_RULES.md
const Tether: React.FC<{ x: number; y: number; dir: 1 | -1; k?: number; f: number; w?: number; children: React.ReactNode }> = ({ x, y, dir, k = 1, f, w = 300, children }) => {
  const sx = x + dir * 130 * k, top = y - 46;
  return (
    <g>
      <Grass x={x - w / 2} y={y + 6} w={w} h={30} f={f} seed={Math.round(x) % 17 + 3} color="#6a9a45" />
      <g>
        <path d={`M ${sx - 3},${y + 2} L ${sx - 2},${top} L ${sx + 4},${top + 2} L ${sx + 5},${y + 2} Z`} fill="#7a5a36" stroke="#2b1d33" strokeWidth={2} strokeLinejoin="round" />
        <path d={`M ${sx},${top + 4} Q ${x + dir * 80 * k},${y - 70 * k} ${x + dir * 70 * k},${y - 128 * k}`} stroke="#8a6a3a" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
      {children}
    </g>
  );
};
const mkCow = (r: R, p: Spot, id = "cow"): CritterDef => {
  const q = jit(r, p, 18), breed = r.pick(COW_BREEDS), horns = r.pick(["short", "long", "lyre", "short"] as const), bell = r.chance(0.5), ph = r.range(0, 6); // v16: খুঁটিতে বাঁধা (rope সবসময়, ঘোরাঘুরি/পালানো নয়)
  const k = r.range(0.92, 1.06);
  return D({ id, label: "গরু", kind: "cow", x: q.x, y: q.y, dir: r.chance(0.5) ? 1 : -1, range: 0, speed: 0.32, pause: 260, ph, R: 0, D: 0, v: 0,
    draw: (s, f) => <Tether x={s.x} y={s.y} dir={s.dir} k={k} f={f}><CowX x={s.x} y={s.y} f={f} dir={s.dir} k={k} breed={breed} horns={horns} bell={bell} rope={false} mode="auto" range={0} ph={ph} act={s.act} actU={s.actU} /></Tether> });
};
const mkDog = (r: R, p: Spot, id = "dog"): CritterDef => {
  const q = jit(r, p, 110), breed = r.pick(DOG_BREEDS), collar = r.chance(0.3), ph = r.range(0, 6), k = r.range(0.9, 1.1);
  return D({ id, label: "কুকুর", kind: "dog", x: q.x, y: q.y, dir: r.chance(0.5) ? 1 : -1, range: r.chance(0.65) ? (q.range ?? 240) : 0, speed: 0.7, pause: 220, ph, R: 170, D: 260, v: 7,
    draw: (s, f) => <DogX x={s.x} y={s.y} f={f} dir={s.dir} k={k} breed={breed} collar={collar} mode={MV(s) ? "walk" : "auto"} range={0} ph={ph} act={s.act} actU={s.actU} /> });
};
const mkCat = (r: R, p: Spot, id = "cat"): CritterDef => {
  const q = jit(r, p, 80), color = r.pick(CAT_COLORS), ph = r.range(0, 6);
  return D({ id, label: "বিড়াল", kind: "cat", x: q.x, y: q.y, dir: r.chance(0.5) ? 1 : -1, range: r.chance(0.5) ? 140 : 0, speed: 0.5, pause: 120, ph, R: 110, D: 200, v: 8,
    draw: (s, f) => <CatX x={s.x} y={s.y} f={f} dir={s.dir} color={color} ph={ph} mode={MV(s) ? "walk" : "auto"} /> });
};
const mkGoat = (r: R, p: Spot, id = "goat", kid = false): CritterDef => {
  const q = jit(r, p, 16), color = r.pick(GOAT_COLORS), ph = r.range(0, 6);
  return D({ id, label: kid ? "ছাগলছানা" : "ছাগল", kind: "other", x: q.x, y: q.y, dir: r.chance(0.5) ? 1 : -1, range: 0, speed: 0.45, pause: 200, ph, R: 0, D: 0, v: 0,
    draw: (s, f) => <Tether x={s.x} y={s.y} dir={s.dir} k={kid ? 0.5 : 0.62} f={f} w={kid ? 150 : 200}><GoatX x={s.x} y={s.y} f={f} dir={s.dir} color={color} kid={kid} go={false} range={0} ph={ph} /></Tether> });
};
const mkBrood = (r: R, p: Spot, id = "brood"): CritterDef => {
  const q = jit(r, p, 80), ph = r.range(0, 6);
  return D({ id, label: "মুরগি-ছানা", kind: "other", x: q.x, y: q.y, range: 150, speed: 0.4, pause: 90, ph, R: 130, D: 210, v: 5,
    draw: (s, f) => <g transform={`translate(0,${-s.hop})`}><HenX x={s.x} y={s.y} f={f} dir={s.dir} kind="brown-hen" go={MV(s)} range={0} />{chicks.map(([dx, dy], i) => <HenX key={i} x={s.x - s.dir * dx} y={s.y + dy} f={f} dir={s.dir} kind="chick" k={0.9} go={MV(s)} range={0} ph={i + 1} />)}</g> });
};
const mkHen = (r: R, p: Spot, id: string, kind: "hen" | "rooster"): CritterDef => {
  const q = jit(r, p, 80), ph = r.range(0, 6);
  return D({ id, label: kind === "hen" ? "মুরগি" : "মোরগ", kind: "other", x: q.x, y: q.y, range: 90, speed: 0.4, pause: 90, ph, R: 120, D: 190, v: 5.5,
    draw: (s, f) => <g transform={`translate(0,${-s.hop})`}><HenX x={s.x} y={s.y} f={f} dir={s.dir} kind={kind} go={MV(s)} range={0} ph={ph} /></g> });
};
const mkDucks = (r: R, p: Spot): CritterDef => {
  const q = jit(r, p, 60), n = r.pick([2, 3, 4, 5]);
  return D({ id: "ducks", label: "হাঁস", kind: "other", x: q.x, y: q.y, range: 200, R: 150, D: 230, v: 4,
    draw: (s, f) => <g transform={`translate(0,${-s.hop * 0.6})`}><DuckFlock x={s.x} y={s.y} f={f} n={n} range={0} ph={1} /></g> });
};
const mkBird = (r: R, p: Spot, id: string, kind: "pigeon" | "shalik" | "crow"): CritterDef => {
  const q = jit(r, p, 70), ph = r.range(0, 6);
  if (kind === "crow") return D({ id, label: "কাক", kind: "bird", x: q.x, y: q.y, dir: r.chance(0.5) ? 1 : -1, R: 170, D: 0, v: 0, fly: { color: "#23202b", k: 1.5, kind: "crow" }, draw: (s, f) => <CrowX x={s.x} y={s.y} f={f} dir={s.dir} ph={ph} perch={false} /> });
  if (kind === "shalik") return D({ id, label: "শালিক", kind: "bird", x: q.x, y: q.y, range: 100, speed: 0.9, pause: 50, ph, R: 150, D: 0, v: 0, fly: { color: "#6b4a36", k: 1, kind: "bird" }, draw: (s, f) => <g><Shalik x={s.x} y={s.y} f={f} dir={s.dir} go={MV(s)} range={0} ph={ph} /><Shalik x={s.x + 52} y={s.y + 10} f={f} dir={-s.dir as 1 | -1} go={MV(s)} range={0} ph={ph + 1} /></g> });
  return D({ id, label: "কবুতর", kind: "bird", x: q.x, y: q.y, dir: r.chance(0.5) ? 1 : -1, range: 70, speed: 0.35, pause: 60, ph, R: 170, D: 0, v: 0, fly: { color: "#9aa0aa", k: 1.1, kind: "bird" }, draw: (s, f) => <Pigeon x={s.x} y={s.y} f={f} dir={s.dir} go={MV(s)} range={0} ph={ph} /> });
};

let PLAN: FaunaPlan | null = null;
const kindOf = (d: CritterDef): FaunaKind => {
  if (d.kind === "cow" || d.kind === "dog" || d.kind === "cat") return d.kind;
  if (d.kind === "bird") return "bird";
  if (d.id === "ducks") return "duck";
  if (/hen|rooster|brood/.test(d.id)) return "hen";
  return "goat";
};
/**
 * v11 ফনা-বাজেট: পুল থেকে বেছে নেওয়া — (১) গল্পে উল্লিখিত প্রাণী আগে, (২) বাকিটা বাজেট পর্যন্ত, (৩) একই জাত দুটি নয়,
 * (৪) বড় প্রাণী (গরু/ছাগল) ≤ ১, পাখি ≤ plan.birds. আগে: শান্ত ১৫% বাদে বাকিতে পুলের প্রায় সবই বসত।
 */
function choose(r: R, pool: (() => CritterDef)[], lo = 1): CritterDef[] {
  const plan = PLAN;
  const idx = pool.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r.next() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const defs = idx.map((i) => pool[i]());
  if (!plan) return defs.slice(0, Math.max(lo, 1));
  const out: CritterDef[] = [];
  const used = new Set<FaunaKind>();
  let ground = 0, birds = 0, big = 0;
  const take = (d: CritterDef, forced: boolean) => {
    const k = kindOf(d);
    if (used.has(k) && !(k === "bird" && forced)) return;
    const isBird = k === "bird";
    if (!forced) {
      if (isBird ? birds >= plan.birds : ground >= plan.budget) return;
      if ((k === "cow" || k === "goat") && big >= 1) return;
    }
    used.add(k);
    out.push(d);
    if (isBird) birds++; else { ground++; if (k === "cow" || k === "goat") big++; }
  };
  for (const d of defs) if (plan.need.has(kindOf(d))) take(d, true); // গল্পের প্রয়োজনে
  for (const d of defs) take(d, false); // পরিবেশ (বাজেটের ভেতরে)
  return out;
}

type Cfg = { strip: string[]; build: (r: R) => CritterDef[] };
const COURT: Cfg = { strip: ["cow", "hens", "goat", "dog", "cat", "shalik", "ducks"], build: (r) => choose(r, [
  () => mkCow(r, { x: 2070, y: 905 }), () => mkBrood(r, { x: 990, y: 950 }), () => mkHen(r, { x: 1130, y: 990 }, "rooster", "rooster"), () => mkHen(r, { x: 960, y: 1000 }, "hen", "hen"),
  () => mkGoat(r, { x: -620, y: 940 }), () => mkGoat(r, { x: -520, y: 952 }, "kid", true), () => mkDog(r, { x: 430, y: 1004, range: 260 }), () => mkCat(r, { x: 500, y: 842 }),
  () => mkBird(r, { x: 710, y: 962 }, "shalik", "shalik"), () => mkDucks(r, { x: 240, y: 990 }),
], 2) };
const LANE: Cfg = { strip: ["cat"], build: (r) => choose(r, [() => mkCat(r, { x: 300, y: 880 }), () => mkDog(r, { x: 1500, y: 960, range: 240 }), () => mkBird(r, { x: 900, y: 990 }, "pigeon", "pigeon"), () => mkGoat(r, { x: -600, y: 990 }, "goat")], 1) };
const TEA: Cfg = { strip: ["hen", "dog", "tea-cat"], build: (r) => choose(r, [
  () => mkBrood(r, { x: 1620, y: 992 }), () => mkBird(r, { x: 1420, y: 1010 }, "pigeon1", "pigeon"), () => mkBird(r, { x: 1475, y: 1018 }, "pigeon2", "pigeon"),
  () => mkDog(r, { x: 820, y: 972, range: 0 }), () => mkCat(r, { x: 1760, y: 1000 }), () => mkGoat(r, { x: 2060, y: 1010 }), () => mkBird(r, { x: 1250, y: 985 }, "crow", "crow"), () => mkHen(r, { x: 1500, y: 1020 }, "hen", "hen"),
], 1) };
const BAZAAR: Cfg = { strip: ["cat"], build: (r) => choose(r, [
  () => mkCat(r, { x: 1180, y: 914 }), () => mkDog(r, { x: 1500, y: 990, range: 260 }), () => mkGoat(r, { x: -600, y: 1000 }), () => mkBird(r, { x: 900, y: 1010 }, "pg1", "pigeon"), () => mkBird(r, { x: 962, y: 1016 }, "pg2", "pigeon"),
  () => mkCow(r, { x: 2040, y: 1000 }), () => mkHen(r, { x: 300, y: 1020 }, "hen", "hen"),
], 1) };
const GHAT: Cfg = { strip: ["dog", "cow-ghat", "shalik"], build: (r) => choose(r, [
  () => mkDog(r, { x: 760, y: 974, range: 300 }), () => mkCow(r, { x: 2060, y: 945 }, "cow"), () => mkBird(r, { x: 1100, y: 952 }, "shalik", "shalik"), () => mkBird(r, { x: 1260, y: 930 }, "crow", "crow"),
  () => mkGoat(r, { x: -600, y: 985 }), () => mkCat(r, { x: 300, y: 980 }),
], 1) };
const STREET: Cfg = { strip: ["street-cow"], build: (r) => choose(r, [() => mkCow(r, { x: 2040, y: 1000 }), () => mkDog(r, { x: 600, y: 1010, range: 300 }), () => mkCat(r, { x: 1100, y: 1020 }), () => mkBird(r, { x: 1000, y: 1030 }, "crow", "crow")], 1) };
const PLAY: Cfg = { strip: [], build: (r) => choose(r, [
  () => mkDog(r, { x: 700, y: 1000, range: 400 }), () => mkCow(r, { x: 2080, y: 900 }), () => mkGoat(r, { x: -600, y: 930 }), () => mkBird(r, { x: 1100, y: 960 }, "shalik", "shalik"),
  () => mkBird(r, { x: 500, y: 1020 }, "pigeon1", "pigeon"), () => mkCat(r, { x: 1850, y: 1010 }),
], 1) };
export const CRITTER_SCENES: Partial<Record<SceneId, Cfg>> = {
  courtyard: COURT, lane: LANE, "tea-stall": TEA, bazaar: BAZAAR, ghat: GHAT, street: STREET, playground: PLAY,
};

export interface CritterSim {
  defs: CritterDef[];
  st: CState[][]; // [critter][frame]
  events: { critter: string; label: string; who: string; f: number; kind: "fly" | "flee" }[];
  strip: Set<string>;
  /** v9: গোবরের স্তূপ (বিরল) */
  piles: { x: number; y: number; f: number; s: number }[];
  /** v9: বিরল আচরণের তালিকা (শোকেস/টেস্টের জন্য) */
  rare: { critter: string; kind: string; f: number }[];
}

const sgn = (n: number) => (n < 0 ? -1 : 1);
const cache = new WeakMap<Timeline, Map<string, CritterSim>>();

/** react = true → পশু-পাখি মানুষ দেখে সরে (v8); false = পুরোনো (নিজের ইচ্ছেমতো ঘোরে, মানুষ গায়ে উঠে যায়) */
export function critterSim(tl: Timeline, react = ENGINE.v8): CritterSim | null {
  const cfg = CRITTER_SCENES[tl.scene.id];
  if (!cfg) return null;
  let m = cache.get(tl);
  if (!m) cache.set(tl, (m = new Map()));
  const key = react ? "v8" : "v7";
  const hit = m.get(key);
  if (hit) return hit;
  const rr = rng(tl.seed * 7919 + 17);
  PLAN = faunaPlan(tl, rr.next(), tl.scene.id === "courtyard" || tl.scene.id === "ghat" || tl.scene.id === "playground");
  const list = cfg.build(rr);
  PLAN = null;
  const sim = run(tl, { strip: cfg.strip, list }, react);
  m.set(key, sim);
  return sim;
}

/**
 * v18 · SETTLE-FAUNA — প্রাণীর "ঘর" গল্পের চরিত্রদের আসল চলাচল-পথ দেখে বসে (আগে: কোডে বাঁধা x — চরিত্র গরুর গায়ে উঠে যেত, মুরগি পায়ের সামনে)।
 *  • প্রতিটি প্রাণীর জন্য দৃশ্যের x-অক্ষে প্রার্থী-জায়গা; খরচ = ঐ জায়গার কাছ দিয়ে কত ফ্রেম কোনো চরিত্র হাঁটে/দাঁড়ায় + মূল জায়গা থেকে সরার সামান্য দাম
 *  • গরু/ছাগল (বড়): আরও বেশি দূরত্ব, বাধা (দালান/স্টেশন/নৌকা/জল) থেকে দূরে; কখনো প্রবেশ-প্রস্থান পথে নয়
 *  • ওড়া-পাখি বাদ (তারা নিজেই উড়ে যায়)। সব ফাংশন খাঁটি — একই (গল্প, সিড) = একই ফল।
 */
export function settleFauna(tl: Timeline, list: CritterDef[], tr: { x: number; y: number; vis: boolean }[][], blocked: (x: number, y: number) => boolean): { id: string; from: number; to: number; cost0: number; cost1: number }[] {
  const sc = tl.scene, N = tl.duration + 1, log: { id: string; from: number; to: number; cost0: number; cost1: number }[] = [];
  const lo = sc.bounds.x0 + 110, hi = sc.bounds.x1 - 110;
  const taken: { x: number; big: boolean }[] = [];
  const order = [...list].sort((a, b) => Number(b.kind === "cow" || /goat|kid/.test(b.id)) - Number(a.kind === "cow" || /goat|kid/.test(a.id)));
  for (const d of order) {
    const big = d.kind === "cow" || /goat|kid/.test(d.id);
    if (d.fly) { taken.push({ x: d.x, big: false }); continue; }
    const clear = big ? FAUNA18.bigClearPx : FAUNA18.smallClearPx, margin = d.range / 2;
    const cost = (x: number) => {
      let c = 0;
      if (blocked(x, d.y) || (big && (blocked(x - 110, d.y) || blocked(x + 110, d.y)))) return 1e9;
      for (let f = 0; f < N; f += 6) for (const t of tr) {
        const a = t[f]; if (!a.vis) continue;
        const dx = Math.abs(a.x - x) - margin;
        if (dx < clear) c += (1 + (1 - Math.max(0, dx) / clear) * 2) * (big ? 3 : 1);
      }
      for (const o of taken) if (Math.abs(o.x - x) < (big || o.big ? 260 : 140)) c += 60;
      if (big && x > 330 && x < 1590) c += 500; // গরু/ছাগল = মঞ্চের কিনারায় (খুঁটি), মাঝের উঠানে নয়
      return c + Math.abs(x - d.x) * FAUNA18.deviationCost;
    };
    const c0 = cost(d.x); let bx = d.x, bc = c0;
    for (let x = lo; x <= hi; x += FAUNA18.stride) { const c = cost(x); if (c < bc - 1e-6) { bc = c; bx = x; } }
    if (bx !== d.x) log.push({ id: d.id, from: d.x, to: bx, cost0: Math.round(c0), cost1: Math.round(bc) });
    d.x = bx; taken.push({ x: bx, big });
  }
  return log;
}

function run(tl: Timeline, cfg: { strip: string[]; list: CritterDef[] }, react: boolean): CritterSim {
  const N = tl.duration + 1;
  const sc = tl.scene;
  type A = { id: string; x: number; y: number; vis: boolean; mv: boolean; sit: boolean };
  const tr: A[][] = tl.cast.map((c) => {
    const arr: A[] = [];
    for (let f = 0; f < N; f++) {
      const g = geo(tl, c.id, f);
      arr.push({ id: c.id, x: g.x, y: g.ry, vis: g.visible && f >= tl.init[c.id].appear, mv: !!g.moving, sit: g.sit > 0.5 });
    }
    return arr;
  });
  const events: CritterSim["events"] = [];
  const sts: CState[][] = [];
  const blocked = (x: number, y: number) => sc.blocked.some((r) => x > r.x - 20 && x < r.x + r.w + 20 && y > r.y - 10 && y < r.y + r.h + 10);
  const xmin = sc.bounds.x0 + 70;
  const xmax = sc.bounds.x1 - 70;

  settleFauna(tl, cfg.list, tr, blocked); // v18
  for (const d of cfg.list) {
    const out: CState[] = [];
    let offX = 0, offY = 0, mode: CState["mode"] = "idle", cool = 0;
    let tx = 0, ty = 0, t0 = 0, fx = 0, fy = 0, away: 1 | -1 = 1, goneF = 0;
    let cx = d.x, cy = d.y, cdir = d.dir;
    const base = (f: number) => (d.range > 0 ? patrol(f, d.x - d.range / 2, d.x + d.range / 2, d.speed, d.pause, d.ph) : { x: d.x, dir: d.dir, moving: false });
    for (let f = 0; f < N; f++) {
      const b = base(f);
      let s: CState = { x: cx, y: cy, dir: cdir, moving: false, mode, alt: 0, hop: 0 };
      const near = (rad: number) => {
        let best: { a: A; dd: number } | null = null;
        for (const t of tr) {
          const a = t[f];
          if (!a.vis) continue;
          const dd = Math.hypot(a.x - cx, (a.y - cy) * 2.4);
          const eff = rad * (a.mv ? 1 : a.sit ? 0.9 : 1.3);
          if (dd < eff && (!best || dd < best.dd)) best = { a, dd };
        }
        return best;
      };
      if (mode === "idle") {
        cx = b.x + offX; cy = d.y + offY; cdir = b.dir;
        s = { x: cx, y: cy, dir: cdir, moving: b.moving, mode, alt: 0, hop: 0 };
        cool = Math.max(0, cool - 1);
        const th = react && cool === 0 ? near(d.R) : null;
        if (th) {
          const dxs = cx - th.a.x;
          away = (Math.abs(dxs) < 6 ? (th.a.id.length % 2 ? 1 : -1) : sgn(dxs)) as 1 | -1;
          events.push({ critter: d.id, label: d.label, who: th.a.id, f, kind: d.fly ? "fly" : "flee" });
          if (d.fly) { mode = "fly"; t0 = f; fx = cx; fy = cy; }
          else {
            let ex = cx + away * d.D;
            if (ex < xmin || ex > xmax || blocked(ex, cy)) { away = (-away) as 1 | -1; ex = cx + away * d.D; }
            ex = Math.max(xmin, Math.min(xmax, ex));
            let ey = cy + (cy > th.a.y ? 1 : -1) * d.D * 0.1;
            ey = Math.max(d.y - 60, Math.min(d.y + 60, 1050, ey));
            if (blocked(ex, ey)) ey = cy;
            tx = ex; ty = ey; mode = "flee";
          }
        }
      }
      if (mode === "flee") {
        const dx = tx - cx;
        const step = Math.min(Math.abs(dx), d.v);
        cx += sgn(dx) * step;
        cy += (ty - cy) * Math.min(1, step / Math.max(20, Math.abs(dx)));
        cdir = sgn(dx) as 1 | -1;
        s = { x: cx, y: cy, dir: cdir, moving: true, mode, alt: 0, hop: Math.abs(Math.sin(f * 0.6)) * 9 };
        if (Math.abs(tx - cx) < 1.5) { mode = "idle"; offX = cx - b.x; offY = cy - d.y; cool = 26; }
      } else if (mode === "fly") {
        const t = f - t0;
        cx = fx + away * (1.4 * t + 0.03 * t * t);
        const alt = 2.4 * t + 0.05 * t * t;
        cdir = away;
        s = { x: cx, y: fy, dir: away, moving: true, mode, alt, hop: 0 };
        if (alt > 760 || cx < -100 || cx > 2020) { mode = "gone"; goneF = f; }
      } else if (mode === "gone") {
        s = { x: cx, y: cy, dir: cdir, moving: false, mode, alt: 900, hop: 0 };
        let busy = false;
        for (const t of tr) { const a = t[f]; if (a.vis && Math.hypot(a.x - d.x, (a.y - d.y) * 2.4) < d.R * 1.5) busy = true; }
        if (f - goneF > 260 && !busy) { mode = "land"; t0 = f; }
      }
      if (mode === "land") {
        const u = Math.min(1, (f - t0) / 54);
        const e = 1 - (1 - u) * (1 - u);
        const sx = d.x + 230 * -away;
        cx = sx + (d.x - sx) * e;
        cy = d.y;
        cdir = d.x - sx < 0 ? -1 : 1;
        s = { x: cx, y: cy, dir: cdir, moving: u < 1, mode, alt: (1 - e) * 520, hop: 0 };
        if (u >= 1) { mode = "idle"; offX = d.x - b.x; offY = 0; cool = 60; cx = d.x; cy = d.y; }
      }
      out.push(s);
    }
    sts.push(out);
  }

  // মানুষের প্রতিক্রিয়া: কুকুর/গরু/ছাগল/মুরগি/হাঁস তাড়াতে "হুশ!" ভঙ্গি (পাখি বা বিড়াল নিজেই পালায়)
  if (react) {
    const ex = tl.extras;
    const done = new Set<string>();
    for (const e of events) {
      const d = cfg.list.find((q) => q.id === e.critter)!;
      if (d.fly || d.id === "cat") continue;
      const k = e.who + ":" + (e.f >> 6);
      if (done.has(k)) continue;
      const a = tr[tl.cast.findIndex((c) => c.id === e.who)]?.[e.f];
      if (!a || a.sit) continue;
      if (ex.acts.some((q) => q.who === e.who && e.f - 10 < q.f1 && e.f + ACT_DUR.shoo > q.f0)) continue;
      done.add(k);
      ex.acts.push({ who: e.who, kind: "shoo", f0: e.f + 2, f1: e.f + 2 + ACT_DUR.shoo });
    }
  }
  // ───────── v9: বিরল আচরণ (~৫–৩০% ভিডিওতে একবার): গরু গোবর ছাড়ে, কুকুর পাখি দেখে ঘেউ-ঘেউ করে / শোঁকে / পা তুলে প্রস্রাব করে ─────────
  const piles: CritterSim["piles"] = [];
  const rare: CritterSim["rare"] = [];
  if (react) {
    const rr = rng(tl.seed * 104729 + 3);
    const idleSpan = (st: CState[], len: number, from: number, to: number, pick: number) => {
      const cands: number[] = [];
      for (let f = from; f < Math.min(to, st.length - len); f += 12) {
        let ok = true;
        for (let q = 0; q < len; q += 8) { const z = st[f + q]; if (z.mode !== "idle" || z.moving || z.act) { ok = false; break; } }
        if (ok) cands.push(f);
      }
      return cands.length ? cands[Math.floor(pick * cands.length) % cands.length] : -1;
    };
    const setAct = (st: CState[], f0: number, len: number, act: string) => { for (let q = 0; q <= len; q++) { st[f0 + q].act = act; st[f0 + q].actU = q / len; } };
    cfg.list.forEach((d, i) => {
      const st = sts[i];
      if (d.kind === "cow" && rr.chance(0.35)) {
        const f0 = idleSpan(st, 120, 40, N, rr.next());
        if (f0 >= 0) { setAct(st, f0 + 6, 100, "dung"); piles.push({ x: st[f0].x - st[f0].dir * 165 * 0.62, y: st[f0].y + 2, f: f0 + 6 + 52, s: 0.9 + rr.next() * 0.3 }); rare.push({ critter: d.id, kind: "dung", f: f0 }); }
      }
      if (d.kind === "dog" && rr.chance(0.3)) {
        const f0 = idleSpan(st, 100, 40, N, rr.next());
        if (f0 >= 0) { setAct(st, f0 + 4, 90, "pee"); rare.push({ critter: d.id, kind: "pee", f: f0 }); }
      }
    });
    // কুকুর: কাছে কোনো পাখি উড়ে গেলে (বা কাক-শালিক দেখলে) ঘেউ-ঘেউ
    const dogs = cfg.list.map((d, i) => ({ d, i })).filter((q) => q.d.kind === "dog");
    for (const e of events) {
      if (e.kind !== "fly" || !dogs.length || !rr.chance(0.45)) continue;
      for (const { d, i } of dogs) {
        const st = sts[i], z = st[Math.min(e.f + 6, st.length - 1)];
        if (z.mode !== "idle" || z.act) continue;
        let free = true;
        for (let q = 0; q < 70; q += 10) if (!st[Math.min(e.f + 6 + q, st.length - 1)] || st[Math.min(e.f + 6 + q, st.length - 1)].moving || st[Math.min(e.f + 6 + q, st.length - 1)].mode !== "idle") free = false;
        if (!free) continue;
        setAct(st, e.f + 6, Math.min(70, st.length - 1 - (e.f + 6)), "bark");
        rare.push({ critter: d.id, kind: "bark", f: e.f });
        break;
      }
    }
    // কুকুর আপনা-আপনি কখনো পাখি/কাক চোখে পড়লে (পাখি উড়ে না গেলেও) — ক্ষীণ সম্ভাবনা
    const birds = cfg.list.filter((q) => q.kind === "bird");
    if (birds.length && dogs.length && !rare.some((q) => q.kind === "bark") && rr.chance(0.25)) {
      const { i } = dogs[0];
      const f0 = idleSpan(sts[i], 80, 60, N, rr.next());
      if (f0 >= 0) { setAct(sts[i], f0, 70, "bark"); rare.push({ critter: dogs[0].d.id, kind: "bark", f: f0 }); }
    }
  }
  return { defs: cfg.list, st: sts, events, strip: new Set(react ? cfg.strip : []), piles, rare };
}

/** সবচেয়ে কাছে আসা দূরত্ব (px, গভীরতা-ওজনসহ) – পশু-পাখি আর কোনো মানুষের মধ্যে */
export function minClearance(tl: Timeline, react: boolean): { d: number; critter: string; who: string; f: number } {
  const sim = critterSim(tl, react);
  const best = { d: 9999, critter: "-", who: "-", f: 0 };
  if (!sim) return best;
  sim.defs.forEach((def, i) => {
    for (let f = 0; f < sim.st[i].length; f += 2) {
      const s = sim.st[i][f];
      if (s.mode === "gone" || s.alt > 60) continue;
      for (const c of tl.cast) {
        const g = geo(tl, c.id, f);
        if (!g.visible || f < tl.init[c.id].appear) continue;
        const dd = Math.hypot(g.x - s.x, (g.ry - s.y) * 2.4);
        if (dd < best.d) { best.d = dd; best.critter = def.label; best.who = c.id; best.f = f; }
      }
    }
  });
  return best;
}

// ───────── উড়ন্ত পাখির ছবি ─────────
const FlyBird: React.FC<{ s: CState; f: number; fly: Fly; ph: number }> = ({ s, f, fly, ph }) => {
  const flap = Math.sin(f * 0.95 + ph) * 46;
  const sc = fly.k * (fly.kind === "crow" ? 1.35 : 1) * (0.9 + (s.y - 900) / 1200);
  const sh = Math.max(0, 1 - s.alt / 380);
  return (
    <g>
      {sh > 0.05 && <ellipse cx={s.x} cy={s.y + 2} rx={16 * sc * sh} ry={4 * sc * sh} fill="#14182e" opacity={0.3 * sh} />}
      <g transform={`translate(${s.x},${s.y - 14 * sc - s.alt}) scale(${s.dir * sc},${sc})`} stroke="#2b1d33" strokeWidth={1.6} strokeLinejoin="round">
        <path d={`M -4,-2 Q -26,-26 ${-14 - flap * 0.2},${-30 - flap * 0.3} Q -8,-14 2,-6 Z`} fill={fly.color} transform={`rotate(${flap * 0.5} 0 -4)`} opacity={0.95} />
        <ellipse cx={0} cy={0} rx={15} ry={7.5} fill={fly.color} />
        <path d="M -12,0 L -26,3 L -22,-4 Z" fill={fly.color} />
        <circle cx={14} cy={-3} r={5.4} fill={fly.color} />
        <path d="M 18,-3 L 25,-1 L 18,0 Z" fill="#e0a23a" />
        <circle cx={15.5} cy={-4} r={1} fill="#fff" stroke="none" />
        <path d={`M 2,-2 Q 24,-26 ${14 - flap * 0.2},${-30 + flap * 0.3} Q 6,-14 -4,-6 Z`} fill={fly.color} transform={`rotate(${-flap * 0.5} 0 -4)`} opacity={0.95} />
      </g>
    </g>
  );
};

/** ফ্রেম f-এ দৃশ্যের পশু-পাখি: depth-sorted আইটেম */
export function critterItems(tl: Timeline, f: number): { key: string; y: number; node: React.ReactNode }[] {
  if (!ENGINE.v8) return [];
  const sim = critterSim(tl);
  if (!sim) return [];
  const out: { key: string; y: number; node: React.ReactNode }[] = [];
  sim.defs.forEach((d, i) => {
    const s = sim.st[i][Math.min(f, sim.st[i].length - 1)];
    if (s.mode === "gone") return;
    if (d.fly && (s.mode === "fly" || (s.mode === "land" && s.alt > 6))) out.push({ key: "cr-" + d.id, y: s.y + 400, node: <FlyBird s={s} f={f} fly={d.fly} ph={d.ph} /> });
    else {
      // v17 · SMALL-FAUNA-SHY: কুকুর/মুরগি/হাঁস/বিড়াল চরিত্রের সামনে-কাছে (≤১৭০px) এলে ধীরে পাশে সরে দাঁড়ায় — মুখ/শরীর/পা ঢাকে না
      let sx = 0;
      if (!d.fly && !/^(cow|goat|kid|calf)/.test(String(d.kind))) {
        const R = 165, xs: number[] = [];
        for (const c of tl.cast) { const g = geo(tl, c.id, f); if (g.visible && s.y >= g.y - 30) xs.push(g.x); }
        const minD = xs.reduce((m, x) => Math.min(m, Math.abs(s.x - x)), 1e9);
        if (minD < R) {
          // সবচেয়ে কাছের "ফাঁকা" x — একজনকে এড়াতে গিয়ে আরেকজনের সামনে নয়
          const cand = xs.flatMap((x) => [x - R, x + R]).filter((c) => xs.every((x) => Math.abs(c - x) >= R * 0.92)).sort((p, q) => Math.abs(p - s.x) - Math.abs(q - s.x))[0];
          if (cand !== undefined) sx = (cand - s.x) * Math.max(0, Math.min(1, (R - minD) / 60));
        }
      }
      out.push({ key: "cr-" + d.id, y: s.y, node: <g transform={sx ? `translate(${sx.toFixed(1)},0)` : undefined}>{d.draw(s, f)}</g> });
    }
  });
  for (let pi = 0; pi < sim.piles.length; pi++) {
    const p = sim.piles[pi];
    if (f < p.f) continue;
    out.push({ key: "dung" + pi, y: p.y - 1, node: <DungPile x={p.x} y={p.y} s={p.s} f={f} t={f - p.f} /> });
  }
  return out;
}

const DungPile: React.FC<{ x: number; y: number; s: number; f: number; t: number }> = ({ x, y, s, f, t }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={26} ry={6} fill="#14182e" opacity={0.25} />
    <path d="M -22,0 Q -24,-10 -10,-12 Q -6,-24 6,-18 Q 20,-20 22,-6 Q 26,0 18,2 Z" fill="#5a3f22" stroke="#2f2010" strokeWidth={1.6} strokeLinejoin="round" />
    <path d="M -12,-6 q 8,-6 16,-2 M -2,-14 q 8,0 12,4" stroke="#7a5a34" strokeWidth={1.6} fill="none" opacity={0.7} />
    {t < 60 && [0, 1, 2].map((i) => <path key={i} d={`M ${-6 + i * 6},-18 q ${Math.sin(f / 5 + i) * 4},-12 0,-24`} stroke="#d8d8c8" strokeWidth={2} fill="none" opacity={0.35 * (1 - t / 60)} />)}
    {[0, 1].map((i) => <circle key={"fl" + i} cx={Math.cos(f / 3 + i * 3) * 22} cy={-24 + Math.sin(f / 2.2 + i * 2) * 8} r={1.8} fill="#222" />)}
  </g>
);

