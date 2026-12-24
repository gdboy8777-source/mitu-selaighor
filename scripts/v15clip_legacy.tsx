// usage: npx tsx scripts/v15clip.tsx <clipId> <performer> <out.jpg> <zoom> <u...>   (contact sheet; legacy copy = v15clip_legacy.tsx)
import sharp from "sharp";
import { frame } from "./frame8_legacy14";
import { compile } from "../src/legacy14/engine/timeline";
import { actorFrame } from "../src/legacy14/engine/perform";
import { labKey } from "../src/legacy14/engine/motion/lab";
const [id, who, out, zoom, ...us] = process.argv.slice(2);
const key = labKey(id, who);
const tl = compile(key, 3);
const act = tl.extras.acts.find((a: any) => a.kind === id)!;
const frames = (us.length ? us : ["0.1", "0.3", "0.5", "0.7", "0.9"]).map((u) => Math.round(act.f0 + +u * (act.f1 - act.f0)));
const a0 = actorFrame(tl, "a", frames[0]);
const z = +zoom || 1.7;
const cx = a0.x + a0.face * 150, cy = a0.y - 130;
const bufs: Buffer[] = [];
for (let i = 0; i < frames.length; i++) {
  const o = `/tmp/_v${i}.jpg`;
  await frame(key, 3, frames[i], { v8: true, w: 640, sub: false, view: { cx, cy, z } }, o);
  bufs.push(await sharp(o).toBuffer());
}
const meta = await sharp(bufs[0]).metadata();
const W = meta.width!, H = meta.height!;
const cols = Math.min(bufs.length, 3), rows = Math.ceil(bufs.length / cols);
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: "#fff" } }).composite(bufs.map((b, i) => ({ input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H }))).jpeg({ quality: 82 }).toFile(out);
console.log("ok", out, "frames", frames.join(","));
