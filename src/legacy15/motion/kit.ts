import type { Emotion, Hand } from "../types";
import type { ActPose } from "../extras";

// ════════════════════════════════════════════════════════════════════════════════════════
//  v14 · MOTION KIT — পোজ-টু-পোজ কি-ফ্রেম + চক্র (cycle) ভাষা, আর ১২ নীতির স্বয়ংক্রিয় প্রয়োগ
//
//  লেখার নিয়ম (সব হাত/পা "সামনে-আপেক্ষিক": x + = মুখ যেদিকে ফেরানো সেদিকে)
//    D = প্রধান হাত [x, y]   (y: − ওপরে, + নিচে; কাঁধ থেকে; স্বাভাবিক ঝোলা ≈ [4,122])
//    O = অন্য হাত            FL/FR = পা [সামনে, গভীরতা, ওঠা(১ = ২০px)]
//    lean/tilt = সামনে +      dP = কোমর নামা (+ = বসা)   dy = শূন্যে ওঠা   dx = সরণ
//    nod = মাথা নিচু +        spin = পুরো শরীর ঘোরা (ডিগ্রি)   sx/sy = স্কোয়াশ   wd = হাত দুটোর ফাঁক
//    tr = হাতের জিনিসের (টুলের) কোণ
//  `kf` = কি-পোজ (pose-to-pose), `cy` = চক্র (straight-ahead), `hold` = ভঙ্গি ধরে রাখা।
//  ক্লিপ-ফাংশন কোনো ফ্রেমে কী কী চ্যানেল দেয় সেটাই "আমি এই অঙ্গ নিয়ন্ত্রণ করছি" — বাকি অঙ্গ স্বাভাবিক থাকে।
// ════════════════════════════════════════════════════════════════════════════════════════

export type Ease = "lin" | "io" | "in" | "out" | "back" | "snap" | "hold" | "bounce";
export interface PoseIn {
  lean?: number; dP?: number; dy?: number; dx?: number; tilt?: number; nod?: number; spin?: number;
  sx?: number; sy?: number; shake?: number; wd?: number; tr?: number;
  D?: [number, number]; O?: [number, number]; FL?: [number, number, number?]; FR?: [number, number, number?];
}
export type Key = [number, PoseIn, Ease?];
export interface Ctx { u: number; t: number; dur: number; fs: 1 | -1; dom: Hand; f: number; st: number; mv: number }
export type Fn = (c: Ctx) => PoseIn;

export type Flat = Partial<Record<Ch, number>>;
type Ch = "lean" | "dP" | "dy" | "dx" | "tilt" | "nod" | "spin" | "sx" | "sy" | "shake" | "wd" | "tr"
  | "Dx" | "Dy" | "Ox" | "Oy" | "FLx" | "FLy" | "FLl" | "FRx" | "FRy" | "FRl";
const NEU: Record<Ch, number> = {
  lean: 0, dP: 0, dy: 0, dx: 0, tilt: 0, nod: 0, spin: 0, sx: 1, sy: 1, shake: 0, wd: 16, tr: 0,
  Dx: 4, Dy: 122, Ox: 4, Oy: 122, FLx: 0, FLy: 0, FLl: 0, FRx: 0, FRy: 0, FRl: 0,
};
const CHS = Object.keys(NEU) as Ch[];

export function flat(p: PoseIn): Flat {
  const o: Flat = {};
  for (const k of ["lean", "dP", "dy", "dx", "tilt", "nod", "spin", "sx", "sy", "shake", "wd", "tr"] as const) if (p[k] !== undefined) o[k] = p[k];
  if (p.D) { o.Dx = p.D[0]; o.Dy = p.D[1]; }
  if (p.O) { o.Ox = p.O[0]; o.Oy = p.O[1]; }
  if (p.FL) { o.FLx = p.FL[0]; o.FLy = p.FL[1]; o.FLl = p.FL[2] ?? 0; }
  if (p.FR) { o.FRx = p.FR[0]; o.FRy = p.FR[1]; o.FRl = p.FR[2] ?? 0; }
  return o;
}

// ───────── easing ─────────
const sm = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
export const EASE: Record<Ease, (x: number) => number> = {
  lin: (x) => x, io: sm, in: (x) => x * x, out: (x) => 1 - (1 - x) * (1 - x),
  back: (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  snap: (x) => 1 - Math.pow(1 - x, 4), hold: (x) => (x >= 1 ? 1 : 0),
  bounce: (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) { x -= 1.5 / d; return n * x * x + 0.75; } if (x < 2.5 / d) { x -= 2.25 / d; return n * x * x + 0.9375; } x -= 2.625 / d; return n * x * x + 0.984375; },
};

/** কি-পোজ → ফ্রেম. প্রতিটি চ্যানেলের আলাদা কি-ফ্রেম; শুরু ও শেষে স্বাভাবিক ভঙ্গি (নিউট্রাল) ধরা হয়। */
export const kf = (keys: Key[], e0: Ease = "io"): Fn => {
  const ks = keys.map(([t, p, e]) => ({ t, p: flat(p), e: e ?? e0 })).sort((a, b) => a.t - b.t);
  const chans = new Set<Ch>();
  ks.forEach((k) => (Object.keys(k.p) as Ch[]).forEach((c) => chans.add(c)));
  const tracks = new Map<Ch, { t: number; v: number; e: Ease }[]>();
  chans.forEach((ch) => {
    const tr = ks.filter((k) => k.p[ch] !== undefined).map((k) => ({ t: k.t, v: k.p[ch]!, e: k.e }));
    if (tr[0].t > 0.001) tr.unshift({ t: 0, v: NEU[ch], e: "io" });
    if (tr[tr.length - 1].t < 0.999) tr.push({ t: 1, v: NEU[ch], e: "io" });
    tracks.set(ch, tr);
  });
  return (c) => {
    const o: Flat = {};
    tracks.forEach((tr, ch) => {
      let i = 0;
      while (i < tr.length - 2 && c.u > tr[i + 1].t) i++;
      const a = tr[i], b = tr[i + 1];
      const x = b.t === a.t ? 1 : Math.max(0, Math.min(1, (c.u - a.t) / (b.t - a.t)));
      o[ch] = a.v + (b.v - a.v) * EASE[b.e](x);
    });
    return unflat(o);
  };
};
/** Flat → PoseIn (কি-ফ্রেম/চক্রের ফল একই আকারে ফেরত দিতে) */
export function unflat(o: Flat): PoseIn {
  const p: PoseIn = {};
  for (const k of ["lean", "dP", "dy", "dx", "tilt", "nod", "spin", "sx", "sy", "shake", "wd", "tr"] as const) if (o[k] !== undefined) p[k] = o[k];
  if (o.Dx !== undefined || o.Dy !== undefined) p.D = [o.Dx ?? NEU.Dx, o.Dy ?? NEU.Dy];
  if (o.Ox !== undefined || o.Oy !== undefined) p.O = [o.Ox ?? NEU.Ox, o.Oy ?? NEU.Oy];
  if (o.FLx !== undefined || o.FLy !== undefined || o.FLl !== undefined) p.FL = [o.FLx ?? 0, o.FLy ?? 0, o.FLl ?? 0];
  if (o.FRx !== undefined || o.FRy !== undefined || o.FRl !== undefined) p.FR = [o.FRx ?? 0, o.FRy ?? 0, o.FRl ?? 0];
  return p;
}

/** ভঙ্গি ধরে রাখা: ঢোকা → ধরা (শ্বাসের হালকা দোল সহ) → বেরোনো */
export const hold = (p: PoseIn, breathe: PoseIn = { lean: 0.6, nod: 0.5 }, inT = 0.24): Fn => {
  const base = kf([[inT, p, "back"], [1 - inT, p, "io"]]);
  return (c) => {
    const o = base(c);
    const br = Math.sin(c.t / 11) * (c.u > inT && c.u < 1 - inT ? 1 : 0);
    for (const k of ["lean", "nod", "dP", "tilt", "dy"] as const) if (breathe[k] !== undefined) o[k] = (o[k] ?? 0) + breathe[k]! * br;
    return o;
  };
};
/** সমান ফাঁকে পোজের তালিকা (pose-to-pose) */
export const pp = (poses: PoseIn[], e: Ease = "back"): Fn => kf(poses.map((p, i) => [(i + 1) / (poses.length + 1), p, e] as Key));
/** পোজের তালিকা n-বার পুনরাবৃত্তি */
export const rep = (n: number, poses: PoseIn[], e: Ease = "io"): Fn => {
  const ks: Key[] = [];
  const m = poses.length * n;
  for (let i = 0; i < m; i++) ks.push([(i + 0.7) / (m + 0.4), poses[i % poses.length], e]);
  return kf(ks);
};

// ───────── চক্র ─────────
export type Wave = number | [number, number, number?, ("s" | "a" | "p" | "c")?];
const wv = (w: Wave, x: number): number => {
  if (typeof w === "number") return w;
  const [b, a, ph = 0, m = "s"] = w;
  const s = Math.sin(2 * Math.PI * (x + ph));
  const v = m === "s" ? s : m === "a" ? Math.abs(s) : m === "c" ? Math.cos(2 * Math.PI * (x + ph)) : Math.pow(Math.max(0, s), 2);
  return b + a * v;
};
export interface CySpec {
  lean?: Wave; dP?: Wave; dy?: Wave; dx?: Wave; tilt?: Wave; nod?: Wave; spin?: Wave; sx?: Wave; sy?: Wave; shake?: Wave; wd?: Wave; tr?: Wave;
  D?: [Wave, Wave]; O?: [Wave, Wave]; FL?: [Wave, Wave, Wave]; FR?: [Wave, Wave, Wave];
}
/** চক্র: প্রতিটি চ্যানেল [মূল, বিস্তার, ফেজ, আকার] — `per` ফ্রেমে এক চক্র; sync=true হলে হাঁটার ধাপের সাথে (২ ধাপ = ১ চক্র) */
export const cy = (per: number, s: CySpec, sync = false): Fn => (c) => {
  const x = sync ? c.st / 2 : c.t / per;
  const o: PoseIn = {};
  for (const k of ["lean", "dP", "dy", "dx", "tilt", "nod", "spin", "sx", "sy", "shake", "wd", "tr"] as const) if (s[k] !== undefined) o[k] = wv(s[k]!, x);
  if (s.D) o.D = [wv(s.D[0], x), wv(s.D[1], x)];
  if (s.O) o.O = [wv(s.O[0], x), wv(s.O[1], x)];
  if (s.FL) o.FL = [wv(s.FL[0], x), wv(s.FL[1], x), wv(s.FL[2], x)];
  if (s.FR) o.FR = [wv(s.FR[0], x), wv(s.FR[1], x), wv(s.FR[2], x)];
  return o;
};
/** দুটি ক্লিপ-অংশ পরপর (ভাগ = [শেষ-u, ফাংশন]) */
export const seq = (parts: [number, Fn][]): Fn => (c) => {
  let a = 0;
  for (const [b, fn] of parts) {
    if (c.u <= b || b >= 1) {
      const span = Math.max(0.001, b - a);
      return fn({ ...c, u: Math.max(0, Math.min(1, (c.u - a) / span)), t: c.t - a * c.dur, dur: span * c.dur });
    }
    a = b;
  }
  return {};
};
/** দুটি ফাংশন মিলিয়ে (পরেরটি আগেরটির ওপর চ্যানেল-ওভাররাইড) */
export const over = (...fns: Fn[]): Fn => (c) => {
  const o: Flat = {};
  for (const fn of fns) Object.assign(o, flat(fn(c)));
  return unflat(o);
};

// ───────── রেজিস্ট্রি ─────────
export type ToolKind = string;
export interface ToolSpec { k: ToolKind; h: "D" | "O" | "both" | "feet" | "head"; a?: number; s?: number; ox?: number; oy?: number; z?: "back" | "front" }
export type FxKind = string;
export interface FxSpec { k: FxKind; at: "head" | "hand" | "feet" | "body" | "above"; n?: number }
export interface ClipDef {
  id: string; bn: string; en: string; cat: string; dur: number; fn: Fn;
  tool?: ToolSpec; fx?: FxSpec[]; emo?: Emotion; ex?: number;
  /** হাঁটার ওপর বসানো ভঙ্গি-স্তর (পা হাঁটা-ইঞ্জিনেরই) */
  walk?: boolean;
  /** ল্যাবে কোথায় দেখানো হবে: pitch yard ghat room flat street tea */
  at?: string;
  /** মনে রাখার নোট (রেফারেন্সের ধারণা) */
  ref?: string;
}
export const CLIPS: Record<string, ClipDef> = {};
export const CLIP_LIST: ClipDef[] = [];
export const CATS: Record<string, { bn: string; en: string; icon: string }> = {};
export function cat(id: string, bn: string, en: string, icon: string) { CATS[id] = { bn, en, icon }; }

type Opt = Partial<Pick<ClipDef, "tool" | "fx" | "emo" | "ex" | "walk" | "at" | "ref">>;
export function def(cat: string, id: string, bn: string, en: string, dur: number, fn: Fn, o: Opt = {}) {
  if (CLIPS[id]) throw new Error("duplicate clip id " + id);
  const d: ClipDef = { id, bn, en, cat, dur, fn, ...o };
  CLIPS[id] = d;
  CLIP_LIST.push(d);
}
export const isClip = (k: string) => k in CLIPS;
export const clipDur = (k: string): number => CLIPS[k]?.dur ?? 60;

// ───────── ১২ নীতির স্বয়ংক্রিয় প্রয়োগ ─────────
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const env = (u: number, a: number, b: number) => (u < a ? u / a : u > 1 - b ? (1 - u) / b : 1);
const full = (p: Flat): Record<Ch, number> => { const o = { ...NEU } as Record<Ch, number>; for (const k of CHS) if (p[k] !== undefined) o[k] = p[k]!; return o; };
const noise = (f: number, k: number) => Math.sin(f * 0.37 + k * 5.1) * 0.6 + Math.sin(f * 0.91 + k * 2.3) * 0.4;

export interface ClipEnv { st: number; mv: number }
export interface ClipOut extends ActPose { nod: number; sq: { sx: number; sy: number }; spin: number; feet: { L?: { x: number; y: number; lift: number }; R?: { x: number; y: number; lift: number } }; tr: number; emo?: Emotion; ctrl: { D: boolean; O: boolean } }

export function clipPose(kind: string, u: number, dom: Hand, fs: 1 | -1, f: number, e: ClipEnv): ClipOut {
  const d = CLIPS[kind];
  const zero: ClipOut = { dy: 0, lean: 0, dP: 0, arms: {}, armW: 0, tilt: 0, shake: 0, nod: 0, sq: { sx: 1, sy: 1 }, spin: 0, feet: {}, tr: 0, ctrl: { D: false, O: false } };
  if (!d) return zero;
  const oth: Hand = dom === "R" ? "L" : "R";
  const S = (h: Hand) => (h === "R" ? 1 : -1);
  const mk = (uu: number): Ctx => ({ u: clamp(uu, 0, 1), t: clamp(uu, 0, 1) * d.dur, dur: d.dur, fs, dom, f, st: e.st, mv: e.mv });
  const raw = d.fn(mk(u));
  const fl = flat(raw);
  const ctrlD = fl.Dx !== undefined || fl.Dy !== undefined;
  const ctrlO = fl.Ox !== undefined || fl.Oy !== undefined;
  const ctrlFL = fl.FLx !== undefined || fl.FLy !== undefined || fl.FLl !== undefined;
  const ctrlFR = fl.FRx !== undefined || fl.FRy !== undefined || fl.FRl !== undefined;
  const P = full(fl);
  const dt = 0.035;
  const lag = full(flat(d.fn(mk(u - dt))));
  const nxt = full(flat(d.fn(mk(u + 0.02))));
  const prv = full(flat(d.fn(mk(u - 0.02))));
  const prv2 = full(flat(d.fn(mk(u - 0.05))));
  const w = d.walk ? clamp(e.mv, 0, 1) * Math.pow(Math.sin(Math.PI * clamp(u * 0.999 + 0.0005, 0, 1)), 0.25) : EASE.io(env(u, 0.13, 0.13));
  const ex = d.ex ?? 1.12;

  // ১ স্কোয়াশ-স্ট্রেচ (আয়তন ঠিক রেখে): শূন্যে ওঠার সময় লম্বা, নামার সময় চ্যাপ্টা, বসার চাপে হালকা চ্যাপ্টা
  const vy = (nxt.dy - prv.dy) * 25; // প্রতি u-র গতি ≈ px/ফ্রেম-ধরনের
  let autoSy = 1 + clamp(Math.abs(vy) / 140, 0, 0.1) - clamp(P.dP, 0, 90) * 0.0012;
  const landed = P.dy < 10 && (prv2.dy - P.dy) > 7;
  if (landed) autoSy -= clamp((prv2.dy - P.dy) / 120, 0, 0.14);
  autoSy = clamp(autoSy, 0.82, 1.12);

  // ২ অ্যান্টিসিপেশন: শুরুতে উল্টো-টান (শ্বাস নেওয়া/ওজন পেছনে) — ক্লিপ শুরুর প্রথম ১৩%
  const ant = u < 0.13 ? Math.sin((u / 0.13) * Math.PI) : 0;
  // ৩/৫ ফলো-থ্রু ও ওভারল্যাপ: মাথা শরীরের পেছনে টানে; হাত গতির দিকে সামান্য ছাড়িয়ে যায়
  const headDrag = -(P.lean - lag.lean) * 0.85 - (P.dy - lag.dy) * 0.0;
  const over = 0.32;
  const Dx = P.Dx + (P.Dx - lag.Dx) * over, Dy = P.Dy + (P.Dy - lag.Dy) * over;
  const Ox = P.Ox + (P.Ox - lag.Ox) * over, Oy = P.Oy + (P.Oy - lag.Oy) * over;
  // ৭ আর্ক: হাত পাশে ছুটলে মাঝপথে সামান্য ওপরে উঠে বাঁক নেয়
  const arcD = -clamp(Math.abs(P.Dx - lag.Dx) * 0.9, 0, 16);
  const arcO = -clamp(Math.abs(P.Ox - lag.Ox) * 0.9, 0, 16);
  // ৮ সেকেন্ডারি: সূক্ষ্ম অনিয়মিত দোল (straight-ahead জীবন্ত ভাব) + ক্লান্তি/আবেগ ছাড়াই শ্বাস
  const sec = noise(f, 1) * 0.9 * w;

  // ১০ অতিরঞ্জন
  const X = (v: number) => v * ex;
  const hands = (h: number, x: number, y: number, wd: number, who: Hand) => ({ x: fs * (NEU.Dx + (x - NEU.Dx) * ex) + S(who) * wd * (h ? 1 : 0), y: NEU.Dy + (y - NEU.Dy) * ex });
  const arms: Partial<Record<Hand, { x: number; y: number }>> = {};
  if (ctrlD) arms[dom] = hands(1, Dx, Dy + arcD, P.wd, dom);
  if (ctrlO) arms[oth] = hands(1, Ox, Oy + arcO, P.wd, oth);

  const sy = P.sy * autoSy;
  const sx = P.sx / Math.sqrt(autoSy); // ৯ সলিড ড্রয়িং: আয়তন ধ্রুব
  const feet: ClipOut["feet"] = {};
  if (ctrlFL) feet.L = { x: fs * P.FLx * w, y: P.FLy * w, lift: P.FLl * w };
  if (ctrlFR) feet.R = { x: fs * P.FRx * w, y: P.FRy * w, lift: P.FRl * w };
  return {
    dy: X(P.dy) * w, lean: fs * (X(P.lean) * w - 2.5 * ant), dP: X(P.dP) * w + 4 * ant, tilt: fs * ((X(P.tilt) + headDrag) * w + sec), shake: P.shake * w,
    arms, armW: ctrlD || ctrlO ? w : 0, dx: fs * P.dx * w, rot: 0, nod: (X(P.nod) - 3 * ant) * w, sq: { sx: 1 + (sx - 1) * w, sy: 1 + (sy - 1) * w }, spin: fs * P.spin * w,
    feet, tr: P.tr, emo: d.emo, ctrl: { D: ctrlD, O: ctrlO },
  };
}
