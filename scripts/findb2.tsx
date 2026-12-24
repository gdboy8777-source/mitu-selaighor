import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { STORIES } from "../src/engine/stories";
for (const s of STORIES) {
  const tl = compile(s.key, 3);
  let n = 0;
  for (let f = 0; f < tl.duration && n < 2; f += 3) {
    const fd = frameOf(tl, f);
    const a = fd.actors.find((q: any) => q.visible && q.view === "back" && q.moving && Math.abs(q.flipX) > 0.9);
    if (a) { console.log(s.key, f, (a as any).id, (a as any).s.toFixed(2)); n++; f += 60; }
  }
}
