import sharp from "sharp";
import { frame } from "./frame8";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
const tag = process.argv[2];
const jobs: [string, string, number, string][] = [["bazaar", "bazaar", 1380, "shopper"], ["mirror", "v8-mirror", 201, "teen"], ["lab", "v6-lab", 1080, "b"]];
for (const [name, st, f, who] of jobs) {
  const tl = compile(st, 3);
  const a: any = frameOf(tl, f).actors.find((q: any) => q.id === who);
  const buf = await frame(st, 3, f, { v8: true, w: 1920, sub: false, view: { cx: 960, cy: 540, z: 1 } });
  const W = 340, H = 400;
  const left = Math.max(0, Math.min(1920 - W, Math.round(a.x - W / 2)));
  const top = Math.max(0, Math.min(1080 - H, Math.round(a.y - H + 40)));
  await sharp(buf).extract({ left, top, width: W, height: H }).resize(510).jpeg({ quality: 90 }).toFile(`out/cmp/${tag}_zoom_${name}.jpg`);
  console.log(name, a.x, a.y, a.s);
}
