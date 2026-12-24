import { CLIP_LIST, CATS } from "/home/user/sandbox/src/engine/motion";
const by: Record<string, number> = {};
for (const c of CLIP_LIST) by[c.cat] = (by[c.cat] ?? 0) + 1;
console.log(CLIP_LIST.length, by);
const tools = new Set<string>(), fx = new Set<string>();
for (const c of CLIP_LIST) { if (c.tool) tools.add(c.tool.k); c.fx?.forEach((f) => fx.add(f.k)); }
console.log("TOOLS", [...tools].sort().join(" "));
console.log("FX", [...fx].sort().join(" "));
import { TOOL_KINDS, FX_KINDS } from "../src/engine/motion/art";
console.log("MISSING TOOLS", [...tools].filter((t) => !TOOL_KINDS.includes(t)), "MISSING FX", [...fx].filter((t) => !FX_KINDS.includes(t)));
