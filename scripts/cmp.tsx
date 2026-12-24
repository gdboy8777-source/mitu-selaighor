// before/after তুলনা-রেন্ডার: npx tsx scripts/cmp.tsx <tag>  → out/cmp/<tag>_<name>.jpg
import fs from "fs";
import sharp from "sharp";
import { frame, crop } from "./frame8";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
const tag = process.argv[2] ?? "now";
fs.mkdirSync("out/cmp", { recursive: true });
const keyOf = (story: string, seed: number, pred: (fd: any, f: number, tl: any) => boolean, from = 0) => {
  const tl = compile(story, seed);
  for (let f = from; f < tl.duration; f += 2) if (pred(frameOf(tl, f), f, tl)) return f;
  return -1;
};
const out: Record<string, number> = {};
const jobs: { name: string; story: string; seed: number; f: number; view?: any }[] = [];
// 1) পেছন ফিরে হাঁটা
for (const [st, sd] of [["v8-mirror", 3], ["tea-stall", 3], ["bazaar", 3], ["v9-playground", 3]] as [string, number][]) {
  const f = keyOf(st, sd, (fd) => fd.actors.some((a: any) => a.visible && a.view === "back" && a.moving));
  const g = f >= 0 ? f : keyOf(st, sd, (fd) => fd.actors.some((a: any) => a.visible && a.view === "back"));
  if (g >= 0) jobs.push({ name: `back_${st}`, story: st, seed: sd, f: g });
}
// 2) রান্না ও ধোয়া
{
  const tl = compile("v8-kitchen", 3);
  const acts = (tl as any).extras.acts as any[];
  const c = acts.find((a) => a.kind === "cook"); const w = acts.find((a) => a.kind === "wash");
  if (c) jobs.push({ name: "cook", story: "v8-kitchen", seed: 3, f: Math.round((c.f0 + c.f1) / 2) });
  if (w) jobs.push({ name: "wash", story: "v8-kitchen", seed: 3, f: Math.round((w.f0 + w.f1) / 2) });
}
for (const j of jobs) {
  const buf = await frame(j.story, j.seed, j.f, { v8: true, w: 1920, sub: false, view: { cx: 960, cy: 540, z: 1 } });
  await sharp(buf).jpeg({ quality: 88 }).toFile(`out/cmp/${tag}_${j.name}_full.jpg`);
  console.log(j.name, j.story, j.f);
}
