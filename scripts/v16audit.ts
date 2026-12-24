// v16 audit — BEFORE (src/legacy15 = v15 engine snapshot) vs AFTER (src/engine) on camera calmness, exit/enter pop, livestock proximity.
// usage: npx tsx scripts/v16audit.ts
import fs from "fs";
import * as NEW from "../src/engine/stories";
import * as N13 from "../src/engine/stories13";
import * as N10 from "../src/engine/stories10";
import { compile as cNew } from "../src/engine/timeline";
import { compile as cOld } from "../src/legacy15/timeline";
import { cameraAt as bNew } from "../src/engine/camera";
import { cameraAt as bOld } from "../src/legacy15/camera";
import { cinemaAt as camNew, planOf as pNew } from "../src/engine/cinema";
import { cinemaAt as camOld, planOf as pOld } from "../src/legacy15/cinema";
import { geo as gNew } from "../src/engine/perform";
import { geo as gOld } from "../src/legacy15/perform";
import { critterSim as sNew } from "../src/engine/critters";
import { critterSim as sOld } from "../src/legacy15/critters";

const keysOf = [...(NEW.STORIES as any[]), ...(N13.V13_STORIES as any[]), ...(N10.V10_STORIES as any[])].map((s) => s.key);
function run(tag: string, compile: any, base: any, cinema: any, plan: any, geo: any, sim: any, calmShake: boolean) {
  const R = { tag, stories: 0, seconds: 0, camPanPxPerSec: 0, zoomChangePerMin: 0, reversalsPerMin: 0, shakePxRms: 0, tiltDegAvg: 0, whips: 0, cinemaShots: 0, popOutInPlainSight: 0, popInInPlainSight: 0, exits: 0, enters: 0, bigFaunaFramesNearActorPct: 0, maxBigFaunaHopPx: 0 };
  let panSum = 0, zoomSum = 0, rev = 0, shk = 0, shkN = 0, tilt = 0, nearF = 0, nearT = 0;
  for (const k of keysOf) for (const seed of [3, 8]) {
    let tl: any; try { tl = compile(k, seed); } catch { continue; }
    R.stories++; const N = tl.duration; R.seconds += N / 30;
    R.cinemaShots += plan(tl).shots.length;
    R.whips += plan(tl).shots.filter((s: any) => s.trans === "whip").length;
    let prev: any = null, lastSign = 0, accum = 0;
    for (let f = 0; f < N; f++) {
      const c0 = base(tl, f), cin = cinema(tl, f);
      const c = c0; // continuous base-camera motion only (hard cuts of the cinema layer are not 'movement')
      if (prev) {
        panSum += Math.abs(c.cx - prev.cx) * c.z; zoomSum += Math.abs(Math.log(c.z / prev.z));
        const d = c.cx - prev.cx; accum += d;
        if (Math.abs(accum) > 40) { const sg = Math.sign(accum); if (lastSign && sg !== lastSign) rev++; lastSign = sg; accum = 0; }
      }
      const sx = calmShake ? 0 : cin.shake.x, sy = calmShake ? 0 : cin.shake.y; shk += Math.hypot(sx, sy) ** 2; shkN++;
      tilt += Math.abs(cin.rot) + Math.abs(calmShake ? 0 : cin.rx) + Math.abs(calmShake ? 0 : cin.ry);
      prev = c;
    }
    const b = tl.scene.bounds;
    for (const id of Object.keys(tl.by)) {
      const iv = tl.init[id];
      if (iv.vanish < N - 6) { R.exits++; const g = geo(tl, id, Math.max(0, iv.vanish - 2)); if (g.x > b.x0 + 260 && g.x < b.x1 - 260) R.popOutInPlainSight++; }
      if (iv.appear > 8) { R.enters++; const g = geo(tl, id, iv.appear + 1); if (g.x > b.x0 + 260 && g.x < b.x1 - 260) R.popInInPlainSight++; }
    }
    const cs = sim(tl);
    if (cs) {
      cs.defs.forEach((d: any, i: number) => {
        if (d.kind !== "cow" && !/goat|kid/.test(d.id)) return;
        for (let f = 0; f < N; f += 6) {
          const s = cs.st[i][f]; nearT++;
          for (const c of tl.cast) { const g = geo(tl, c.id, f); if (g.visible && Math.abs(g.x - s.x) < 330 && s.y >= g.y - 40) { nearF++; break; } }
        }
      });
    }
  }
  R.camPanPxPerSec = +(panSum / R.seconds).toFixed(1); R.zoomChangePerMin = +((zoomSum / R.seconds) * 60).toFixed(2); R.reversalsPerMin = +((rev / R.seconds) * 60).toFixed(2);
  R.shakePxRms = +Math.sqrt(shk / Math.max(1, shkN)).toFixed(2); R.tiltDegAvg = +(tilt / Math.max(1, shkN)).toFixed(2);
  R.bigFaunaFramesNearActorPct = +((100 * nearF) / Math.max(1, nearT)).toFixed(1);
  return R;
}
const before = run("v15 (before)", cOld, bOld, camOld, pOld, gOld, sOld, false);
const after = run("v16 (after)", cNew, bNew, camNew, pNew, gNew, sNew, false);
const out = { before, after };
fs.mkdirSync("src/assets/v16", { recursive: true });
fs.writeFileSync("src/assets/v16/audit.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
