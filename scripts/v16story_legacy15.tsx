// usage: npx tsx scripts/v15story.tsx <storyKey> <out.jpg> <cx> <cy> <zoom> <frame...>
import sharp from "sharp";
import { frame } from "./frame8_legacy15";
const [key, out, cx, cy, zoom, ...fr] = process.argv.slice(2);
const bufs: Buffer[] = [];
for (let i = 0; i < fr.length; i++) { const o = `/tmp/_s${i}.jpg`; await frame(key, 3, +fr[i], { v8: true, w: +(process.env.W||640), sub: false, view: { cx: +cx, cy: +cy, z: +zoom } }, o); bufs.push(await sharp(o).toBuffer()); }
const m = await sharp(bufs[0]).metadata(); const W = m.width!, H = m.height!; const cols = Math.min(3, bufs.length), rows = Math.ceil(bufs.length / cols);
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: "#fff" } }).composite(bufs.map((b, i) => ({ input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H }))).jpeg({ quality: 82 }).toFile(out);
console.log("ok", out);
