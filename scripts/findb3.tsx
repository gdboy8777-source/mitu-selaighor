import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { STORIES } from "../src/engine/stories";
let tot = 0;
for (const s of STORIES) {
  const tl = compile(s.key, 3);
  for (let f = 0; f < tl.duration; f += 3) {
    const fd = frameOf(tl, f);
    for (const a of fd.actors as any[]) if (a.visible && a.view === "back") { tot++; if (tot % 40 === 1) console.log(s.key, f, a.id, "moving", a.moving, "flipX", a.flipX, "s", a.s?.toFixed(2), "sit", a.sit?.toFixed?.(1)); }
  }
}
console.log("total", tot);
