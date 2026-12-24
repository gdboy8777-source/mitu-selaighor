// v18 · usage: npx tsx scripts/v17story.tsx <storyKey> <out.jpg> <cols> <frames...>  — আসল ক্যামেরা (cam) দিয়ে ফ্রেম-শিট, ফ্রেম-নম্বর লেবেলসহ
import sharp from "sharp";
import "../src/engine/motion";
import "../src/engine/stories17";
import { frame } from "./frame8";
const [key, out, cols0, ...fr] = process.argv.slice(2);
const W = +(process.env.W || 640), H = Math.round((W * 9) / 16), cells: Buffer[] = [];
for (const f of fr) {
  const b = await frame(key, +(process.env.SEED || 3), +f, { v8: true, w: W, sub: process.env.SUB === "1", view: process.env.VIEW === "wide" ? { cx: 960, cy: 540, z: 1 } : "cam" });
  const lab = Buffer.from(`<svg width="${W}" height="24"><rect width="${W}" height="24" fill="#000" opacity="0.65"/><text x="8" y="17" font-size="15" font-family="sans-serif" fill="#fff">${key} f${f}</text></svg>`);
  cells.push(await sharp(b).composite([{ input: lab, left: 0, top: 0 }]).png().toBuffer());
}
const cols = Math.min(+cols0, cells.length), rows = Math.ceil(cells.length / cols);
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: "#fff" } }).composite(cells.map((b, i) => ({ input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H }))).jpeg({ quality: 78 }).toFile(out);
console.log("ok", out);
