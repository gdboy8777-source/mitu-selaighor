import type { CharSpec, Emotion, Hand, MouthShape, Pt, PropKind, SceneCtx } from "./types";
import type { Timeline, LineRec, NarrRec, MoveRec } from "./timeline";
import { ENGINE } from "./fx";
import { ACT_DUR as _AD, BITE_FR, actPose, carryAt, lieAngle, viewAt } from "./extras";
import { isClip } from "./motion/kit";
import { arcAt, footAt, sitFracAt, smooth01, trackPos } from "./nav";
import { clamp, frand, lerp, lerpPt, pulse, ramp } from "./math";
import { Dims, FACES, Face, PROP_INFO, SHIN, THIGH, depthScale, gestureOffset, headCenterY, mixFace, scaleFace, sitPelvis, standPelvis } from "./skeleton";
import { FootView, mouthLocal, shoulderAt } from "./rig";
import { empathyOf } from "./behaviour";
import type { Profile } from "./profiles";
import { solveWork, type WorkSolve } from "./workstations";
import { principlesAt, spring, upcomingWalk } from "./principles";

// ───────────────────────── per-frame evaluators ─────────────────────────
export const posAt = (tl: Timeline, id: string, f: number) => trackPos(tl.init[id], tl.by[id].moves, f);
export const sitAt = (tl: Timeline, id: string, f: number) => sitFracAt(tl.init[id].sit, tl.init[id].seat, tl.by[id].posts, f);

export interface Geo {
  x: number;
  y: number; // root world y incl. boat float
  ry: number; // root world y without float
  s: number;
  P: number;
  sit: number;
  visible: boolean;
  moving: MoveRec | null;
  dir: Pt;
  speed01: number;
  phase01: number;
  stepIdx: number;
  bob: number;
}

export function geo(tl: Timeline, id: string, f: number): Geo {
  const p = posAt(tl, id, f);
  const { sit, seat } = sitAt(tl, id, f);
  const fy = p.floats && tl.scene.floatAt ? tl.scene.floatAt(f) : 0;
  const s = depthScale(tl.scene, p.pos.y) * tl.cast.find((c) => c.id === id)!.spec.scale;
  const d = tl.dims[id];
  const prof = tl.profiles[id];
  const mv = p.moving;
  let speed01 = 0;
  let bob = 0;
  let phase01 = 0;
  let stepIdx = 0;
  if (mv && mv.kind === "walk" && mv.geo) {
    const g = mv.geo;
    const v = arcAt(g, f + 1) - arcAt(g, f);
    speed01 = clamp(v / (6.2 * s * prof.speed), 0, 1.15);
    const prog = (p.arc * mv.M) / Math.max(1, g.len) + 0.5;
    stepIdx = Math.floor(prog);
    phase01 = prog - stepIdx;
    const edge = smooth01((f - g.t0) / 6) * smooth01((g.t0 + g.T - f) / 6);
    bob = -(1 - Math.sin(Math.PI * phase01)) * (7 + 3 * prof.bounce) * edge; // pelvis dips at double support, straightens mid-step
  }
  // v6: ছোট (বেবি/শিশু) শরীর উঁচু সিটে বসলে পা নাগাল ছাড়া হতো – সিট-উচ্চতা শরীরের পায়ের মাপে সীমিত (গদিতে ডুবে বসে)
  const P = lerp(standPelvis(d), sitPelvis(Math.min(seat / s, 0.84 * (THIGH + SHIN) * d.leg - 12)), sit) + bob;
  return { x: p.pos.x, y: p.pos.y + fy, ry: p.pos.y, s, P, sit, visible: f >= tl.init[id].appear - 1 && f < tl.init[id].vanish, moving: mv, dir: p.dir, speed01, phase01, stepIdx, bob };
}

export function headWorld(tl: Timeline, id: string, f: number): Pt {
  const g = geo(tl, id, f);
  return { x: g.x, y: g.y + headCenterY(tl.dims[id], g.P) * g.s };
}

export function surfaceAt(tl: Timeline, f: number) {
  const out: { pid: number; kind: PropKind; at: Pt; fall: number; from?: Pt }[] = [];
  for (const r of tl.surface) {
    if (f < r.f0 || f >= r.f1) continue;
    let fall = 1;
    let from: Pt | undefined;
    if (r.fallFrom) {
      fall = clamp((f - r.f0) / 16, 0, 1);
      if (fall < 1) {
        const af = actorFrame(tl, r.fallFrom.who, r.f0);
        const sol = handWorldOf(af, r.fallFrom.hand);
        from = sol;
      }
    }
    out.push({ pid: r.pid, kind: r.kind, at: r.at, fall, from });
  }
  return out;
}

function handWorldOf(a: ActorFrame, h: Hand): Pt {
  const S: 1 | -1 = h === "R" ? 1 : -1;
  const sh = shoulderAt(a.d, S, a.P, a.bodyTurn, a.lean);
  const o = a.arms[h];
  return { x: a.x + (sh.x + o.x) * a.s, y: a.y + (sh.y + o.y) * a.s };
}

function resolveTarget(tl: Timeline, name: string, f: number): Pt | null {
  if (tl.by[name]) {
    if (f < tl.init[name].appear || f >= tl.init[name].vanish) return null;
    return headWorld(tl, name, f);
  }
  if (name.startsWith("floor-drop-")) {
    const pid = Number(name.slice(11));
    const r = tl.surface.find((x) => x.pid === pid);
    return r ? r.at : null;
  }
  return tl.scene.points[name] ?? null;
}

function aside(me: Pt, key: string, up: boolean): Pt {
  const dir = frand(key, 1) > 0.5 ? 1 : -1;
  return up ? { x: me.x + dir * 260, y: me.y - 190 } : { x: me.x + dir * 380, y: me.y + 110 };
}

function lastCounterpart(tl: Timeline, id: string, f: number): string | null {
  let best: LineRec | null = null;
  for (const l of tl.lines) if (l.end < f && (l.who === id || l.to.includes(id)) && (!best || l.end > best.end)) best = l;
  if (!best) return null;
  if (best.who !== id) return best.who;
  return best.to.find((n) => tl.by[n]) ?? null;
}

function rawTarget(tl: Timeline, id: string, f: number): Pt {
  const me = headWorld(tl, id, f);
  const p = tl.profiles[id];
  const away = 1 - p.eyeContact;
  const T = tl.by[id];
  for (const o of T.looks) {
    if (f >= o.f0 && f < o.f1) {
      const t = resolveTarget(tl, o.target, f);
      if (t) return t;
    }
  }
  for (const u of T.uses) {
    if (f < u.f0 || f > u.f1) continue;
    const partner = resolveTarget(tl, lastCounterpart(tl, id, f) ?? tl.defTarget[id], f);
    const faceDir = partner && partner.x < me.x ? -1 : 1;
    if (u.kind === "write") return { x: me.x + faceDir * 30, y: me.y + 190 };
    if (u.kind === "eat") {
      const k = (f - u.f0) % 78;
      if (k < 34) return { x: me.x + faceDir * 40, y: me.y + 170 };
    }
  }
  for (const e of tl.exch) {
    if ((e.from === id || e.to === id) && f >= e.f0 - 6 && f <= e.f1) {
      const t = resolveTarget(tl, e.from === id ? e.to : e.from, f);
      if (t) return t;
    }
  }
  const mine = tl.lines.find((l) => l.who === id && f >= l.start && f <= l.end);
  if (mine) {
    const t = f - mine.start;
    if (t < 9 && frand(id + mine.start, 7) < 0.95 - p.eyeContact * 0.6) return aside(me, id + mine.start, true);
    const beat = Math.floor(f / 46);
    if (f % 46 < 8 && frand(id + "av", beat) < away * 0.85 && mine.end - f > 14) return aside(me, id + beat, false);
    const idx = Math.min(mine.to.length - 1, Math.floor(((f - mine.start) / (mine.end - mine.start + 1)) * mine.to.length));
    const t2 = mine.to.length ? resolveTarget(tl, mine.to[Math.max(0, idx)], f) : null;
    if (t2) return t2;
  }
  const g = geo(tl, id, f);
  if (g.moving && g.moving.kind === "walk") return { x: g.moving.to.x, y: me.y };
  // v13 (Anticipation): চলার আগে চোখ আগে গন্তব্যে যায়, মাথা-শরীর পরে
  const upW = upcomingWalk(tl, id, f);
  if (upW) return { x: upW.to.x, y: me.y };
  const otherLine = tl.lines.find((l) => l.who !== id && f >= l.start - 7 && f <= l.end + 6 && tl.init[l.who] && f >= tl.init[l.who].appear && f < tl.init[l.who].vanish);
  if (otherLine) {
    const beat = Math.floor(f / 52);
    const phase = (f + Math.floor(frand(id, 3) * 30)) % 52;
    if (phase < 9 && frand(id + "lv", beat) < away * 0.8 && f - otherLine.start > 20 && otherLine.end - f > 20) return aside(me, id + beat, false);
    const t = resolveTarget(tl, otherLine.who, f);
    if (t) return t;
  }
  const phase = (f + Math.floor(frand(id + "i", 1) * 60)) % 118;
  if (phase < 12 && frand(id + "idle", Math.floor(f / 118)) < 0.35 + away * 0.5) return aside(me, id + Math.floor(f / 118), phase < 6);
  const cp = lastCounterpart(tl, id, f) ?? tl.defTarget[id];
  return resolveTarget(tl, cp, f) ?? { x: me.x + 300, y: me.y };
}

function smoothTarget(tl: Timeline, id: string, f: number, n: number): Pt {
  let sx = 0;
  let sy = 0;
  for (let k = 0; k < n; k++) {
    const p = rawTarget(tl, id, f - k);
    sx += p.x;
    sy += p.y;
  }
  return { x: sx / n, y: sy / n };
}

export function emotionAt(tl: Timeline, id: string, f: number): Emotion {
  let e: Emotion = "neutral";
  for (const k of tl.by[id].emos) if (k.f <= f) e = k.emo;
  if (e === "neutral" || e === "happy") {
    const l = tl.lines.find((x) => x.who !== id && x.to.includes(id) && x.emo && f >= x.start + 10 + tl.profiles[id].reactLatency && f <= x.end + 24);
    if (l?.emo) return empathyOf(e, l.emo, tl.profiles[id]);
  }
  return e;
}

/** continuous face controls: smooth transitions between keyed emotions, mixed feelings, personality scaling */
export function faceAt(tl: Timeline, id: string, f: number): { face: Face; emo: Emotion } {
  const keys = tl.by[id].emos;
  const prof = tl.profiles[id];
  const ctrl = (i: number): Face => {
    const e = keys[i];
    return e.emo2 ? mixFace(FACES[e.emo], FACES[e.emo2], e.mix ?? 0.35) : FACES[e.emo];
  };
  let k = -1;
  for (let i = 0; i < keys.length; i++) if (keys[i].f <= f) k = i;
  let fc = FACES.neutral;
  if (k >= 0) {
    const prev = k > 0 ? ctrl(k - 1) : FACES.neutral;
    // v13: প্রায়-লিনিয়ার ৯-ফ্রেমের বদলে — ছোট্ট উল্টো-টান (anticipation) + ওভারশুট + থিতু (spring)
    const age = f - keys[k].f;
    const wEm = age >= 40 ? 1 : clamp(0.5 - 0.5 * Math.cos(Math.min(1, age / 10) * Math.PI), 0, 1) + (spring(age) - clamp(0.5 - 0.5 * Math.cos(Math.min(1, age / 10) * Math.PI), 0, 1)) * 0.35;
    fc = mixFace(prev, ctrl(k), wEm);
    fc = { ...fc, smile: clamp(fc.smile, -1, 1), cheek: clamp(fc.cheek, 0, 1), blush: clamp(fc.blush, 0, 1), o: clamp(fc.o, 0, 1.1), tongue: clamp(fc.tongue, 0, 1) };
  }
  const emo = emotionAt(tl, id, f);
  const base = k >= 0 ? keys[k].emo : "neutral";
  if (emo !== base) {
    const l = tl.lines.find((x) => x.who !== id && x.to.includes(id) && x.emo && f >= x.start + 10 && f <= x.end + 24);
    const w = l ? smooth01((f - (l.start + 10 + prof.reactLatency)) / 10) * 0.6 : 0;
    fc = mixFace(fc, FACES[emo], w);
  }
  fc = scaleFace(fc, prof.expressiveness);
  const a = prof.asym;
  fc = { ...fc, browLy: fc.browLy + a * 1.6, browRy: fc.browRy - a * 1.2, lidL: fc.lidL + a * 0.02, skew: fc.skew + a * 0.08 };
  return { face: fc, emo };
}

function blinkAt(tl: Timeline, id: string, f: number, extraSlow: number): number {
  const p = tl.profiles[id];
  const P = p.blinkPeriod;
  const blinkShape = (d: number) => (d >= 0 && d < 6 ? 1 - Math.abs(d - 2.5) / 3 : 0);
  const k = Math.floor(f / P);
  const start = k * P + Math.floor(frand(id + "b", k) * P * 0.8);
  let b = blinkShape(f - start);
  if (frand(id + "bd", k) < 0.16) b = Math.max(b, blinkShape(f - start - 9)); // occasional double blink
  for (const l of tl.lines) if (l.who === id) b = Math.max(b, blinkShape(f - (l.end + 3)) * 0.9);
  for (const o of tl.by[id].looks) if (frand(id + "lb", o.f0) < 0.6) b = Math.max(b, blinkShape(f - (o.f0 + 1)) * 0.85); // blink with gaze shifts
  return Math.max(b, extraSlow);
}

function reactAt(tl: Timeline, id: string, f: number) {
  const o = { nodY: 0, shakeX: 0, tilt: 0, bounce: 0, laugh: false, brow: 0, smile: 0, slowBlink: 0, lean: 0 };
  for (const r of tl.by[id].reacts) {
    if (f < r.f0 || f > r.f1) continue;
    const u = (f - r.f0) / Math.max(1, r.f1 - r.f0);
    const env = Math.sin(u * Math.PI);
    switch (r.kind) {
      case "nod":
        o.nodY += Math.abs(Math.sin(u * Math.PI * 2)) * 8;
        break;
      case "shake":
        o.shakeX += Math.sin(u * Math.PI * 4) * 9;
        break;
      case "gasp":
        o.nodY -= env * 9;
        break;
      case "sigh":
        o.nodY += env * 11;
        break;
      case "tilt":
        o.tilt += env * 7;
        break;
      case "brow":
        o.brow += env;
        break;
      case "smile":
        o.smile += env;
        break;
      case "slowblink":
        o.slowBlink = Math.max(o.slowBlink, Math.min(1, env * 1.6));
        break;
      case "leanin":
        o.lean += env * 7;
        break;
      case "startle":
        o.nodY -= Math.exp(-u * 4) * 8;
        o.lean -= env * 5;
        o.brow += env;
        break;
      case "back":
        o.lean -= env * 8;
        break;
      case "laugh":
        o.laugh = true;
        o.bounce += Math.sin(f * 0.95) * 3.4 * Math.min(1, env * 3);
        o.tilt -= 5 * Math.min(1, env * 3);
        break;
    }
  }
  return o;
}

export function holdsAt(tl: Timeline, id: string, f: number) {
  return tl.by[id].holds.filter((h) => f >= h.f0 && f < h.f1);
}

export interface HoldView {
  kind: PropKind;
  hand: Hand | "both";
  rot: number;
}

export interface ActorFrame {
  id: string;
  spec: CharSpec;
  d: Dims;
  prof: Profile;
  x: number;
  y: number;
  s: number;
  visible: boolean;
  turn: number;
  bodyTurn: number;
  face: 1 | -1;
  sit: number;
  P: number;
  walk: number;
  moving: boolean;
  fc: Face;
  emo: Emotion;
  blink: number;
  mouth: { shape: MouthShape; speaking: boolean };
  chew: number;
  swallow: number;
  laugh: boolean;
  eye: Pt;
  target: Pt;
  tilt: number;
  nodY: number;
  shakeX: number;
  bob: number;
  px: number;
  lean: number;
  arms: { L: Pt; R: Pt };
  holds: HoldView[];
  bite: { hand: Hand; size: number } | null;
  litCandle: boolean;
  showBackpack: boolean;
  /** v9: টাকা দেওয়ার মুহূর্ত (দাতার হাত পেছন-ভিউতেও দেখা যায়) */
  pay: number;
  breath: number;
  sitFace: 1 | -1;
  feet: { L: FootView; R: FootView };
  eyeY: number;
  // v6
  view: "front" | "back";
  lie: number; // v7: শোয়া অবস্থার মাত্রা (০..১)
  flipX: number;
  rot: number;
  lift: number;
  carry: import("./extras").CarryKind | null;
  /** v12: দৃশ্যের আসল চুলা/সিংকে কাজ করলে — হাত/ডগার বিশ্ব-অবস্থান (শূন্য হলে পুরোনো ভঙ্গি) */
  work: import("./workstations").WorkSolve | null;
  moodFx: string | null;
  /** v10: লাঠির কোণ (ডিগ্রি) */
  swing: number;
  pose: import("./types").SitPose | null;
  /** v13: squash & stretch (পা-র গোড়ায় পিভট) */
  sq: { sx: number; sy: number };
  /** v13: কান্না/দীর্ঘশ্বাসের মাত্রা (০..১) — চোখে জল, গালে ফোঁটা */
  sob: number;
  /** v13: চোখের নির্দেশনা: দূরত্ব (কনভার্জেন্স), পিউপিল-মাপ, পাতার ঢাল (ভুরুর সাথে), চোখাচোখি চলছে কি */
  gaze: { dist: number; pupil: number; contact: boolean; look: Pt };
  /** v14: পুরো-শরীর ঘূর্ণন (ডিগবাজি/পতন), চলমান মোশন-ক্লিপ (টুল/ইফেক্ট আঁকতে) */
  spin: number;
  clip: { kind: string; u: number; tr: number } | null;
}

/** এই মুহূর্তে যে স্পটে বসে আছে/বসছে (শুরুর স্পট নয়) */
export function curSpot(tl: Timeline, id: string, f: number) {
  let sp = tl.init[id].spot;
  for (const p of tl.by[id].posts) {
    if (p.to === "sit" && p.spot && f >= p.f0) sp = tl.scene.spots.find((x) => x.id === p.spot) ?? sp;
  }
  return sp;
}

const r01 = (u: number, a: number, b: number) => smooth01((u - a) / (b - a));
const p01 = (u: number, a: number, b: number, c: number, d: number) => r01(u, a, b) * (1 - r01(u, c, d));
const scaleOff = (p: Pt, k: number): Pt => ({ x: p.x * k, y: p.y * k });
const blendPt = (a: Pt, b: Pt, w: number): Pt => lerpPt(a, b, clamp(w, 0, 1));

function feetOf(tl: Timeline, id: string, f: number, g: Geo, d: Dims): { L: FootView; R: FootView } {
  const fy = g.y - g.ry;
  const mk = (S: 1 | -1): FootView => {
    const lat = (20 * d.w + 8) * g.s;
    let wx: number;
    let wy: number;
    let lift = 0;
    let pitch = 0;
    let planted = true;
    const T = tl.by[id];
    const mv = T.moves.find((m) => m.kind === "walk" && f >= m.f0 && f <= m.f1);
    const inPost = T.posts.find((p) => f >= p.f0 && f <= p.f1);
    if (mv) {
      const fs = footAt(mv.steps, S, f, { x: mv.from.x + S * lat, y: mv.from.y });
      wx = fs.p.x;
      wy = fs.p.y;
      lift = fs.lift;
      pitch = fs.pitch;
      planted = fs.planted;
    } else if (g.sit > 0.0005 || inPost) {
      let stand = tl.init[id].stand;
      for (const p of T.posts) if (f >= p.f0) stand = p.stand;
      const sS = depthScale(tl.scene, stand.y) * tl.cast.find((c) => c.id === id)!.spec.scale;
      wx = stand.x + S * (20 * d.w + 8) * sS;
      wy = stand.y;
    } else {
      wx = g.x + S * lat;
      wy = g.ry;
    }
    let lx = (wx - g.x) / g.s;
    let ly = (wy - g.ry) / g.s;
    const sp = g.sit > 0.0005 && !mv ? curSpot(tl, id, f) : null;
    if (sp?.pose && sp.pose !== "chair" && sp.pose !== "stool" && sp.pose !== "bench" && sp.pose !== "sofa" && sp.pose !== "pidi" && sp.pose !== "mora") {
      // মেঝে/বিছানায় বসা: পা শরীরের নিচে গুটানো (আসন) বা মাটিতে সমতল (উবু)
      const k = smooth01((g.sit - 0.2) / 0.7);
      const fs = sp.face;
      const tx = sp.pose === "squat" ? fs * 30 + S * 6 : fs * (S > 0 ? -2 : 12) + S * 4;
      const ty = sp.pose === "squat" ? (S > 0 ? 3 : -2) : S > 0 ? -2 : -9;
      lx = lx + (tx - lx) * k;
      ly = ly + (ty - ly) * k;
      wx = g.x + lx * g.s;
      wy = g.ry + ly * g.s;
    }
    return { x: lx, y: ly, lift, pitch, planted, wx, wy: wy + fy };
  };
  return { L: mk(-1), R: mk(1) };
}

interface ArmPass {
  arms: { L: Pt; R: Pt };
  rot: { L: number; R: number };
  bite: { hand: Hand; size: number } | null;
  chew: number;
  swallow: number;
  mouthOpen: boolean;
}

export const PEN_TIP = { x: 9, y: 26 }; // pen tip relative to the gripping hand (mirrored for the left hand)
export const NOTE_ROT = 15; // degrees the notebook is tilted towards the writer
export const PAGE = { w: 60, h: 68, cy: -36 }; // writable page area in notebook art space

/** where a page-space point (u,v ∈ ±½ page) lies in the world, given the notebook hand position */
export function pageWorld(hand: Pt, s: number, faceSign: number, u: number, v: number): Pt {
  const r = (-faceSign * NOTE_ROT * Math.PI) / 180;
  const px = u;
  const py = v + PAGE.cy;
  return { x: hand.x + s * (px * Math.cos(r) - py * Math.sin(r)), y: hand.y + s * (px * Math.sin(r) + py * Math.cos(r)) };
}

export function pageSweep(f: number, f0: number, f1: number) {
  const prog = clamp((f - f0) / Math.max(1, f1 - f0), 0, 1);
  const line = Math.floor(prog * 6.5);
  const within = ((f - f0) % 24) / 24;
  const u = (within < 0.5 ? within * 2 : 2 - within * 2) * 46 - 23;
  const v = -26 + line * 9 + Math.sin(f * 0.9) * 1.2;
  return { u, v: clamp(v, -30, 30) };
}

function armsOf(tl: Timeline, id: string, f: number, g: Geo, d: Dims, bodyTurn: number, lean: number, faceSign: 1 | -1, head: Parameters<typeof mouthLocal>[0], feet: { L: FootView; R: FootView }): ArmPass {
  const prof = tl.profiles[id];
  const holds = holdsAt(tl, id, f);
  const T = tl.by[id];
  const pose: Record<Hand, Pt> = { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } };
  const rot: Record<Hand, number> = { L: 0, R: 0 };
  const sh = (S: 1 | -1) => shoulderAt(d, S, g.P, bodyTurn, lean);
  const worldToOff = (W: Pt, S: 1 | -1): Pt => {
    const s0 = sh(S);
    return { x: (W.x - g.x) / g.s - s0.x, y: (W.y - g.y) / g.s - s0.y };
  };
  const offToWorld = (o: Pt, S: 1 | -1): Pt => {
    const s0 = sh(S);
    return { x: g.x + (s0.x + o.x) * g.s, y: g.y + (s0.y + o.y) * g.s };
  };
  const heldOf: Record<Hand, ReturnType<typeof holdsAt>[number] | undefined> = { L: undefined, R: undefined };
  for (const h of ["L", "R"] as Hand[]) heldOf[h] = holds.find((x) => x.hand === h && PROP_INFO[x.kind].mode === "one");
  const heldBoth = holds.find((x) => x.hand === "both");
  const dirx = Math.abs(g.dir.x) > 0.2 ? Math.sign(g.dir.x) : faceSign;

  // ── pass 1: base pose per hand (hold / walk swing / idle) + gestures + reaches + handoffs
  for (const hand of ["L", "R"] as Hand[]) {
    const S: 1 | -1 = hand === "R" ? 1 : -1;
    const heldOne = heldOf[hand];
    let p: Pt;
    if (heldBoth) {
      const info = PROP_INFO[heldBoth.kind];
      p = { x: S * ((info.half ?? 56) - 50 * d.w), y: info.down };
    } else if (heldOne) {
      const info = PROP_INFO[heldOne.kind];
      p = { x: S * info.out, y: info.down };
      if (heldOne.kind === "notebook") p = { x: S * -4, y: 82 };
    } else if (g.moving && g.speed01 > 0.04) {
      const opp = S > 0 ? feet.L : feet.R;
      const sw = clamp((opp.x * g.dir.x + opp.y * g.dir.y) / 31, -1.3, 1.3) * g.speed01;
      // v11: পেছন/সামনে-মুখী হাঁটায় হাতের দোলা আগে ছিল না (dirx≈0) → এখন গভীরতার দিকে দোলে: দূরে যেতে সামনের হাত ওপরে ওঠে, পেছনের হাত নামে; হাত শরীরের দুই পাশে দেখা যায়
      const depthSw = g.dir.y * 26 * sw * prof.armSwing * (1 - Math.min(1, Math.abs(g.dir.x)));
      const away = g.dir.y < -0.5 && Math.abs(g.dir.x) < 0.8;
      p = scaleOff({ x: S * (16 + (away ? 17 : 4) + Math.abs(sw) * 3) + dirx * sw * 28 * prof.armSwing * Math.min(1, 0.25 + Math.abs(g.dir.x)), y: 126 - Math.abs(sw) * 9 + depthSw }, d.arm);
    } else {
      const idle = Math.sin(f / 31 + (S > 0 ? 0 : 2)) * 2;
      if (ENGINE.upgrade && g.sit > 0.5) {
        // v7: বসা অবস্থায় হাত ঝুলে থাকে না – উরুতে/কোলে/হাতলে ভর দিয়ে থাকে (প্রত্যেকের নিজস্ব অভ্যাস)
        const spot = curSpot(tl, id, f);
        const habit = frand(id + "seatrest", 3);
        const dom = prof.dominant === hand;
        const bob = Math.sin(f / 37 + (S > 0 ? 0 : 2.4)) * 2.5;
        if (habit < 0.4) p = scaleOff({ x: S * 20 + faceSign * 32, y: 132 + bob }, d.arm); // দুই হাঁটুতে
        else if (habit < 0.72) p = scaleOff({ x: -S * 18 + Math.sin(f / 53) * (dom ? 5 : 1), y: 120 + bob * 0.5 }, d.arm); // কোলে হাত জড়ো
        else if (dom) p = scaleOff({ x: S * 20 + faceSign * 34, y: 130 + bob }, d.arm); // এক হাত উরুতে
        else p = scaleOff({ x: S * (spot.pose === "sofa" ? 62 : 54), y: spot.pose === "sofa" ? 98 : 112 + bob }, d.arm); // অন্য হাত হাতল/সিটে
      } else p = scaleOff({ x: S * 16, y: 126 + idle }, d.arm);
    }
    for (const gr of T.gests) {
      if (f < gr.f0 - 6 || f > gr.f1 + 6) continue;
      if (gr.hand !== "both" && gr.hand !== hand) continue;
      if (heldOne || heldBoth) continue;
      const w = pulse(f, gr.f0 - 6, gr.f0 + 4, gr.f1 - 4, gr.f1 + 6);
      let vec: Pt | undefined;
      if (gr.g === "point" && gr.pointAt) {
        const tg = resolveTarget(tl, gr.pointAt, f);
        if (tg) {
          const s0 = sh(S);
          const dx = tg.x - (g.x + s0.x * g.s);
          const dy = tg.y - (g.y + s0.y * g.s);
          const len = Math.hypot(dx, dy) || 1;
          vec = { x: dx / len, y: clamp(dy / len, -0.85, 0.5) };
        }
      }
      const rest = scaleOff({ x: S * 16, y: 126 }, d.arm);
      let target = scaleOff(gestureOffset(gr.g, S, f, gr.ph, vec), d.arm);
      if (gr.g !== "point" && gr.g !== "adjust" && gr.g !== "scratch" && gr.g !== "fold") target = { x: rest.x + (target.x - rest.x) * gr.size, y: rest.y + (target.y - rest.y) * gr.size };
      p = blendPt(p, target, w);
    }
    for (const tk of T.reaches) {
      if (tk.hand !== hand || f < tk.f0 || f > tk.f1) continue;
      const w = pulse(f, tk.f0, tk.fT - 1, tk.fT + 2, tk.f1);
      p = blendPt(p, worldToOff(tk.at, S), w);
    }
    for (const e of tl.exch) {
      const giver = e.from === id && (e.giverHand === "both" || e.giverHand === hand);
      const recv = e.to === id && (e.recvHand === "both" || e.recvHand === hand);
      if (!giver && !recv) continue;
      if (f < e.f0 - 2 || f > e.f1 + 2) continue;
      const w = giver ? pulse(f, e.f0, e.fT - 3, e.fT + 3, e.f1) : pulse(f, e.f0 + 5, e.fT - 2, e.fT + 4, e.f1);
      const M = { x: e.M.x + (e.giverHand === "both" && giver ? S * 22 : 0), y: e.M.y };
      p = blendPt(p, worldToOff(M, S), w);
    }
    pose[hand] = p;
  }

  // ── pass 2: tool use that depends on the other hand / the mouth
  let bite: ArmPass["bite"] = null;
  let chew = 0;
  let swallow = 0;
  let mouthOpen = false;
  const mouth = mouthLocal(head);
  const mouthW = { x: g.x + mouth.x * g.s, y: g.y + mouth.y * g.s };
  for (const u of T.uses) {
    if (f < u.f0 || f > u.f1) continue;
    const S: 1 | -1 = u.hand === "R" ? 1 : -1;
    const uu = (f - u.f0) / Math.max(1, u.f1 - u.f0);
    if (u.kind === "drink") {
      const lift = p01(uu, 0, 0.22, 0.78, 1);
      const tilt = Math.max(0, r01(uu, 0.22, 0.42) - r01(uu, 0.64, 0.82));
      const ang = 58 * tilt * faceSign;
      const th = (ang * Math.PI) / 180;
      const rim = { x: Math.sin(th) * 22, y: -Math.cos(th) * 22 };
      const target = worldToOff({ x: mouthW.x - rim.x * g.s, y: mouthW.y - rim.y * g.s }, S);
      pose[u.hand] = blendPt(pose[u.hand], target, lift);
      rot[u.hand] = ang;
      if (uu > 0.48 && uu < 0.7) swallow = Math.sin(((uu - 0.48) / 0.22) * Math.PI);
    } else if (u.kind === "wipe") {
      const w = pulse(f, u.f0, u.f0 + 10, u.f1 - 10, u.f1);
      pose[u.hand] = blendPt(pose[u.hand], scaleOff({ x: -S * (24 + Math.sin(f / 2.4) * 22), y: -122 }, d.arm), w);
    } else if (u.kind === "count") {
      const w = pulse(f, u.f0, u.f0 + 10, u.f1 - 10, u.f1);
      pose[u.hand] = blendPt(pose[u.hand], scaleOff({ x: -S * (36 - Math.abs(Math.sin(f / 3)) * 14), y: 56 }, d.arm), w);
    } else if (u.kind === "write" && u.other) {
      const Sn: 1 | -1 = u.other === "R" ? 1 : -1;
      const w = pulse(f, u.f0, u.f0 + 14, u.f1 - 14, u.f1);
      const nbPose = { x: Sn * -4, y: 80 };
      const nbBase = pose[u.other];
      pose[u.other] = blendPt(nbBase, nbPose, w);
      rot[u.other] = -faceSign * NOTE_ROT * w;
      const nbHand = offToWorld(pose[u.other], Sn);
      const sw = pageSweep(f, u.f0 + 10, u.f1 - 10);
      const tip = pageWorld(nbHand, g.s, faceSign, sw.u, sw.v);
      const penHand = { x: tip.x - -S * PEN_TIP.x * g.s, y: tip.y - PEN_TIP.y * g.s };
      pose[u.hand] = blendPt(pose[u.hand], worldToOff(penHand, S), w);
    } else if (u.kind === "meal" && u.at) {
      // হাত দিয়ে ভাত মেখে মুখে তোলা: থালা → (ভাত মাখা) → মুখ → চিবানো → আবার থালা
      const bites = u.bites ?? 1;
      const k = Math.min(bites - 1, Math.floor((f - u.f0) / BITE_FR));
      const t0 = u.f0 + k * BITE_FR;
      const q = (f - t0) / BITE_FR;
      const spread = [-22, -6, 10, 24][k % 4] * g.s * 0.6;
      const piece = { x: u.at.x + spread, y: u.at.y - 6 * g.s };
      const toMouth = { x: mouthW.x + faceSign * 8 * g.s, y: mouthW.y + 10 * g.s };
      const rest = pose[u.hand];
      const restW = offToWorld(rest, S);
      let target: Pt;
      if (q < 0.2) target = lerpPt(restW, piece, r01(q, 0, 0.2));
      else if (q < 0.34) target = { x: piece.x + Math.sin(q * 60) * 5 * g.s, y: piece.y + 3 * g.s + Math.cos(q * 60) * 2 }; // ভাত মাখছে
      else if (q < 0.56) target = lerpPt(piece, toMouth, r01(q, 0.34, 0.56));
      else if (q < 0.76) target = lerpPt(toMouth, piece, r01(q, 0.62, 0.78));
      else target = lerpPt(piece, restW, r01(q, 0.8, 0.98));
      pose[u.hand] = worldToOff(target, S);
      if (q >= 0.3 && q < 0.62) bite = { hand: u.hand, size: q < 0.56 ? 1 : 1 - r01(q, 0.56, 0.62) * 0.85 };
      if (q >= 0.5 && q < 0.6) mouthOpen = true;
      if (q >= 0.6 && q < 0.88) chew = Math.abs(Math.sin(((q - 0.6) / 0.28) * Math.PI * 3.5)) * Math.min(1, (q - 0.6) * 12);
      if (q >= 0.88 && q < 0.98) swallow = Math.sin(((q - 0.88) / 0.1) * Math.PI);
    } else if (u.kind === "eat" && u.other) {
      const bites = u.bites ?? 1;
      const k = Math.min(bites - 1, Math.floor((f - u.f0) / 78));
      const t0 = u.f0 + k * 78;
      const q = (f - t0) / 78;
      const So: 1 | -1 = u.other === "R" ? 1 : -1;
      const plateHand = offToWorld(pose[u.other], So);
      const pieceX = [-24, -8, 8, 24][k % 4];
      const piece = { x: plateHand.x + pieceX * g.s, y: plateHand.y - 14 * g.s };
      const toMouth = { x: mouthW.x + faceSign * 6 * g.s, y: mouthW.y + 6 * g.s };
      const rest = pose[u.hand];
      let target: Pt;
      if (q < 0.22) target = lerpPt(offToWorld(rest, S), piece, r01(q, 0, 0.22));
      else if (q < 0.54) target = lerpPt(piece, toMouth, r01(q, 0.24, 0.52));
      else if (q < 0.8) target = lerpPt(toMouth, piece, r01(q, 0.6, 0.8));
      else target = lerpPt(piece, offToWorld(rest, S), r01(q, 0.8, 0.98));
      pose[u.hand] = worldToOff(target, S);
      if (q >= 0.2 && q < 0.6) bite = { hand: u.hand, size: q < 0.54 ? 1 : 1 - r01(q, 0.54, 0.6) * 0.8 };
      if (q >= 0.5 && q < 0.58) mouthOpen = true;
      if (q >= 0.6 && q < 0.88) chew = Math.abs(Math.sin(((q - 0.6) / 0.28) * Math.PI * 3.5)) * Math.min(1, (q - 0.6) * 12);
      if (q >= 0.88 && q < 0.97) swallow = Math.sin(((q - 0.88) / 0.09) * Math.PI);
    }
  }
  return { arms: pose, rot, bite, chew, swallow, mouthOpen };
}

/** hips can never be higher than the legs allow: when the feet are far apart (or reach towards the camera) the pelvis sinks */
export function fitPelvis(d: Dims, P0: number, feet: { L: FootView; R: FootView }, px = 0): number {
  const L = (THIGH + SHIN) * d.leg - 2.2;
  let P = P0;
  for (const S of [-1, 1] as const) {
    const ft = S > 0 ? feet.R : feet.L;
    const dx = ft.x - (px + S * 20 * d.w);
    const dy0 = Math.max(0, ft.y - ft.lift * 20);
    const vert = Math.sqrt(Math.max(0, L * L - dx * dx)) - dy0;
    P = Math.min(P, vert);
  }
  return P;
}

export function actorFrame(tl: Timeline, id: string, f: number): ActorFrame {
  const cm = tl.cast.find((c) => c.id === id)!;
  const spec = cm.spec;
  const prof = cm.profile;
  const d = tl.dims[id];
  const g0 = geo(tl, id, f);
  const eyeT = smoothTarget(tl, id, f, 4);
  const headT = smoothTarget(tl, id, f, 15);
  const me = headWorld(tl, id, f);
  const norm = (p: Pt) => ({ x: (p.x - me.x) / (Math.abs(p.x - me.x) + 240), y: (p.y - me.y) / (Math.abs(p.y - me.y) + 240) });
  const h = norm(headT);
  // v13 EYE-CONTACT: চোখ মাথার ঘোরার চেয়ে আলাদা — মণি সরাসরি লক্ষ্যের কোণ বরাবর যায় (দূরত্বে সংকুচিত নয়),
  // মাথা যতটা ঘুরেছে তা বাদ দিয়ে বাকিটা মণি সামলায়; তাই ¾-মুখে চোখাচোখিতে মণি সঠিক দিকে "লক" হয়
  const gdx = eyeT.x - me.x;
  const gdy = eyeT.y - me.y;
  const gdist = Math.hypot(gdx, gdy);
  const gm = Math.pow(Math.min(1, gdist / 150), 0.55);
  const e = { x: (gdx / (gdist || 1)) * gm, y: (gdy / (gdist || 1)) * gm * 0.9 };
  e.x = clamp(e.x * 1.25 - h.x * 0.45, -1, 1);
  // v11 STARE-RULE: কারও দিকে তাকালে মাথা কখনো ঠিক সোজা ক্যামেরার দিকে ঘোরে না — অন্তত সামান্য (¾) ঘোরানো থাকে
  const sideBias = (frand(id + "sb", 5) > 0.5 ? 1 : -1) as 1 | -1;
  if (Math.abs(h.x) < 0.16) h.x = (h.x === 0 ? sideBias : Math.sign(h.x)) * 0.16;
  if (Math.abs(e.x) < 0.1) e.x = (e.x === 0 ? sideBias : Math.sign(e.x)) * 0.1;
  const sx = (frand(id + "sx", Math.floor(f / 17)) - 0.5) * 0.12;
  const sy = (frand(id + "sy", Math.floor(f / 23)) - 0.5) * 0.1;
  const walking = !!g0.moving && g0.moving.kind === "walk" && g0.speed01 > 0.03;
  let turn = h.x * 0.9;
  if (walking && Math.abs(g0.dir.x) > 0.25) turn = lerp(turn, Math.sign(g0.dir.x) * 0.9, 0.7);
  const bodyTurn = clamp(turn * 0.55, -0.6, 0.6) * (g0.sit > 0.5 ? 0.6 : 1);
  const faceSign: 1 | -1 = turn >= 0 ? 1 : -1;
  const { face: fc, emo } = faceAt(tl, id, f);
  // ── v13 GAZE ACTING: দৃষ্টিও অভিনয় — আবেগ অনুযায়ী চোখ কোথায়/কীভাবে তাকায়
  //  দুঃখ → নিচে ও পাশে (এড়ানো) · লজ্জা → নিচে, মাঝে মাঝে চকিত উঁকি · ভয়/উদ্বেগ → ছটফটে ডার্টিং · সন্দেহ → আড়চোখ
  //  রাগ/দৃঢ় → অপলক চোখাচোখি · ভাবনা/বিভ্রান্তি → ওপরে-পাশে · একঘেয়ে → ভেসে যাওয়া · ভালোবাসা/বিস্ময় → নরম ধরে রাখা
  const keysE = tl.by[id].emos;
  let kE = -1;
  for (let i = 0; i < keysE.length; i++) if (keysE[i].f <= f) kE = i;
  const gAge = kE >= 0 ? f - keysE[kE].f : 99;
  const gW = smooth01(gAge / 12);
  const sideOf = (eyeT.x - me.x) >= 0 ? 1 : -1; // লক্ষ্য যেদিকে
  const gz = (dx: number, dy: number, w = 1) => {
    e.x += dx * gW * w;
    e.y += dy * gW * w;
  };
  switch (emo) {
    case "sad": case "disappointed": case "crying": case "tired":
      gz(-sideOf * 0.28, 0.62);
      if (emo === "crying") gz(0, Math.sin(f / 5) * 0.06);
      break;
    case "shy": case "embarrassed": {
      const c = (f + Math.floor(frand(id, 6) * 40)) % 84;
      const peek = c < 11 ? 1 : 0; // মাঝে মাঝে চকিত উঁকি
      gz(-sideOf * 0.55 * (1 - peek), 0.45 * (1 - peek));
      break;
    }
    case "fear": case "nervous": {
      const c = Math.floor((f + frand(id, 7) * 20) / 17);
      const jx = (frand(id + "dx", c) - 0.5) * 1.1;
      const jy = (frand(id + "dy", c) - 0.5) * 0.7;
      gz(jx - sideOf * 0.1, jy, emo === "fear" ? 1 : 0.7);
      break;
    }
    case "suspicious": case "disbelief":
      gz(sideOf * 0.5, -0.05); // আড়চোখ: মাথা ততটা ঘোরেনি, চোখ বেশি
      break;
    case "confused": case "bored": {
      const c = (f + Math.floor(frand(id, 8) * 50)) % 96;
      if (emo === "confused" || c < 44) gz(-sideOf * 0.4, -0.55 * (emo === "confused" ? 1 : 0.7));
      else gz(Math.sin(f / 37) * 0.35, 0.1);
      break;
    }
    default:
      break;
  }
  // স্থির-দৃষ্টির আবেগে (রাগ/দৃঢ়তা) ছোট ছটফট-আঁকড়ি বন্ধ হয় — অপলক চোখাচোখি
  const steady = emo === "angry" || emo === "menacing" || emo === "determined" || emo === "restrained-anger" || emo === "love" || emo === "awe";
  e.x = clamp(e.x, -1.1, 1.1);
  e.y = clamp(e.y, -1, 1);
  const react = reactAt(tl, id, f);
  const line = tl.lines.find((l) => l.who === id && f >= l.start && f <= l.end);
  let mouth: { shape: MouthShape; speaking: boolean } = { shape: "closed", speaking: false };
  if (line) {
    const u = (f - line.start) / Math.max(1, line.end - line.start);
    const idx = clamp(Math.floor(u * line.visemes.length), 0, line.visemes.length - 1);
    mouth = { shape: line.visemes[idx], speaking: true };
  }
  const env = (() => {
    const l = tl.lines.find((x) => x.who === id && f >= x.start - 4 && f <= x.end + 8);
    if (!l) return 0;
    return Math.min(1, (f - (l.start - 4)) / 8, (l.end + 8 - f) / 10);
  })();
  const anyTalk = tl.lines.some((l) => f >= l.start - 4 && f <= l.end + 6) ? 1 : 0;

  // drinking: head tips back slightly while the cup tilts
  let drinkTilt = 0;
  const dr = tl.by[id].uses.find((u) => u.kind === "drink" && f >= u.f0 && f <= u.f1);
  if (dr) {
    const uu = (f - dr.f0) / (dr.f1 - dr.f0);
    drinkTilt = Math.max(0, r01(uu, 0.22, 0.42) - r01(uu, 0.64, 0.82));
  }
  const tiltBase = h.x * 2.5 + (frand(id + "t", Math.floor(f / 40)) - 0.5) * 3 + Math.sin(f / 5.5) * 1.6 * env + react.tilt - faceSign * 6 * drinkTilt;

  // weight & balance
  const feet = feetOf(tl, id, f, g0, d);
  const g = { ...g0, P: fitPelvis(d, g0.P, feet) };
  let lean = 0;
  let sway = 0;
  if (walking) {
    sway = (g.stepIdx % 2 ? 1 : -1) * Math.sin(Math.PI * g.phase01) * 4.5 * g.speed01;
    lean += (Math.abs(g.dir.x) > 0.2 ? Math.sign(g.dir.x) : 0) * 5 * g.speed01 - sway * 0.55;
  } else if (g.moving && g.moving.kind === "walk") {
    const u = clamp((f - g.moving.f0) / 6, 0, 1); // anticipation: lean into the first step
    lean += Math.sign(g.dir.x || 1) * 4 * Math.sin(u * Math.PI);
  } else if (g.sit < 0.5) {
    const period = 130 + frand(id + "ws", 0) * 80;
    const off = frand(id + "wo", 1) * period;
    const k = Math.floor((f + off) / period);
    const amp = (3 + 5 * prof.fidget) * (prof.fidget < 0.15 ? 0.25 : 1);
    const a1 = (frand(id + "w", k) - 0.5) * 2 * amp;
    const a0 = (frand(id + "w", k - 1) - 0.5) * 2 * amp;
    sway = lerp(a0, a1, smooth01((f + off - k * period) / 18)) * (1 - 0.85 * Math.max(env, anyTalk * 0.6));
  }
  for (const L of tl.by[id].leans) {
    if (f < L.f0 || f > L.f1) continue;
    const tg = resolveTarget(tl, L.toward, f);
    const sgn = tg ? Math.sign(tg.x - me.x) || faceSign : faceSign;
    lean += sgn * L.amt * 10 * pulse(f, L.f0, L.f0 + 12, L.f1 - 12, L.f1);
  }
  lean += react.lean * faceSign + prof.slouch * faceSign * 4;
  // ── অবস্থা-ভিত্তিক ভঙ্গি (posture): রাগে সামনে ঝুঁকে কাঁপে, দুঃখে কুঁজো হয়ে ঝিমিয়ে পড়ে, চমকে পিছিয়ে যায়, ভয়ে/লজ্জায় গুটিয়ে যায়
  const bAv = (fc.browLa + fc.browRa) / 2;
  const bYv = (fc.browLy + fc.browRy) / 2;
  const mood = {
    anger: clamp(-bAv / 14, 0, 1) * clamp((0.35 - fc.smile) * 1.6, 0, 1),
    sad: clamp(bAv / 11, 0, 1) * clamp((0.15 - fc.smile) * 2.2, 0, 1),
    shock: clamp(-bYv / 9, 0, 1) * clamp((0.5 - fc.smile) * 2, 0, 1) * clamp(0.6 - fc.lidL * 2, 0, 1),
    shrink: clamp(((fc.blush - 0.5) * 2 + (bAv > 8 ? 0.4 : 0)) * clamp(bAv / 8, 0, 1), 0, 1),
  };
  if (!ENGINE.upgrade) { mood.anger = 0; mood.sad = 0; mood.shock = 0; mood.shrink = 0; }
  if (g.sit < 0.5 && !walking) {
    lean += faceSign * (mood.anger * 7 - mood.shock * 6 + mood.sad * 3 - mood.shrink * 3);
    lean += Math.sin(f * 1.9) * mood.anger * 1.1; // রাগে শরীর কাঁপে
    g.P -= mood.sad * 5 + mood.shrink * 3 - mood.shock * 2;
  } else if (g.sit >= 0.5) {
    lean += faceSign * (mood.anger * 5 - mood.shock * 4 + mood.sad * 5);
  }

  // ── v13 অ্যানিমেশন-নীতি স্তর (অ্যান্টিসিপেশন, ফলো-থ্রু, স্কোয়াশ-স্ট্রেচ, আবেগী ভঙ্গি, শ্রোতার অভিনয়)
  const PR = ENGINE.upgrade
    ? principlesAt(tl, id, f, { walking, speed01: g.speed01, phase01: g.phase01, sit: g.sit, fs: faceSign, expressiveness: prof.expressiveness, nodder: prof.nodder })
    : principlesAt(tl, id, f, { walking, speed01: 0, phase01: 0, sit: 1, fs: faceSign, expressiveness: 0, nodder: 0 });
  if (ENGINE.upgrade) {
    lean += PR.lean;
    g.P -= PR.dP;
  }

  // ── বসা/ওঠার মানবিক আচরণ: আগে একটু ঝুঁকে ভর দেওয়া, নামার সময় সামনে ঝোঁকা, বসে কাপড় ঠিক করা
  let sitPre = 0;
  let sitMid = 0;
  let sitPost = 0;
  const sitFwd = curSpot(tl, id, f).face;
  if (ENGINE.upgrade) {
    for (const p of tl.by[id].posts) {
      if (f >= p.f0 - 10 && f < p.f0) sitPre = (f - (p.f0 - 10)) / 10;
      else if (f >= p.f0 && f <= p.f1) sitMid = Math.sin(Math.PI * ((f - p.f0) / Math.max(1, p.f1 - p.f0)));
      else if (f > p.f1 && f < p.f1 + 16 && p.to === "sit") sitPost = (f - p.f1) / 16;
    }
    lean += sitFwd * (7 * Math.sin(sitPre * Math.PI * 0.5) + 15 * sitMid) - sitFwd * 3 * Math.sin(sitPost * Math.PI);
    g.P -= 6 * Math.sin(sitPost * Math.PI) + 3 * sitMid;
  }
  // ── v7: বসা অবস্থায় জীবন্ত ভঙ্গি – সোফায় হেলান, দুলুনি, কথা শোনার সময় সামান্য সামনে ঝোঁক
  if (ENGINE.upgrade && g.sit >= 0.5) {
    const spot0 = curSpot(tl, id, f);
    const settle = Math.min(1, (g.sit - 0.5) * 2);
    if (spot0.pose === "sofa") lean -= faceSign * 7 * settle * (1 - Math.min(1, anyTalk * 0.5));
    if (spot0.pose === "bed-cross" || spot0.pose === "cross") lean += faceSign * 2 * settle;
    lean += Math.sin(f / 61 + frand(id + "ss", 2) * 6) * 1.5 * settle + Math.sin(f / 23 + frand(id + "s2", 1) * 6) * 0.5 * settle;
    if (anyTalk && !env) lean += faceSign * 2.2 * settle;
  }
  // ── v6: শরীরের অ্যাকশন (লাফ, থাপ্পড়, তোলা, বহন…), খাওয়ার সময় সামনে ঝোঁক, শুয়ে-থাকা
  const ex = tl.extras;
  const actNow = ex.acts.filter((q) => f >= q.f0 && f <= q.f1);
  let xDy = 0, xTilt = 0, xShake = 0, xArmW = 0, xDx = 0, xRot = 0, xSwing = 0, moodFx: string | null = null;
  let xKick: Pt | null = null;
  let clipNow: { kind: string; u: number; tr: number } | null = null;
  let xNod = 0, xSqx = 1, xSqy = 1, xSpin = 0;
  let clipEmo: Emotion | null = null;
  let clipFeet: { L?: { x: number; y: number; lift: number }; R?: { x: number; y: number; lift: number } } | null = null;
  let xKickHand: Hand | null = null;
  const xArms: Partial<Record<Hand, Pt>> = {};
  let carry = carryAt(ex, id, f);
  for (const q of actNow) {
    const mine = q.who === id;
    const victim = q.to === id;
    if (!mine && !victim) continue;
    const ap = actPose(q.kind, (f - q.f0) / Math.max(1, q.f1 - q.f0), prof.dominant, faceSign, f, mine ? "actor" : "victim", { st: g.stepIdx + g.phase01, mv: walking ? Math.max(0.35, g.speed01) : 0 });
    if (mine && isClip(q.kind)) {
      clipNow = { kind: q.kind, u: (f - q.f0) / Math.max(1, q.f1 - q.f0), tr: ap.tr ?? 0 };
      xNod += ap.nod ?? 0;
      if (ap.sq) { xSqx *= ap.sq.sx; xSqy *= ap.sq.sy; }
      xSpin += ap.spin ?? 0;
      if (ap.emo) clipEmo = ap.emo;
      if (ap.feet) { clipFeet = ap.feet; }
    }
    lean += ap.lean;
    g.P -= ap.dP;
    xDy += ap.dy;
    xTilt += ap.tilt;
    xShake += ap.shake;
    if (ap.armW > xArmW) xArmW = ap.armW;
    Object.assign(xArms, ap.arms);
    if (ap.fxMood) moodFx = ap.fxMood;
    if (ap.carry) carry = ap.carry;
    xDx += ap.dx ?? 0;
    xRot += ap.rot ?? 0;
    if (ap.swing) xSwing = ap.swing;
    if (ap.kick) { xKick = ap.kick; xKickHand = prof.dominant; }
  }
  if (clipFeet) {
    // v14: মোশন-ক্লিপের পা-অফসেট (স্টেপ, কিক, এক-পায়ে দাঁড়ানো…)
    for (const side of ["L", "R"] as const) {
      const o = clipFeet[side];
      if (!o) continue;
      const ft = feet[side];
      ft.x += o.x; ft.y += o.y; ft.lift = Math.max(ft.lift, o.lift);
      if (o.lift > 0.05 || Math.abs(o.x) > 1.5) ft.planted = false;
    }
  }
  if (xKick && xKickHand) {
    // v10: লাথি – প্রধান দিকের পা সামনে-ওপরে ছোড়া (পা আর IK-তে স্বয়ংক্রিয়ভাবে বেঁকে যায়)
    const ft = feet[xKickHand === "R" ? "R" : "L"];
    ft.x += (xKick as Pt).x;
    ft.y += (xKick as Pt).y;
    ft.lift = Math.max(ft.lift, -(xKick as Pt).y);
    ft.planted = false;
  }
  for (const u of tl.by[id].uses) {
    if (u.kind === "meal" && f >= u.f0 - 8 && f <= u.f1) {
      const w = Math.min(1, (f - (u.f0 - 8)) / 14, (u.f1 - f) / 14 + 0.0);
      lean += faceSign * 9 * Math.max(0, w);
    }
  }
  const lieDeg = lieAngle(ex, id, f, curSpot(tl, id, f).face) + xRot;
  const lie01 = Math.min(1, Math.abs(lieDeg) / 80);
  if (lie01 > 0) g.P += 42 * lie01; // শরীর তোশকের ওপরে ভর দেয় (ডুবে যায় না)
  const vw = viewAt(ex, id, f);
  if (walking && g0.dir.y < -0.55 && Math.abs(g0.dir.x) < 0.75) vw.back = true; // দূরে/ভেতরে হেঁটে গেলে পেছন দেখা যায়
  const px = turn * 4 + sway;
  const breath = Math.sin(f / 22 + frand(id, 9) * 6) * 1.2 * (1 + lie01 * 2.5);
  const bob = Math.sin(f / 4.3) * 2.2 * env + react.bounce;
  const head = { px, lean, turn: clamp(turn + react.shakeX * 0.01, -1, 1), tilt: tiltBase + xTilt + (ENGINE.upgrade ? PR.tilt : 0), nodY: react.nodY + (ENGINE.upgrade ? PR.nodY : 0), bob, breath, shakeX: react.shakeX + xShake + (ENGINE.upgrade ? PR.shake : 0), eyeY: e.y, P: g.P, d, spec };
  const ar = armsOf(tl, id, f, g, d, bodyTurn, lean, faceSign, head, feet);
  if (xArmW > 0.001) {
    for (const h of ["L", "R"] as Hand[]) {
      const tg = xArms[h];
      if (tg && !holdsAt(tl, id, f).some((x) => x.hand === h && x.kind !== "plate")) ar.arms[h] = lerpPt(ar.arms[h], tg, Math.min(1, xArmW));
    }
  }
  // v12 WORKSTATION-RULE: রান্না/ধোয়া = দৃশ্যের আসল চুলা-হাঁড়ি/সিংকে; হাত সেই বস্তুর বিন্দুতে বসে (কোনো নতুন প্রপ বহন নয়)
  let work: WorkSolve | null = null;
  if (carry === "ladle" || carry === "dish") {
    const wx = g.x + xDx, wy = g.y - xDy;
    const shOf = (S: 1 | -1) => shoulderAt(d, S, g.P, bodyTurn, lean);
    work = solveWork(tl.scene, carry === "ladle" ? "cook" : "wash", { x: wx, y: wy, s: g.s, face: faceSign, f, sh: shOf });
    if (work) {
      ar.arms.L = work.arms.L;
      ar.arms.R = work.arms.R;
    }
  }
  if (lie01 > 0.05) {
    // শুয়ে: নিচের হাত মাথার নিচে (বালিশে), ওপরের হাত পেটে/কোমরে – শ্বাসের সাথে ওঠানামা
    const topH: Hand = lieDeg < 0 ? "R" : "L";
    const botH: Hand = topH === "R" ? "L" : "R";
    const sT = topH === "R" ? 1 : -1;
    const br = Math.sin(f / 22 + frand(id, 9) * 6) * 3;
    ar.arms[topH] = lerpPt(ar.arms[topH], { x: -sT * 14, y: 104 + br }, lie01);
    ar.arms[botH] = lerpPt(ar.arms[botH], { x: sT * 6, y: -68 + br * 0.5 }, lie01);
  }
  if (ar.mouthOpen) mouth = { shape: "A", speaking: true };
  const nodY = react.nodY + xNod + (ENGINE.upgrade ? PR.nodY : 0) + ar.swallow * 4 - drinkTilt * 3 + mood.sad * 8 + mood.shrink * 5 + mood.anger * 3 - mood.shock * 5;
  const holds: HoldView[] = holdsAt(tl, id, f).map((x) => ({ kind: x.kind, hand: x.hand, rot: x.hand === "both" ? 0 : ar.rot[x.hand] }));
  if (ENGINE.upgrade && (sitMid > 0.05 || sitPost > 0 || sitPre > 0.3)) {
    // হাত হাঁটু/উরুতে ভর দেয়; বসার পরে উরুর ওপর কাপড় মসৃণ করে
    const free = (h: Hand) => !holds.some((x) => x.hand === h || x.hand === "both");
    const dom = prof.dominant;
    for (const h of ["L", "R"] as Hand[]) {
      if (!free(h)) continue;
      const S = h === "R" ? 1 : -1;
      const wPush = Math.max(sitMid, sitPre * 0.6);
      const target = { x: S * 22 + sitFwd * (34 + (sitPost > 0 && h === dom ? Math.sin(sitPost * Math.PI * 2) * 22 : 0)), y: 132 + (sitPost > 0 ? 6 : 0) };
      const k = Math.min(1, wPush * 1.2 + (sitPost > 0 && h === dom ? Math.sin(sitPost * Math.PI) : 0));
      ar.arms[h] = lerpPt(ar.arms[h], target, k);
    }
  }
  const lit = tl.events.some((ev) => ev.name === "candle" && f >= ev.f + 8);
  const fcBase: Face = {
    ...fc,
    browLy: fc.browLy - react.brow * 5 + (ENGINE.upgrade ? PR.brow : 0),
    browRy: fc.browRy - react.brow * 5 + (ENGINE.upgrade ? PR.brow : 0),
    smile: clamp(fc.smile + react.smile * 0.35, -1, 1),
    cheek: clamp(fc.cheek + react.smile * 0.3, 0, 1),
    lidL: fc.lidL + react.slowBlink * 0.1,
    lidR: fc.lidR + react.slowBlink * 0.1,
  };
  // ── v7: মাইক্রো-এক্সপ্রেশন (ভুরুর ঝিলিক, হাসির কাঁপন, শোনার সময় সতর্ক ভুরু) + শোয়ার সময় ঘুম-ঘুম মুখ + চোখ-টেপা ও হাসির দুলুনি
  let fcOut: Face = fcBase;
  if (ENGINE.upgrade) {
    const ph1 = frand(id + "mb", 1) * 40;
    const flick = Math.pow(Math.max(0, Math.sin(f / 37 + ph1)), 26);
    const flick2 = Math.pow(Math.max(0, Math.sin(f / 53 + ph1 * 0.7)), 30);
    const listening = anyTalk && !line ? 1 : 0;
    fcOut = {
      ...fcBase,
      browLy: fcBase.browLy - flick * 3.4 - listening * 2,
      browRy: fcBase.browRy - flick * 1.6 - flick2 * 3 - listening * 1.2,
      smile: clamp(fcBase.smile + Math.sin(f / 83 + ph1) * 0.045, -1, 1),
      skew: fcBase.skew + Math.sin(f / 71 + ph1) * 0.05,
    };
    if (emo === "wink") { const wv = Math.max(0, Math.sin(f / 11)); fcOut.lidL = 0.1 + 0.9 * wv * wv; }
    if (emo === "giggle" || emo === "laugh" || emo === "joy") { xShake += Math.sin(f * 1.5) * 1.6; }
    if (emo === "cheeky") { fcOut.tongue = 1; }
    if (lie01 > 0.2 && !line) fcOut = mixFace(fcOut, FACES.sleepy, 0.55 * lie01);
    if (clipEmo && !line && FACES[clipEmo]) fcOut = mixFace(fcOut, FACES[clipEmo], 0.85);
  }
  return {
    id,
    spec,
    d,
    prof,
    x: g.x + xDx,
    y: g.y - xDy,
    s: g.s,
    visible: g.visible,
    turn: head.turn,
    bodyTurn,
    face: faceSign,
    sit: g.sit,
    P: g.P,
    walk: Math.PI * (g.stepIdx + g.phase01),
    moving: walking,
    fc: fcOut,
    emo,
    blink: blinkAt(tl, id, f, react.slowBlink * 0.85),
    mouth,
    chew: ar.chew,
    swallow: ar.swallow,
    laugh: react.laugh || (fc.smile > 0.95 && fc.cheek > 0.7 && !mouth.speaking),
    eye: { x: e.x + sx * (steady ? 0.25 : 1), y: e.y + sy * (steady ? 0.25 : 1) },
    target: eyeT,
    tilt: tiltBase + xTilt + (ENGINE.upgrade ? PR.tilt : 0),
    nodY,
    shakeX: react.shakeX + xShake + (ENGINE.upgrade ? PR.shake : 0),
    bob,
    px,
    lean,
    arms: ar.arms,
    holds,
    bite: ar.bite,
    litCandle: lit,
    pay: tl.exch.some((e) => e.kind === "money" && e.from === id && f >= e.f0 - 6 && f <= e.f1 + 4) ? 1 : 0,
    showBackpack: spec.backpack && tl.scene.id !== "flat" && tl.scene.id !== "rainy-home" && tl.scene.id !== "tea-stall",
    breath,
    sitFace: curSpot(tl, id, f).face,
    feet,
    eyeY: e.y,
    view: vw.back ? "back" : "front",
    flipX: vw.flipX,
    rot: lieDeg,
    lie: lie01,
    lift: xDy,
    carry: work ? null : carry,
    work,
    moodFx,
    swing: xSwing,
    pose: g.sit > 0.5 ? curSpot(tl, id, f).pose ?? null : null,
    sq: ENGINE.upgrade ? { sx: PR.sx * xSqx, sy: PR.sy * xSqy } : { sx: xSqx, sy: xSqy },
    spin: xSpin,
    clip: clipNow,
    sob: ENGINE.upgrade ? clamp(PR.sob + (emo === "crying" ? 0.8 : 0), 0, 1) : 0,
    gaze: { dist: gdist / Math.max(0.3, g.s), pupil: pupilOf(emo, fc), contact: !!tl.by[lastCounterpart(tl, id, f) ?? ""] && gdist > 0, look: { x: e.x, y: e.y } },
  };
}

/** পিউপিল-মাপ: বিস্ময়/ভয়/ভালোবাসা/আনন্দে বড়, রাগ/সন্দেহে ছোট (ডিজনি-স্টাইল "চোখের প্রাণ") */
function pupilOf(emo: Emotion, fc: Face): number {
  const big = emo === "surprised" || emo === "fear" || emo === "awe" || emo === "love" || emo === "excited" || emo === "joy" || emo === "crying" ? 1 : 0;
  const small = emo === "angry" || emo === "menacing" || emo === "suspicious" || emo === "disgust" || emo === "devilish" || emo === "restrained-anger" ? 1 : 0;
  return clamp(1 + big * 0.2 - small * 0.2 + Math.max(0, -fc.lidL) * 0.3, 0.75, 1.3);
}

export function ctxAt(tl: Timeline, f: number): SceneCtx {
  let door = 0;
  let black = 0;
  let candle = 0;
  let flash = 0;
  for (const e of tl.events) {
    if (f < e.f) continue;
    if (e.name === "door-open") door = ramp(f, e.f, e.f + 12);
    else if (e.name === "door-close") door = 1 - ramp(f, e.f, e.f + 22);
    else if (e.name === "blackout") black = ramp(f, e.f, e.f + 14);
    else if (e.name === "lights") black = 1 - ramp(f, e.f, e.f + 16);
    else if (e.name === "candle") candle = ramp(f, e.f, e.f + 18);
    else if (e.name === "thunder") {
      const dd = f - e.f;
      if (dd < 26) flash = Math.max(flash, Math.exp(-dd / 6) * (0.55 + 0.45 * Math.pow(Math.sin(dd * 1.9), 2)));
    }
  }
  // v10 নিয়ম (NET-RULE): মশারি শুধু ঘুমানোর/খাটে-বসার গল্পে। কেউ আয়নার সামনে/আয়নার কাছে থাকলে, অথবা আয়নার অ্যাকশন থাকলে
  // মশারি কখনোই টাঙানো থাকবে না – ফ্রেম-ভিত্তিক পরীক্ষা, তাই মাঝপথে কেউ আয়নায় এলেও মশারি নেমে যায়।
  let net: boolean | undefined;
  if (tl.scene.id === "bedroom") {
    const mirrorSpot = tl.scene.spots.find((sp) => sp.id === "mirror");
    const mirrorUse = tl.extras.acts.some((a) => a.kind === "mirror") || tl.cast.some((c) => c.spot === "mirror");
    const nearMirror = !!mirrorSpot && tl.cast.some((c) => {
      const g = geo(tl, c.id, f);
      return Math.abs(g.x - mirrorSpot.x) < 190 && Math.abs(g.y - mirrorSpot.y) < 90;
    });
    const inBed = tl.cast.some((c) => c.spot.startsWith("bed")) || tl.extras.acts.some((a) => a.kind === "lie");
    net = !mirrorUse && !nearMirror && (inBed || tl.story.key === "bedroom");
  }
  return { f, doorOpen: door, blackout: black, candle, flash, net, variant: ((tl.seed * 9301 + 49297) % 233280) / 233280 };
}

/** when a line's bubble is on screen – it makes room as soon as the next line starts (never two crowded bubbles by default) */
export function bubbleWindow(tl: Timeline, l: LineRec) {
  let nextStart = Infinity;
  for (const o of tl.lines) if (o.id !== l.id && o.start > l.start && o.start < nextStart) nextStart = o.start;
  return { appear: l.start - 3, vanish: Math.max(l.end + 2, Math.min(l.end + 12, nextStart - 4)) };
}

export interface FrameData {
  f: number;
  ctx: SceneCtx;
  actors: ActorFrame[];
  narr: NarrRec | null;
  lines: LineRec[];
  props: ReturnType<typeof surfaceAt>;
}

export function frameOf(tl: Timeline, f: number): FrameData {
  const ctx = ctxAt(tl, f);
  const actors = tl.cast.map((c) => actorFrame(tl, c.id, f));
  for (const a of actors) {
    if (!a.work) continue;
    ctx.work = ctx.work ?? {};
    if (a.work.kind === "cook") {
      ctx.work.cook = { hand: handWorldOf(a, a.work.hand), tip: a.work.tip, face: a.face, s: a.s, skin: a.spec.skin, hand2: handWorldOf(a, a.work.hand === "R" ? "L" : "R") };
    } else {
      ctx.work.wash = { hands: { L: handWorldOf(a, "L"), R: handWorldOf(a, "R") }, s: a.s, skin: a.spec.skin, scrub: a.work.scrub };
    }
  }
  if (ctx.candle > 0.01) {
    for (const a of actors) {
      const c = a.holds.find((hd) => hd.kind === "candle");
      if (!c) continue;
      const hw = handWorldOf(a, c.hand === "L" ? "L" : "R");
      ctx.lightAt = { x: hw.x, y: hw.y - 40 * a.s };
    }
  }
  return {
    f,
    ctx,
    actors,
    narr: tl.narr.find((n) => f >= n.f0 && f <= n.f1) ?? null,
    lines: tl.lines.filter((l) => {
      const w = bubbleWindow(tl, l);
      return f >= w.appear && f <= w.vanish;
    }),
    props: surfaceAt(tl, f),
  };
}

export { handWorldOf };

/** cheap evaluator for foot / footprint checks (no gaze or arm computation) */
export function feetAt(tl: Timeline, id: string, f: number) {
  const g0 = geo(tl, id, f);
  const feet = feetOf(tl, id, f, g0, tl.dims[id]);
  return { g: { ...g0, P: fitPelvis(tl.dims[id], g0.P, feet) }, feet };
}
