// Builds real before/after comparison stills (top = ORIGINAL v14 engine, bottom = UPGRADED v15 engine).
import { execSync } from "child_process";
import sharp from "sharp";
import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-Bold.ttf", "Hind Siliguri");
const J: [string, string, number, string[]][] = [
  ["fishing_cast_reel", "teenBoy", 1.45, ["0.3", "0.6", "0.8"]], ["cast_net_jal", "teenBoy", 1.25, ["0.45", "0.66", "0.82"]], ["swim_freestyle", "teenBoy", 1.4, ["0.25", "0.55", "0.85"]],
  ["row_boat", "farmer", 1.5, ["0.2", "0.5", "0.8"]], ["stir_pot", "sareeLady", 2.1, ["0.25", "0.6", "0.9"]], ["wash_clothes", "sareeLady", 1.9, ["0.3", "0.5", "0.7"]],
];
for (const [id, who, z, us] of J) {
  execSync(`npx tsx scripts/v15clip_legacy.tsx ${id} ${who} /tmp/cb.jpg ${z} ${us.join(" ")}`, { stdio: "pipe" });
  execSync(`npx tsx scripts/v15clip.tsx ${id} ${who} /tmp/ca.jpg ${z} ${us.join(" ")}`, { stdio: "pipe" });
  const [b, a] = [await loadImage("/tmp/cb.jpg"), await loadImage("/tmp/ca.jpg")];
  const cv = createCanvas(b.width, b.height * 2 + 70); const g = cv.getContext("2d");
  g.fillStyle = "#120d1c"; g.fillRect(0, 0, cv.width, cv.height);
  g.drawImage(b, 0, 35); g.drawImage(a, 0, b.height + 70);
  g.font = '700 26px "Hind Siliguri"'; g.fillStyle = "#ffb0a0"; g.fillText("আগে · BEFORE (মূল v14)", 12, 27); g.fillStyle = "#a8f0c0"; g.fillText("এখন · AFTER (v15)", 12, b.height + 62);
  await sharp(cv.toBuffer("image/png")).jpeg({ quality: 80 }).toFile(`src/assets/v15/cmp_${id}.jpg`);
  console.log("cmp", id);
}
