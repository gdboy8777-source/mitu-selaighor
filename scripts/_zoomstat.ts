import "../src/engine/motion";
import * as NEW from "../src/engine/stories";
import * as N13 from "../src/engine/stories13";
import * as N10 from "../src/engine/stories10";
import { compile } from "../src/engine/timeline";
import { cameraAt } from "../src/engine/camera";
const all=[...(NEW.STORIES as any[]),...(N13.V13_STORIES as any[]),...(N10.V10_STORIES as any[])];
const seen=new Set<string>();
for(const s of all){ if(seen.has(s.key))continue; seen.add(s.key); const tl:any=compile(s.key,3); const N=tl.duration; let zs:number[]=[],mn=9,mx=0,big=0,chg=0,pz=0; for(let f=0;f<N;f+=5){const c=cameraAt(tl,f); zs.push(c.z); mn=Math.min(mn,c.z); mx=Math.max(mx,c.z); if(c.z>1.5)big++; if(pz&&Math.abs(c.z-pz)>0.04)chg++; pz=c.z;} const avg=zs.reduce((a,b)=>a+b,0)/zs.length; console.log(s.key.padEnd(20),"zmin",mn.toFixed(2),"zmax",mx.toFixed(2),"avg",avg.toFixed(2),"%z>1.5",(100*big/zs.length).toFixed(0),"zoomMoves",chg, "mins",(N/1800).toFixed(1)); }
