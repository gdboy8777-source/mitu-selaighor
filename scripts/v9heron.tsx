import sharp from "sharp";
import { frame } from "./frame8";
const D = "src/assets/v9/";
const seed = 5, f0 = 268;
const v = { cx: 2196, cy: 590, z: 3.4 };
const tiles = await Promise.all([0.2, 0.36, 0.46, 0.7].map((u) => frame("ghat", seed, f0 + Math.round(u * 120), { v8: true, view: v, w: 640 } as any)));
await sharp({ create: { width: 640 * 2, height: 720, channels: 3, background: "#000" } }).composite(tiles.map((b, i) => ({ input: b, left: (i % 2) * 640, top: Math.floor(i / 2) * 360 }))).jpeg({ quality: 80 }).toFile(D + "a_heron.jpg");
