// usage: npx tsx scripts/v16cmp.ts  → out16/cmp_*.jpg (BEFORE v15 | AFTER v16, same story/frame/view)
import { execSync } from "child_process";
import sharp from "sharp";
const jobs: [string, string, number, number, number, number][] = [
  ["courtyard", "cmp_courtyard_wide", 960, 540, 1, 150],
  ["courtyard", "cmp_courtyard_panR", 2250, 540, 1, 150],
  ["ghat", "cmp_ghat_wide", 960, 540, 1, 200],
  ["bazaar", "cmp_bazaar_wide", 960, 540, 1, 200],
];
for (const [key, name, cx, cy, z, f] of jobs) {
  execSync(`W=800 npx tsx scripts/v16story_legacy15.tsx ${key} /tmp/b_${name}.jpg ${cx} ${cy} ${z} ${f}`, { stdio: "pipe" });
  execSync(`W=800 npx tsx scripts/v15story.tsx ${key} /tmp/a_${name}.jpg ${cx} ${cy} ${z} ${f}`, { stdio: "pipe" });
  const [b, a] = [await sharp(`/tmp/b_${name}.jpg`).toBuffer(), await sharp(`/tmp/a_${name}.jpg`).toBuffer()];
  const m = await sharp(b).metadata(); const W = m.width!, H = m.height!;
  const lab = (t: string, c: string) => Buffer.from(`<svg width="${W}" height="46"><rect width="${W}" height="46" fill="${c}"/><text x="14" y="32" font-size="26" font-family="sans-serif" fill="#fff" font-weight="700">${t}</text></svg>`);
  await sharp({ create: { width: W * 2, height: H + 46, channels: 3, background: "#111" } }).composite([{ input: lab("BEFORE (v15)", "#a33"), left: 0, top: 0 }, { input: lab("AFTER (v16)", "#2a7a3a"), left: W, top: 0 }, { input: b, left: 0, top: 46 }, { input: a, left: W, top: 46 }]).jpeg({ quality: 82 }).toFile(`out16/${name}.jpg`);
  console.log("ok", name);
}
