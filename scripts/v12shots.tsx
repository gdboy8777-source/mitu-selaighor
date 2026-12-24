import sharp from "sharp";
import { frame as after } from "./frame8";
import { frame as before } from "./frame8_v11";
import fs from "node:fs";
fs.mkdirSync("src/assets/v12", { recursive: true });
const o = (cx: number, cy: number, z: number) => ({ v8: true, w: 1500, sub: false, view: { cx, cy, z } });
const save = async (buf: Buffer, name: string) => sharp(buf).jpeg({ quality: 80 }).toFile(`src/assets/v12/${name}.jpg`);
// রান্না + ধোয়া (একই ফ্রেমে)
await save(await before("v8-kitchen", 3, 220, o(960, 640, 1.7)), "kitchen_before");
await save(await after("v8-kitchen", 3, 260, o(960, 640, 1.7)), "kitchen_after");
// ধোয়ার ক্লোজ-আপ
await save(await before("v8-kitchen", 3, 220, o(1250, 700, 3.2)), "wash_before");
await save(await after("v8-kitchen", 3, 260, o(1250, 700, 3.2)), "wash_after");
await save(await before("v8-kitchen", 3, 220, o(560, 700, 3.2)), "cook_before");
await save(await after("v8-kitchen", 3, 260, o(560, 700, 3.2)), "cook_after");
// পেছন থেকে ঘাড় — ৩ সিড
for (const s of [3, 7, 11]) {
  await save(await before("v8-mirror", s, s === 3 ? 260 : 300, o(1236, 760, 2.6)), `neck${s}_before`);
  await save(await after("v8-mirror", s, s === 3 ? 260 : 300, o(1236, 760, 2.6)), `neck${s}_after`);
}
console.log("done");
