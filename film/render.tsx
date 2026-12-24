// v8 ফ্রেম-রেন্ডারার (Node, SSR → SVG → PNG). Episode.tsx-এর হুবহু আইটেম-লজিক, শুধু ক্যামেরা/সাবটাইটেল এখানে আলাদা করে আঁকা।
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { compile } from "../src/engine/timeline";
import "../src/engine/motion";
import { spawn } from "node:child_process";
import { CHAPTERS } from "./mitu";
import { frameOf } from "../src/engine/perform";
import { CharacterView, PropArt } from "../src/engine/CharacterView";
import { LightProvider, DEFAULT_ENV, makeLight } from "../src/engine/bd/light";
import { ActorFxCtx, ENGINE } from "../src/engine/fx";
import { setMeasurer } from "../src/engine/bubbles";
import { PlateArt } from "../src/engine/scenes/meals";
import { plateKey, plateLevel } from "../src/engine/extras";
import { depthScale } from "../src/engine/skeleton";
import { cameraAt } from "../src/engine/camera";
import { critterItems, critterSim } from "../src/engine/critters";
import { MirrorReflection } from "../src/engine/mirror";
import { ImpactLayer } from "../src/engine/impact";
import { avoidBigFauna } from "../src/engine/fauna-avoid";
import { clipItems } from "../src/engine/motion/art";
import { updateDynamics } from "../src/engine/motion/dynUpdate";

GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-SemiBold.ttf", "Hind Siliguri");
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-Bold.ttf", "Hind Siliguri");
const c2 = createCanvas(8, 8).getContext("2d");
setMeasurer((t, px, w) => ((c2.font = `${w} ${px}px "Hind Siliguri"`), c2.measureText(t).width));


ENGINE.upgrade = true;
ENGINE.v8 = true;
const SEED = 3;
const cache = new Map<number, any>();
function chapterAt(g: number) {
  let ci = CHAPTERS.findIndex((c) => g >= c.B && g < c.E);
  if (ci < 0) ci = CHAPTERS.length - 1;
  const c = CHAPTERS[ci];
  if (!cache.has(ci)) {
    cache.clear();
    cache.set(ci, compile(c.key, SEED, { audio: { cues: c.cues, durationFrames: c.dur } }));
  }
  return { c, tl: cache.get(ci), f: g - c.B + 24 };
}
export function frameSvg(g: number): string {
  const { c, tl, f } = chapterAt(g);
  const o = { v8: true, view: "cam" as const, env: c.env as any };
  const sc = tl.scene;
  critterSim(tl);
  const e = { ...DEFAULT_ENV, ...(sc.defaultEnv ?? {}), ...(o.env ?? {}) };
  const LG = makeLight(e, f, "ep", !!sc.interior);
  updateDynamics(tl, f);
  const fd = frameOf(tl, f);
  fd.ctx = { ...fd.ctx, env: e };
  const strip = (o.v8 && critterSim(tl)?.strip) || new Set<string>();
  const lay = avoidBigFauna(tl, f, sc.layers(fd.ctx)).filter((l) => !strip.has(l.key));
  const mk = new Map<string, any>();
  for (const m of tl.extras.meals) mk.set(plateKey(m.at), m);
  const tab = lay.find((l) => /table/.test(l.key));
  const plates = [...mk.entries()].map(([k, m]: any) => ({ y: tab && sc.blocked.some((r) => m.at.x >= r.x && m.at.x <= r.x + r.w && m.at.y >= r.y - 20 && m.at.y <= r.y + r.h) ? tab.y + 0.5 : m.at.y + 44, n: <g transform={`translate(${m.at.x},${m.at.y}) scale(${depthScale(sc, m.at.y) * 1.05})`}><PlateArt level={plateLevel(tl.extras, k, f).left} dish={m.dish} f={f} /></g> }));
  const surf = fd.props.map((p: any) => {
    const inRect = sc.blocked.find((r) => p.at.x >= r.x && p.at.x <= r.x + r.w && p.at.y >= r.y - 30 && p.at.y <= r.y + r.h);
    const pos = p.from && p.fall < 1 ? { x: p.from.x + (p.at.x - p.from.x) * p.fall, y: p.from.y + (p.at.y - p.from.y) * p.fall * p.fall } : p.at;
    return { y: inRect ? inRect.y + inRect.h + 0.5 : p.at.y + 0.5, n: <g transform={`translate(${pos.x},${pos.y}) scale(${depthScale(sc, p.at.y)})`}><PropArt kind={p.kind} f={f} floorDy={20} /></g> };
  });
  const cr = critterItems(tl, f).map((c) => ({ y: c.y, n: c.node }));
  const mir = o.v8 ? (sc.mirrors ?? []).map((m, mi) => ({ y: m.layerY + 0.3, n: <MirrorReflection m={m} mi={mi} fd={fd} tl={tl} f={f} /> })) : [];
  const items = [...lay.map((l) => ({ y: l.y, n: l.node })), ...plates, ...surf, ...cr, ...mir, ...clipItems(fd.actors, f, tl).map((c) => ({ y: c.y, n: c.node })), ...(o.v8 ? [{ y: 99999, n: <ImpactLayer tl={tl} f={f} /> }] : []), ...fd.actors.filter((a) => a.visible).map((a) => ({ y: a.y + a.sit * 34, n: <CharacterView a={a} f={f} /> }))].sort((a, b) => a.y - b.y);
  const fx = { upgrade: true, dir: LG.dir, len: LG.len, shadowA: sc.interior ? 0.12 : LG.shadowA, amb: LG.amb, sun: LG.sun, night: LG.night, interior: !!sc.interior, rain: false };
  const cam = cameraAt(tl, f);
  const lt = (d: number) => {
    const zd = 1 + (cam.z - 1) * d;
    const cxd = 960 + (cam.cx - 960) * d, cyd = 540 + (cam.cy - 540) * d;
    return `translate(960 540) scale(${zd}) translate(${-cxd} ${-cyd})`;
  };
  const Far = sc.Far, Back = sc.Back, Front = sc.Front, Glow = sc.Glow;
  return renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={1920} height={1080} viewBox="0 0 1920 1080">
      <ActorFxCtx.Provider value={fx}>
        <LightProvider env={e} f={f} interior={!!sc.interior}>
          <defs><linearGradient id="frontEdgeG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#fff" /><stop offset="0.09" stopColor="#fff" /><stop offset="0.18" stopColor="#000" /><stop offset="0.82" stopColor="#000" /><stop offset="0.91" stopColor="#fff" /><stop offset="1" stopColor="#fff" /></linearGradient><mask id="frontEdge" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="url(#frontEdgeG)" /></mask></defs>
          <rect width={1920} height={1080} fill="#120d1c" />
          {Far && <g transform={lt(0.55)}><Far ctx={fd.ctx} /></g>}
          <g transform={lt(1)}>
            <Back ctx={fd.ctx} />
            {items.map((it, i) => <g key={i}>{it.n}</g>)}
            {sc.Overlay && <sc.Overlay ctx={fd.ctx} />}
          </g>
          {Front && <g mask="url(#frontEdge)"><g transform={lt(1.45)}><Front ctx={fd.ctx} /></g></g>}
          <rect width={1920} height={1080} fill={LG.grade} opacity={LG.gradeA * (sc.interior ? 0.32 : 1) * 0.85} />
          {Glow && <g transform={lt(1)}><Glow ctx={fd.ctx} /></g>}
        </LightProvider>
      </ActorFxCtx.Provider>
    </svg>
  );
}

// ---- iris-out ("সমাপ্ত" ক্রেন-আপ + আইরিস-আউট) : শেষ ৪৫ ফ্রেমে বৃত্তাকার মাস্ক ----
const TOTAL = 29925;
function irisMask(g: number): Buffer | null {
  const k = (g - (TOTAL - 45)) / 44;
  if (k <= 0) return null;
  const r = 1100 * (1 - Math.min(1, k) ** 1.6);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs><mask id="m"><rect width="1920" height="1080" fill="#fff"/><circle cx="960" cy="540" r="${r.toFixed(1)}" fill="#000"/></mask></defs><rect width="1920" height="1080" fill="#0b0810" mask="url(#m)"/></svg>`);
}
export async function frameRaw(g: number, w = 1920): Promise<Buffer> {
  const svg = frameSvg(g);
  const h = Math.round((w * 9) / 16);
  let img = sharp(Buffer.from(svg), { density: 72 }).resize(w, h);
  const iris = irisMask(g);
  if (iris) img = sharp(await img.png().toBuffer()).composite([{ input: await sharp(iris).resize(w, h).png().toBuffer() }]);
  return img.removeAlpha().raw().toBuffer();
}
export async function frameJpg(g: number, out: string, w = 960) {
  const svg = frameSvg(g);
  await sharp(Buffer.from(svg)).resize(w).jpeg({ quality: 85 }).toFile(out);
}

if (process.argv[1]?.endsWith("render.tsx")) {
  const [mode, a, b, out] = process.argv.slice(2);
  const t0 = Date.now();
  if (mode === "stills") {
    const frames = a.split(",").map(Number);
    for (const g of frames) await frameJpg(g, `${out}/f${String(g).padStart(5, "0")}.jpg`, 960);
    console.log("stills", frames.length, (Date.now() - t0) / 1000, "s");
  } else {
    const s = +a, e = +b; // [s, e)
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1920x1080", "-r", "30", "-i", "-", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", "-r", "30", "-g", "30", "-bf", "0", out], { stdio: ["pipe", "inherit", "inherit"] });
    const IN = 3;
    const q: Promise<Buffer>[] = [];
    let next = s;
    const push = () => { while (q.length < IN && next < e) { const g = next++; q.push(new Promise((r) => setImmediate(() => r(frameRaw(g))))); } };
    push();
    for (let g = s; g < e; g++) {
      const buf = await q.shift()!;
      push();
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
      if ((g - s) % 50 === 0) console.log("frame", g, ((Date.now() - t0) / 1000).toFixed(0) + "s");
    }
    ff.stdin.end();
    await new Promise((r) => ff.on("close", r));
    console.log("done", s, e, ((Date.now() - t0) / 1000).toFixed(0) + "s");
  }
}
