import { compile } from "../src/engine/timeline";
import { critterSim } from "../src/engine/critters";
import { ENGINE } from "../src/engine/fx";
ENGINE.v8 = true;
for (const key of ["courtyard", "tea-stall", "ghat", "bazaar"]) {
  const found: string[] = [];
  for (let s = 1; s <= 40; s++) {
    const tl: any = compile(key, s);
    const sim: any = critterSim(tl, true);
    const kinds = [...new Set(sim.rare.map((r: any) => r.kind + "@" + r.f))];
    if (kinds.length) found.push(`${s}:${kinds.join(",")}(${sim.defs.map((d: any) => d.id).join("/")})`);
  }
  console.log(key, found.slice(0, 6).join(" | "));
}
