import sharp from "sharp";
import { frame } from "./frame8";
const shots: [string, number, number][] = JSON.parse(process.argv[2]);
const out = process.argv[3];
const files: string[] = [];
let i = 0;
for (const [k, seed, f] of shots) {
  const fn = `out/_s${i++}.jpg`;
  await frame(k, seed, f, { v8: true, w: 800, sub: false, view: "cam" }, fn);
  files.push(fn);
}
const cols = 3;
const rows = Math.ceil(files.length / cols);
const meta = await sharp(files[0]).metadata();
const w = meta.width!, h = meta.height!;
await sharp({ create: { width: w * cols, height: h * rows, channels: 3, background: "#111" } })
  .composite(files.map((f, n) => ({ input: f, left: (n % cols) * w, top: Math.floor(n / cols) * h })))
  .jpeg({ quality: 82 }).toFile(out);
console.log("ok", out);
