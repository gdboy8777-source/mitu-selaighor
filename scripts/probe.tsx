import { compile } from "../src/engine/timeline";
const [key, seed] = process.argv.slice(2);
const tl: any = compile(key, Number(seed ?? 1));
console.log("total", tl.total ?? tl.frames, "fps", tl.fps);
for (const e of tl.exch) console.log("exch", e.kind, e.from, "->", e.to, e.f0, e.fT, e.f1);
console.log(Object.keys(tl));
console.log(JSON.stringify(tl.issues?.slice(0,5)));
