import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { MascotStill, MASCOT_ACTS } from "../src/engine/Mascot";
const frames: Record<string, number[]> = { subscribe: [12, 56, 78, 98, 112], bell: [10, 30, 60, 76, 110], like: [10, 45, 68, 82, 104], share: [10, 33, 55, 80, 100], comment: [10, 36, 56, 84, 104] };
const W = 380, H = 220;
const rows: Buffer[] = [];
for (const a of MASCOT_ACTS) for (const t of frames[a]) {
  const svg = renderToStaticMarkup(<MascotStill act={a} t={t} w={W} />).replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" height="${H}" `);
  rows.push(await sharp(Buffer.from(svg)).resize(W, H, { fit: "fill" }).png().toBuffer());
}
await sharp({ create: { width: W * 5, height: H * 5, channels: 3, background: "#fff" } }).composite(rows.map((b, i) => ({ input: b, left: (i % 5) * W, top: Math.floor(i / 5) * H }))).jpeg({ quality: 82 }).toFile(process.argv[2] ?? "shots/mascot.jpg");
console.log("ok");
