import sharp from "sharp";
const names = ["bazaar", "mirror", "lab"];
const tiles: any[] = [];
names.forEach((n, i) => { tiles.push({ input: `/tmp/proj/before/out/cmp/before_zoom_${n}.jpg`, left: i * 510, top: 0 }, { input: `/tmp/proj/src_zip/out/cmp/after_zoom_${n}.jpg`, left: i * 510, top: 600 }); });
await sharp({ create: { width: 1530, height: 1200, channels: 3, background: "#fff" } }).composite(tiles).jpeg({ quality: 88 }).toFile("/app/public/compare/back_zoom.jpg");
