import { compile } from "../src/engine/timeline";
import { validate } from "../src/engine/validate";
const [k, s] = process.argv.slice(2);
const r: any = validate(compile(k, +s));
for (const v of r.violations.filter((v: any) => v.sev === "critical" || v.severity === "critical" || v.level === "critical" || true).slice(0, 12)) console.log(JSON.stringify(v).slice(0, 260));
