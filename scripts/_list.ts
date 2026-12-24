import "../src/engine/motion";
import * as NEW from "../src/engine/stories";
import * as N13 from "../src/engine/stories13";
import * as N10 from "../src/engine/stories10";
import { compile } from "../src/engine/timeline";
const all=[...(NEW.STORIES as any[]),...(N13.V13_STORIES as any[]),...(N10.V10_STORIES as any[])];
for(const s of all){ const tl:any=compile(s.key,3); console.log(s.key.padEnd(24), tl.scene.id?.toString().padEnd(12), String(tl.duration).padStart(5), "cast:",tl.cast.length, "acts:",tl.extras.acts.map((a:any)=>a.kind).join(",").slice(0,70)); }
