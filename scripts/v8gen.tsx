import sharp from "sharp";
import fs from "fs";
import { frame, compile } from "./frame8";
import { ENGINE } from "../src/engine/fx";
import { critterSim, minClearance } from "../src/engine/critters";
import { geo } from "../src/engine/perform";
const D = "src/assets/v8/";
const W = 640;
const tile = async (key: string, seed: number, f: number, v8: boolean, view: any, o: any = {}) => frame(key, seed, f, { v8, view, w: 1920, ...o });
const crop = async (buf: Buffer, view: { cx: number; cy: number; z: number }, w = W) => {
  // view is applied by frame(); here just resize
  return sharp(buf).resize(w).jpeg({ quality: 80 }).toBuffer();
};
const strip = async (name: string, tiles: Buffer[]) => {
  const ts = await Promise.all(tiles.map((t) => sharp(t).resize(W).jpeg({ quality: 80 }).toBuffer()));
  const h = (await sharp(ts[0]).metadata()).height!;
  await sharp({ create: { width: W * ts.length, height: h, channels: 3, background: "#111" } }).composite(ts.map((b, i) => ({ input: b, left: i * W, top: 0 }))).jpeg({ quality: 80 }).toFile(D + name);
  console.log(name);
};
const one = async (name: string, buf: Buffer, w = 900) => { await sharp(buf).resize(w).jpeg({ quality: 82 }).toFile(D + name); console.log(name); };
const stats: any = {};

// ১) পশু-পাখি: চায়ের দোকান (অতিথি ডান থেকে আসে, কবুতর-মুরগি-কুকুরের পাশ দিয়ে)
{
  const V = { cx: 1350, cy: 820, z: 1.9 };
  const fr = [588, 618, 650, 700];
  for (const v8 of [false, true]) await strip(`crit_tea_${v8 ? "after" : "before"}.jpg`, await Promise.all(fr.map((f) => tile("tea-stall", 7, f, v8, V))));
}
// ২) কুকুর: চায়ের দোকানে সবচেয়ে কাছাকাছি মুহূর্ত (আগে)
for (const [key, name] of [["tea-stall", "tea"], ["courtyard", "court"]] as const) {
  ENGINE.v8 = true;
  const tl = compile(key, 7);
  const b = minClearance(tl, false), a = minClearance(tl, true);
  const g = geo(tl, b.who, b.f);
  const V = { cx: g.x, cy: g.ry - 120, z: 2.1 };
  await one(`near_${name}_before.jpg`, await tile(key, 7, b.f, false, V), 760);
  await one(`near_${name}_after.jpg`, await tile(key, 7, b.f, true, V), 760);
  const sim = critterSim(tl, true)!;
  stats[name] = { before: Math.round(b.d), after: Math.round(a.d), critter: b.critter, events: sim.events.length, f: b.f, flyers: sim.events.filter((e) => e.kind === "fly").length };
}
// ৩) আয়না
{
  const V = { cx: 1180, cy: 700, z: 2.0 };
  const tl = compile("v8-mirror", 7);
  const m = tl.extras.acts.find((a: any) => a.kind === "mirror")!;
  const fr = [m.f0 + 20, m.f0 + 55, m.f0 + 90, m.f1 + 40];
  for (const v8 of [false, true]) await strip(`mirror_${v8 ? "after" : "before"}.jpg`, await Promise.all(fr.map((f) => tile("v8-mirror", 7, f, v8, V))));
  await one("mirror_full.jpg", await tile("v8-mirror", 7, m.f0 + 70, true, "cam", { sub: true }), 1000);
}
// ৪) রান্না ও বাসন ধোয়া
{
  const fr = [190, 230, 640, 700];
  for (const v8 of [false, true]) await strip(`kitchen_${v8 ? "after" : "before"}.jpg`, await Promise.all(fr.map((f) => tile("v8-kitchen", 7, f, v8, { cx: 960, cy: 640, z: 1.45 }))));
}
// ৫) হাতবদল: ক্যামেরা জিনিস দেখায়
{
  ENGINE.v8 = false;
  const tlOld = compile("tea-stall", 7);
  ENGINE.v8 = true;
  const e1 = tlOld.exch[0], e2 = tlOld.exch[1];
  for (const [nm, e] of [["cup", e1], ["money", e2]] as const) {
    await strip(`hand_${nm}_before.jpg`, await Promise.all([e.fT - 30, e.fT, e.fT + 22].map((f) => tile("tea-stall", 7, f, false, "cam"))));
    await strip(`hand_${nm}_after.jpg`, await Promise.all([e.fT - 30, e.fT, e.fT + 22].map((f) => tile("tea-stall", 7, f, true, "cam"))));
  }
  stats.exch = tlOld.exch.map((e: any) => ({ kind: e.kind, fT: e.fT }));
}
// ৬) সাবটাইটেল
{
  const tl = compile("tea-stall", 7);
  const l = tl.lines.find((x: any) => x.text.length > 50) ?? tl.lines[1];
  const f = Math.round(l.start + (l.end - l.start) * 0.45);
  await one("sub_before.jpg", await tile("tea-stall", 7, f, false, "cam", { sub: true }), 1000);
  await one("sub_after.jpg", await tile("tea-stall", 7, f, true, "cam", { sub: true }), 1000);
  stats.sub = { text: l.text, f };
}
// ৭) বাকি দৃশ্যের ক্লিয়ারেন্স
for (const key of ["lane", "bazaar", "ghat"]) {
  ENGINE.v8 = true;
  try { const tl = compile(key, 7); const b = minClearance(tl, false), a = minClearance(tl, true); stats[key] = { before: Math.round(b.d), after: Math.round(a.d), critter: b.critter }; } catch (e) { console.log(key, "skip"); }
}
fs.writeFileSync(D + "stats.json", JSON.stringify(stats, null, 1));
console.log(stats);
