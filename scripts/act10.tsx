import sharp from "sharp";
import { frame } from "./frame8";
// node: FONTCONFIG_FILE=/tmp/fc/fonts.conf npx tsx scripts/act10.tsx <key> <seed> <out> <w> f1,f2,... [cx,cy,z]
const [key, seed, out, w, fl, cam] = process.argv.slice(2);
const fs = fl.split(",").map(Number);
const view = cam ? (([cx, cy, z]) => ({ cx, cy, z }))(cam.split(",").map(Number)) : { cx: 960, cy: 540, z: 1 };
const W = Number(w);
const tiles = await Promise.all(fs.map((f) => frame(key, Number(seed), f, { v8: true, w: W, sub: false, view }).then((b) => sharp(b).jpeg({ quality: 86 }).toBuffer())));
const H = Math.round((W * 9) / 16), cols = Math.min(3, tiles.length);
await sharp({ create: { width: W * cols, height: H * Math.ceil(tiles.length / cols), channels: 3, background: "#fff" } }).composite(tiles.map((b, i) => ({ input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H }))).jpeg({ quality: 86 }).toFile(out);
