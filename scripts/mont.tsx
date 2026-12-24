import sharp from "sharp";
const names = process.argv.slice(2);
const tiles: Buffer[] = [];
for (const n of names) tiles.push(await sharp(`/tmp/proj/before/out/cmp/before_${n}_full.jpg`).resize(640).toBuffer(), await sharp(`out/cmp/after_${n}_full.jpg`).resize(640).toBuffer());
await sharp({ create: { width: 1280, height: 360 * names.length, channels: 3, background: "#fff" } }).composite(tiles.map((t, i) => ({ input: t, left: (i % 2) * 640, top: Math.floor(i / 2) * 360 }))).jpeg({ quality: 85 }).toFile("out/cmp/mont.jpg");
