// Real before/after showreel renderer. usage: npx tsx scripts/v15reel.tsx <shard> <nShards> [limit]
// BEFORE = original v14 engine (src/legacy14), AFTER = upgraded engine (src/engine). Every pixel is rendered from the actual engines.
import fs from "fs";
import sharp from "sharp";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import * as N from "./frame8";
import * as O from "./frame8_legacy14";
import { compile as cN } from "../src/engine/timeline";
import { compile as cO } from "../src/legacy14/engine/timeline";
import { actorFrame as aN } from "../src/engine/perform";
import { actorFrame as aO } from "../src/legacy14/engine/perform";
import { labKey as lN } from "../src/engine/motion/lab";
import { labKey as lO } from "../src/legacy14/engine/motion/lab";
import { cameraAt as camN } from "../src/engine/camera";
import { portraitCam } from "../src/engine/portrait";
import { guardFrame } from "../src/engine/cinema/guard";

const [shardS, nS, limS] = process.argv.slice(2);
const shard = +shardS || 0, nShard = +nS || 1, LIMIT = +limS || 1e9;
const OUT = "/tmp/reel"; fs.mkdirSync(OUT, { recursive: true });
const EN = { new: { fr: N.frame, compile: cN, actor: aN, lab: lN }, old: { fr: O.frame, compile: cO, actor: aO, lab: lO } } as const;
const FPS = 20, STEP = 30 / FPS;
type Panel = (i: number) => Promise<Buffer>;
interface Seg { bn: string; en: string; n: number; mk: (side: "old" | "new") => Panel; kind?: "std" | "portrait" | "pano"; note?: [string, string] }
const segs: Seg[] = [];

const clipSeg = (id: string, who: string, z: number, bn: string, en: string, notes: [string, string]): Seg => {
  const tl = EN.new.compile(EN.new.lab(id, who), 3);
  const act = tl.extras.acts.find((a: any) => a.kind === id)!;
  const n = Math.round(((act.f1 - act.f0 + 14) / 30) * FPS);
  return { bn, en, n, note: notes, mk: (side) => {
    const E = EN[side]; const key = E.lab(id, who); const t = E.compile(key, 3);
    const ac = t.extras.acts.find((a: any) => a.kind === id)!;
    const a0 = E.actor(t, "a", Math.round((ac.f0 + ac.f1) / 2));
    const view = { cx: a0.x + a0.face * 150, cy: a0.y - 130, z };
    return (i) => E.fr(key, 3, Math.round(ac.f0 - 7 + i * STEP), { v8: true, w: 640, sub: false, view });
  } };
};
const storySeg = (key: string, f0: number, f1: number, view: { cx: number; cy: number; z: number }, bn: string, en: string, notes: [string, string]): Seg => ({
  bn, en, n: Math.round(((f1 - f0) / 30) * FPS), note: notes,
  mk: (side) => (i) => EN[side].fr(key, 3, Math.round(f0 + i * STEP), { v8: true, w: 640, sub: false, view }),
});
segs.push(clipSeg("fishing_cast_reel", "teenBoy", 1.45, "ছিপে মাছ ধরা", "Fishing: cast → bite → hook → reel", ["ছিপ হাওয়ায় ঘোরে; সুতো/ফাতনা/পানি নেই", "বাঁকা রড, ঝোলা সুতো, ফাতনা ডোবে, ঢেউ, মাছ জল ছেড়ে ওঠে"]));
segs.push(clipSeg("cast_net_jal", "teenBoy", 1.25, "জাল ছোড়া", "Cast net: bundle → throw → open → splash → sink", ["সমতল আকার হাতে নড়ে", "ভাঁজ-করা জাল → বৃত্তে খোলে → পানিতে পড়ে ঢেউ → ডুবে → দড়ি টানে"]));
segs.push(clipSeg("swim_freestyle", "teenBoy", 1.4, "সাঁতার", "Swimming inside the river", ["পাড়ে দাঁড়িয়ে + আলাদা নীল ব্লক", "নদীর জলেই; নিচের অংশ নদীর রঙে ডোবা, ঢেউ, ছিটা"]));
segs.push(clipSeg("row_boat", "farmer", 1.5, "দাঁড় টানা", "Rowing: oar pivots on the boat", ["পাড়ে দাঁড়িয়ে হাওয়ায় দাঁড়", "নৌকায় দাঁড়ানো, কাঁটায় পিভট, ব্লেড জলে ঢোকে-ওঠে, ছিটা"]));
segs.push(clipSeg("stir_pot", "sareeLady", 2.1, "রান্না — খুন্তি নাড়া", "Cooking: ladle inside the pot", ["খুন্তি হাওয়ায় ঘোরে, হাঁড়ি নেই", "হাঁড়ির ভেতরে খুন্তি, সামনের দেয়াল ঢাকে, বুদবুদ, ভাপ"]));
segs.push(clipSeg("wash_clothes", "sareeLady", 1.9, "কাপড় কাচা", "Washing clothes on the stone", ["শূন্যে কাপড় আছড়ানো", "পাথর, ঝোলা ভেজা কাপড়, আছড়ালে ছিটা, ভেজা দাগ, বালতি-সাবান"]));
{ const tl = cN("bath-yard", 3); void tl;
  segs.push(storySeg("bath-yard", 112, 206, { cx: 930, cy: 740, z: 1.6 }, "নলকূপ চাপা", "Tubewell: handle follows the hand, water only when pumped", ["হাতল স্থির; পানি আসে না", "হাতল হাতের সাথে ওঠে-নামে; কয়েক চাপ পরেই পানি বালতিতে"]));
  segs.push(storySeg("bath-yard", 306, 400, { cx: 1000, cy: 760, z: 2.2 }, "গোসল — মগে পানি ঢালা", "Bathing: mug from the bucket", ["মগ নেই, বালতি আলাদা জায়গায়", "বালতি নলের নিচেই; মগ ডোবে, মাথায় ঢালা, পানি গড়ায়"]));
}
{ const tl = cN("v6-lab", 3); const s = tl.extras.acts.find((a: any) => a.kind === "slap")!;
  const a = aN(tl, s.to!, s.f0), b = aN(tl, s.who, s.f0);
  segs.push(storySeg("v6-lab", s.f0 - 14, s.f1 + 40, { cx: (a.x + b.x) / 2, cy: a.y - 150, z: 1.9 }, "থাপ্পড় — impact", "Slap: hit-stop, head snap, cheek mark", ["ছোট ঝাঁকুনি", "হিট-স্টপ, মাথা ঝটকায় ঘোরে, গালে লাল ছাপ, ফোঁটা, গালে হাত"])); }
// প্যানোরামা: আগে ১৯২০px স্থির, এখন ৩৭২০px জুড়ে প্যান
segs.push({ bn: "প্যানোরামিক পরিবেশ", en: "Panoramic environment (1920 → 3720 px)", n: 110, note: ["১৯২০px — ক্যামেরা এক ঘরেই বন্দি", "দু'পাশে নতুন পাড়া: ঘর, গাছ, নলকূপ — ক্যামেরা প্যান করে"],
  mk: (side) => (i) => { const f = 70 + Math.round(i * STEP); const t = i / 109; const e = t * t * (3 - 2 * t); return EN[side].fr("courtyard", 3, f, { v8: true, w: 640, sub: false, view: side === "new" ? { cx: 20 + (1900 - 20) * e, cy: 540, z: 1 } : { cx: 960, cy: 540, z: 1 } }); } });
// পোর্ট্রেট: আগে কেবল মাঝখান কেটে নেওয়া, এখন বক্তা-অনুসারী ক্যামেরা
segs.push({ bn: "১০৮০×১৯২০ পোর্ট্রেট", en: "Portrait 1080×1920: speaker-following composition", kind: "portrait", n: 110, note: ["শুধু মাঝখান কাটা — চরিত্র কাটা পড়ে", "বক্তা/অভিনেতাকে ফ্রেমে রেখে অনুসরণ; মাথা নিরাপদ"],
  mk: (side) => async (i) => {
    const f = 120 + Math.round(i * STEP);
    const E = EN[side]; const tl = E.compile("tea-stall", 3);
    let cx = 960;
    if (side === "new") { const c0 = camN(tl, f); const pc = portraitCam(tl, f, c0, 1080, 1920); cx = guardFrame(tl, f, pc.cam, pc.ids.slice(0, 2), 1080, 1920, tl.scene.bounds).cx; }
    const full = await E.fr("tea-stall", 3, f, { v8: true, w: 1280, sub: false, view: { cx: 960, cy: 540, z: 1 } });
    const left = Math.max(0, Math.min(1280 - 405, Math.round((cx - 303.5) * (1280 / 1920))));
    return sharp(full).extract({ left, top: 0, width: 405, height: 720 }).resize(203, 360).png().toBuffer();
  } });

// ───── ফ্রেম-তালিকা ─────
const INTRO = 50, OUTRO = 50;
let total = INTRO + OUTRO; segs.forEach((s) => (total += s.n));
const font = '"Hind Siliguri"';
async function compose(k: number): Promise<Buffer> {
  const W = 1280, H = 440; const cv = createCanvas(W, H); const g = cv.getContext("2d");
  g.fillStyle = "#120d1c"; g.fillRect(0, 0, W, H);
  const txt = (t: string, x: number, y: number, size: number, col: string, align: CanvasTextAlign = "left", w = 700) => { g.font = `${w} ${size}px ${font}`; g.fillStyle = col; g.textAlign = align; g.fillText(t, x, y); };
  if (k < INTRO || k >= total - OUTRO) {
    const grad = g.createLinearGradient(0, 0, W, H); grad.addColorStop(0, "#2b1d44"); grad.addColorStop(1, "#0f3a46"); g.fillStyle = grad; g.fillRect(0, 0, W, H);
    const fade = k < INTRO ? Math.min(1, k / 12, (INTRO - k) / 10) : Math.min(1, (k - (total - OUTRO)) / 12, (total - k) / 10);
    g.globalAlpha = Math.max(0, fade);
    if (k < INTRO) { txt("ছায়া-কাট Studio v15", W / 2, 190, 74, "#ffe9b8", "center"); txt("Before / After — Upgrade Showreel", W / 2, 250, 38, "#bfe6f4", "center", 600); txt("সব ফ্রেম মূল v14 ও আপগ্রেডেড v15 ইঞ্জিন থেকে সরাসরি রেন্ডার — কোনো মকআপ নয়", W / 2, 310, 26, "#ffffff", "center", 500); }
    else { txt("Nothing removed · 500+ animations kept", W / 2, 200, 52, "#ffe9b8", "center"); txt("Physical interaction · Cinematic rules · Panorama · Portrait 9:16", W / 2, 262, 32, "#bfe6f4", "center", 600); }
    return cv.toBuffer("image/jpeg", 82) as Buffer;
  }
  let q = k - INTRO, si = 0; while (q >= segs[si].n) { q -= segs[si].n; si++; }
  const sg = segs[si];
  txt(`${si + 1}/${segs.length}  ${sg.bn}`, 24, 38, 34, "#ffe9b8"); txt(sg.en, W - 24, 36, 22, "#bfe6f4", "right", 500);
  const render = async (side: "old" | "new") => (await loadImage(await sg.mk(side)(q)));
  const [bo, af] = await Promise.all([render("old"), render("new")]);
  const y0 = 54;
  if (sg.kind === "portrait") {
    g.drawImage(bo, 640 / 2 - 101 + 0, y0, 203, 360); g.drawImage(af, 640 + 640 / 2 - 101, y0, 203, 360);
    g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(0, y0, 640 - 220, 360); g.fillRect(640 + 220, y0, 640 - 220, 360);
  } else { g.drawImage(bo, 0, y0, 640, 360); g.drawImage(af, 640, y0, 640, 360); }
  g.fillStyle = "#d9503f"; g.fillRect(0, y0, 640, 6); g.fillStyle = "#3fa86a"; g.fillRect(640, y0, 640, 6);
  g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(8, y0 + 12, 150, 30); g.fillRect(648, y0 + 12, 150, 30);
  txt("BEFORE · v14", 18, y0 + 34, 22, "#ffb0a0"); txt("AFTER · v15", 658, y0 + 34, 22, "#a8f0c0");
  if (sg.note) { txt(sg.note[0], 320, 430, 21, "#ffb0a0", "center", 500); txt(sg.note[1], 960, 430, 21, "#a8f0c0", "center", 500); }
  g.fillStyle = "#555"; g.fillRect(639, y0, 2, 360);
  return cv.toBuffer("image/jpeg", 82) as Buffer;
}
console.log("total frames", total, "shard", shard, "/", nShard); { let a = INTRO; console.log("SEGSTARTS", segs.map((s) => { const r = [a, s.n]; a += s.n; return r.join(":"); }).join(" ")); }
if (process.env.PLAN) process.exit(0);
const t0 = Date.now(); let done = 0;
for (let k = shard; k < Math.min(total, LIMIT); k += nShard) {
  const file = `${OUT}/${String(k).padStart(5, "0")}.jpg`;
  if (fs.existsSync(file)) continue;
  fs.writeFileSync(file, await compose(k));
  if (++done % 25 === 0) console.log(shard, k, `${((Date.now() - t0) / done / 1000).toFixed(2)}s/frame`);
}
console.log("shard done", shard);
