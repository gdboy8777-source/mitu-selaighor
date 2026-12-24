import type { Hand, Pt } from "./types";
import { COMBAT, combatPose, isCombat } from "./combatPose";
import { clipPose, isClip, CLIPS, type ClipEnv } from "./motion/kit";
import "./motion";

// ═════════════════════════════════════════════════════════════════════════
//  v6 extras: শরীরের নতুন অ্যাকশন, ব্যাক-ভিউ/ফ্লিপ, ভাত-খাওয়া (থালার খাবার কমে), শুয়ে-থাকা
//  সব কিছুই (টাইমলাইন, ফ্রেম) এর খাঁটি ফাংশন – রেন্ডার ও ভ্যালিডেশন একই ফল পায়।
// ═════════════════════════════════════════════════════════════════════════

export type LegacyActKind =
  | "jump" | "run" | "slap" | "pickup" | "shoulder" | "carry" | "kolshi" | "cheer" | "bow"
  | "pour" | "pump" | "facepalm" | "stomp" | "tremble" | "dance" | "salute" | "hug" | "lie" | "situp" | "sneak" | "scare"
  // v8
  | "cook" | "wash" | "mirror" | "shoo"
  // v10 অ্যাকশন
  | "punch" | "kick" | "headhit" | "clubhit";
/** v14: পুরোনো ১৮+ অ্যাকশন + মোশন-লাইব্রেরির ৫০০+ ক্লিপ (আইডি স্ট্রিং) */
export type ActKind = LegacyActKind | (string & {});

export const ACT_LABEL: Record<LegacyActKind, string> = {
  jump: "লাফ", run: "দৌড়ের ভঙ্গি", slap: "থাপ্পড়", pickup: "মাটি থেকে তোলা", shoulder: "কাঁধে বোঝা", carry: "ভারী জিনিস বহন",
  kolshi: "কোমরে কলসি", cheer: "উল্লাস", bow: "মাথা নত", pour: "মগে পানি ঢালা (গোসল)", pump: "নলকূপ চাপা", facepalm: "কপালে হাত", stomp: "পা ঠোকা (রাগ)", tremble: "ভয়ে কাঁপা",
  dance: "নাচ", salute: "সালাম", hug: "জড়িয়ে ধরা", lie: "শুয়ে পড়া", situp: "উঠে বসা", sneak: "পা টিপে চলা", scare: "ভয় দেখানো (ভ্যাঁ!)", cook: "চুলায় রান্না (খুন্তি নাড়া)", wash: "বাসন ধোয়া", mirror: "আয়নায় নিজেকে দেখা", shoo: "পশু-পাখি তাড়ানো (হুশ!)",
  punch: "ঘুষি", kick: "লাথি", headhit: "মাথায় গাট্টা", clubhit: "লাঠি/বাঁশ দিয়ে বাড়ি",
};

/** v14: যেকোনো অ্যাকশনের নাম/সময় (পুরোনো বা নতুন ক্লিপ) */
export const actLabel = (k: string): string => (ACT_LABEL as Record<string, string>)[k] ?? CLIPS[k]?.bn ?? k;
export const actDur = (k: string): number => (ACT_DUR as Record<string, number>)[k] ?? CLIPS[k]?.dur ?? 60;
export const ACT_DUR: Record<LegacyActKind, number> = {
  jump: 26, run: 60, slap: 30, pickup: 58, shoulder: 70, carry: 70, kolshi: 80, cheer: 44, bow: 40, pour: 90, pump: 80, facepalm: 44,
  stomp: 36, tremble: 50, dance: 80, salute: 34, hug: 56, lie: 40, situp: 34, sneak: 70, scare: 34, cook: 150, wash: 140, mirror: 150, shoo: 34,
  punch: 36, kick: 74, headhit: 40, clubhit: 64,
};

/** যে অ্যাকশনে হাতে কিছু বহন হয় */
export const CARRY_OF: Partial<Record<LegacyActKind, CarryKind>> = { shoulder: "sack", carry: "box", kolshi: "kolshi", cook: "ladle", wash: "dish" };
export type CarryKind = "sack" | "box" | "kolshi" | "ladle" | "dish" | "stick";

export type Dish = "rice-fish" | "rice-meat" | "rice-dal" | "rice-veg" | "rice-egg" | "rice-hilsa";
export const DISH_LABEL: Record<Dish, string> = {
  "rice-fish": "ভাত-রুই মাছের ঝোল", "rice-meat": "ভাত-গরুর মাংস", "rice-dal": "ভাত-ডাল-ভর্তা", "rice-veg": "ভাত-সবজি", "rice-egg": "ভাত-ডিম ভুনা", "rice-hilsa": "ভাত-ইলিশ ভাপা",
};

export interface ActRec { who: string; kind: ActKind; f0: number; f1: number; to?: string }
export interface ViewRec { who: string; to: "front" | "back"; f0: number; f1: number }
export interface MealRec { who: string; hand: Hand; f0: number; f1: number; bites: number; at: Pt; dish: Dish }
export interface Extras { acts: ActRec[]; views: ViewRec[]; meals: MealRec[] }
export const emptyExtras = (): Extras => ({ acts: [], views: [], meals: [] });

export const BITE_FR = 70;
export const PLATE_RESIDUAL = 0.14;

// ───────── ব্যাক-ভিউ + ফ্লিপ ─────────
export interface ViewState { back: boolean; flipX: number }
export function viewAt(ex: Extras, who: string, f: number): ViewState {
  let back = false;
  let flipX = 1;
  for (const v of ex.views) {
    if (v.who !== who || f < v.f0) continue;
    if (f >= v.f1) {
      back = v.to === "back";
      flipX = 1;
    } else {
      const u = (f - v.f0) / Math.max(1, v.f1 - v.f0);
      back = u < 0.5 ? v.to === "front" : v.to === "back"; // আধা-পথে ঘুরে যায়
      flipX = Math.max(0.04, Math.abs(Math.cos(Math.PI * u)));
    }
  }
  return { back, flipX };
}

// ───────── খাবার: প্লেটে কতটা বাকি (০..১) ─────────
export const plateKey = (p: Pt) => `${Math.round(p.x / 6)}:${Math.round(p.y / 6)}`;
export function plateLevel(ex: Extras, key: string, f: number): { left: number; total: number; eaten: number } {
  let total = 0;
  let eaten = 0;
  for (const m of ex.meals) {
    if (plateKey(m.at) !== key) continue;
    total += m.bites;
    for (let k = 0; k < m.bites; k++) if (f > m.f0 + k * BITE_FR + BITE_FR * 0.55) eaten++;
  }
  // v10 নিয়ম (PLATE-RULE): "প্রায় শেষ" মানে থালায় তখনও সামান্য ভাত-তরকারির কণা থাকে (≥ PLATE_RESIDUAL), থালা নিজে কখনো উধাও হয় না।
  // শেষ কামড় পুরো থালা সাবাড় করে না – অবশিষ্ট ভাগ হাতে করে চেঁছে খাওয়া হলে আলাদা `clean` ধাপে শূন্য হয়।
  return { left: total ? Math.max(PLATE_RESIDUAL, 1 - (eaten / total) * (1 - PLATE_RESIDUAL)) : 1, total, eaten };
}

// ───────── শরীরের অ্যাকশন ─────────
export interface ActPose {
  dy: number; // শূন্যে ওঠা (পিক্সেল, + = ওপরে)
  lean: number; // সামনে (+) / পেছনে (−) ঝোঁক (face-অনুযায়ী)
  dP: number; // কোমর নামা (squat)
  arms: Partial<Record<Hand, Pt>>; // শোল্ডার-সাপেক্ষ হাতের অফসেট
  armW: number; // হাতের ওজন (০..১)
  tilt: number; // মাথা কাত
  shake: number; // কাঁপুনি
  carry?: CarryKind;
  fxMood?: string;
  /** v10 */
  dx?: number; // মাটিতে সরণ
  rot?: number; // শরীর ঘোরানো (পড়ে যাওয়া)
  swing?: number; // লাঠির কোণ
  kick?: Pt; // লাথির পায়ের অফসেট
  /** v14 মোশন-লাইব্রেরি: মাথা নোয়ানো, স্কোয়াশ, পুরো-শরীর ঘোরা, পা, জিনিসের কোণ, মুখের ভাব */
  nod?: number;
  sq?: { sx: number; sy: number };
  spin?: number;
  feet?: { L?: { x: number; y: number; lift: number }; R?: { x: number; y: number; lift: number } };
  tr?: number;
  emo?: import("./types").Emotion;
}

const env = (u: number, a: number, b: number) => (u < a ? u / a : u > 1 - b ? (1 - u) / b : 1);
const sm = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

/** `u` ০..১ = অ্যাকশনের অগ্রগতি, `dom` = প্রধান হাত, `fs` = মুখের দিক (±1), `f` = ফ্রেম */
export function actPose(kind: ActKind, u: number, dom: Hand, fs: 1 | -1, f: number, role: "actor" | "victim" = "actor", cenv: ClipEnv = { st: 0, mv: 0 }): ActPose {
  const base: ActPose = { dy: 0, lean: 0, dP: 0, arms: {}, armW: 0, tilt: 0, shake: 0 };
  if (isClip(kind)) return role === "victim" ? base : clipPose(kind, u, dom, fs, f, cenv);
  const S = (h: Hand) => (h === "R" ? 1 : -1);
  const other: Hand = dom === "R" ? "L" : "R";
  const w = sm(env(u, 0.18, 0.2));
  if (isCombat(kind) && kind !== "slap") return combatPose(kind, u, dom, fs, f, role);
  if (role === "victim") {
    if (kind === "slap") {
      const hit = Math.max(0, 1 - Math.abs(u - 0.5) * 6);
      const after = u > 0.5 ? Math.exp(-(u - 0.5) * 7) : 0;
      return { ...base, tilt: -fs * (26 * hit + 12 * after), shake: -fs * 14 * hit + Math.sin(f * 1.8) * 4 * after, lean: -fs * 10 * after };
    }
    if (kind === "scare") {
      const hit = Math.max(0, 1 - Math.abs(u - 0.45) * 5);
      return { ...base, dy: 20 * hit, lean: -fs * 14 * hit, shake: Math.sin(f * 2.2) * 4 * hit, armW: sm(hit), arms: { L: { x: -40, y: -40 }, R: { x: 40, y: -40 } }, tilt: -fs * 8 * hit };
    }
    return base;
  }
  switch (kind) {
    case "jump": {
      const crouch = u < 0.25 ? sm(u / 0.25) : u > 0.85 ? sm((1 - u) / 0.15) * 0.6 : 0;
      const air = u >= 0.25 && u <= 0.85 ? Math.sin(((u - 0.25) / 0.6) * Math.PI) : 0;
      return { ...base, dy: air * 92, dP: crouch * 26, lean: fs * (crouch * -3 + air * 3), armW: 1, arms: { L: { x: -46, y: air > 0.1 ? -52 : 70 }, R: { x: 46, y: air > 0.1 ? -52 : 70 } } };
    }
    case "run": {
      const ph = f / 3.2;
      return { ...base, lean: fs * 15, dy: Math.abs(Math.sin(ph)) * 7, dP: 8, armW: 1, arms: { L: { x: -14 + Math.sin(ph) * 40, y: 78 - Math.abs(Math.cos(ph)) * 30 }, R: { x: 14 - Math.sin(ph) * 40, y: 78 - Math.abs(Math.sin(ph)) * 30 } } };
    }
    case "slap": {
      const wind = sm(u / 0.4);
      const swing = sm((u - 0.4) / 0.15);
      const back = sm((u - 0.62) / 0.3);
      const hx = fs * (-34 + swing * 120) * (1 - back);
      const hy = -64 + swing * 74;
      return { ...base, lean: fs * (-8 * wind + 20 * swing * (1 - back)), armW: sm(Math.min(wind * 1.4, 1)) * (1 - back * 0.9), arms: { [dom]: { x: hx + S(dom) * 14, y: hy } }, tilt: fs * 4 * swing, fxMood: "angry" };
    }
    case "pickup": {
      const down = sm(u / 0.38);
      const up = sm((u - 0.62) / 0.34);
      const k = down * (1 - up);
      // v13: হাত নিয়ন্ত্রণ করে "reach" সিস্টেম (জিনিসের আসল জায়গায়); এখানে শুধু শরীর — আগে ঝুঁকে-বসে-ওঠে (anticipation: ওঠার আগে সামান্য উল্টো-দোলা)
      const wind = sm(u / 0.14) * (1 - sm(u / 0.3));
      return { ...base, dP: 128 * k - 4 * wind, lean: fs * 36 * k - fs * 3 * wind, armW: 0, arms: {}, tilt: fs * 6 * k };
    }
    case "shoulder":
      return { ...base, lean: -fs * 5 * w, armW: w, carry: "sack", arms: { [dom]: { x: S(dom) * 22, y: -66 }, [other]: { x: -S(other) * 4, y: 92 } } };
    case "carry":
      return { ...base, lean: -fs * 8 * w, dP: 6 * w, armW: w, carry: "box", arms: { L: { x: -34, y: 66 }, R: { x: 34, y: 66 } } };
    case "kolshi":
      return { ...base, armW: w, carry: "kolshi", arms: { L: { x: -52, y: 98 } } };
    case "cheer": {
      const b = Math.abs(Math.sin(f / 3.4));
      return { ...base, dy: b * 22, armW: w, arms: { L: { x: -52, y: -74 - b * 18 }, R: { x: 52, y: -74 - b * 18 } } };
    }
    case "bow":
      return { ...base, lean: fs * 26 * sm(env(u, 0.35, 0.35)), armW: w, arms: { L: { x: -22, y: 92 }, R: { x: 22, y: 92 } }, tilt: fs * 10 * w };
    case "pour": {
      // v15: বালতিতে মগ ডোবানো (সামনে-নিচে) → তুলে মাথার ওপরে → কাত করে ঢালা → নামানো
      const sg = (a: number, b: number) => sm((u - a) / (b - a));
      const k = sm(env(u, 0.06, 0.1));
      const upK = sg(0.2, 0.38), dipK = 1 - upK;
      const pourK = sg(0.38, 0.5) * (1 - sg(0.82, 0.94));
      return { ...base, armW: k, tilt: -fs * 12 * pourK + fs * 4 * dipK * k, lean: fs * 14 * dipK * k - fs * 6 * pourK, dP: 16 * dipK * k, arms: { [dom]: { x: fs * 52 * dipK + S(dom) * 10 * upK + Math.sin(f / 6) * 2 * pourK, y: 74 * dipK - 112 * upK } }, fxMood: "pour" };
    }
    case "pump": {
      const ph = f / 6;
      return { ...base, armW: w, lean: fs * 10 * w + Math.sin(ph) * 4, dP: 10 * Math.abs(Math.sin(ph)) * w, arms: { [dom]: { x: fs * 56, y: -10 + Math.sin(ph) * 56 }, [other]: { x: fs * 40, y: 30 + Math.sin(ph) * 30 } } };
    }
    case "facepalm":
      return { ...base, armW: w, lean: fs * 8 * w, tilt: fs * 12 * w, arms: { [dom]: { x: 4, y: -102 } } };
    case "stomp": {
      const st = Math.abs(Math.sin(f / 3.6));
      return { ...base, dy: st * 8, armW: w, arms: { L: { x: -46, y: 84 }, R: { x: 46, y: 84 } }, lean: fs * 6 * w, shake: Math.sin(f * 1.7) * 2.4 * w, fxMood: "angry" };
    }
    case "tremble":
      return { ...base, shake: Math.sin(f * 2.3) * 5 * w, armW: w, dP: 8 * w, arms: { L: { x: -14 + Math.sin(f * 2) * 3, y: 50 }, R: { x: 14 + Math.sin(f * 2.2) * 3, y: 50 } }, lean: -fs * 5 * w, fxMood: "fear" };
    case "dance": {
      const ph = f / 5;
      return { ...base, dy: Math.abs(Math.sin(ph)) * 14, lean: Math.sin(ph) * 7, armW: w, arms: { L: { x: -54, y: -40 + Math.sin(ph) * 36 }, R: { x: 54, y: -40 - Math.sin(ph) * 36 } }, tilt: Math.sin(ph) * 7 };
    }
    case "salute":
      return { ...base, armW: w, arms: { [dom]: { x: S(dom) * 22, y: -100 } } };
    case "hug":
      return { ...base, armW: w, lean: fs * 12 * w, arms: { L: { x: fs * 20, y: 18 }, R: { x: fs * 20, y: 18 } } };
    case "sneak":
      return { ...base, dP: 40 * w, lean: fs * 14 * w, armW: w * 0.8, arms: { L: { x: -34, y: 74 }, R: { x: 34, y: 74 } } };
    case "scare":
      return { ...base, lean: fs * 22 * sm(env(u, 0.3, 0.3)), dy: 8 * Math.sin(u * Math.PI), armW: w, arms: { L: { x: -52 + fs * 20, y: -30 }, R: { x: 52 + fs * 20, y: -30 } }, tilt: fs * 6, fxMood: "menacing" };
    case "cook": {
      // চুলার সামনে ঝুঁকে ডান হাতে খুন্তি নাড়ে (বৃত্তাকার), বাঁ হাত হাঁড়ির কিনারে, মাঝে মাঝে ঝোল দেখতে মাথা তোলে
      const ph = f / 7;
      const peek = Math.max(0, Math.sin(u * Math.PI * 3)) * 0.8;
      return { ...base, armW: w, lean: fs * (10 + 4 * Math.sin(ph * 0.5)) * w, dP: 6 * w, tilt: fs * (6 - 8 * peek) * w, carry: "ladle", arms: { R: { x: fs * 58 + Math.cos(ph) * 14, y: 56 + Math.sin(ph) * 8 }, L: { x: fs * 40, y: 78 } } };
    }
    case "wash": {
      // কলের সামনে মাথা নিচু, বাঁ হাতে থালা, ডান হাতে ঘষা (সামনে-পেছনে)
      const ph = f / 4.5;
      return { ...base, armW: w, lean: fs * 12 * w, dP: 4 * w, tilt: fs * 9 * w, shake: Math.sin(ph) * 0.9 * w, carry: "dish", arms: { L: { x: fs * 34, y: 62 }, R: { x: fs * 44 + Math.sin(ph) * 18, y: 62 + Math.cos(ph * 0.5) * 4 } } };
    }
    case "mirror": {
      // আয়নার সামনে: ঝুঁকে মুখ দেখা → চুল ঠিক করা → মাথা ডান-বাঁ → জামা মসৃণ → একটু পিছিয়ে পুরো নিজেকে দেখা
      const hair = sm((u - 0.14) / 0.12) * (1 - sm((u - 0.42) / 0.1));
      const smooth = sm((u - 0.62) / 0.1) * (1 - sm((u - 0.84) / 0.1));
      const turnH = sm((u - 0.42) / 0.1) * (1 - sm((u - 0.62) / 0.1));
      const back = sm((u - 0.84) / 0.1);
      const arms: Partial<Record<Hand, Pt>> = {};
      if (hair > 0.01) arms[dom] = { x: S(dom) * 6 + Math.sin(f / 5) * 5 * hair, y: -108 + Math.sin(f / 5) * 4 * hair };
      if (smooth > 0.01) arms[other] = { x: -S(other) * 4, y: 84 + Math.sin(f / 6) * 10 };
      if (turnH > 0.01) arms[dom] = { x: S(dom) * 14, y: -92 };
      return { ...base, armW: Math.max(hair, smooth, turnH), lean: fs * (12 * (1 - back) * w) - fs * 5 * back, tilt: Math.sin(u * Math.PI * 7) * 9 * turnH + fs * 4 * hair, dP: 0, arms, shake: 0 };
    }
    case "shoo": {
      // হাত নিচু থেকে সামনে ঝাড়ু-ঝাপটা: "হুশ! হুশ!"
      const k = sm(env(u, 0.2, 0.25));
      return { ...base, armW: k, lean: fs * 10 * k, tilt: fs * 6 * k, arms: { [dom]: { x: fs * 62 + Math.sin(f / 2.2) * 14, y: 40 + Math.cos(f / 2.2) * 12 } } };
    }
    default:
      return base;
  }
}

/** শুয়ে থাকার কোণ (ডিগ্রি) – `lie` থেকে পরের `situp` পর্যন্ত স্থির থাকে */
export function lieAngle(ex: Extras, who: string, f: number, fs: 1 | -1): number {
  let ang = 0;
  const list = ex.acts.filter((a) => a.who === who && (a.kind === "lie" || a.kind === "situp")).sort((a, b) => a.f0 - b.f0);
  for (const a of list) {
    if (f < a.f0) break;
    const k = sm((f - a.f0) / Math.max(1, a.f1 - a.f0));
    ang = a.kind === "lie" ? -fs * 88 * k + ang * (1 - k) : ang * (1 - k);
  }
  return ang;
}

/** বহন-করা জিনিস – অ্যাকশনের সময়সীমা ধরে দেখা যায় */
export function carryAt(ex: Extras, who: string, f: number): CarryKind | null {
  for (const a of ex.acts) {
    const c = (CARRY_OF as Record<string, CarryKind | undefined>)[a.kind];
    if (a.who === who && c && f >= a.f0 && f <= a.f1 + 4) return c;
  }
  return null;
}

export { COMBAT };
