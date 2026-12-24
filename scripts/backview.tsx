import sharp from "sharp";
import { frame, crop } from "./frame8";
const tag = process.argv[2] ?? "now";
const jobs: [string, number, number][] = [["v8-mirror", 3, 260], ["v8-mirror", 7, 300], ["tea-stall", 3, 1700], ["bazaar", 3, 1360]];
const tiles: Buffer[] = [];
for (const [k, s, f] of jobs) {
  const buf = await frame(k, s, f, { v8: true, w: 1440, sub: false, view: { cx: 960, cy: 540, z: 1 } });
  tiles.push(await sharp(buf).resize(640).jpeg({ quality: 85 }).toBuffer());
}
await sharp({ create: { width: 1280, height: 720, channels: 3, background: "#fff" } }).composite(tiles.map((t, n) => ({ input: t, left: (n % 2) * 640, top: Math.floor(n / 2) * 360 }))).jpeg({ quality: 85 }).toFile(`out/bv_${tag}.jpg`);
console.log("ok");
