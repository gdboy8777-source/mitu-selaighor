import "../src/engine/motion";
import { compile } from "../src/engine/timeline";
import { geo, } from "../src/engine/perform";
const tl:any=compile("flat",3);
for(const f of [560,574,586,598,610]) console.log(f, tl.cast.map((c:any)=>{const g=geo(tl,c.id,f);return c.id+":"+g.x.toFixed(0)+","+g.ry.toFixed(0)+(g.moving?"("+g.moving.kind+")":"")+" sit"+g.sit.toFixed(1)}).join(" | "));
for(const id of Object.keys(tl.by)) for(const m of tl.by[id].moves) if(m.f1>540&&m.f0<640) console.log(id,m.kind,m.f0,m.f1,JSON.stringify(m.from),JSON.stringify(m.to), JSON.stringify(m.path??"").slice(0,200));
