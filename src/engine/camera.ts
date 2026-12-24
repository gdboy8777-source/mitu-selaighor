import type { Timeline, CamKey } from "./timeline";
import { bubbleWindow, frameOf, geo, handWorldOf, headWorld } from "./perform";
import { clamp, easeInOut, lerp } from "./math";
import { cameraProject, layoutBubbles } from "./bubbles";
import { ENGINE } from "./fx";
import { CALM } from "./cinema/rules";

// ───────────────────────── automatic camera director ─────────────────────────
function frameShot(tl: Timeline, ids: string[], f: number, solo: number, mul: number): { cx: number; cy: number; z: number } {
  let vis = ids.filter((i) => tl.by[i] && f >= tl.init[i].appear && f < tl.init[i].vanish);
  if (!vis.length) return { cx: 960, cy: 560, z: 1 };
  // v18 · BYSTANDER-IN-FRAME: ফ্রেমের মানুষের কাছে (≤ bystanderPx) থাকা অন্য দৃশ্যমান চরিত্রকেও ফ্রেমে ঢোকাও — কেউ অর্ধেক কাটা পড়বে না
  const fitIds = vis.slice();
  if (CALM.on) {
    const near = tl.cast.map((c) => c.id).filter((i) => !vis.includes(i) && tl.by[i] && f >= tl.init[i].appear + 4 && f < tl.init[i].vanish - 4);
    const xs0 = vis.map((i) => geo(tl, i, f).x);
    let lo0 = Math.min(...xs0), hi0 = Math.max(...xs0);
    for (const i of near) { const gx = geo(tl, i, f).x; if (gx > lo0 - CALM.bystanderPx && gx < hi0 + CALM.bystanderPx) { fitIds.push(i); lo0 = Math.min(lo0, gx); hi0 = Math.max(hi0, gx); } }
  }
  const gs = vis.map((i, k) => ({ g: geo(tl, i, f), w: k === 0 && !CALM.on ? 1.4 : 1 })); // v16: বক্তা বদলালেও ফ্রেম এক (ক্যামেরা বক্তার সাথে দুলবে না)
  const xs = gs.map((o) => o.g.x);
  const span = Math.max(...xs) - Math.min(...xs);
  const wsum = gs.reduce((n, o) => n + o.w, 0);
  let mx = gs.reduce((n, o) => n + o.g.x * o.w, 0) / wsum;
  const feet = gs.reduce((n, o) => n + o.g.y, 0) / gs.length;
  let z0 = vis.length === 1 ? (CALM.on ? Math.min(solo, CALM.soloZoom + (solo > 1.3 ? 0 : solo - 1.12)) : solo) : clamp((1920 * 0.86) / (span + 540), 1.04, CALM.on ? CALM.groupZoomMax : 1.5);
  let z = Math.max(1, z0 * mul); // never wider than the painted scene
  if (CALM.on) {
    z = Math.min(z, CALM.maxZoom);
    // সবাইকে (বাইস্ট্যান্ডারসহ) পাশে edgePad রেখে ফ্রেমে আনো: দরকারে জুম কমাও, মাঝখানে সরো
    const fx = fitIds.map((i) => geo(tl, i, f).x), lo = Math.min(...fx) - CALM.edgePad, hi = Math.max(...fx) + CALM.edgePad;
    const zFit = 1920 / Math.max(1, hi - lo);
    if (zFit < z) { z = Math.max(1, zFit); if (fitIds.length > vis.length || vis.length > 1) mx = (lo + hi) / 2; }
    else if (fitIds.length > vis.length) mx = clamp(mx, hi - 960 / z, lo + 960 / z);
  }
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
  return { x: (g.x + r.x) / 2, y: (g.y + r.y) / 2 - 60, z: CALM.on ? CALM.insertZoomMax : 2.3 };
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
    let dx = SOFT.has(emo) || HARD.has(emo) ? 0 : ((li % 3) - 1) * 46;
    if (CALM.on) { push = SOFT.has(emo) || HARD.has(emo) ? CALM.maxLinePush : 0; dx = 0; } // v16: সংলাপে ক্যামেরা স্থির
    shots.push({ a: l.start - (CALM.on ? CALM.lineLeadFrames : 12), b: l.end + 8, ids: [l.who, ...listeners], solo: 1.34, mul: mul["l" + l.id] ?? 1, push, dx });
    const react = listeners.find((n) => tl.by[n] && l.end + 20 < tl.init[n].vanish && tl.init[n].appear < l.start);
    if (!CALM.noReactionZoom && (SOFT.has(emo) || HARD.has(emo)) && react && l.end - l.start > 36) {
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
      if (m.kind === "walk" && m.f1 - m.f0 > 36 && !(m as { tail?: boolean }).tail && (!CALM.on || Math.hypot(m.to.x - m.from.x, m.to.y - m.from.y) > CALM.walkTrackMinPx)) {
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
    if (a - last > (CALM.on ? 320 : 70)) { // v16: শটের মাঝে ছোট ফাঁকে ওয়াইডে ফিরে আবার জুম-ইন (পাম্পিং) নয় — ফ্রেমিং ধরে ধীরে গড়ায়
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
  if (CALM.on) {
    // v16 · DEAD-ZONE: ছোট সরণ (৯০px / ০.০৯ জুম) = ক্যামেরা নড়বে না। একই ফ্রেমিং ধরে থাকে — "বারবার খালি নড়ে" বন্ধ।
    for (let i = 1; i < out.length; i++) {
      const p = out[i - 1], k = out[i];
      if (Math.abs(k.cx - p.cx) * k.z < CALM.holdPx && Math.abs(k.z - p.z) < CALM.holdZ && Math.abs(k.cy - p.cy) * k.z < CALM.holdPx) out[i] = { ...k, cx: p.cx, cy: p.cy, z: p.z };
    }
  }
  return out;
}

/** v16 · ক্যামেরা-পথের মসৃণ রূপ (zero-phase গসিয়ান) — চাবি-ফ্রেমের ঝটকা, ওভারশুট ও ছোট কাঁপুনি মুছে ফেলে */
const smoothCache = new WeakMap<object, { cx: Float32Array; cy: Float32Array; lz: Float32Array }>();
function rawAt(K: CamKey[], f: number) {
  let i = 0;
  while (i < K.length - 2 && f >= K[i + 1].f) i++;
  const a = K[i];
  const b = K[i + 1] ?? a;
  const e = easeInOut(clamp((f - a.f) / Math.max(1, b.f - a.f), 0, 1));
  return { cx: lerp(a.cx, b.cx, e), cy: lerp(a.cy, b.cy, e), z: Math.max(1, lerp(a.z, b.z, e)) };
}
function smoothed(tl: Timeline) {
  const K = tl.camera;
  let hit = smoothCache.get(K);
  if (hit && hit.cx.length === tl.duration + 1) return hit;
  const N = tl.duration + 1;
  const cx = new Float32Array(N), cy = new Float32Array(N), lz = new Float32Array(N);
  for (let f = 0; f < N; f++) { const r = rawAt(K, f); cx[f] = r.cx; cy[f] = r.cy; lz[f] = Math.log(r.z); }
  const sg = CALM.smoothSigma, R = Math.ceil(sg * 3);
  const w: number[] = []; let ws = 0;
  for (let j = -R; j <= R; j++) { const g = Math.exp(-(j * j) / (2 * sg * sg)); w.push(g); ws += g; }
  const blur = (src: Float32Array) => {
    const o = new Float32Array(N);
    for (let f = 0; f < N; f++) {
      let acc = 0;
      for (let j = -R; j <= R; j++) { const q = Math.min(N - 1, Math.max(0, f + j)); acc += src[q] * w[j + R]; }
      o[f] = acc / ws;
    }
    return o;
  };
  // v17 · SLEW-LIMIT (zero-phase): ক্যামেরা কখনো নির্দিষ্ট গতির বেশি ছোটে না — সামনে-পেছনে দুই পাসের গড়, তাই গতি-সীমা মেনেও
  // চরিত্র ফ্রেমে থাকে (পথ আগে থেকে ধীরে শুরু হয়, দেরিতে থামে)। তারপর হালকা মসৃণ করা, যাতে শুরু-শেষ নরম হয়।
  const slew = (src: Float32Array, v: number) => {
    const a = Float32Array.from(src), b = Float32Array.from(src);
    for (let i = 1; i < N; i++) a[i] = Math.max(a[i - 1] - v, Math.min(a[i - 1] + v, a[i]));
    for (let i = N - 2; i >= 0; i--) b[i] = Math.max(b[i + 1] - v, Math.min(b[i + 1] + v, b[i]));
    const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = (a[i] + b[i]) / 2; return o;
  };
  const soft = (src: Float32Array, sg2: number) => { const R2 = Math.ceil(sg2 * 3), o = new Float32Array(N); let tw = 0; const ww: number[] = []; for (let j = -R2; j <= R2; j++) { const g = Math.exp(-(j * j) / (2 * sg2 * sg2)); ww.push(g); tw += g; } for (let i = 0; i < N; i++) { let acc = 0; for (let j = -R2; j <= R2; j++) acc += src[Math.min(N - 1, Math.max(0, i + j))] * ww[j + R2]; o[i] = acc / tw; } return o; };
  hit = { cx: soft(slew(blur(cx), CALM.maxPanPxPerFrame), 6), cy: soft(slew(blur(cy), CALM.maxPanPxPerFrame), 6), lz: soft(slew(blur(lz), CALM.maxLogZoomPerFrame), 6) };
  smoothCache.set(K, hit);
  return hit;
}

export function cameraAt(tl: Timeline, f: number) {
  if (CALM.on && tl.camera.length > 1 && f >= 0 && f <= tl.duration) {
    const sm = smoothed(tl), q = Math.round(f);
    return { cx: sm.cx[q], cy: sm.cy[q], z: Math.max(1, Math.exp(sm.lz[q])) };
  }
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
  if (CALM.on) {
    // v16 · SPEAKER-IN-FRAME: ক্যামেরা শান্ত রাখতে ডেড-জোন/স্মুথিং ব্যবহার হয়; তাই প্রতিটি সংলাপে বক্তা ফ্রেমের ভেতরে আছে কিনা
    // যাচাই করে — না থাকলে সেই সংলাপের আগে ধীরে একবার পুনর্বিন্যাস (একটিমাত্র সংশোধনী-গ্লাইড) বসে।
    for (let pass = 0; pass < 3; pass++) {
      const fix: CamKey[] = [];
      const win: [number, number][] = [];
      for (const l of tl.lines) {
        let bad = false;
        for (let f = l.start; f <= l.end && !bad; f += 6) {
          const cam = cameraAt(tl, f);
          if (!tl.init[l.who] || f < tl.init[l.who].appear || f >= tl.init[l.who].vanish) continue;
          const h = headWorld(tl, l.who, f);
          const sx = 960 + (h.x - cam.cx) * cam.z, sy = 540 + (h.y - cam.cy) * cam.z;
          if (!(sx > 170 && sx < 1750 && sy > 150 && sy < 940)) bad = true;
        }
        if (!bad) continue;
        const mid = Math.round((l.start + l.end) / 2);
        const near = l.to.filter((n) => tl.by[n] && Math.abs(geo(tl, n, mid).x - geo(tl, l.who, mid).x) < 520);
        const c = frameShot(tl, [l.who, ...near], mid, 1.25, 0.95); // শ্রোতা কাছে থাকলে দুজনই, নইলে শুধু বক্তা
        fix.push({ f: Math.max(1, l.start - 12), ...c }, { f: l.end + 4, ...c });
        win.push([Math.max(1, l.start - 12), l.end + 4]);
      }
      if (!fix.length) break;
      // সংলাপ-জানালার ভেতরের অন্য সব কি-ফ্রেম সরে যায় — বক্তা কথা বলার সময় ক্যামেরা অন্যদিকে ছুটে যাবে না
      const merged = [...keys.filter((k) => !win.some(([a, b]) => k.f >= a - 3 && k.f <= b + 3)), ...fix].sort((p, q) => p.f - q.f);
      const out: CamKey[] = [];
      for (const k of merged) { const pr = out[out.length - 1]; out.push(pr && k.f <= pr.f ? { ...k, f: pr.f + 1 } : k); }
      keys = out;
      tl.camera = keys;
    }
  }
  return keys;
}
