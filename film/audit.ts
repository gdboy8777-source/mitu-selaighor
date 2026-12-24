import { CHAPTERS } from "./mitu";
import { compile } from "../src/engine/timeline";
let bad=0;
for (const c of CHAPTERS) {
  const t0=Date.now();
  const tl = compile(c.key, 3, { audio: { cues: c.cues, durationFrames: c.dur } });
  const iss = tl.issues.filter((i:any)=>i.level==="error"||i.level==="critical");
  console.log(c.key, "dur", tl.duration, "lines", tl.lines.length, "narr", tl.narr.length, "sync", tl.sync.length, "issues", tl.issues.length, "err", iss.length, (Date.now()-t0)+"ms");
  tl.sync.slice(0,3).forEach((s:any)=>console.log("   SYNC",JSON.stringify(s)));
  tl.issues.slice(0,4).forEach((s:any)=>console.log("   ISS",s.level,s.msg));
}
