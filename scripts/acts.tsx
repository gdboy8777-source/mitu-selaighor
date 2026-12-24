import { compile } from "../src/engine/timeline";
const tl: any = compile(process.argv[2] ?? "v8-kitchen", +(process.argv[3] ?? 3));
console.log(tl.duration, tl.extras.acts.map((a: any) => `${a.kind}:${a.who}:${a.f0}-${a.f1}`).join("  "));
console.log(tl.cast.map((c:any)=>c.id+":"+c.spec.hair+":"+c.spec.outfit).join(" "));
console.log((tl.issues ?? []).map((i: any) => i.level + ":" + i.msg).join("\n"));
