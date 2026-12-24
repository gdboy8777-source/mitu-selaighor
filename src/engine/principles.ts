import type { Emotion } from "./types";
import type { Timeline } from "./timeline";
import { clamp, frand } from "./math";

// ════════════════════════════════════════════════════════════════════════════════════════
//  v13 · ANIMATION-DIRECTOR LAYER — অ্যানিমেশনের ১২ মূলনীতি (Disney, "The Illusion of Life")
//  প্রতিটি ফাংশন (টাইমলাইন, ফ্রেম) এর খাঁটি ফাংশন — রেন্ডার ও ভ্যালিডেশন একই ফল পায়।
//
//   1 Squash & Stretch   → sx/sy (হাঁটা, চমক, হাসি, বসা, থামা)
//   2 Anticipation       → কথার আগে শ্বাস-টানা, চলার আগে উল্টো-ঝোঁক, আবেগের আগে ছোট্ট উল্টো-টান
//   3 Staging            → camera.ts (পুশ-ইন, লিড-রুম, রিঅ্যাকশন শট)
//   4 Pose-to-pose       → আবেগের কি-পোজ + মাঝে স্প্রিং
//   5 Follow-through & Overlapping → থামার পর শরীর এগিয়ে ফেরে, মাথা শরীরের পেছনে থাকে
//   6 Slow-in / Slow-out → সব ট্রানজিশন স্প্রিং/ইজড; রৈখিক নয়
//   7 Arcs               → মাথা নোয়ানোর সময় সামান্য পাশে সরে
//   8 Secondary Action   → শ্বাস, দীর্ঘশ্বাস, ফোঁপানি, শ্রোতার মাথা-নাড়া
//   9 Timing             → hold, beat; আবেগে ধীর, ভয়ে/হাসিতে দ্রুত
//  10 Exaggeration       → আবেগ-ভিত্তিক শরীরী অভিনয়
//  11 Solid drawing      → ভলিউম-বজায়-রাখা স্কোয়াশ (sx = 1/√sy)
//  12 Appeal             → চোখ/ভুরু/পাতার সমন্বয় (CharacterView)
// ════════════════════════════════════════════════════════════════════════════════════════

export interface PrincipleOut {
  /** শরীরের ঝোঁক (পর্দা-x, + = ডানে) */
  lean: number;
  /** কোমর নামা (+ = নিচে) */
  dP: number;
  /** মাথা নত (+ = নিচে) */
  nodY: number;
  tilt: number;
  shake: number;
  sx: number;
  sy: number;
  /** দীর্ঘশ্বাস/ফোঁপানি — চোখে জল ফুটে ওঠে */
  sob: number;
  /** ভুরুর বাড়তি তোলা (− = ওপরে) */
  brow: number;
  /** দীর্ঘশ্বাস/আবেগ-পাতার ভারী ভাব (০..১) */
  heavy: number;
}

const ZERO: PrincipleOut = { lean: 0, dP: 0, nodY: 0, tilt: 0, shake: 0, sx: 1, sy: 0, sob: 0, brow: 0, heavy: 0 };

type Pose = { lean: number; dP: number; nod: number; tilt: number; trem: number; bounce: number; sob: number; sy: number; sigh: number };
const P0: Pose = { lean: 0, dP: 0, nod: 0, tilt: 0, trem: 0, bounce: 0, sob: 0, sy: 0, sigh: 0 };

/** আবেগ → কি-পোজ. lean: + = মুখের দিকে ঝোঁকা, − = পেছনে; nod: + = মাথা নিচে */
const POSE: Partial<Record<Emotion, Partial<Pose>>> = {
  sad: { lean: 8, dP: 10, nod: 16, tilt: 4, sigh: 1 },
  disappointed: { lean: 7, dP: 9, nod: 14, tilt: 3, sigh: 0.8 },
  crying: { lean: 10, dP: 12, nod: 18, tilt: 5, sob: 1, sigh: 1 },
  tired: { lean: 6, dP: 8, nod: 11, tilt: 3, sigh: 0.8 },
  sleepy: { lean: 7, dP: 9, nod: 15, tilt: 6 },
  bored: { lean: 3, dP: 5, nod: 6, tilt: 8 },
  pain: { lean: 11, dP: 11, nod: 11, trem: 0.9 },
  angry: { lean: 10, dP: -2, nod: 4, trem: 1.3 },
  "restrained-anger": { lean: 6, dP: -1, nod: 3, trem: 0.55 },
  grumpy: { lean: 5, dP: -1, nod: 4 },
  irritated: { lean: 5, tilt: 3, trem: 0.35 },
  menacing: { lean: 9, dP: -3, nod: 7 },
  devilish: { lean: 5, dP: -2, nod: 5, tilt: 3 },
  fear: { lean: -9, dP: 8, nod: -3, trem: 1.5, sy: 0.02 },
  nervous: { lean: -3, dP: 3, trem: 0.85, tilt: 3 },
  surprised: { lean: -7, dP: -6, nod: -9, sy: 0.05 },
  awe: { lean: -3, dP: -4, nod: -8, sy: 0.02 },
  joy: { dP: -4, bounce: 1, nod: -3, sy: 0.03 },
  excited: { dP: -4, bounce: 1.5, nod: -3, sy: 0.03 },
  laugh: { lean: -2, dP: -2, bounce: 0.9, nod: -2 },
  giggle: { lean: 2, dP: 1, bounce: 0.7, tilt: 4 },
  happy: { dP: -2, nod: -1.5 },
  love: { lean: 2, tilt: 8, nod: 2, dP: -1 },
  proud: { lean: -4, dP: -5, nod: -5 },
  embarrassed: { lean: 3, dP: 4, nod: 8, tilt: 8 },
  shy: { lean: 3, dP: 3, nod: 8, tilt: 7 },
  suspicious: { lean: -2, tilt: 5, nod: -1 },
  disbelief: { lean: -4, tilt: 4, nod: -3 },
  smug: { lean: -4, dP: -3, nod: -5, tilt: 4 },
  confused: { tilt: 8, nod: -2 },
  determined: { lean: 6, dP: -2, nod: 4 },
  relieved: { lean: -1, dP: 3, nod: 4, sigh: 1 },
  "forced-smile": { lean: 1, dP: 1, trem: 0.25 },
};

const STRONG = new Set<Emotion>(["angry", "joy", "surprised", "excited", "fear", "laugh", "crying", "menacing", "restrained-anger"]);

const sm = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};
const hump = (f: number, a: number, b: number) => (f <= a || f >= b ? 0 : Math.sin(((f - a) / (b - a)) * Math.PI));

/** আন্ডারড্যাম্প্ড স্প্রিং: আগে সামান্য উল্টো-টান (anticipation), তারপর লক্ষ্য ছাড়িয়ে (overshoot) থিতু */
export function spring(age: number): number {
  if (age < 0) return 0;
  if (age < 4) return -0.16 * Math.sin((age / 4) * Math.PI);
  const t = age - 4;
  return 1 - Math.exp(-t / 7) * Math.cos(t * 0.34);
}

export interface PrincipleIn {
  walking: boolean;
  speed01: number;
  phase01: number;
  sit: number;
  fs: 1 | -1;
  expressiveness: number;
  nodder: number;
}

function emotionPose(tl: Timeline, id: string, f: number): { pose: Pose; age: number } {
  const keys = tl.by[id].emos;
  let k = -1;
  for (let i = 0; i < keys.length; i++) if (keys[i].f <= f) k = i;
  if (k < 0) return { pose: P0, age: 999 };
  const cur = { ...P0, ...(POSE[keys[k].emo] ?? {}) };
  const prev = k > 0 ? { ...P0, ...(POSE[keys[k - 1].emo] ?? {}) } : P0;
  const age = f - keys[k].f;
  const r = spring(age);
  const o = { ...P0 };
  (Object.keys(P0) as (keyof Pose)[]).forEach((q) => (o[q] = prev[q] + (cur[q] - prev[q]) * r));
  const e2 = keys[k].emo2;
  if (e2 && POSE[e2]) {
    const m = keys[k].mix ?? 0.35;
    const p2 = { ...P0, ...POSE[e2] };
    (Object.keys(P0) as (keyof Pose)[]).forEach((q) => (o[q] = o[q] * (1 - m) + p2[q] * m * r));
  }
  return { pose: o, age };
}

function clauseTimes(text: string, start: number, end: number): number[] {
  const parts = text.split(/(?<=[,;।!?.])/).filter((x) => x.trim().length);
  const total = parts.reduce((n, p) => n + [...p].length, 0) || 1;
  const out: number[] = [];
  let acc = 0;
  for (const p of parts) {
    acc += [...p].length;
    out.push(start + Math.round(((end - start) * acc) / total));
  }
  return out;
}

export function principlesAt(tl: Timeline, id: string, f: number, c: PrincipleIn): PrincipleOut {
  const o: PrincipleOut = { ...ZERO };
  const fs = c.fs;
  const T = tl.by[id];
  const ex = clamp(c.expressiveness, 0.7, 1.45);
  const seatedK = 1 - c.sit;

  // 1) আবেগ → কি-পোজ (Exaggeration + Pose-to-pose + Anticipation/overshoot)
  const { pose, age } = emotionPose(tl, id, f);
  const moveK = c.walking ? 0.55 : 1;
  const AMP = 1.35; // অতিরঞ্জন: পর্দায় যেন স্পষ্ট পড়া যায়
  o.lean += fs * pose.lean * ex * moveK * AMP;
  o.dP += pose.dP * ex * seatedK * (c.walking ? 0.5 : 1) * AMP;
  o.nodY += pose.nod * ex * 1.25;
  o.tilt += pose.tilt * ex * (frand(id + "tl", 3) > 0.5 ? 1 : -1);
  o.heavy = clamp((pose.dP + pose.nod) / 24, 0, 1);
  if (pose.trem) o.shake += Math.sin(f * 1.7 + frand(id, 4) * 6) * pose.trem * 1.4 * Math.min(1, age / 8);
  if (pose.bounce) {
    const b = Math.abs(Math.sin(f * 0.36)) * pose.bounce;
    o.dP -= b * 4 * seatedK;
    o.sy += b * 0.012;
  }
  if (pose.sy && age >= 0) o.sy += pose.sy * Math.exp(-age / 10) * Math.cos(age * 0.4);
  if (pose.sigh) {
    // দীর্ঘশ্বাস চক্র (secondary action): নিঃশ্বাস টানা → ছাড়া
    const per = 118 + frand(id + "sg", 1) * 40;
    const s = (f + frand(id + "sgo", 2) * per) % per;
    const inh = hump(s, 0, 16);
    const exh = hump(s, 16, 46);
    o.dP += (-2.6 * inh + 4.2 * exh) * pose.sigh * seatedK;
    o.nodY += (-3 * inh + 5 * exh) * pose.sigh;
    o.lean += fs * (-1.6 * inh + 2.2 * exh) * pose.sigh;
    o.sob += exh * 0.4 * pose.sigh;
  }
  if (pose.sob) {
    // ফোঁপানি: ছোট ছোট ঝাঁকি দলে দলে আসে
    const burst = Math.pow(Math.max(0, Math.sin(f / 19 + frand(id, 8) * 6)), 1.5);
    o.dP += Math.abs(Math.sin(f * 0.62)) * 2.6 * burst * seatedK;
    o.shake += Math.sin(f * 0.62) * 1.4 * burst;
    o.nodY += Math.abs(Math.sin(f * 0.62)) * 3 * burst;
    o.sob += burst * pose.sob;
  }
  o.brow -= Math.max(0, spring(age) - 1) * 6;

  // 2) কথা: শ্বাস টানা (anticipation) → আক্রমণ (attack) → ক্লজ-অ্যাকসেন্ট (মাথার বীট) → ছেড়ে দেওয়া
  const mine = tl.lines.find((l) => l.who === id && f >= l.start - 12 && f <= l.end + 10);
  if (mine) {
    const emph = (STRONG.has(mine.emo ?? "neutral") ? 1.8 : 1) * (mine.text.includes("!") ? 1.3 : 1);
    const pre = hump(f, mine.start - 12, mine.start);
    const preK = f < mine.start ? sm((f - (mine.start - 12)) / 10) : 0;
    o.lean += -fs * 3.4 * emph * preK;
    o.dP -= 2.4 * emph * preK * seatedK;
    o.nodY -= 3.2 * preK;
    o.brow -= 2.2 * pre * emph;
    const a = f - mine.start;
    if (a >= 0 && a < 16) {
      const att = Math.sin((a / 16) * Math.PI) * Math.exp(-a / 10);
      o.lean += fs * 5.5 * emph * att * (c.sit > 0.5 ? 0.5 : 1);
      o.nodY += 3 * emph * att;
    }
    const bounds = clauseTimes(mine.text, mine.start, mine.end);
    bounds.forEach((b, i) => {
      if (i === bounds.length - 1) return;
      const h = hump(f, b - 9, b + 7);
      if (h > 0) {
        o.nodY += 3.4 * emph * h;
        o.shake += fs * 1.1 * h; // arc
      }
    });
    const rel = f - mine.end;
    if (rel > 0 && rel < 14) {
      o.nodY += 2.5 * Math.sin((rel / 14) * Math.PI);
      o.dP += 1.4 * Math.sin((rel / 14) * Math.PI) * seatedK;
    }
  }

  // 3) শ্রোতার জীবন্ত অভিনয়: বক্তার ক্লজ-সীমায় ছোট নড
  for (const l of tl.lines) {
    if (l.who === id || !l.to.includes(id) || f < l.start + 10 || f > l.end + 8) continue;
    const bounds = clauseTimes(l.text, l.start, l.end);
    bounds.forEach((b, i) => {
      if (i === bounds.length - 1 && !l.text.includes("?")) return;
      if (frand(id + "lb" + l.id, i) > 0.35 + 0.5 * c.nodder) return;
      const h = hump(f, b - 4 + Math.round(frand(id, i) * 4), b + 14);
      if (h > 0) {
        o.nodY += (2.6 + 2.4 * c.nodder) * h;
        o.shake += fs * 0.7 * h;
        o.brow -= 1.4 * h;
      }
    });
  }

  // 4) চলার আগে প্রস্তুতি / থামার পরে follow-through + স্কোয়াশ
  for (const m of T.moves) {
    if (m.kind !== "walk") continue;
    const dir = Math.sign(m.to.x - m.from.x) || fs;
    if (f >= m.f0 - 11 && f < m.f0 + 2) {
      const u = (f - (m.f0 - 11)) / 13;
      o.lean += -dir * 4.2 * Math.sin(u * Math.PI * 0.9) * seatedK;
      o.dP += 3.2 * Math.sin(u * Math.PI) * seatedK;
      o.sy -= 0.03 * Math.sin(u * Math.PI);
    }
    if (f > m.f1 && f <= m.f1 + 34) {
      const t = f - m.f1;
      const damp = Math.exp(-t / 8);
      o.lean += dir * 7 * damp * Math.cos(t * 0.46);
      o.nodY += 4.5 * damp * Math.sin(t * 0.5);
      o.sy += -0.034 * damp * Math.cos(t * 0.5);
      o.dP += 2.5 * damp * Math.cos(t * 0.5) * seatedK;
    }
  }
  if (c.walking) o.sy += 0.02 * Math.cos(c.phase01 * Math.PI * 2) * c.speed01;

  // 5) বসার পর "ধপ" থিতু হওয়ার স্কোয়াশ
  for (const p of T.posts) {
    if (p.to !== "sit") continue;
    const t = f - p.f1;
    if (t >= 0 && t < 22) o.sy += -0.045 * Math.exp(-t / 6) * Math.cos(t * 0.55);
  }

  // 6) হাসি: পেট কাঁপে
  for (const r of T.reacts) {
    if (r.kind !== "laugh" || f < r.f0 || f > r.f1) continue;
    const env = Math.sin(((f - r.f0) / Math.max(1, r.f1 - r.f0)) * Math.PI);
    o.sy += Math.sin(f * 0.95) * 0.026 * Math.min(1, env * 2.5);
    o.nodY -= env * 4;
  }

  // 7) সূক্ষ্ম "বেঁচে থাকা" (moving hold): ধীর মসৃণ ড্রিফট
  if (!c.walking) {
    const ph = frand(id + "dr", 1) * 100;
    o.nodY += Math.sin(f / 47 + ph) * 1.2 + Math.sin(f / 19 + ph * 0.6) * 0.5;
    o.tilt += Math.sin(f / 61 + ph * 1.3) * 1.1;
  }

  // 8) ওভারল্যাপ: মাথা শরীরের ঝোঁকের পেছনে পিছিয়ে থাকে; ভলিউম-সংরক্ষণ
  o.tilt += -o.lean * 0.22;
  const sy = clamp(1 + o.sy, 0.9, 1.12);
  o.sy = sy;
  o.sx = clamp(1 / Math.sqrt(sy), 0.94, 1.08);
  return o;
}

/** চলা শুরুর ≤ ১৪ ফ্রেম আগে চোখ আগে গন্তব্যের দিকে যায় (চোখ → মাথা → শরীর) */
export function upcomingWalk(tl: Timeline, id: string, f: number) {
  for (const m of tl.by[id].moves) if (m.kind === "walk" && f >= m.f0 - 14 && f < m.f0) return m;
  return null;
}
