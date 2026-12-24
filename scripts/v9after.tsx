import sharp from "sharp";
import { frame } from "./frame8";
import { compile } from "../src/engine/timeline";
import { slot } from "../src/engine/bd/fauna";
import { ENGINE } from "../src/engine/fx";
const D = "src/assets/v9/";
const jpg = async (name: string, buf: Buffer, w = 900) => { await sharp(buf).resize(w).jpeg({ quality: 80 }).toFile(D + name); console.log(name); };
const shot = (key: string, seed: number, f: number, view?: any, env?: any) => frame(key, seed, f, { v8: true, view, w: 1280, env } as any);
await jpg("a_pay.jpg", await shot("tea-stall", 1, 1793, { cx: 740, cy: 760, z: 1.7 }));
await jpg("a_dining.jpg", await shot("dining", 1, 500));
await jpg("a_mirror.jpg", await shot("v8-mirror", 1, 150));
for (const s of [5, 12, 21]) await jpg(`a_tea${s}.jpg`, await shot("tea-stall", s, 700, { cx: 700, cy: 600, z: 1.15 }));
await jpg("a_play.jpg", await shot("v9-playground", 3, 400));
await jpg("a_play_pay.jpg", await shot("v9-playground", 3, 893, { cx: 1500, cy: 800, z: 1.6 }));
await jpg("a_dung.jpg", await shot("ghat", 8, 340, { cx: 1500, cy: 800, z: 1.5 }));
await jpg("a_bark.jpg", await shot("tea-stall", 12, 690, { cx: 1200, cy: 800, z: 1.5 }));
await jpg("a_pee.jpg", await shot("courtyard", 2, 560));
// বক: মাছ ধরার ফ্রেম খোঁজা
let done = false;
for (let seed = 1; seed <= 40 && !done; seed++) {
  compile("ghat", seed); // ENGINE.vseed = seed
  for (let f = 0; f < 700; f += 2) { const h = slot(f, "egs", 1, 700, 0.22, 120); if (h && h.u > 0.04) { console.log("heron seed", seed, "f", f - Math.round(h.u * 120) ); 
    const f0 = f - Math.round(h.u * 120);
    const v = { cx: 1620, cy: 640, z: 2.6 };
    const tiles = await Promise.all([0.2, 0.37, 0.48, 0.74].map((u) => frame("ghat", seed, f0 + Math.round(u * 120), { v8: true, view: v, w: 640 } as any)));
    await sharp({ create: { width: 640 * 4, height: 360, channels: 3, background: "#000" } }).composite(tiles.map((b, i) => ({ input: b, left: i * 640, top: 0 }))).jpeg({ quality: 80 }).toFile(D + "a_heron.jpg");
    done = true; break; } }
}
// র‍্যান্ডম দৃশ্য: একই গল্প, ৪ সিড
const t4 = await Promise.all([3, 6, 9, 12].map((s) => frame("courtyard", s, 300, { v8: true, w: 640 } as any)));
await sharp({ create: { width: 1280, height: 720, channels: 3, background: "#000" } }).composite(t4.map((b, i) => ({ input: b, left: (i % 2) * 640, top: Math.floor(i / 2) * 360 }))).jpeg({ quality: 80 }).toFile(D + "a_random.jpg");
console.log("done");
