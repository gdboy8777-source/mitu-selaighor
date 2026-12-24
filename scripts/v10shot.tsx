import React from "react";
import { compile } from "../src/engine/timeline";
const tl = compile("v10-action", 3);
console.log("dur", tl.duration, "issues", JSON.stringify((tl as any).issues ?? []).slice(0, 400));
for (const a of tl.extras.acts) console.log(a.kind, a.who, "->", a.to, a.f0, a.f1);
const m = compile("v10-memory", 3);
console.log("memory dur", m.duration);
void React;
