// v8 ফ্রেম-রেন্ডারার (Node, SSR → SVG → PNG). Episode.tsx-এর হুবহু আইটেম-লজিক, শুধু ক্যামেরা/সাবটাইটেল এখানে আলাদা করে আঁকা।
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { compile } from "../src/engine/timeline";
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
import { YearCard, yearEvents } from "../src/engine/yearCard";

GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-SemiBold.ttf", "Hind Siliguri");
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-Bold.ttf", "Hind Siliguri");
const c2 = createCanvas(8, 8).getContext("2d");
setMeasurer((t, px, w) => ((c2.font = `${w} ${px}px "Hind Siliguri"`), c2.measureText(t).width));

export interface Opt { v8: boolean; env?: any; view?: { cx: number; cy: number; z: number } | "cam"; sub?: boolean; w?: number }

const clen = (t: string) => [...t].length;
function chunksOf(text: string, max: number): string[] {
  const parts = text.match(/[^।?!…,;—–]+[।?!…,;—–]*/g) ?? [text];
  const out: string[] = [];
  let cur = "";
  for (const p0 of parts) {
    const p = p0.trim();
    if (!p) continue;
    if (cur && clen(cur + " " + p) > max) { out.push(cur); cur = p; } else cur = cur ? cur + " " + p : p;
  }
  if (cur) out.push(cur);
  return out;
}
function twoLines(t: string): string[] {
  const w = t.split(/\s+/);
  if (clen(t) <= 34) return [t];
  let acc = 0, best = 1, bd = 1e9;
  for (let i = 0; i < w.length - 1; i++) { acc += clen(w[i]) + 1; const d = Math.abs(acc - clen(t) / 2); if (d < bd) { bd = d; best = i + 1; } }
  return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
}

async function subtitleLayer(tl: any, f: number, v8: boolean, W: number, H: number): Promise<Buffer | null> {
  const ln = tl.lines.find((l: any) => f >= l.start - 2 && f <= l.end + 10);
  const nr = tl.narr.find((n: any) => f >= n.f0 && f <= n.f1);
  const item = ln ? { who: ln.who as string, text: ln.text as string, a: ln.start - 2, b: ln.end + 10 } : nr ? { who: undefined, text: nr.text as string, a: nr.f0, b: nr.f1 } : null;
  if (!item) return null;
  const cv = createCanvas(W, H);
  const g = cv.getContext("2d");
  const sc = W / 1920;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const grad = g.createLinearGradient(0, H, 0, H - 250 * sc);
  grad.addColorStop(0, "rgba(0,0,0,0.5)"); grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad; g.fillRect(0, H - 250 * sc, W, 250 * sc);
  const draw = (txt: string, y: number, size: number, col: string, x = W / 2, align: "center" | "left" = "center") => {
    g.font = `600 ${size * sc}px "Hind Siliguri"`; g.textAlign = align;
    g.lineWidth = 6 * sc; g.strokeStyle = "#000"; g.lineJoin = "round"; g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y);
  };
  const name = item.who ? tl.names[item.who] : "";
  if (v8) {
    const ch = chunksOf(item.text, 44);
    const tot = ch.reduce((n, c) => n + clen(c), 0);
    let t = item.a; let pick = ch[ch.length - 1]; let ca = t, cb = item.b;
    for (const c of ch) { const d = ((item.b - item.a) * clen(c)) / tot; if (f < t + d) { pick = c; ca = t; cb = t + d; break; } t += d; }
    const words = pick.split(/\s+/);
    const lit = Math.max(0, Math.min(1, (f - ca) / Math.max(1, (cb - ca) * 0.82))) * words.length;
    const size = 46;
    g.font = `600 ${size * sc}px "Hind Siliguri"`;
    const wsp = g.measureText(" ").width;
    const ww = words.map((w) => g.measureText(w).width);
    const nameStr = name ? `● ${name}` : "";
    g.font = `700 ${34 * sc}px "Hind Siliguri"`;
    const nameW = nameStr ? g.measureText(nameStr).width + 16 * sc : 0;
    const total = nameW + ww.reduce((a, b) => a + b, 0) + wsp * (words.length - 1);
    let x = W / 2 - total / 2;
    const y = H - 70 * sc;
    if (nameStr) { draw(nameStr, y, 34, "#ffd9a0", x, "left"); x += nameW; }
    words.forEach((w, i) => { draw(w, y, size, Math.max(0, Math.min(1, lit - i)) > 0.5 ? "#ffffff" : "rgba(255,255,255,0.5)", x, "left"); x += ww[i] + wsp; });
  } else {
    const ln2 = twoLines(chunksOf(item.text, 68)[0] ?? item.text);
    const y0 = H - (ln2.length === 2 ? 118 : 70) * sc;
    if (name) draw(`● ${name}`, y0 - 56 * sc, 27, "#ffd9a0");
    ln2.forEach((l, i) => draw(l, y0 + i * 60 * sc, 47, "#ffffff"));
  }
  return cv.toBuffer("image/png");
}

export async function frame(key: string, seed: number, f: number, o: Opt, out?: string): Promise<Buffer> {
  ENGINE.upgrade = true;
  ENGINE.v8 = o.v8;
  const tl = compile(key, seed);
  const sc = tl.scene;
  if (o.v8) critterSim(tl);
  else tl.extras.acts = tl.extras.acts.filter((a: any) => !["cook", "wash", "mirror", "shoo"].includes(a.kind)); // পুরোনো ইঞ্জিনে এই অ্যাকশনই ছিল না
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
  const cam = o.view === "cam" ? cameraAt(tl, f) : o.view ?? { cx: 960, cy: 540, z: 1 };
  const lt = (d: number) => {
    const zd = 1 + (cam.z - 1) * d;
    const cxd = 960 + (cam.cx - 960) * d, cyd = 540 + (cam.cy - 540) * d;
    return `translate(960 540) scale(${zd}) translate(${-cxd} ${-cyd})`;
  };
  const Far = sc.Far, Back = sc.Back, Front = sc.Front, Glow = sc.Glow;
  const svg = renderToStaticMarkup(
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
  const W = o.w ?? 960, H = Math.round((W * 9) / 16);
  let img = sharp(Buffer.from(svg)).resize(W, H);
  const comps: { input: Buffer }[] = [];
  if (o.sub) { const sl = await subtitleLayer(tl, f, o.v8, W, H); if (sl) comps.push({ input: sl }); }
  if (o.v8) {
    const ye = yearEvents(tl).find((e) => f >= e.f0 && f <= e.f1);
    if (ye) comps.push({ input: await sharp(Buffer.from(renderToStaticMarkup(<YearCard ev={ye} f={f} />).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '))).resize(W, H).png().toBuffer() });
  }
  let buf = await img.png().toBuffer();
  if (comps.length) buf = await sharp(buf).composite(comps).png().toBuffer();
  if (out) await sharp(buf).jpeg({ quality: 82 }).toFile(out);
  return buf;
}

export const crop = (buf: Buffer, l: number, t: number, w: number, h: number, outW: number) => sharp(buf).extract({ left: l, top: t, width: w, height: h }).resize(outW).jpeg({ quality: 82 }).toBuffer();
export { compile };
