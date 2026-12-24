// Real before/after camera audit: runs the ORIGINAL (legacy14) and UPGRADED planners over every story.
import fs from "fs";
import * as NEW from "../src/engine/stories";
import * as OLD from "../src/legacy14/engine/stories";
import { compile as cNew } from "../src/engine/timeline";
import { compile as cOld } from "../src/legacy14/engine/timeline";
import { planOf as pNew, cinemaAt as camNew } from "../src/engine/cinema";
import { planOf as pOld, cinemaAt as camOld } from "../src/legacy14/engine/cinema";
import { cameraAt as bNew } from "../src/engine/camera";
import { cameraAt as bOld } from "../src/legacy14/engine/camera";
import { guardFrame } from "../src/engine/cinema/guard";
import { headWorld, geo } from "../src/engine/perform";
import { headWorld as hwOld, geo as geoOld } from "../src/legacy14/engine/perform";

function audit(tag: "old" | "new", stories: any[], compile: any, planOf: any, cinemaAt: any, base: any, hw: any, gg: any) {
  const R = { stories: 0, shots: 0, dutchShots: 0, dutchFrames: 0, dutchPerStoryMax: 0, shortShots: 0, zoomPumps: 0, framesChecked: 0, headCropped: 0, frames: 0, kinds: {} as Record<string, number> };
  for (const st of stories) {
    let tl: any; try { tl = compile(st.key, 3); } catch { continue; }
    R.stories++; R.frames += tl.duration;
    const plan = planOf(tl);
    let d = 0;
    plan.shots.forEach((s: any, i: number) => {
      R.shots++; R.kinds[s.kind] = (R.kinds[s.kind] || 0) + 1;
      if (s.kind === "dutch") { R.dutchShots++; R.dutchFrames += s.f1 - s.f0; d++; }
      if (s.f1 - s.f0 < 54 && s.kind !== "crash") R.shortShots++;
      const n = plan.shots[i + 1];
      if (n && n.f0 - s.f1 < 66) R.zoomPumps++; // এক শট শেষ হয়ে ২.২ সেকেন্ডের মধ্যেই আরেকটি = জুম-ইন/আউটের পাম্পিং
    });
    R.dutchPerStoryMax = Math.max(R.dutchPerStoryMax, d);
    for (let f = 20; f < tl.duration - 20; f += 12) {
      const cin = cinemaAt(tl, f); const c0 = base(tl, f);
      let cam = cin.cam && cin.w > 0 ? { cx: c0.cx + (cin.cam.cx - c0.cx) * cin.w, cy: c0.cy + (cin.cam.cy - c0.cy) * cin.w, z: c0.z + (cin.cam.z - c0.z) * cin.w } : c0;
      if (tag === "new") { const ids = cin.shot ? [cin.shot.who] : tl.cast.map((c: any) => c.id); cam = guardFrame(tl, f, cam, ids, 1920, 1080, tl.scene.bounds); }
      if (cam.z < 1.12) continue;
      R.framesChecked++;
      const hh = 540 / cam.z; const top = cam.cy - hh, bot = cam.cy + hh;
      const ids = cin.shot ? [cin.shot.who] : tl.cast.map((c: any) => c.id);
      let bad = false;
      for (const id of ids) {
        if (!tl.init[id] || f < tl.init[id].appear + 2 || f > tl.init[id].vanish - 2) continue;
        const g = gg(tl, id, f), h = hw(tl, id, f);
        if (Math.abs(g.x - cam.cx) > 960 / cam.z) continue;
        if (h.y - 88 * g.s < top + 0.02 * 2 * hh || h.y + 66 * g.s > bot) bad = true;
      }
      if (bad) R.headCropped++;
    }
  }
  return R;
}
const out = {
  before: audit("old", OLD.STORIES, cOld, pOld, camOld, bOld, hwOld, geoOld),
  after: audit("new", NEW.STORIES, cNew, pNew, camNew, bNew, headWorld, geo),
};
fs.mkdirSync("src/assets/v15", { recursive: true });
fs.writeFileSync("src/assets/v15/audit.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
