// v17 · usage: npx tsx scripts/v17clips.tsx out.jpg <performer> <zoom> <clip...>  → ক্লিপ-প্রতি u=0.5 স্টিল, লেবেলসহ গ্রিড (অডিট: হাওয়ায় অ্যাকশন ধরতে)
import sharp from "sharp";
import "../src/engine/motion";
import { frame } from "./frame8";
import { compile } from "../src/engine/timeline";
import { actorFrame } from "../src/engine/perform";
import { labKey } from "../src/engine/motion/lab";
const [out, who, zoom, ...ids] = process.argv.slice(2);
const cells: Buffer[] = [];
const W = 520, H = Math.round((W * 9) / 16);
for (const id of ids) {
  const key = labKey(id, who);
  const tl = compile(key, 3);
  const act = tl.extras.acts.find((a: any) => a.kind === id);
  let img: Buffer;
  if (!act) { img = await sharp({ create: { width: W, height: H, channels: 3, background: "#522" } }).png().toBuffer(); console.log("SKIPPED(no act):", id, tl.issues.map((i: any) => i.msg).join(" | ")); }
  else {
    const f = Math.round(act.f0 + 0.5 * (act.f1 - act.f0));
    const a = actorFrame(tl, "a", f);
    img = await frame(key, 3, f, { v8: true, w: W, sub: false, view: { cx: a.x + (+(process.env.DX ?? 60)) * a.face, cy: a.y - 130, z: +zoom } });
  }
  const lab = Buffer.from(`<svg width="${W}" height="26"><rect width="${W}" height="26" fill="#000" opacity="0.7"/><text x="8" y="19" font-size="17" font-family="sans-serif" fill="#fff">${id}</text></svg>`);
  cells.push(await sharp(img).composite([{ input: lab, left: 0, top: 0 }]).png().toBuffer());
}
const cols = Math.min(3, cells.length), rows = Math.ceil(cells.length / cols);
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: "#fff" } }).composite(cells.map((b, i) => ({ input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H }))).jpeg({ quality: 80 }).toFile(out);
console.log("ok", out);
