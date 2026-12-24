// v14 QA: (১) সব ক্লিপ কম্পাইল ও ফ্রেম-গণনায় NaN/ক্র্যাশ নেই  (২) সব গল্পের শট-প্ল্যান: ভ্যারাইটি, ওপেনিং/ক্লোজিং, সংলাপের সময় স্পিকার ফ্রেমে
import { compile } from "../src/engine/timeline";
import { actorFrame, headWorld } from "../src/engine/perform";
import { cameraAt } from "../src/engine/camera";
import { CLIP_LIST } from "../src/engine/motion";
import { labKey } from "../src/engine/motion/lab";
import { planOf, cinemaAt } from "../src/engine/cinema";
import { STORIES } from "../src/engine/stories";
const finite = (o: any, path = ""): string | null => {
  if (typeof o === "number") return Number.isFinite(o) ? null : path;
  if (o && typeof o === "object" && !("$$typeof" in o) && path.split(".").length < 5) for (const k of Object.keys(o)) { if (k === "spec" || k === "prof" || k === "d" || k === "work" || k === "clip" || k === "holds") continue; const r = finite(o[k], path + "." + k); if (r) return r; }
  return null;
};
let bad = 0, t0 = Date.now();
for (const c of CLIP_LIST) {
  try {
    const tl = compile(labKey(c.id, "teenBoy"), 3);
    const act = tl.extras.acts.find((a) => a.kind === c.id);
    if (!act) { console.log("NO ACT", c.id); bad++; continue; }
    for (let i = 0; i <= 12; i++) {
      const f = Math.round(act.f0 + (i / 12) * (act.f1 - act.f0));
      const a = actorFrame(tl, "a", f);
      const r = finite(a);
      if (r) { console.log("NaN", c.id, f, r); bad++; break; }
      if (Math.abs(a.lean) > 140 || Math.abs(a.P) > 400) { console.log("EXTREME", c.id, f, a.lean, a.P); bad++; break; }
    }
  } catch (e) { console.log("ERR", c.id, String(e).slice(0, 120)); bad++; }
}
console.log(`clips ${CLIP_LIST.length} · problems ${bad} · ${(Date.now() - t0) / 1000}s`);
// ── গল্পের শট-প্ল্যান
const kinds: Record<string, number> = {};
let totShots = 0, repeats = 0, outOfFrame = 0, checks = 0, stories = 0;
const opens: Record<string, number> = {};
for (const st of STORIES) for (const seed of [1, 2]) {
  const tl = compile(st.key, seed);
  const p = planOf(tl);
  stories++; totShots += p.shots.length; opens[p.open] = (opens[p.open] ?? 0) + 1;
  p.shots.forEach((s, i) => { kinds[s.kind] = (kinds[s.kind] ?? 0) + 1; if (i && p.shots[i - 1].kind === s.kind) repeats++; });
  for (const l of tl.lines) {
    const f = Math.round((l.start + l.end) / 2);
    const o = cinemaAt(tl, f);
    if (!o.cam || o.w < 1) continue;
    const hw = headWorld(tl, l.who, f);
    const sx = 960 + (hw.x - o.cam.cx) * o.cam.z, sy = 540 + (hw.y - o.cam.cy) * o.cam.z;
    checks++;
    if (sx < 160 || sx > 1760 || sy < 300 || sy > 1000) { outOfFrame++; console.log("SPEAKER-OUT", st.key, seed, "f", f, o.shot?.kind, Math.round(sx), Math.round(sy)); }
  }
  void cameraAt;
}
console.log({ stories, totShots, perStory: (totShots / stories).toFixed(1), repeats, checks, outOfFrame, opens });
console.log(kinds);
