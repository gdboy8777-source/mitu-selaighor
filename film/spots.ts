import "../src/engine/motion";
import { SCENES } from "../src/engine/scenes";
for (const id of ["courtyard","rainy-home","bazaar","street","tea-stall","lane","bedroom","ghat"]) {
  const s:any=(SCENES as any)[id]; if(!s){console.log(id,"MISSING");continue}
  console.log(id,"| spots:",s.spots.map((p:any)=>`${p.id}/${p.kind}/${p.pose??""}/${p.roles.join("+")}`).join(" ; "),"| ent:",Object.keys(s.entrances).join(","),"| pts:",Object.keys(s.points).join(","), "| interior",!!s.interior, "| bounds", JSON.stringify(s.bounds));
}
console.log(Object.keys(SCENES).join(","));
