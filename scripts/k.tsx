import sharp from "sharp";
import { frame } from "./frame8";
const [key, seed, f, out, cx, cy, z] = process.argv.slice(2);
await frame(key, +seed, +f, { v8: true, w: 1600, sub: false, view: cx ? { cx: +cx, cy: +cy, z: +z } : { cx: 960, cy: 540, z: 1 } }, out);
console.log("ok", out);
