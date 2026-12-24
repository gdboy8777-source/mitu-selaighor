import "../src/engine/motion";
import { compile } from "../src/engine/timeline";
import { actorFrame, handWorldOf } from "../src/engine/perform";
import { labKey } from "../src/engine/motion/lab";
const ids = process.argv.slice(2);
for (const who of ["sareeLady","teenBoy","grandpa"]) for (const id of ids) {
  const key = labKey(id, who); const tl = compile(key, 3);
  const act = tl.extras.acts.find((a: any) => a.kind === id); if (!act) { console.log(id, "no act"); continue; }
  let sx=0, sy=0, mn=1e9, mx=-1e9, n=0, ax=0, ay=0, as=0, ox=0, oy=0;
  for (let f = act.f0 + 4; f < act.f1 - 4; f += 3) {
    const a = actorFrame(tl, "a", f); const d = a.prof.dominant; const H = handWorldOf(a, d); const O = handWorldOf(a, d === "R" ? "L" : "R");
    sx += (H.x - a.x) * a.face; sy += a.y - H.y; mn = Math.min(mn, a.y - H.y); mx = Math.max(mx, a.y - H.y); ox += (O.x - a.x) * a.face; oy += a.y - O.y; n++; as = a.s; ay = a.y; ax = a.x;
  }
  console.log(who.padEnd(10), id.padEnd(20), "s", as.toFixed(2), "D fwd", (sx/n).toFixed(0), "up", (sy/n).toFixed(0), `[${mn.toFixed(0)}..${mx.toFixed(0)}]`, "O fwd", (ox/n).toFixed(0), "up", (oy/n).toFixed(0), "x,y", ax.toFixed(0), ay.toFixed(0));
}
