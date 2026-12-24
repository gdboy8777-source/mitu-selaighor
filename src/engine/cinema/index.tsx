import React from "react";
import type { Timeline } from "../timeline";
import { actorFrame, geo, handWorldOf, headWorld } from "../perform";
import { CLIPS } from "../motion/kit";
import { frand } from "../math";
import { CALM, DUTCH, ZOOM } from "./rules";

// ════════════════════════════════════════════════════════════════════════════════════════
//  v14 · CINEMA LAYER — "পরিচালকের কাট"
//  আগে: ক্যামেরা = ওয়াইড ↔ জুম-ইন/আউট ↔ ধীর প্যান। এখন: প্রতিটি টাইমলাইন থেকে একটি *শট-প্ল্যান* তৈরি হয়
//  (অ্যাকশন, সংলাপ, লেখা/খাওয়া, তাকানো, শুরু-শেষ) — আসল কাট, ক্লোজআপ, POV, ডাচ, ভার্টিগো, ক্র্যাশ-জুম, ট্র্যাকিং,
//  অরবিট, ক্রেন, খাতার ইনসার্ট, চোখ-খোলা/আইরিস ওপেনিং, স্পিড-র‍্যাম্প, DOF, ইমোশন-গ্রেড।
//  সবই (timeline, frame)-এর খাঁটি ফাংশন — রেন্ডার, QA ও স্টিল একই ফল পায়।
// ════════════════════════════════════════════════════════════════════════════════════════

export type ShotKind =
  | "ecu-eyes" | "cu" | "ecu-hands" | "ots" | "pov" | "low" | "high" | "dutch" | "vertigo" | "crash"
  | "track-low" | "orbit" | "crane-down" | "crane-up" | "push" | "pull";
export interface Shot { why?: string; f0: number; f1: number; kind: ShotKind; who: string; tgt?: string; trans: "cut" | "whip"; pri: number; zmax?: number; soft?: boolean; ramp?: { f: number; len: number; amt: number }; dir: 1 | -1 }
export interface InsertCard { f0: number; f1: number; who: string; text: string }
export interface Plan { shots: Shot[]; inserts: InsertCard[]; open: "eye" | "iris" | "blink" | "focus" | "crane" | "pan"; close: "iris" | "eye" | "fade" }

const SHOT_LABEL: Record<ShotKind, string> = {
  "ecu-eyes": "ECU · চোখ (লেওনে)", cu: "ক্লোজ-আপ", "ecu-hands": "ইনসার্ট · হাত/জিনিস", ots: "ওভার-দ্য-শোল্ডার", pov: "POV · চরিত্রের চোখে", low: "লো-অ্যাঙ্গেল (হিরো)", high: "হাই-অ্যাঙ্গেল (অসহায়)",
  dutch: "ডাচ অ্যাঙ্গেল", vertigo: "ভার্টিগো (হিচকক ডলি-জুম)", crash: "ক্র্যাশ-জুম", "track-low": "লো ট্র্যাকিং", orbit: "অরবিট/আর্ক", "crane-down": "ক্রেন-ডাউন", "crane-up": "ক্রেন-আপ", push: "ধীর পুশ-ইন", pull: "পুল-আউট রিভিল",
};
export const shotLabel = (k: ShotKind) => SHOT_LABEL[k];

const SOFT = new Set(["sad", "disappointed", "crying", "tired", "worried", "fear", "nervous", "embarrassed", "shy", "love", "awe"]);
const HARD = new Set(["angry", "joy", "surprised", "excited", "laugh", "restrained-anger", "menacing", "disbelief"]);
const CAT_SHOT: Record<string, ShotKind[]> = {
  daily: ["ecu-hands", "cu", "push"], micro: ["ecu-eyes", "cu", "ots"], social: ["ots", "cu", "low"], slap: ["crash", "cu", "low"], emote: ["cu", "ecu-eyes", "push"],
  work: ["ecu-hands", "low", "track-low"], move: ["track-low", "low", "crane-up"], faith: ["crane-down", "push", "cu"], job: ["low", "ecu-hands", "orbit"], music: ["orbit", "cu", "low"],
  sport: ["track-low", "low", "crash"], fit: ["low", "orbit", "cu"], yoga: ["crane-down", "orbit", "push"], dance: ["orbit", "low", "crane-up"], gait: ["track-low", "low", "pull"],
  family: ["cu", "orbit", "push"], kids: ["track-low", "low", "crane-up"],
};
const LEGACY_SHOT: Record<string, ShotKind> = { punch: "crash", kick: "crash", slap: "crash", headhit: "crash", clubhit: "crash", scare: "vertigo", hug: "orbit", jump: "low", cheer: "crane-up", cook: "ecu-hands", wash: "ecu-hands", pour: "ecu-hands", facepalm: "push", stomp: "low", tremble: "dutch", sneak: "track-low", run: "track-low", dance: "orbit", bow: "high", mirror: "cu", pump: "ecu-hands" };
const ALT: Partial<Record<ShotKind, ShotKind>> = { cu: "ecu-eyes", "ecu-eyes": "cu", low: "cu", dutch: "low", ots: "cu", orbit: "low", push: "pull", pull: "push", "ecu-hands": "cu", "track-low": "orbit", "crane-up": "crane-down", "crane-down": "crane-up", crash: "cu", high: "low", vertigo: "crash", pov: "cu" };
const WRITE_TXT = ["আজকের হিসাব:\n১২ + ৮ = ২০ টাকা", "প্রিয় মা,\nআমি ভালো আছি। তুমি কেমন আছ?", "বাজার-ফর্দ:\nচাল, ডাল, তেল, নুন", "আজকের পড়া:\nঅ আ ই ঈ উ ঊ", "কাল সকালে\nনদীর ঘাটে দেখা হবে।", "ধারের খাতা:\nরহিম চাচা — ৫০ টাকা"];
const EYE_ACTS = new Set(["wake_stretch", "rub_eyes", "yawn", "lie", "situp", "yawn_nod_off", "sleep_stand"]);

const WHY: Record<ShotKind, string> = {
  "ecu-eyes": "আবেগের চূড়া — চোখে মনোযোগ", cu: "আবেগ/সংলাপে মুখ ধরে রাখা", "ecu-hands": "হাতের কাজ বস্তুর সাথে দেখানো", ots: "কথোপকথন (শট-রিভার্স-শট)", pov: "চরিত্র যা দেখছে সেটাই দর্শকের চোখে",
  low: "রাগ/ক্ষমতা — নিচ থেকে", high: "অসহায়তা/পতন — ওপর থেকে", dutch: "ভয়/অস্থিরতা/পতন — সংক্ষিপ্ত ও একবার", vertigo: "ধাক্কা/আতঙ্ক", crash: "আঘাতের মুহূর্তে পাঞ্চ-ইন",
  "track-low": "হাঁটা/দৌড় অনুসরণ", orbit: "নাচ/আলিঙ্গন — চারপাশে ঘোরা", "crane-down": "নতুন জায়গা/প্রার্থনা — ওপর থেকে নামা", "crane-up": "উল্লাস/ছুটি — ওপরে ওঠা", push: "ধীর পুশ — মনোযোগ জমানো", pull: "পুল-আউট — একাকিত্ব/রিভিল",
};
const cache = new WeakMap<Timeline, Plan>();
export function planOf(tl: Timeline): Plan {
  const hit = cache.get(tl);
  if (hit) return hit;
  const seed = tl.seed;
  const dur = tl.duration;
  const R = (k: string) => frand(`cin${seed}${tl.scene.id}`, k.length * 11 + k.charCodeAt(0) + (k.charCodeAt(k.length - 1) || 0));
  const cand: Shot[] = [];
  const inserts: InsertCard[] = [];
  const speaking = (a: number, b: number) => tl.lines.some((l) => l.end + 6 > a && l.start - 6 < b);
  const vis = (id: string, f: number) => !!tl.init[id] && f >= tl.init[id].appear + 6 && f < tl.init[id].vanish - 6;
  const dirOf = (f: number) => (frand(`dir${seed}`, f) > 0.5 ? 1 : -1) as 1 | -1;
  const mk = (s: Omit<Shot, "dir" | "trans"> & { trans?: Shot["trans"] }) => cand.push({ ...s, trans: s.trans ?? (!CALM.noWhip && R("w" + s.f0) > 0.7 ? "whip" : "cut"), dir: dirOf(s.f0), zmax: speaking(s.f0, s.f1) ? 2.4 : s.zmax });

  // ── ১. অ্যাকশন/ক্লিপ ভিত্তিক শট
  tl.extras.acts.forEach((a) => {
    if (!vis(a.who, (a.f0 + a.f1) / 2)) return;
    const def = CLIPS[a.kind];
    const pool = def ? CAT_SHOT[def.cat] ?? ["cu"] : [LEGACY_SHOT[a.kind] ?? "cu"];
    let kind: ShotKind = pool[Math.floor(R(a.kind + a.f0) * pool.length)];
    if (def?.walk) kind = pool.includes("track-low") ? "track-low" : kind;
    const f0 = a.f0 + 2, f1 = Math.min(a.f1 + 6, f0 + 110);
    const fall = DUTCH.physicalActs.test(a.kind) && !/knockback/.test(a.kind);
    const hit = ["punch", "kick", "slap", "headhit", "clubhit"].includes(a.kind);
    const sh: Shot = { f0, f1, kind: fall ? "dutch" : kind, who: a.who, tgt: a.to, trans: "cut", pri: 8, dir: dirOf(f0) };
    if (hit || /anvil|boing|windup|double_take|jaw/.test(a.kind)) sh.ramp = { f: Math.round((a.f0 + a.f1) / 2), len: 20, amt: 9 };
    cand.push({ ...sh, trans: !CALM.noWhip && R("t" + f0) > 0.65 ? "whip" : "cut", zmax: speaking(f0, f1) ? 2.4 : undefined });
  });
  // ── ২. লেখা → খাতার ইনসার্ট; খাওয়া/পান → হাতের ইনসার্ট
  for (const id of Object.keys(tl.by)) {
    for (const u of tl.by[id].uses) {
      if (!vis(id, u.f0 + 10)) continue;
      if (u.kind === "write") {
        const f0 = u.f0 + 6, f1 = Math.min(u.f1 + 4, f0 + 96);
        if (f1 - f0 > 40) inserts.push({ f0, f1, who: id, text: WRITE_TXT[Math.floor(R("wr" + f0) * WRITE_TXT.length)] });
      } else if (u.kind === "eat" || u.kind === "drink" || u.kind === "meal") mk({ f0: u.f0 + 4, f1: Math.min(u.f1, u.f0 + 70), kind: "ecu-hands", who: id, pri: 7 });
    }
    // তাকানো → POV
    for (const lk of tl.by[id].looks) {
      const tg = (lk as { at?: string; target?: string }).at ?? (lk as { target?: string }).target;
      if (tg && tl.by[tg] && lk.f1 - lk.f0 >= 30 && vis(id, lk.f0 + 8) && vis(tg, lk.f0 + 8) && R("pv" + lk.f0) > 0.3) mk({ f0: lk.f0 + 6, f1: Math.min(lk.f1, lk.f0 + 54), kind: "pov", who: id, tgt: tg, pri: 6 });
    }
  }
  // ── ৩. সংলাপ: আবেগ-ভিত্তিক শট, সাধারণ কথোপকথনে শট/রিভার্স-শট (OTS)
  tl.lines.forEach((l, li) => {
    if (!vis(l.who, l.start) || l.end - l.start < 34) return;
    const listener = l.to.find((n) => tl.by[n] && vis(n, l.start));
    const emo = l.emo ?? "neutral";
    let kind: ShotKind;
    if (emo === "angry" || emo === "menacing" || emo === "restrained-anger") kind = "low";
    else if (DUTCH.emotions.includes(emo)) kind = "dutch";
    else if (emo === "worried" || emo === "nervous") kind = "cu";
    else if (emo === "sad" || emo === "crying" || emo === "disappointed") kind = li % 2 ? "cu" : "high";
    else if (SOFT.has(emo) || HARD.has(emo)) kind = "cu";
    else kind = listener ? "ots" : "cu";
    if (R("ln" + l.start) > (SOFT.has(emo) || HARD.has(emo) ? 0.85 : 0.6)) return;
    cand.push({ f0: l.start - 2, f1: l.end + 4, kind, who: l.who, tgt: listener, trans: "cut", pri: 4, zmax: 2.4, dir: dirOf(l.start) });
  });
  // ── ৪. আগে-পরে আটকা-না-পড়ার বাছাই
  cand.sort((a, b) => b.pri - a.pri || a.f0 - b.f0);
  const placed: Shot[] = [];
  const panOpen = tl.scene.bounds.x0 < -200 && !(tl.scene.id === "bedroom" || EYE_ACTS.has(tl.extras.acts[0]?.kind ?? ""));
  const lo = panOpen ? 124 : 44, hi = dur - 40;
  const maxShots = Math.ceil(dur / ZOOM.shotsPer) + 1;
  cand.forEach((c) => { if (c.kind !== "crash" && c.f1 - c.f0 < ZOOM.minShotFrames) c.f1 = c.f0 + ZOOM.minShotFrames; });
  for (const c of cand) {
    if (placed.length >= maxShots) break;
    if (c.f0 < lo || c.f0 > hi || c.f1 - c.f0 < 20) continue;
    if (placed.some((p) => c.f0 < p.f1 + ZOOM.minGapFrames && c.f1 + ZOOM.minGapFrames > p.f0)) continue;
    if (inserts.some((i) => c.f0 < i.f1 + 4 && c.f1 > i.f0 - 4)) continue;
    placed.push(c);
  }
  placed.sort((a, b) => a.f0 - b.f0);
  // ── DUTCH-GOVERNOR: কতবার, কতক্ষণ, কতদূর — অকারণে নয়
  let dCount = 0, lastD = -1e9;
  placed.forEach((s) => {
    if (s.kind !== "dutch") return;
    const physical = tl.extras.acts.some((a) => DUTCH.physicalActs.test(a.kind) && a.who === s.who && Math.abs(a.f0 - s.f0) < 40);
    if (dCount >= DUTCH.maxPerEpisode || s.f0 - lastD < DUTCH.minGapFrames) s.kind = physical ? "high" : "cu";
    else { s.f1 = Math.min(s.f1, s.f0 + DUTCH.maxFrames); dCount++; lastD = s.f1; }
  });
  placed.forEach((s, i) => {
    const prev = placed[i - 1];
    if (prev && prev.kind === s.kind && ALT[s.kind]) s.kind = ALT[s.kind]!; // একই অ্যাঙ্গেল পরপর নয় (VARIETY-RULE)
    if (s.kind === "ots" && !s.tgt) s.kind = "cu";
    if (s.kind === "pov" && !s.tgt) s.kind = "cu";
  });
  if (CALM.on) {
    // v16 · CALM: ঘূর্ণি/ক্রেন/ভার্টিগো/পুল (বড় ক্যামেরা-সরণ) → স্থির ক্লোজ/মিডিয়াম। হুইপ নয়, সব কাট।
    placed.forEach((s) => {
      if (s.kind === "orbit" || s.kind === "vertigo") s.kind = s.tgt ? "ots" : "cu";
      else if (s.kind === "crane-up") s.kind = "low";
      else if (s.kind === "pull") s.kind = "push";
      if (CALM.noWhip) s.trans = "cut";
    });
  }
  const firstAct = tl.extras.acts[0]?.kind ?? "";
  const bed = tl.scene.id === "bedroom" || EYE_ACTS.has(firstAct);
  const openers: Plan["open"][] = ["iris", "blink", "focus", "crane"];
  placed.forEach((s) => { s.why = WHY[s.kind]; });
  const plan: Plan = { shots: placed, inserts, open: bed ? "eye" : panOpen ? "pan" : openers[Math.floor(R("op") * openers.length)], close: R("cl") > 0.5 ? "iris" : bed ? "eye" : "fade" };
  cache.set(tl, plan);
  return plan;
}

// ───────── মডিফায়ার ─────────
export interface CinOut {
  cam: { cx: number; cy: number; z: number } | null; w: number; rot: number; shake: { x: number; y: number };
  rx: number; ry: number; dof: number; vig: number; bars: number; blur: number; flash: number; fade: number; sat: number; hue: number; con: number; tint: string; tintA: number;
  iris: { r: number; x: number; y: number } | null; eye: number | null; farDepth: number; speed: number; whip: number; insert: { who: string; text: string; p: number; fade: number } | null;
  dip: number; label: string; shot: Shot | null;
}
const E = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
const EO = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const clampCam = (tl: Timeline, c: { cx: number; cy: number; z: number }, zmax?: number) => {
  const z = Math.max(1, Math.min(zmax ?? 8, c.z));
  const b = tl.scene.bounds;
  return { z, cx: Math.max(b.x0 + 960 / z - 60, Math.min(b.x1 - 960 / z + 60, c.cx)), cy: Math.max(540 / z - 40, Math.min(1080 - 540 / z + 40, c.cy)) };
};
const bodyOf = (tl: Timeline, id: string, f: number) => { const g = geo(tl, id, f); return { x: g.x, y: g.y - 110 * g.s, s: g.s }; };
const NEUTRAL: CinOut = { cam: null, w: 0, rot: 0, shake: { x: 0, y: 0 }, rx: 0, ry: 0, dof: 0, vig: 0, bars: 0, blur: 0, flash: 0, fade: 0, sat: 1, hue: 0, con: 1, tint: "#000", tintA: 0, iris: null, eye: null, farDepth: 0, speed: 0, whip: 0, insert: null, dip: 0, label: "", shot: null };

export function cinemaAt(tl: Timeline, f: number): CinOut {
  const plan = planOf(tl);
  const o: CinOut = { ...NEUTRAL, shake: { x: 0, y: 0 } };
  const dur = tl.duration;
  // ── শট
  const s = plan.shots.find((q) => f >= q.f0 && f <= q.f1);
  const nx = plan.shots.find((q) => q.trans === "whip" && Math.abs(f - q.f0) <= 5);
  if (nx && !CALM.noWhip) { const k = (f - nx.f0) / 5; o.whip = 1 - Math.abs(k); o.shake.x += Math.sin(k * 1.4) * 520 * (1 - Math.abs(k)) * nx.dir; }
  if (s) {
    const t = (f - s.f0) / Math.max(1, s.f1 - s.f0);
    const n = (k: number) => Math.sin(f * 0.21 + k) * 0.6 + Math.sin(f * 0.57 + k * 2.1) * 0.4;
    const who = s.who, tg = s.tgt;
    const hw = headWorld(tl, who, f), bd = bodyOf(tl, who, f);
    let cx = hw.x, cy = hw.y, z = 2;
    o.label = shotLabel(s.kind);
    o.shot = s;
    switch (s.kind) {
      case "ecu-eyes": z = 4.2 + 0.15 * t; cy = hw.y - 6 * bd.s; o.dof = 1; o.vig = 0.6; o.bars = 1; o.shake = { x: n(1) * 2, y: n(2) * 2 }; break;
      case "cu": z = 3.0 + 0.12 * t; cy = hw.y + 26 * bd.s; o.dof = 0.55; o.vig = 0.3; o.shake = { x: n(1) * 1.5, y: n(2) * 1.5 }; break;
      case "ecu-hands": { const a = actorFrame(tl, who, f); const hnd = handWorldOf(a, a.prof.dominant); cx = hnd.x; cy = hnd.y; z = 4.0 + 0.1 * t; o.dof = 0.9; o.vig = 0.4; o.bars = 1; o.shake = { x: n(1) * 1.2, y: n(2) * 1.2 }; break; }
      case "ots": { const tp = tg ? headWorld(tl, tg, f) : hw; cx = hw.x + (hw.x - tp.x) * 0.0 + (tp.x - hw.x) * 0.3; cy = hw.y + 20 * bd.s; z = 2.4 + 0.08 * t; o.dof = 0.7; o.vig = 0.25; break; }
      case "pov": { const tp = tg ? headWorld(tl, tg, f) : hw; cx = tp.x; cy = tp.y + 20; z = 2.6 + 0.1 * t; o.vig = 0.85; o.dof = 0.3; o.shake = { x: n(1) * 5, y: n(2) * 5 }; break; }
      case "low": cx = bd.x; cy = bd.y + 20 * bd.s; z = 2.0 + 0.1 * t; o.rx = -7; o.dof = 0.2; o.vig = 0.2; break;
      case "high": cx = bd.x; cy = bd.y; z = 2.0 + 0.08 * t; o.rx = 8; o.vig = 0.35; break;
      case "dutch": cx = bd.x; cy = bd.y - 10; z = 2.0 + 0.08 * t; o.rot = s.dir * DUTCH.tiltDeg * E(Math.min((f - s.f0) / DUTCH.easeIn, (s.f1 - f) / DUTCH.easeOut, 1)); o.vig = 0.4; o.shake = { x: n(1) * 2, y: n(2) * 2 }; break;
      case "vertigo": z = 2.7; cy = hw.y + 10; o.farDepth = 0.55 + 1.9 * E(t); o.vig = 0.45; o.dof = 0.2; break;
      case "crash": { const k = EO((f - s.f0) / 6); z = 1.3 + 3.4 * k; cy = hw.y + 30; o.shake = { x: n(1) * 9 * (1 - t), y: n(2) * 9 * (1 - t) }; o.speed = 1 - k; o.bars = 1; o.vig = 0.3; break; }
      case "track-low": { const gg = geo(tl, who, f); cx = gg.x + (gg.dir.x >= 0 ? 1 : -1) * 120; cy = gg.y - 70 * gg.s; z = 2.3; o.rx = -5; o.shake = { x: n(1) * 3, y: n(2) * 4 }; o.dof = 0.25; break; }
      case "orbit": { const tp = tg && tl.by[tg] ? bodyOf(tl, tg, f) : bd; cx = (bd.x + tp.x) / 2; cy = bd.y; z = 2.0 + 0.08 * t; o.ry = (-9 + 18 * t) * s.dir; cx += (t - 0.5) * 60 * s.dir; o.vig = 0.2; break; }
      case "crane-down": { z = 1.55; cx = bd.x; cy = bd.y - 320 * (1 - EO(t)); o.vig = 0.2; break; }
      case "crane-up": { z = 2.1 - 0.9 * E(t); cx = bd.x; cy = bd.y - 280 * E(t); o.vig = 0.15; break; }
      case "push": z = 1.3 + 0.8 * E(t); cx = bd.x; cy = bd.y; o.vig = 0.2; break;
      case "pull": z = 2.3 - 1.1 * E(t); cx = bd.x; cy = bd.y; o.vig = 0.15; break;
    }
    if (CALM.on) {
      // v16 · CALM: ঝাঁকুনি/টিল্ট/বার নয়; পুশ ধীর ও ছোট; ক্রেন ছোট
      const crash = s.kind === "crash";
      o.shake = crash ? { x: o.shake.x * CALM.impactShakeScale, y: o.shake.y * CALM.impactShakeScale } : { x: 0, y: 0 };
      if (CALM.noTilt) { o.rx = 0; o.ry = 0; }
      if (CALM.noBars) o.bars = 0;
      if (s.kind === "push") z = 1.5 + CALM.pushZ * E(t);
      if (s.kind === "crane-down") { z = 1.7; cy = bd.y - 150 * (1 - EO(t)); }
      if (s.kind === "track-low") { z = 2.0; cy = bd.y - 20; }
      if (s.kind === "ecu-eyes") z = Math.min(z, 3.4);
      if (s.kind === "ecu-hands") z = Math.min(z, 3.2);
      if (s.kind === "crash") z = Math.min(z, 2.6);
      // v18 · CALM-ZOOM: কাট-শটও এত কাছে নয় — মুখ+কাঁধ+পাশের পরিবেশ দেখা যায় (আগে CU ৩.০×, ECU ৪.২×)
      z = Math.min(z, s.kind === "ecu-eyes" || s.kind === "ecu-hands" ? CALM.cinemaEcuZMax : CALM.cinemaZMax);
      o.vig *= CALM.cinemaVignetteScale; o.dof *= CALM.cinemaVignetteScale;
    }
    if (s.zmax) {
      // সংলাপের সময়: বক্তার মাথা ফ্রেমে ও ওপরে বাবলের জায়গা থাকবে (STAGING-RULE) — ক্যামেরা বক্তাকেই ধরে, মুখ কখনো কাটা পড়ে না
      z = Math.min(z, s.zmax);
      if (s.kind === "pov") cx = hw.x;
      cy = hw.y + 150 / z;
      cx = Math.max(hw.x - 330 / z, Math.min(hw.x + 330 / z, cx));
    }
    o.cam = clampCam(tl, { cx, cy, z }, s.zmax);
    o.w = s.soft ? E(Math.min((f - s.f0) / 10, (s.f1 - f) / 10, 1)) : 1;
    if (s.ramp) { const k = (f - s.ramp.f) / s.ramp.len; if (k > -0.2 && k < 1) o.dip = s.ramp.amt * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, k + 0.2) / 1.2)), 2); }
    // স্ট্রং-ইমোশনে বারের বদলে শুধু ভিনিয়েট: সংলাপের সময় বার নয় (বাবলের জায়গা)
    if (tl.lines.some((l) => f >= l.start - 6 && f <= l.end + 6)) o.bars = 0;
  } else {
    o.w = 0;
  }
  // ── সংলাপের আবেগ → রঙের গ্রেড
  const ln = tl.lines.find((l) => f >= l.start - 4 && f <= l.end + 10);
  if (ln?.emo) {
    if (SOFT.has(ln.emo)) { o.sat = 0.82; o.hue = 6; o.tint = "#3a5a8a"; o.tintA = 0.08; }
    else if (ln.emo === "angry" || ln.emo === "menacing" || ln.emo === "restrained-anger") { o.sat = 1.15; o.con = 1.1; o.tint = "#b02a1a"; o.tintA = 0.1; }
    else if (ln.emo === "joy" || ln.emo === "laugh" || ln.emo === "excited") { o.sat = 1.12; o.tint = "#ffc050"; o.tintA = 0.07; }
  }
  // ── খাতার ইনসার্ট
  const ins = plan.inserts.find((q) => f >= q.f0 && f <= q.f1);
  if (ins) o.insert = { who: ins.who, text: ins.text, p: (f - ins.f0) / (ins.f1 - ins.f0), fade: Math.min(1, (f - ins.f0) / 6, (ins.f1 - f) / 6) };
  // ── ওপেনিং
  const g0 = plan.shots[0];
  void g0;
  if (plan.open === "eye" && f < 78) {
    const kk = [[0, 0], [8, 0], [20, 0.32], [27, 0.04], [36, 0.7], [46, 0.1], [52, 0.12], [64, 1], [78, 1]] as const;
    let i = 0; while (i < kk.length - 2 && f > kk[i + 1][0]) i++;
    const [a, b] = [kk[i], kk[i + 1]]; const e = a[1] + (b[1] - a[1]) * E((f - a[0]) / (b[0] - a[0]));
    o.eye = e; o.blur += (1 - e) * 12; o.vig = Math.max(o.vig, (1 - e) * 0.8);
  } else if (plan.open === "iris" && f < 36) {
    const a = actorFrame(tl, tl.cast[0].id, 6);
    o.iris = { r: EO(f / 30) * 1500, x: a.x, y: a.y - 120 * a.s };
  } else if (plan.open === "pan" && f < 124) {
    // v15 · প্যানোরামিক এস্টাব্লিশিং প্যান: বিস্তৃত পরিবেশের এক প্রান্ত থেকে ধীরে নায়কের দিকে (ওয়াইড, জুম নয়)
    const b = tl.scene.bounds; const bdy = bodyOf(tl, tl.cast[0].id, 10); const k = E(f / 112);
    // v16: আগে পুরো ৩৭২০px-এর এক প্রান্ত থেকে ~১৯০০px ৩.৭ সেকেন্ডে (ঝটকা)। এখন ≤ ৭৮০px ধীর গ্লাইড, নায়কের দিকে।
    const start0 = CALM.on ? bdy.x + (bdy.x < 960 ? -1 : 1) * CALM.panOpenPx : b.x0 + 1020;
    o.cam = clampCam(tl, { cx: start0 + (bdy.x - start0) * k, cy: 560 - 30 * (1 - k), z: 1.0 });
    o.w = Math.max(o.w, 1 - E((f - 100) / 22)); if (o.shot) o.w = 1; o.label = "প্যানোরামিক প্যান (এস্টাব্লিশিং)"; o.vig = Math.max(o.vig, 0.12);
  } else if (plan.open === "blink" && f < 20) { o.eye = E(f / 16); }
  else if (plan.open === "focus" && f < 46) { o.blur += (1 - EO(f / 44)) * 16; o.fade = Math.max(o.fade, (1 - f / 20) * 0.6); }
  else if (plan.open === "crane" && f < 70) {
    const bdy = bodyOf(tl, tl.cast[0].id, 10); const k = EO(f / 66);
    const cam0 = clampCam(tl, { cx: bdy.x, cy: bdy.y - 380 * (1 - k), z: 1.5 - 0.35 * k });
    o.cam = cam0; o.w = Math.max(o.w, 1 - E((f - 52) / 18)); if (o.shot) o.w = 1;
    o.label = "ক্রেন-ডাউন ওপেনিং";
  }
  // ── ক্লোজিং
  if (f > dur - 34) {
    const k = (f - (dur - 34)) / 30;
    if (plan.close === "iris") { const a = actorFrame(tl, tl.cast[tl.cast.length - 1].id, dur - 36); o.iris = { r: (1 - E(k)) * 1500, x: a.x, y: a.y - 120 * a.s }; }
    else if (plan.close === "eye") o.eye = 1 - E(k);
    else o.fade = Math.max(o.fade, E(k));
  }
  return o;
}

// ═════════ ওভারলে ═════════
export const CinemaOverlay: React.FC<{ o: CinOut; W: number; H: number; f: number; showTag?: boolean }> = ({ o, W, H, f, showTag }) => {
  const bars = o.bars * 0.115 * H;
  const cxp = W / 2, cyp = H / 2;
  return (
    <>
      {(o.vig > 0.02) && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) ${62 - o.vig * 28}%, rgba(8,4,16,${Math.min(0.92, 0.25 + o.vig * 0.7)}) 100%)` }} />}
      {o.dof > 0.05 && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", backdropFilter: `blur(${o.dof * 7}px)`, WebkitBackdropFilter: `blur(${o.dof * 7}px)`, WebkitMaskImage: `radial-gradient(ellipse at 50% 48%, transparent 24%, black 66%)`, maskImage: `radial-gradient(ellipse at 50% 48%, transparent 24%, black 66%)` }} />}
      {o.tintA > 0.01 && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: o.tint, opacity: o.tintA, mixBlendMode: "multiply" }} />}
      {o.speed > 0.02 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} opacity={o.speed}>
          {[...Array(26)].map((_, i) => { const a = (i / 26) * Math.PI * 2 + 0.1; const r0 = 360 + (i % 3) * 60; return <line key={i} x1={cxp + Math.cos(a) * r0} y1={cyp + Math.sin(a) * r0 * 0.6} x2={cxp + Math.cos(a) * 1300} y2={cyp + Math.sin(a) * 1300 * 0.6} stroke="#fff" strokeWidth={3 + (i % 4)} opacity={0.5} />; })}
        </svg>
      )}
      {o.whip > 0.02 && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${o.whip * 0.35}) 50%, rgba(255,255,255,0) 100%)` }} />}
      {bars > 0.5 && (<><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bars, background: "#050308" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bars, background: "#050308" }} /></>)}
      {o.iris && <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(circle at ${o.iris.x}px ${o.iris.y}px, transparent ${Math.max(0, o.iris.r - 2)}px, #050308 ${o.iris.r}px)` }} />}
      {o.eye !== null && <EyeLids open={o.eye} W={W} H={H} />}
      {o.fade > 0.01 && <div style={{ position: "absolute", inset: 0, background: "#050308", opacity: o.fade, pointerEvents: "none" }} />}
      {o.insert && <NotebookInsert ins={o.insert} W={W} H={H} f={f} />}
      {showTag && o.label && <div style={{ position: "absolute", left: 24, bottom: 24, padding: "6px 14px", background: "rgba(12,8,20,0.72)", color: "#ffd98a", font: "700 26px 'Hind Siliguri', sans-serif", borderRadius: 10, border: "2px solid #ffd98a" }}>🎬 {o.label}</div>}
    </>
  );
};

const EyeLids: React.FC<{ open: number; W: number; H: number }> = ({ open, W, H }) => {
  const ry = Math.max(0.5, open * H * 0.62);
  const id = "eyemask";
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <filter id="eyef" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation={10 + (1 - open) * 14} /></filter>
        <mask id={id}><rect width={W} height={H} fill="white" /><ellipse cx={W / 2} cy={H / 2} rx={W * (0.2 + open * 0.62)} ry={ry} fill="black" filter="url(#eyef)" /></mask>
      </defs>
      <rect width={W} height={H} fill="#1a0a0a" mask={`url(#${id})`} />
      <rect width={W} height={H} fill="rgba(180,40,30,0.18)" opacity={1 - open} mask={`url(#${id})`} />
    </svg>
  );
};

const NotebookInsert: React.FC<{ ins: NonNullable<CinOut["insert"]>; W: number; H: number; f: number }> = ({ ins, W, H, f }) => {
  const lines = ins.text.split("\n");
  const prog = Math.min(1, ins.p * 1.25);
  const total = lines.length;
  const cur = Math.min(total - 1, Math.floor(prog * total));
  const lp = prog * total - cur;
  const penX = W * 0.2 + (lp * 0.62 * W) * 0.9;
  const penY = H * 0.36 + cur * 132 + Math.sin(f * 1.3) * 5;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: ins.fade, background: "radial-gradient(ellipse at 50% 50%, #3a2a1c 0%, #1a1008 100%)", transform: `scale(${1.04 - ins.p * 0.04}) rotate(${-1.2 + ins.p * 0.6}deg)` }}>
      <div style={{ position: "absolute", left: W * 0.12, top: H * 0.1, width: W * 0.76, height: H * 0.8, background: "#f4ecd6", borderRadius: 14, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", overflow: "hidden" }}>
        {[...Array(9)].map((_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: H * 0.15 + i * 132 - H * 0.1 + 100, height: 3, background: "#9fb4d8", opacity: 0.7 }} />)}
        <div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width: 4, background: "#d9786a", opacity: 0.7 }} />
        {[0.2, 0.5, 0.8].map((k) => <div key={k} style={{ position: "absolute", left: 28, top: H * 0.8 * k, width: 34, height: 34, borderRadius: 17, background: "#3a2a1c" }} />)}
      </div>
      {lines.map((ln, i) => {
        const shown = i < cur ? 1 : i === cur ? lp : 0;
        return (
          <div key={i} style={{ position: "absolute", left: W * 0.2, top: H * 0.36 + i * 132 - 78, font: "600 96px 'Hind Siliguri', sans-serif", color: "#1f2f6a", whiteSpace: "nowrap", clipPath: `inset(0 ${(1 - shown) * 100}% 0 0)`, transform: "rotate(-0.8deg)" }}>{ln}</div>
        );
      })}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${penX},${penY}) rotate(32)`}>
          <rect x={-8} y={-140} width={16} height={130} rx={6} fill="#c9a24a" stroke="#2b1d33" strokeWidth={4} />
          <path d="M -8,-10 L 8,-10 L 0,18 Z" fill="#f0d9a8" stroke="#2b1d33" strokeWidth={4} strokeLinejoin="round" />
          <circle cx={0} cy={18} r={3} fill="#1f2f6a" />
        </g>
      </svg>
    </div>
  );
};

// ═════════ শট-বাইবেল: সব শটের সংজ্ঞা, কোথা থেকে নেওয়া, কখন ব্যবহার, ইঞ্জিনে লাইভ কি না ═════════
export interface BibleEntry { id: string; bn: string; family: "size" | "angle" | "move" | "lens" | "transition" | "time" | "light" | "compose"; ref: string; use: string; live: boolean }
const B = (id: string, bn: string, family: BibleEntry["family"], ref: string, use: string, live = true): BibleEntry => ({ id, bn, family, ref, use, live });
export const BIBLE: BibleEntry[] = [
  B("ewes", "এক্সট্রিম ওয়াইড/এস্টাবলিশিং", "size", "ডেভিড লিন — Lawrence of Arabia", "জায়গা ও একাকিত্ব; গল্পের শুরু/বদলে"),
  B("ws", "ওয়াইড/মাস্টার শট", "size", "Ozu, Kurosawa", "পুরো দৃশ্যের ভূগোল; বেস ক্যামেরা (auto director) এটাই", true),
  B("ms", "মিডিয়াম শট", "size", "ক্লাসিক হলিউড", "কথোপকথন, অঙ্গভঙ্গি", true),
  B("cu", "ক্লোজ-আপ", "size", "Dreyer — Joan of Arc", "আবেগ-শিখর, চোখের ভাষা", true),
  B("ecu-eyes", "এক্সট্রিম ক্লোজ-আপ (চোখ)", "size", "সের্জিও লিওনে — Dollars Trilogy", "টান-টান মুহূর্ত, সিদ্ধান্ত, ভয়/ঘৃণা", true),
  B("ecu-hands", "ইনসার্ট (হাত/জিনিস)", "size", "Hitchcock — Rear Window/Notorious (চাবি, বিষের কাপ)", "লেখা, খাওয়া, টাকা, চাবি — দর্শক দেখে কী ঘটছে", true),
  B("insert-notebook", "খাতার ইনসার্ট (হাতের লেখা)", "size", "Bresson, Wes Anderson ইনসার্ট-কার্ড", "কেউ লিখছে → পর্দায় সত্যিই লেখা ফোটে", true),
  B("ots", "ওভার-দ্য-শোল্ডার (শট/রিভার্স-শট)", "angle", "ক্লাসিক ডায়ালগ কাভারেজ", "দুজনের কথা — প্রতি লাইনে কাট; জুম-ইন/আউট নয়", true),
  B("pov", "POV", "angle", "Hitchcock — Psycho/Rear Window", "চরিত্র কী দেখছে; ভয়, কৌতূহল, ইচ্ছা", true),
  B("low", "লো-অ্যাঙ্গেল", "angle", "Orson Welles — Citizen Kane", "ক্ষমতা, রাগ, গর্ব, হিরোর প্রবেশ", true),
  B("high", "হাই-অ্যাঙ্গেল", "angle", "Hitchcock, Ozu-র উল্টো", "অসহায়, ছোট, দুঃখ", true),
  B("dutch", "ডাচ অ্যাঙ্গেল (হেলানো)", "angle", "Carol Reed — The Third Man", "অস্থিরতা, ভয়, নেশা, পতন", true),
  B("worm", "ওয়র্মস-আই", "angle", "Ozu (টাটামি-লো), Tarantino (ট্রাঙ্ক শট)", "বিশাল/ভারী উপস্থিতি, অস্বাভাবিক অ্যাঙ্গেলের মজা", false),
  B("birds", "বার্ডস-আই / টপ-শট", "angle", "Busby Berkeley, Hitchcock — Vertigo সিঁড়ি", "নকশা, ভাগ্য, নিয়তি; ম্যাপ-ধাঁচ", false),
  B("push", "ধীর পুশ-ইন (ডলি-ইন)", "move", "Spielberg — 'Spielberg face'", "বিস্ময়/উপলব্ধি; আবেগ ঘন হচ্ছে", true),
  B("pull", "পুল-আউট রিভিল", "move", "Kubrick, Coen Bros.", "একাকিত্ব, পুরো ছবি বদলে দেওয়া রিভিল", true),
  B("track-low", "লো ট্র্যাকিং (হাঁটা/দৌড়ে অনুসরণ)", "move", "Kubrick — The Shining (স্টেডিক্যাম), Scorsese — Goodfellas", "গতি, তাড়া, উদ্দেশ্য", true),
  B("orbit", "অরবিট/আর্ক", "move", "Sam Raimi, Spike Lee (double-dolly)", "নাচ, আলিঙ্গন, বিজয়ী মুহূর্ত", true),
  B("crane-down", "ক্রেন-ডাউন", "move", "Welles — Touch of Evil (ওপেনিং)", "দৃশ্যে ঢোকা; শান্ত/ধ্যান", true),
  B("crane-up", "ক্রেন-আপ", "move", "Gone with the Wind — রেলস্টেশন", "মুক্তি, উল্লাস, বিদায়; জগৎ বড় হয়ে যায়", true),
  B("crash", "ক্র্যাশ-জুম / স্ন্যাপ-জুম", "move", "Edgar Wright, Sergio Leone, Kung-fu সিনেমা", "আঘাত, চমক, কমিক-জোর", true),
  B("vertigo", "ভার্টিগো/ডলি-জুম", "lens", "Hitchcock — Vertigo (1958), Spielberg — Jaws", "ভয়ে পৃথিবী সরে যাওয়া; উপলব্ধির শক", true),
  B("rack", "ফোকাস-রেক / ডিপ-ফোকাস", "lens", "Welles — Citizen Kane, Wes Anderson", "মনোযোগ এক চরিত্র থেকে অন্যে টানা (এখানে: DOF-ব্লার)", true),
  B("handheld", "হ্যান্ডহেল্ড", "move", "Paul Greengrass, Dardenne Bros.", "উত্তেজনা, ডকুমেন্টারি-ভাব", true),
  B("whip", "হুইপ-প্যান ট্রানজিশন", "transition", "Wes Anderson, Damien Chazelle — Whiplash", "দ্রুত কাট, শক্তি, দৃশ্য-বদল", true),
  B("iris", "আইরিস ইন/আউট", "transition", "Chaplin, Looney Tunes ('That's all, folks')", "ক্লাসিক শুরু/শেষ; হাস্যরস/নস্টালজিয়া", true),
  B("eye-open", "চোখ-খোলা (অন্ধকার → ঝাপসা → স্পষ্ট)", "transition", "Kill Bill, Fight Club, Pixar শুরু", "ঘুম ভাঙা, জ্ঞান ফেরা; দর্শক চরিত্রের চোখে জাগে", true),
  B("blink", "ব্লিংক-কাট", "transition", "Chris Cunningham, Kubrick", "পলকে সময়/জায়গা বদল", true),
  B("fade", "ফেড টু ব্ল্যাক", "transition", "ক্লাসিক", "অধ্যায়ের শেষ", true),
  B("smash", "স্ম্যাশ-কাট / ফ্ল্যাশ-ফ্রেম", "transition", "Tarantino, Edgar Wright", "হঠাৎ নীরবতা/বিস্ফোরণ; পাঞ্চলাইন", true),
  B("match", "ম্যাচ-কাট", "transition", "Kubrick — 2001 (হাড় → স্যাটেলাইট)", "আকৃতি/গতি মিলিয়ে সময়-লাফ", false),
  B("speedramp", "স্পিড-র‍্যাম্প (স্লো-মো → ঝটকা)", "time", "Zack Snyder, Wong Kar-wai", "আঘাতের মুহূর্ত, বিস্ময়ের হিস্ট", true),
  B("freeze", "ফ্রিজ-ফ্রেম", "time", "Truffaut — The 400 Blows, Goodfellas", "শেষ-ছবি, চরিত্র-পরিচয়", false),
  B("letterbox", "লেটারবক্স (২.৩৯:১ বার)", "compose", "Leone, Kurosawa", "নাটকীয়/মহাকাব্যিক মুহূর্ত (সংলাপের সময় নয়)", true),
  B("vignette", "ভিনিয়েট/হার্টবিট", "light", "Hitchcock, Hitchcock-ধাঁচ থ্রিলার", "ভয়, ফোকাস, স্মৃতি", true),
  B("grade", "ইমোশন-গ্রেড (রঙের স্ক্রিপ্ট)", "light", "Pixar color script, Amélie", "দুঃখ=ঠান্ডা/ফ্যাকাশে, রাগ=লাল, আনন্দ=উষ্ণ", true),
  B("symmetry", "প্রতিসম/ওয়ান-পয়েন্ট কম্পোজিশন", "compose", "Kubrick, Wes Anderson", "অস্বস্তি-সুন্দর, নিয়ন্ত্রণ", false),
  B("silhouette", "সিলুয়েট", "light", "Kurosawa, ছায়া-পুতুল ঐতিহ্য", "রহস্য, বিদায়, আবেগ-লুকানো", false),
  B("oner", "ওয়ান-টেক (দীর্ঘ শট)", "move", "Welles, Cuarón — Children of Men", "সময় অটুট; গভীর উপস্থিতি (QA-তে auto-director-এর master হিসেবে)", false),
];
export const BIBLE_LIVE = BIBLE.filter((b) => b.live).length;
