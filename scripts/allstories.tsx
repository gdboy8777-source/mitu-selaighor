import { compile } from "../src/engine/timeline";
import { validate } from "../src/engine/validate";
import { STORIES } from "../src/engine/stories";
const keys = (STORIES as any[]).map((s) => s.key);
for (const k of keys) for (const seed of [1, 3, 8]) {
  try { const tl: any = compile(k, seed); const r = validate(tl); const iss = (tl.issues ?? []).filter((i: any) => i.level === "error"); console.log(k, seed, "dur", tl.duration, "crit", r.critical, "major", r.major, "errs", iss.length, iss.map((i:any)=>i.msg).join("|").slice(0,160)); }
  catch (e: any) { console.log(k, seed, "THROW", e.message); }
}
