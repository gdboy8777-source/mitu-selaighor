import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { EmotionStrip, EyeLab } from "../src/v13/Labs";
const which = process.argv[2];
const html = renderToStaticMarkup(which === "eyes" ? <EyeLab /> : <EmotionStrip />);
const svgs = [...html.matchAll(/<svg [\s\S]*?<\/svg>/g)].map((m) => m[0]).filter((s) => s.includes("viewBox"));
console.log("svgs", svgs.length);
const sel = which === "eyes" ? svgs.slice(0, 2) : svgs.slice(0, 20);
const size = which === "eyes" ? 560 : 300;
const bufs: Buffer[] = [];
for (const s of sel) {
  const vb = /viewBox="([^"]+)"/.exec(s)![1].split(" ").map(Number);
  const w = size, h = Math.round(size * vb[3] / vb[2]);
  const x = s.replace(/<svg /, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `).replace(/class="[^"]*"/, "");
  bufs.push(await sharp(Buffer.from(x)).flatten({ background: "#fbf3e4" }).png().toBuffer());
}
const meta = await Promise.all(bufs.map((b) => sharp(b).metadata()));
const cols = which === "eyes" ? 2 : 10;
const w = meta[0].width!, h = meta[0].height!;
const rows = Math.ceil(bufs.length / cols);
await sharp({ create: { width: w * cols, height: h * rows, channels: 3, background: "#fbf3e4" } })
  .composite(bufs.map((b, i) => ({ input: b, left: (i % cols) * w, top: Math.floor(i / cols) * h }))).jpeg({ quality: 85 }).toFile(`out/v13_${which}.jpg`);
console.log("ok");
