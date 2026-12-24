// v17 audit — usage: npx tsx scripts/v17audit.ts [--json]
// ক্যামেরা-শান্তি · হাওয়ায়-অ্যাকশন · স্টেশন · প্রাণী-সান্নিধ্য · প্রস্থান/প্রবেশ পপ — সব গল্প × ২ সিড।
import fs from "fs";
import "../src/engine/motion";
import * as NEW from "../src/engine/stories";
import * as N13 from "../src/engine/stories13";
import * as N10 from "../src/engine/stories10";
import { compile } from "../src/engine/timeline";
import { cameraAt } from "../src/engine/camera";
import { cinemaAt, planOf } from "../src/engine/cinema";
import { geo } from "../src/engine/perform";
import { critterSim } from "../src/engine/critters";
import { CLIPS, CLIP_LIST } from "../src/engine/motion";
import { CLIP_SITE } from "../src/engine/motion/sites";
import { validate } from "../src/engine/validate";
import { labKey } from "../src/engine/motion/lab";

const keys = [...(NEW.STORIES as any[]), ...(N13.V13_STORIES as any[]), ...(N10.V10_STORIES as any[])].map((s) => s.key);
const R: any = { stories: 0, seconds: 0, camPanPxPerSec: 0, camSpeedP95PxPerSec: 0, zoomChangePerMin: 0, reversalsPerMin: 0, shakePxRms: 0, whips: 0, cinemaShots: 0, cutsPerMin: 0, popOut: 0, popIn: 0, bigFaunaNearActorPct: 0, maxBigFaunaHopPx: 0, issuesWarn: 0, issuesError: 0, validateCritical: 0, validateMajor: 0, speakerOutOfFrame: 0 };
let panSum = 0, zoomSum = 0, rev = 0, shk = 0, shkN = 0, nearF = 0, nearT = 0, cuts = 0; const spd: number[] = []; const worst: any[] = [];
for (const k of keys) for (const seed of [3, 8]) {
  let tl: any; try { tl = compile(k, seed); } catch (e) { console.log("compile fail", k, String(e).slice(0, 80)); continue; }
  R.stories++; const N = tl.duration; R.seconds += N / 30; const plan = planOf(tl); R.cinemaShots += plan.shots.length; cuts += plan.shots.length;
  R.whips += plan.shots.filter((s: any) => s.trans === "whip").length;
  R.issuesWarn += tl.issues.filter((i: any) => i.level === "warn").length; R.issuesError += tl.issues.filter((i: any) => i.level === "error").length;
  { const rep: any = validate(tl, { step: 6 }); R.validateCritical += rep.critical; R.validateMajor += rep.major; R.speakerOutOfFrame += rep.violations.filter((v: any) => /ফ্রেমের বাইরে/.test(JSON.stringify(v))).length; }
  let prev: any = null, lastSign = 0, accum = 0, sPan = 0;
  for (let f = 0; f < N; f++) {
    const c = cameraAt(tl, f), cin = cinemaAt(tl, f);
    if (prev) { const d = Math.abs(c.cx - prev.cx) * c.z; sPan += d; spd.push(d * 30); zoomSum += Math.abs(Math.log(c.z / prev.z)); const dd = c.cx - prev.cx; accum += dd; if (Math.abs(accum) > 40) { const sg = Math.sign(accum); if (lastSign && sg !== lastSign) rev++; lastSign = sg; accum = 0; } }
    shk += Math.hypot(cin.shake.x, cin.shake.y) ** 2; shkN++; prev = c;
  }
  panSum += sPan; worst.push([k, seed, +(sPan / (N / 30)).toFixed(1)]);
  const b = tl.scene.bounds;
  for (const id of Object.keys(tl.by)) { const iv = tl.init[id]; if (iv.vanish < N - 6) { const g = geo(tl, id, Math.max(0, iv.vanish - 2)); if (g.x > b.x0 + 260 && g.x < b.x1 - 260) R.popOut++; } if (iv.appear > 8) { const g = geo(tl, id, iv.appear + 1); if (g.x > b.x0 + 260 && g.x < b.x1 - 260) R.popIn++; } }
  const cs = critterSim(tl);
  if (cs) cs.defs.forEach((d: any, i: number) => { if (d.kind !== "cow" && !/goat|kid/.test(d.id)) return; let py = 0; for (let f = 0; f < N; f += 3) { const s = cs.st[i][f]; if (f % 6 === 0) { nearT++; for (const c of tl.cast) { const g = geo(tl, c.id, f); if (g.visible && Math.abs(g.x - s.x) < 330 && s.y >= g.y - 40) { nearF++; break; } } } if (f) R.maxBigFaunaHopPx = Math.max(R.maxBigFaunaHopPx, Math.abs(s.y - py)); py = s.y; } });
}
spd.sort((a, b) => a - b);
R.camPanPxPerSec = +(panSum / R.seconds).toFixed(1); R.camSpeedP95PxPerSec = +spd[Math.floor(spd.length * 0.95)].toFixed(0);
R.zoomChangePerMin = +((zoomSum / R.seconds) * 60).toFixed(2); R.reversalsPerMin = +((rev / R.seconds) * 60).toFixed(2); R.shakePxRms = +Math.sqrt(shk / shkN).toFixed(2);
R.cutsPerMin = +((cuts / R.seconds) * 60).toFixed(2); R.bigFaunaNearActorPct = +((100 * nearF) / Math.max(1, nearT)).toFixed(1);
// হাওয়ায়-অ্যাকশন: স্টেশন-নির্ভর ক্লিপ ল্যাবে ঠিক জায়গায় হচ্ছে কি
let airOk = 0, airBad: string[] = [];
for (const id of Object.keys(CLIP_SITE)) { const t = compile(labKey(id, "sareeLady"), 3); const has = t.extras.acts.some((a: any) => a.kind === id) && !!t.scene.sites?.some((s: any) => s.kind === CLIP_SITE[id].kind); has ? airOk++ : airBad.push(id); }
R.siteClipsOk = airOk; R.siteClipsBad = airBad;
worst.sort((a, b) => b[2] - a[2]); R.worstCamPan = worst.slice(0, 6);
console.log(JSON.stringify(R, null, 1));
if (process.argv.includes("--json")) { fs.mkdirSync("src/assets/v17", { recursive: true }); fs.writeFileSync("src/assets/v17/audit.json", JSON.stringify(R, null, 1)); }
