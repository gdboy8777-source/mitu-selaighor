import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { LightProvider, DEFAULT_ENV } from "../src/engine/bd/light";
import { ActorFxCtx } from "../src/engine/fx";
import { DogX, CowX, EgretX } from "../src/engine/bd/fauna";

const f = 40;
const fx = { upgrade: true, dir: 1, len: 0.3, shadowA: 0.4, amb: "#aab", sun: "#fff", night: false, interior: false };
const Z = (a: any) => <g key={a.k}><rect x={a.x - 100} y={a.y - 190} width={200} height={200} fill="none" /><a.C {...a.p} x={a.x} y={a.y} f={f} /></g>;
const dogs: any[] = [];
const modes = ["stand", "walk", "sit", "sleep", "scratch", "bark", "sniff", "pee"];
modes.forEach((m, i) => dogs.push({ k: "d" + i, C: DogX, x: 120 + (i % 4) * 230, y: 220 + Math.floor(i / 4) * 200, p: { mode: m, breed: (["deshi", "black", "spotted", "red", "grey", "tricolor", "cream", "white"] as const)[i], act: m === "pee" ? "pee" : undefined, actU: 0.5, collar: i % 3 === 0, f } }));
const cows: any[] = [
  { k: "c0", C: CowX, x: 260, y: 640, p: { mode: "stand", breed: "deshi", horns: "short" } },
  { k: "c1", C: CowX, x: 700, y: 640, p: { mode: "graze", breed: "holstein", horns: "short" } },
  { k: "c2", C: CowX, x: 1140, y: 640, p: { mode: "stand", breed: "red", act: "dung", actU: 0.55, horns: "lyre" } },
];
const svg = renderToStaticMarkup(
  <svg xmlns="http://www.w3.org/2000/svg" width={1400} height={700} viewBox="0 0 1400 700">
    <ActorFxCtx.Provider value={fx as any}><LightProvider env={DEFAULT_ENV} f={f} interior={false}>
      <rect width={1400} height={700} fill="#cfe6c0" />
      {[...dogs, ...cows].map((a) => <Z key={a.k} {...a} />)}
    </LightProvider></ActorFxCtx.Provider>
  </svg>
);
await sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toFile(process.argv[2] ?? "shots/zoo.jpg");
console.log("ok");
