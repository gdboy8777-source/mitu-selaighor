// v18 · usage: npx tsx scripts/v18pano.tsx <out.jpg> <z> <story:frame> ...  — পুরো প্যানোরামা (ডানাসহ) এক ফ্রেমে, প্যান-শটের সমস্যা ধরতে
import sharp from "sharp";
import "../src/engine/motion";
import { frame } from "./frame8";
import { compile } from "../src/engine/timeline";
const [out, z0, ...items] = process.argv.slice(2);
const W = +(process.env.W || 900), H = Math.round((W * 9) / 16), cells: Buffer[] = [];
for (const it of items) {
  const [key, f] = it.split(":"); const tl: any = compile(key, +(process.env.SEED || 3)); const b = tl.scene.bounds;
  const z = +z0; const cx = (b.x0 + b.x1) / 2;
  const img = await frame(key, +(process.env.SEED || 3), +f, { v8: true, w: W, sub: false, view: { cx, cy: 600, z } });
  const lab = Buffer.from(`<svg width="${W}" height="24"><rect width="${W}" height="24" fill="#000" opacity="0.65"/><text x="8" y="17" font-size="15" font-family="sans-serif" fill="#fff">${key} f${f} bounds ${b.x0}..${b.x1}</text></svg>`);
  cells.push(await sharp(img).composite([{ input: lab, left: 0, top: 0 }]).png().toBuffer());
}
const cols = Math.min(2, cells.length), rows = Math.ceil(cells.length / cols);
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: "#fff" } }).composite(cells.map((b, i) => ({ input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H }))).jpeg({ quality: 80 }).toFile(out);
console.log("ok", out);
