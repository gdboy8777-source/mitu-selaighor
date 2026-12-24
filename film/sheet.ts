import sharp from "sharp";
import fs from "node:fs";
const [dir, out, cols0] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort();
const W = 640, H = 360, cols = +cols0;
const cells = await Promise.all(files.map(async (f, i) => {
  const lab = Buffer.from(`<svg width="${W}" height="22"><rect width="${W}" height="22" fill="#000" opacity="0.6"/><text x="6" y="16" font-size="14" fill="#fff" font-family="sans-serif">${f}</text></svg>`);
  const b = await sharp(`${dir}/${f}`).resize(W, H).composite([{ input: lab, left: 0, top: 0 }]).toBuffer();
  return { input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H };
}));
await sharp({ create: { width: W * cols, height: H * Math.ceil(files.length / cols), channels: 3, background: "#fff" } }).composite(cells).jpeg({ quality: 80 }).toFile(out);
