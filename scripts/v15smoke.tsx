import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createCanvas } from "@napi-rs/canvas";
import { setMeasurer } from "../src/engine/bubbles";
import { compile } from "../src/engine/timeline";
import { EpisodeFrame } from "../src/engine/Episode";
import { STORIES } from "../src/engine/stories";
import { CLIP_LIST } from "../src/engine/motion";
import { CLIP_LIST as OLD_CLIPS } from "../src/legacy14/engine/motion";
import { SCENES } from "../src/engine/scenes";
import { SCENES as OLD_SCENES } from "../src/legacy14/engine/scenes";
import { STORIES as OLD_STORIES } from "../src/legacy14/engine/stories";
import { validate } from "../src/engine/validate";
import { RIG_CLIP_IDS } from "../src/engine/motion/rigs";
const c2 = createCanvas(8, 8).getContext("2d"); setMeasurer((t, px) => (c2.font = `${px}px sans-serif`, c2.measureText(t).width));
let err = 0, n = 0;
for (const st of STORIES) {
  const tl: any = compile(st.key, 3);
  for (const fmt of ["landscape", "portrait"] as const) for (const f of [30, Math.floor(tl.duration * 0.35), Math.floor(tl.duration * 0.7)]) {
    try { renderToStaticMarkup(<EpisodeFrame tl={tl} f={f} handheld={0} bubbles boil={false} grain={false} debug={false} format={fmt} /> as any); n++; } catch (e: any) { err++; console.log("ERR", st.key, fmt, f, String(e.message).slice(0, 140)); }
  }
  const v: any = validate(tl); const crit = (v.issues ?? v).filter?.((i: any) => i.sev === "critical" || i.severity === "critical").length ?? "?";
  if (crit) console.log("validate critical", st.key, crit);
}
console.log("rendered", n, "errors", err);
console.log("clips old/new", OLD_CLIPS.length, CLIP_LIST.length, "missing:", OLD_CLIPS.filter((c: any) => !CLIP_LIST.find((d: any) => d.id === c.id)).length);
console.log("scenes old/new", Object.keys(OLD_SCENES).length, Object.keys(SCENES).length, "stories", OLD_STORIES.length, STORIES.length);
console.log("rig clips", RIG_CLIP_IDS.length, RIG_CLIP_IDS.filter((i) => !CLIP_LIST.find((d: any) => d.id === i)).join(",") || "all exist");
