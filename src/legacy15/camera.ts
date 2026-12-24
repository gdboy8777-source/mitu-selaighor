import type { Timeline, CamKey } from "./timeline";
import { bubbleWindow, frameOf, geo, handWorldOf } from "./perform";
import { clamp, easeInOut, lerp } from "./math";
import { cameraProject, layoutBubbles } from "./bubbles";
import { ENGINE } from "./fx";

// ───────────────────────── automatic camera director ─────────────────────────
function frameShot(tl: Timeline, ids: string[], f: number, solo: number, mul: number): { cx: number; cy: number; z: number } {
  const vis = ids.filter((i) => tl.by[i] && f >= tl.init[i].appear && f < tl.init[i].vanish);
  if (!vis.length) return { cx: 960, cy: 560, z: 1 };
  const gs = vis.map((i, k) => ({ g: geo(tl, i, f), w: k === 0 ? 1.4 : 1 }));
  const xs = gs.map((o) => o.g.x);
  const span = Math.max(...xs) - Math.min(...xs);
  const wsum = gs.reduce((n, o) => n + o.w, 0);
  const mx = gs.reduce((n, o) => n + o.g.x * o.w, 0) / wsum;
  const feet = gs.reduce((n, o) => n + o.g.y, 0) / gs.length;
  const z0 = vis.length === 1 ? solo : clamp((1920 * 0.86) / (span + 540), 1.04, 1.5);
  const z = Math.max(1, z0 * mul); // never wider than the painted scene
  const h = 540 / z;
  const lo = feet + 50 - h;
  const hi = feet - 560 + h;
  const cy = clamp((lo + hi) / 2, h - 40, 1080 - h + 40);
  const cx = clamp(mx, tl.scene.bounds.x0 + 960 / z - 60, tl.scene.bounds.x1 - 960 / z + 60);
  return { cx, cy, z };
}

/** হাতবদলের আসল হাত-অবস্থান (দাতার ও গ্রহীতার হাত) – ক্যামেরা ঠিক সেখানে জুম করে */
function insertAt(tl: Timeline, e: Timeline["exch"][number]): { x: number; y: number; z: number } {
  const hand = (id: string, f: number, h: "L" | "R" | "both") => {
    const a = frameOf(tl, f).actors.find((x) => x.id === id);
    return a ? handWorldOf(a, h === "both" ? "R" : h) : e.M;
  };
  const g = hand(e.from, e.fT - 4, e.giverHand);
  const r = hand(e.to, e.fT + 4, e.recvHand);
  return { x: (g.x + r.x) / 2, y: (g.y + r.y) / 2 - 60, z: 2.3 };
}

function build(tl: Timeline, mul: Record<string, number>): CamKey[] {
  type Shot = { a: number; b: number; ids: string[]; solo: number; mul: number; ins?: { x: number; y: number; z: number }; push?: number; dx?: number; track?: number };
  const shots: Shot[] = [];
  // v13 (Staging / Direction): ক্যামেরা আর "শুধু জুম-ইন, জুম-আউট" নয় — প্রতিটি শটের একটা উদ্দেশ্য আছে:
  //   আবেগের লাইনে ধীর পুশ-ইন (সাদা-সিধে লাইনে হালকা বিপরীত পুল-আউট/ট্রাক, যাতে একঘেয়ে না হয়),
  //   আবেগী লাইনের শেষে শ্রোতার "রিঅ্যাকশন শট", হাঁটায় লিড-রুমসহ ট্র্যাকিং, প্রস্থানে ফ্রেম খালি হওয়া পর্যন্ত অপেক্ষা।
  const SOFT = new Set(["sad", "disappointed", "crying", "tired", "worried", "fear", "nervous", "embarrassed", "shy", "love", "awe"]);
  const HARD = new Set(["angry", "joy", "surprised", "excited", "laugh", "restrained-anger", "menacing", "disbelief"]);
  tl.lines.forEach((l, li) => {
    const listeners = l.to.filter((n) => tl.by[n]);
    const emo = l.emo ?? "neutral";
    let push = li % 2 === 0 ? 0.04 : -0.03;
    if (SOFT.has(emo)) push = 0.13;
    else if (HARD.has(emo) || l.text.includes("!")) push = 0.09;
    const dx = SOFT.has(emo) || HARD.has(emo) ? 0 : ((li % 3) - 1) * 46;
    shots.push({ a: l.start - 12, b: l.end + 8, ids: [l.who, ...listeners], solo: 1.34, mul: mul["l" + l.id] ?? 1, push, dx });
    const react = listeners.find((n) => tl.by[n] && l.end + 20 < tl.init[n].vanish && tl.init[n].appear < l.start);
    if ((SOFT.has(emo) || HARD.has(emo)) && react && l.end - l.start > 36) {
      shots.push({ a: l.end - 4, b: l.end + 30, ids: [react], solo: 1.52, mul: mul["r" + l.id] ?? 1, push: 0.06 });
    }
  });
  for (const e of tl.exch) {
    if (ENGINE.v8) {
      // v8: হাতবদলের সময় ক্যামেরা হাত ও জিনিসের (কাপ/টাকা/থালা) কাছে যায় – দর্শক দেখে কী হাত থেকে হাতে যাচ্ছে
      shots.push({ a: e.f0 - 12, b: e.f1 + 12, ids: [e.from, e.to], solo: 1.3, mul: mul["h" + e.pid + e.f0] ?? 1, ins: insertAt(tl, e) });
    } else shots.push({ a: e.f0 - 8, b: e.f1 + 6, ids: [e.from, e.to], solo: 1.3, mul: mul["e" + e.pid + e.f0] ?? 1 });
  }
  for (const id of Object.keys(tl.by)) {
    for (const m of tl.by[id].moves) {
      if (m.kind === "walk" && m.f1 - m.f0 > 36) {
        const leaves = tl.init[id].vanish < m.f1 + 6;
        shots.push({ a: m.f0 - 4, b: m.f1 + (leaves ? 16 : 0), ids: [id], solo: 1.12, mul: mul["m" + id + m.f0] ?? 1, track: Math.sign(m.to.x - m.from.x) || 1 });
      }
    }
    for (const u of tl.by[id].uses) if (u.kind === "write" || u.kind === "eat" || u.kind === "drink") shots.push({ a: u.f0 - 6, b: u.f1 + 6, ids: [id], solo: 1.3, mul: mul["u" + id + u.f0] ?? 1 });
  }
  shots.sort((p, q) => p.a - q.a);
  const wide = { cx: 960, cy: 560, z: 1 };
  const keys: CamKey[] = [{ f: 0, ...wide }];
  let last = 0;
  for (const s of shots) {
    const a = Math.max(s.a, last + 8);
    const b = Math.max(s.b, a + 10);
    if (a - last > 70) {
      keys.push({ f: last + 14, ...wide });
      keys.push({ f: a - 14, ...wide });
    }
    const mid = Math.round((a + b) / 2);
    let c = frameShot(tl, s.ids, mid, s.solo, s.mul);
    let c2 = c;
    const fit = (q: { cx: number; cy: number; z: number }) => {
      const z = Math.max(1, q.z);
      return { cx: clamp(q.cx, tl.scene.bounds.x0 + 960 / z - 60, tl.scene.bounds.x1 - 960 / z + 60), cy: q.cy, z };
    };
    if (s.track) {
      // ট্র্যাকিং: ক্যামেরা হাঁটা-মানুষের সাথে সরে, সামনের দিকে বাড়তি জায়গা (lead room) রেখে
      c = fit({ ...frameShot(tl, s.ids, a + 6, s.solo, s.mul), cx: frameShot(tl, s.ids, a + 6, s.solo, s.mul).cx + s.track * 110 });
      const e1 = frameShot(tl, s.ids, Math.min(b, tl.init[s.ids[0]].vanish - 2), s.solo, s.mul);
      c2 = fit({ ...e1, cx: e1.cx + s.track * 110 });
    } else if (s.push !== undefined && !s.ins) {
      c2 = fit({ cx: c.cx + (s.dx ?? 0), cy: c.cy + (s.push > 0.1 ? -12 : 0), z: c.z * (1 + s.push) });
      if (s.push < 0) c = fit({ ...c, z: c.z * 1.0 });
    }
    if (s.ins) {
      const z = Math.max(1, s.ins.z * s.mul);
      const h = 540 / z;
      c = { cx: clamp(s.ins.x, tl.scene.bounds.x0 + 960 / z - 60, tl.scene.bounds.x1 - 960 / z + 60), cy: clamp(s.ins.y, h - 40, 1080 - h + 40), z };
    }
    keys.push({ f: a, ...c });
    keys.push({ f: b, ...(s.ins ? c : c2) });
    last = b;
  }
  keys.push({ f: Math.max(last + 20, tl.duration - 50), ...wide, z: 1.04 });
  keys.push({ f: tl.duration, ...wide, z: 1.07 });
  const out: CamKey[] = [];
  for (const k of keys) {
    const prev = out[out.length - 1];
    if (prev && k.f <= prev.f) out.push({ ...k, f: prev.f + 1 });
    else out.push(k);
  }
  return out;
}

export function cameraAt(tl: Timeline, f: number) {
  const K = tl.camera;
  let i = 0;
  while (i < K.length - 2 && f >= K[i + 1].f) i++;
  const a = K[i];
  const b = K[i + 1] ?? a;
  const e = easeInOut(clamp((f - a.f) / Math.max(1, b.f - a.f), 0, 1));
  // v13: বড় সরণে অপারেটরের হাতের মতো — শুরুতে সামান্য উল্টো-টান (anticipation), শেষে সামান্য ছাড়িয়ে থিতু (overshoot/settle)
  const big = Math.abs(a.cx - b.cx) > 140 || Math.abs(a.z - b.z) > 0.22;
  const u = big ? e + 0.035 * Math.sin(Math.PI * e) * (e > 0.5 ? 1 : -0.6) : e;
  return { cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), z: Math.max(1, lerp(a.z, b.z, u)) };
}

/** lines whose speech bubbles cannot be placed safely at some frame of their on-screen life */
export function failingLines(tl: Timeline): { lineId: number; f: number; why: string }[] {
  const bad: { lineId: number; f: number; why: string }[] = [];
  const seen = new Set<string>();
  for (const l of tl.lines) {
    const win = bubbleWindow(tl, l);
    for (let f = win.appear; f <= win.vanish; f += 2) {
      if (f < 0 || f >= tl.duration) continue;
      const cam = cameraAt(tl, f);
      const lay = layoutBubbles(tl, frameOf(tl, f), cameraProject(cam), cam.z);
      for (const x of lay.failed) {
        const k = x.lineId + ":" + Math.floor(f / 24);
        if (!seen.has(k)) {
          seen.add(k);
          bad.push({ lineId: x.lineId, f, why: x.why });
        }
      }
    }
  }
  return bad;
}

/**
 * Build the shot list, then RE-CHECK every bubble against the real camera path.
 * Shots whose bubbles cannot be placed safely are recomposed (pulled back) – never silently accepted.
 */
export function buildCamera(tl: Timeline): CamKey[] {
  const mul: Record<string, number> = {};
  let keys = build(tl, mul);
  tl.camera = keys;
  for (let iter = 0; iter < 6; iter++) {
    const bad = failingLines(tl);
    if (!bad.length) break;
    for (const b of bad) {
      // the bubble may be fine in its own shot but lose its safe spot while the camera glides to the neighbouring shot
      const dn = (k: string) => (mul[k] = Math.max(0.6, (mul[k] ?? 1) * 0.88));
      for (const l of tl.lines) if (b.f >= l.start - 18 && b.f <= l.end + 16) { dn("l" + l.id); dn("r" + l.id); }
      for (const e of tl.exch) if (b.f >= e.f0 - 16 && b.f <= e.f1 + 14) { dn("e" + e.pid + e.f0); if (b.f >= e.fT - 30 && b.f <= e.fT + 30) dn("h" + e.pid + e.f0); }
      for (const id of Object.keys(tl.by)) {
        for (const u of tl.by[id].uses) if (b.f >= u.f0 - 14 && b.f <= u.f1 + 14) dn("u" + id + u.f0);
        for (const m of tl.by[id].moves) if (m.kind === "walk" && b.f >= m.f0 - 14 && b.f <= m.f1 + 14) dn("m" + id + m.f0);
      }
    }
    tl.recomposed++;
    keys = build(tl, mul);
    tl.camera = keys;
  }
  return keys;
}
