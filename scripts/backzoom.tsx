import sharp from "sharp";
import { frame } from "./frame8";
const tag = process.argv[2] ?? "now";
const jobs: [string, number, number, number, number][] = [["v8-mirror", 3, 260, 1236, 760], ["v8-mirror", 7, 300, 1236, 760], ["tea-stall", 3, 1700, 560, 760], ["bazaar", 3, 1360, 1000, 760]];
const tiles: Buffer[] = [];
for (const [k, s, f, cx, cy] of jobs) {
  const buf = await frame(k, s, f, { v8: true, w: 1920, sub: false, view: { cx, cy, z: 2.4 } });
  tiles.push(await sharp(buf).resize(640).jpeg({ quality: 88 }).toBuffer());
}
await sharp({ create: { width: 1280, height: 720, channels: 3, background: "#fff" } }).composite(tiles.map((t, n) => ({ input: t, left: (n % 2) * 640, top: Math.floor(n / 2) * 360 }))).jpeg({ quality: 88 }).toFile(`out/bz_${tag}.jpg`);
