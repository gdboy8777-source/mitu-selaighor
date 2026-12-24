// usage: npx tsx scripts/_clip.tsx <clipId> <performer> <out.jpg> <uFrac...>  — renders several progress points as a contact sheet
import sharp from "sharp";
import { frame } from "./frame8";
import { compile } from "../src/engine/timeline";
import { actorFrame } from "../src/engine/perform";
import { labKey } from "../src/engine/motion/lab";
import { CLIPS } from "../src/engine/motion/kit";
const [id, who, out, ...us] = process.argv.slice(2);
const key = labKey(id, who);
const tl = compile(key, 3);
const act = tl.extras.acts.find((a: any) => a.kind === id)!;
console.log("act", act.f0, act.f1, "dur", CLIPS[id].dur, "total", tl.duration);
const frames = (us.length ? us : ["0.1", "0.3", "0.5", "0.7", "0.9"]).map((u) => Math.round(act.f0 + +u * (act.f1 - act.f0)));
const a0 = actorFrame(tl, "a", frames[0]);
const cx = a0.x, cy = a0.y - 150;
const bufs: Buffer[] = [];
for (let i = 0; i < frames.length; i++) {
  const o = `/tmp/_c${i}.jpg`;
  await frame(key, 3, frames[i], { v8: true, w: 520, sub: false, view: { cx, cy, z: 2.6 } }, o);
  bufs.push(await sharp(o).toBuffer());
}
const meta = await sharp(bufs[0]).metadata();
const W = meta.width!, H = meta.height!;
await sharp({ create: { width: W * bufs.length, height: H, channels: 3, background: "#fff" } }).composite(bufs.map((b, i) => ({ input: b, left: i * W, top: 0 }))).jpeg({ quality: 82 }).toFile(out);
console.log("ok", out);
