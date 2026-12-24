import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import "../src/engine/motion";
import { STORY_BY_KEY } from "../src/engine/stories";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { CharacterView } from "../src/engine/CharacterView";
import { LightProvider, DEFAULT_ENV } from "../src/engine/bd/light";
import { ActorFxCtx, ENGINE } from "../src/engine/fx";
import { GlobalFonts, createCanvas } from "@napi-rs/canvas";
import { setMeasurer } from "../src/engine/bubbles";
import CH from "../film/chapters.json";
ENGINE.upgrade = true; ENGINE.v8 = true;
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-Bold.ttf", "Hind Siliguri");
const c2 = createCanvas(8, 8).getContext("2d");
setMeasurer((t, px, w) => ((c2.font = `${w} ${px}px "Hind Siliguri"`), c2.measureText(t).width));
// one emotion = one line; every character gets its own story so the face is the real engine face
const roleDef: Record<string, any> = Object.fromEntries((CH as any[]).flatMap((c) => c.roles).map((r: any) => [r.id + (r.pool[0] === "teenGirl" ? "_teen" : ""), r]));
export type Who = "shiuli" | "mitu" | "janahara" | "kashem" | "rahima" | "moyna" | "mitu_teen";
export function actor(who: Who, emo: string, text = "আ আ আ আ আ আ আ আ আ আ", teen = false) {
  const r = { ...roleDef[who === "mitu" && teen ? "mitu_teen" : who], spot: "yard-center" };
  const other = { ...roleDef["janahara"], id: "x", spot: "door-step", name: "জাহানারা" };
  const key = `thumb-${who}-${emo}-${teen}`;
  STORY_BY_KEY[key] = { key, title: key, en: key, scene: "courtyard", logline: "", roles: [r, other], beats: [{ t: "wait", frames: 10 }, { t: "say", who: r.id, to: "x", text, emo }, { t: "wait", frames: 40 }] } as any;
  const tl = compile(key, 3);
  const ln = tl.lines[0];
  const f = Math.round((ln.start + ln.end) / 2) - 8;
  const fd = frameOf(tl, ln.start + 30);
  const a = fd.actors.find((x: any) => x.id === r.id)!;
  return { a, f: ln.start + 30 };
}
export function drawActor(who: Who, emo: string, x: number, y: number, s: number, flip = false, o: { teen?: boolean; arms?: boolean } = {}) {
  const { a, f } = actor(who, emo, undefined, o.teen);
  const A = { ...a, x: 0, y: 0, s: 1, face: (flip ? -1 : 1) as 1 | -1, turn: 0.0, bodyTurn: 0, visible: true } as any;
  const fx = { upgrade: true, dir: 1, len: 0.5, shadowA: 0, amb: 1, sun: 1, night: 0, interior: false, rain: false };
  return renderToStaticMarkup(
    <ActorFxCtx.Provider value={fx as any}>
      <LightProvider env={DEFAULT_ENV} f={f} interior={false}>
        <g transform={`translate(${x} ${y}) scale(${s})`}><CharacterView a={A} f={f} /></g>
      </LightProvider>
    </ActorFxCtx.Provider>
  );
}
