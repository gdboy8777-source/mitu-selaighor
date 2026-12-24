// দৃশ্যের স্থির-ছবি (PNG): `npx tsx scripts/shot.tsx <storyKey|scene> <seed> <frame> <tod> <weather> <season> <out.png> [upgrade=1]`
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { compile } from "../src/engine/timeline";
import { frameOf } from "../src/engine/perform";
import { CharacterView } from "../src/engine/CharacterView";
import { LightProvider, DEFAULT_ENV, makeLight } from "../src/engine/bd/light";
import { ActorFxCtx, ENGINE } from "../src/engine/fx";
import { setMeasurer } from "../src/engine/bubbles";
import { PlateArt } from "../src/engine/scenes/meals";
import { plateKey, plateLevel } from "../src/engine/extras";
import { depthScale } from "../src/engine/skeleton";

GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-600.ttf", "Hind Siliguri");
GlobalFonts.registerFromPath("scripts/fonts/HindSiliguri-700.ttf", "Hind Siliguri");
const c2 = createCanvas(8, 8).getContext("2d");
setMeasurer((t, px, w) => ((c2.font = `${w} ${px}px "Hind Siliguri"`), c2.measureText(t).width));

export async function shot(key: string, seed: number, f: number, env: any, out: string, upgrade = true, size = 1) {
  ENGINE.upgrade = upgrade;
  const tl = compile(key, seed);
  const sc = tl.scene;
  const e = { ...DEFAULT_ENV, ...(sc.defaultEnv ?? {}), ...env };
  const LG = makeLight(e, f, "ep", !!sc.interior);
  const fd = frameOf(tl, f);
  fd.ctx = { ...fd.ctx, env: e };
  const mk = new Map<string, any>();
  for (const m of (tl as any).extras?.meals ?? []) mk.set(plateKey(m.at), m);
  const lay = sc.layers(fd.ctx);
  const tab = lay.find((l) => /table/.test(l.key));
  const plates = [...mk.entries()].map(([k, m]: any) => ({ y: tab && sc.blocked.some((r) => m.at.x >= r.x && m.at.x <= r.x + r.w && m.at.y >= r.y - 20 && m.at.y <= r.y + r.h) ? tab.y + 0.5 : m.at.y + 44, n: <g transform={`translate(${m.at.x},${m.at.y}) scale(${depthScale(sc, m.at.y) * 1.05})`}><PlateArt level={plateLevel((tl as any).extras, k, f).left} dish={m.dish} f={f} /></g> }));
  const items = [...lay.map((l) => ({ y: l.y, n: l.node })), ...plates, ...fd.actors.filter((a) => a.visible).map((a) => ({ y: a.y + (upgrade ? a.sit * 34 : 0), n: <CharacterView a={a} f={f} /> }))].sort((a, b) => a.y - b.y);
  const fx = { upgrade, dir: LG.dir, len: LG.len, shadowA: sc.interior ? 0.12 : LG.shadowA, amb: LG.amb, sun: LG.sun, night: LG.night, interior: !!sc.interior };
  const Far = sc.Far, Back = sc.Back, Front = sc.Front, Glow = sc.Glow;
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={1920} height={1080} viewBox="0 0 1920 1080">
      <ActorFxCtx.Provider value={fx}>
        <LightProvider env={e} f={f} interior={!!sc.interior}>
          <rect width={1920} height={1080} fill="#120d1c" />
          {Far && <Far ctx={fd.ctx} />}
          <Back ctx={fd.ctx} />
          {items.map((it, i) => <g key={i}>{it.n}</g>)}
          {sc.Overlay && <sc.Overlay ctx={fd.ctx} />}
          {Front && <Front ctx={fd.ctx} />}
          <rect width={1920} height={1080} fill={LG.grade} opacity={LG.gradeA * (sc.interior ? 0.32 : 1) * 0.85} />
          {Glow && <Glow ctx={fd.ctx} />}
        </LightProvider>
      </ActorFxCtx.Provider>
    </svg>
  );
  await sharp(Buffer.from(svg)).resize(Math.round(1920 * size)).png().toFile(out);
}

const isMain = process.argv[1]?.endsWith("shot.tsx");
if (isMain) {
  const [key, seed, frame, tod, weather, season, out, up] = process.argv.slice(2);
  await shot(key, Number(seed), Number(frame), { tod, weather, season }, out, up !== "0");
  console.log("wrote", out);
}
