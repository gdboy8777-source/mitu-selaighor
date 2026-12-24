import "../src/engine/motion";
import { compile } from "../src/engine/timeline";
import { cameraAt } from "../src/engine/camera";
import { cameraProject, layoutBubbles } from "../src/engine/bubbles";
import { frameOf, bubbleWindow, geo, headWorld } from "../src/engine/perform";
const tl:any=compile("v10-action",3);
for(const l of tl.lines){ const w=bubbleWindow(tl,l); if(w.appear>1500||w.vanish<1300)continue; for(let f=Math.max(0,w.appear);f<=w.vanish;f+=16){const cam=cameraAt(tl,f); const lay=layoutBubbles(tl,frameOf(tl,f),cameraProject(cam),cam.z,20); const ok=lay.placed.find((b:any)=>b.lineId===l.id); console.log(l.id,f,"cam",cam.cx.toFixed(0),cam.cy.toFixed(0),cam.z.toFixed(2),ok?"ok":"FAIL "+(lay.failed.find((x:any)=>x.lineId===l.id)?.why), tl.cast.map((c:any)=>{const g=geo(tl,c.id,f);const h=headWorld(tl,c.id,f);return c.id+":"+g.x.toFixed(0)+","+h.y.toFixed(0)}).join(" "));}}
