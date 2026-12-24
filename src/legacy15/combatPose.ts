import type { Hand, Pt } from "./types";

// ═════════════════════════════════════════════════════════════════════════
//  v10 · অ্যাকশন-মুভমেন্ট: ঘুষি, লাথি, মাথায় গাট্টা, লাঠি/বাঁশের বাড়ি (+ থাপ্পড়)
//  সব কিছু (u = অ্যাকশনের অগ্রগতি ০..১) এর খাঁটি ফাংশন – রেন্ডার, ভ্যালিডেশন ও ইমপ্যাক্ট একই সময় পায়।
//  প্রতিটি আঘাতের তিনটি ধাপ: ১) উইন্ড-আপ (পিছিয়ে শক্তি জমানো)  ২) স্ট্রাইক (দ্রুত)  ৩) রিকভারি।
//  আঘাতের মুহূর্তে (hitU) ভিক্টিমের শরীরে সাথে-সাথে প্রতিক্রিয়া শুরু হয় – এক ফ্রেম আগেও নয়, দেরিতেও নয়।
// ═════════════════════════════════════════════════════════════════════════

export type CombatKind = "slap" | "punch" | "kick" | "headhit" | "clubhit";
export interface CombatSpec {
  hitU: number; // অ্যাকশনের কত অংশে আঘাত লাগে
  word: string; // ধ্বনি-লেখা
  power: 1 | 2 | 3;
  target: "head" | "body";
  /** ভিক্টিম কীভাবে পড়ে */
  react: "snap" | "stagger" | "fall" | "crouch";
  weapon?: "stick";
}
export const COMBAT: Record<CombatKind, CombatSpec> = {
  slap: { hitU: 0.5, word: "ঠাস!", power: 1, target: "head", react: "snap" },
  punch: { hitU: 0.46, word: "ধুম!", power: 2, target: "body", react: "stagger" },
  kick: { hitU: 0.34, word: "ধপাস!", power: 3, target: "body", react: "fall" },
  headhit: { hitU: 0.5, word: "ঠক!", power: 1, target: "head", react: "crouch" },
  clubhit: { hitU: 0.48, word: "ঠকাস!", power: 3, target: "head", react: "crouch", weapon: "stick" },
};
export const isCombat = (k: string): k is CombatKind => k in COMBAT;

export interface CombatPose {
  dy: number;
  lean: number;
  dP: number;
  arms: Partial<Record<Hand, Pt>>;
  armW: number;
  tilt: number;
  shake: number;
  dx: number; // মাটিতে সামনে-পেছনে সরণ (পিক্সেল, + = ডানে)
  rot: number; // শরীর ঘোরানো (ডিগ্রি) – পড়ে যাওয়া
  swing: number; // লাঠির কোণ (ডিগ্রি, ০ = খাড়া ওপরে)
  kick?: Pt; // লাথির পায়ের অফসেট (স্থানীয় এককে)
  fxMood?: string;
  carry?: "stick";
}

const sm = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const base = (): CombatPose => ({ dy: 0, lean: 0, dP: 0, arms: {}, armW: 0, tilt: 0, shake: 0, dx: 0, rot: 0, swing: 0 });

/** আক্রমণকারীর ভঙ্গি */
function attacker(kind: CombatKind, u: number, dom: Hand, fs: 1 | -1, f: number): CombatPose {
  const sp = COMBAT[kind];
  const S = dom === "R" ? 1 : -1;
  const other: Hand = dom === "R" ? "L" : "R";
  const hitU = sp.hitU;
  const wind = sm(u / (hitU - 0.14));
  const strike = sm((u - (hitU - 0.14)) / 0.14);
  const ret = sm((u - (hitU + 0.1)) / 0.3);
  const k = strike * (1 - ret); // স্ট্রাইকের পূর্ণতা
  const w = wind * (1 - strike) * (1 - ret);
  const p = base();
  p.fxMood = "angry";
  p.armW = Math.min(1, wind * 1.5) * (1 - ret * 0.9);
  switch (kind) {
    case "slap": {
      p.lean = fs * (-12 * w + 24 * k);
      p.arms[dom] = { x: fs * (-44 * (1 - strike) + 92 * strike) * (1 - ret) + S * 14, y: -76 + strike * 80 };
      p.tilt = fs * 5 * k;
      p.dx = fs * 14 * k;
      p.dP = 6 * wind * (1 - ret); // কোমর ঘুরিয়ে/নুয়ে শক্তি জমানো
      break;
    }
    case "punch": {
      const hx = (-fs * 24 * wind * (1 - strike) + fs * 96 * strike) * (1 - ret);
      p.arms[dom] = { x: hx + S * 6, y: 26 * (1 - strike) - 20 * strike };
      p.arms[other] = { x: fs * 34, y: -14 };
      p.lean = fs * (-9 * w + 26 * k);
      p.dP = 10 * wind * (1 - ret);
      p.dx = fs * 26 * k;
      p.tilt = fs * 3 * k;
      break;
    }
    case "kick": {
      // শরীর পেছনে হেলে, একটি পা সামনে-ওপরে ছোড়া; দুই হাত ভারসাম্যে
      p.lean = fs * (-5 * w - 16 * k);
      p.dy = 6 * k;
      p.dx = fs * 30 * k;
      p.arms = { L: { x: -52, y: 12 + 10 * k }, R: { x: 52, y: 12 + 10 * k } };
      p.armW = 1 * (1 - ret * 0.85);
      const lift = sm(u / 0.22) * (1 - ret);
      p.kick = { x: fs * (8 * lift + 74 * k), y: -(34 * lift + 36 * k) };
      p.tilt = -fs * 4 * k;
      break;
    }
    case "headhit": {
      const up = wind * (1 - strike);
      p.arms[dom] = { x: fs * (10 + 66 * strike) * (1 - ret) + S * 6, y: (-104 * up + -70 * strike) * (1 - ret) };
      p.lean = fs * (-5 * w + 14 * k);
      p.dx = fs * 14 * k;
      break;
    }
    case "clubhit": {
      // ওপরে তুলে (পেছনে হেলে) → ঝটকায় নামিয়ে আনা; দুই হাতেই লাঠি
      const hold = { x: fs * lerp(12, 54, strike), y: lerp(-92, 18, strike) };
      const at = { x: hold.x * (1 - ret) + fs * 20 * ret, y: hold.y * (1 - ret) + 62 * ret };
      p.arms[dom] = { x: at.x + S * 4, y: at.y };
      p.arms[other] = { x: at.x - S * 6, y: at.y + 6 };
      p.carry = "stick";
      p.swing = fs * (lerp(26, -62, wind) * (1 - strike) + lerp(-62, 104, strike) * strike) * (1 - ret) + fs * 22 * ret;
      p.lean = fs * (-14 * w + 26 * k);
      p.dP = 12 * wind * (1 - ret);
      p.dx = fs * 24 * k;
      p.armW = 1;
      break;
    }
  }
  void f;
  return p;
}

/** ভিক্টিমের প্রতিক্রিয়া – `fs` ভিক্টিমের নিজের মুখের দিক (সে আক্রমণকারীর দিকেই মুখ করে থাকে), তাই "পেছনে" = −fs */
function victim(kind: CombatKind, u: number, fs: 1 | -1, f: number): CombatPose {
  const sp = COMBAT[kind];
  const p = base();
  const h = sp.hitU;
  if (u < h - 0.02) {
    // আঘাত আসার আগ মুহূর্তে চোখ-মুখ শক্ত, শরীর সামান্য গুটানো (আসছে বুঝে)
    const pre = sm((u - (h - 0.2)) / 0.18);
    p.lean = -fs * 4 * pre;
    p.fxMood = "fear";
    return p;
  }
  const t = u - h; // আঘাতের পর
  const away = -fs;
  const peak = Math.exp(-t * 9);
  const come = sm(t / 0.1);
  const back = 1 - sm((t - 0.42) / 0.5); // ধীরে ফিরে আসে
  p.fxMood = "fear";
  switch (sp.react) {
    case "snap": {
      // v15: থাপ্পড়ের ওজন — মাথা ঝটকায় ঘোরে (ওভারশুট), শরীর পাশে টলে এক পা সরে, তারপর গালে হাত চেপে ধরে, ধীরে ফেরে
      const slow = Math.exp(-t * 3.2);
      const cheek = sm((t - 0.07) / 0.11) * (1 - sm((t - 0.62) / 0.28));
      p.tilt = away * (36 * peak + 14 * slow);
      p.shake = away * 18 * peak + Math.sin(f * 1.8) * 4 * Math.exp(-t * 4);
      p.lean = away * 14 * slow;
      p.dx = away * 26 * come * back;
      p.dP = 9 * Math.exp(-t * 6);
      p.armW = cheek;
      p.arms = { R: { x: fs * 6, y: -92 }, L: { x: -fs * 30, y: 44 } };
      break;
    }
    case "stagger": {
      p.dx = away * 44 * come * back;
      p.lean = away * (22 * peak + 10 * back);
      p.tilt = away * (22 * peak + 8 * back);
      p.dP = 14 * Math.exp(-t * 5);
      p.shake = Math.sin(f * 2.1) * 5 * Math.exp(-t * 5);
      p.armW = come * back;
      p.arms = { L: { x: -30 + away * 18 * peak, y: 40 + 30 * peak }, R: { x: 30 + away * 18 * peak, y: 40 + 30 * peak } };
      break;
    }
    case "fall": {
      // লাথিতে ছিটকে পেছনে → চিৎ হয়ে পড়ে → একটু শুয়ে থাকে → ঝিম নিয়ে উঠে বসে/দাঁড়ায়
      const fly = sm(t / 0.16);
      const lay = fly * (1 - sm((t - 0.36) / 0.22));
      p.dx = away * 78 * fly * (1 - sm((t - 0.52) / 0.4));
      p.rot = -fs * 88 * lay; // lieAngle-এর সাথে একই চিহ্ন: −fs·88
      p.dy = 38 * Math.sin(Math.PI * Math.min(1, t / 0.16)) * (1 - lay * 0.2);
      p.lean = away * 8 * (1 - lay);
      p.shake = Math.sin(f * 2.3) * 3 * Math.exp(-(t - 0.16) * 5) * (t > 0.16 ? 1 : 0);
      p.armW = fly * (1 - sm((t - 0.5) / 0.2));
      p.arms = { L: { x: -60, y: -20 }, R: { x: 60, y: -20 } };
      break;
    }
    case "crouch": {
      // মাথায় বাড়ি: হাঁটু ভেঙে ঝুঁকে পড়ে, দুই হাতে মাথা চেপে ধরে, ঝিমঝিম
      const heavy = sp.power >= 3 ? 1.5 : 1;
      p.dP = 34 * heavy * come * (1 - sm((t - 0.5) / 0.4));
      p.lean = away * 4 + fs * 14 * come * (1 - sm((t - 0.5) / 0.4));
      p.tilt = away * 12 * come * back + Math.sin(f / 3) * 3 * back;
      p.shake = Math.sin(f * 2.4) * 5 * peak;
      p.dx = away * 14 * heavy * come * back;
      p.armW = come * (1 - sm((t - 0.6) / 0.3));
      p.arms = { L: { x: -6, y: -98 }, R: { x: 6, y: -98 } };
      break;
    }
  }
  return p;
}

export function combatPose(kind: CombatKind, u: number, dom: Hand, fs: 1 | -1, f: number, role: "actor" | "victim"): CombatPose {
  return role === "actor" ? attacker(kind, u, dom, fs, f) : victim(kind, u, fs, f);
}
