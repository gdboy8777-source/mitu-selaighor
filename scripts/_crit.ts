import "../src/engine/motion";
import * as NEW from "../src/engine/stories";
import * as N13 from "../src/engine/stories13";
import * as N10 from "../src/engine/stories10";
import { compile } from "../src/engine/timeline";
import { validate } from "../src/engine/validate";
const all=[...(NEW.STORIES as any[]),...(N13.V13_STORIES as any[]),...(N10.V10_STORIES as any[])];
const seen=new Set();
for(const s of all) for(const seed of [3,8]){ const k=s.key+seed; if(seen.has(k))continue; seen.add(k); const tl:any=compile(s.key,seed); const r:any=validate(tl,{step:6}); for(const v of r.violations){ if(v.sev==="critical"||v.level==="critical"||v.severity==="critical") console.log(s.key,seed,JSON.stringify(v).slice(0,230)); } }
