import { compile } from "../src/engine/timeline";
import { validate } from "../src/engine/validate";
import { STORIES } from "../src/engine/stories";
for (const s of STORIES.filter((x) => /lab|v10/.test(x.key))) for (const seed of [3, 7, 11]) {
  const r = validate(compile(s.key, seed), { step: 6 });
  const c = r.checks.find((x) => x.id === "rules10")!;
  console.log(s.key, seed, c.status, c.violations.slice(0, 2).map((v) => v.msg).join(" | ").slice(0, 200), "crit:", r.critical);
}
