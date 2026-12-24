import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
for (const key of ["v8-mirror","flat","tea-stall","bazaar","v9-playground"]) {
  const tl = compile(key, 3);
  const backs: number[] = [];
  for (let f = 0; f < tl.duration; f += 5) { const fd = frameOf(tl, f); if (fd.actors.some((a) => a.visible && a.view === "back")) backs.push(f); }
  console.log(key, tl.duration, backs.slice(0, 3), backs.length, "bubbles-lines", tl.lines.length);
}
