import React from "react";
import type { SceneDef } from "../types";
import { CastShadow, Contact, Dapple, mat, pat, useLight } from "../bd/light";
import { Glow, Smoke } from "../bd/fx";
import { BananaClump, BambooClump, BetelPalm, CoconutPalm, DungCakes, HayStack, JackfruitTree, LauMancha, MangoTree, Grass } from "../bd/nature";
import { Ghar, KitchenHut, Tubewell } from "../bd/buildings";
import { DYN, TUBEWELL, BATH_BUCKET } from "../motion/dynState";
import { Cow, Doyel, Dog, Duck, ClayPot, Pidi, PowerPole, WireSpan } from "../bd/props";
import { FLOOR, Ground, Shell, VillageFar, At } from "../bd/world";
import { Hen, Goat, Crow } from "../furniture";
import { CowX, Calf, DogX, CatX, GoatX, HenX, HenBrood, DuckFlock, Shalik, DoyelX, Parrot, Sparrow, CrowX, Flock, FlyingBird, EgretX, Machranga, JumpingFish, Reflect, WaterGlint, DuckX, Pigeon } from "../bd/fauna";

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  const bm = mat(L, "#b6985a");
  return (
    <Shell>
      {/* পেছনে বাঁশঝাড়, ফলের বাগান */}
      <BambooClump x={880} y={760} s={0.9} f={f} n={10} seed={2} />
      <JackfruitTree x={1010} y={786} s={0.95} f={f} />
      <CoconutPalm x={1160} y={790} s={0.9} f={f} ph={1} h={700} lean={26} />
      <BetelPalm x={1230} y={790} h={560} f={f} ph={3} />
      <BetelPalm x={1262} y={794} h={500} f={f} ph={5} />
      <BananaClump x={1380} y={796} s={1.05} f={f} ph={2} bunch />
      {/* বাঁশের বেড়া – উঠানের সীমানা, কিছু ভাঙা */}
      <g>
        {Array.from({ length: 36 }).map((_, i) => (
          <rect key={i} x={790 + i * 24} y={716 + (i % 7 === 3 ? 20 : 0)} width={13} height={84 - (i % 7 === 3 ? 20 : 0)} rx={4} fill={i % 2 ? bm.mid : bm.lit} stroke={bm.edge} strokeWidth={1.2} />
        ))}
        <rect x={780} y={736} width={880} height={9} fill={bm.shade} stroke={bm.edge} strokeWidth={1.2} />
        <rect x={780} y={776} width={880} height={9} fill={bm.shade} stroke={bm.edge} strokeWidth={1.2} />
      </g>
      <LauMancha x={1510} y={796} w={150} f={f} />
      <Ground y={800} h={500} kind="yard" seed={5} f={f} />
      {/* গোবর-নিকানো উঠানে ঝাড়ুর টান, ধান শুকোতে দেওয়া চাটাই */}
      <g opacity={0.9}>
        <path d="M 760,1010 L 1040,1010 L 1086,1062 L 714,1062 Z" fill={mat(L, "#d6b25a").mid} stroke={mat(L, "#d6b25a").edge} strokeWidth={2} />
        {Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={744 + (i * 37) % 312} cy={1018 + ((i * 17) % 40)} r={3} fill="#e8d38a" />)}
        <path d="M 790,1030 q 80,-8 160,4" stroke="#b79540" strokeWidth={3} opacity={0.5} fill="none" />
      </g>
      <Dapple x={1000} y={830} w={620} h={150} seed={3} n={24} />
      <Dapple x={-100} y={840} w={500} h={120} seed={8} n={12} />
      {/* ভিটায় ওঠার ইটের পথ, উঠানের কোণে গোবর-ঘুঁটে */}
      <g transform="translate(640,812)">
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 48} y={i * 24} width={46} height={18} rx={2} fill={mat(L, "#b2694a").mid} stroke={mat(L, "#b2694a").edge} strokeWidth={1.2} transform={`skewX(-8)`} />)}
      </g>
      <WireSpan x1={-40} y1={110} x2={2000} y2={160} sag={64} n={3} f={f} />
    </Shell>
  );
};

export const tubewellDyn = (bath: boolean) => ({ ang: DYN.pump.ang, flow: DYN.pump.flow, hitY: bath ? (BATH_BUCKET.waterY(DYN.bucket.level) - TUBEWELL.y) / TUBEWELL.s : -52 });
const layers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  return [
    { key: "house", y: 800, node: <Ghar x={60} y={800} w={780} wallH={470} walls="mud" roof="tin" f={f} seed={2} scribble peel /> },
    { key: "kitchen", y: 800, node: <KitchenHut x={1500} y={800} w={440} f={f} seed={3} /> },
    { key: "mango", y: 802, node: <MangoTree x={1280} y={802} s={1.15} f={f} seed={7} /> },
    { key: "hay", y: 848, node: <HayStack x={1470} y={848} s={0.5} /> },
    { key: "cow", y: 905, node: <CowX x={1620} y={905} f={f} dir={-1} breed="holstein" horns="short" bell range={260} ph={1} /> },
    { key: "calf", y: 932, node: <Calf x={2190} y={932} f={f} dir={-1} breed="red" mode="nurse" ph={2} /> },
    { key: "dung", y: 806, node: <DungCakes x={1300} y={760} w={160} h={44} /> },
    { key: "tubewell", y: 830, node: <Tubewell x={TUBEWELL.x} y={TUBEWELL.y} s={TUBEWELL.s} f={f} dyn={{ ang: DYN.pump.ang, flow: DYN.pump.flow, hitY: -52 }} /> },
    { key: "pot1", y: 826, node: <ClayPot x={560} y={830} s={0.85} /> },
    { key: "pidi", y: 897, node: <Pidi x={690} y={897} /> },
    { key: "hens", y: 950, node: <g><HenBrood x={990} y={950} f={f} range={170} /><HenX x={1130} y={990} f={f} kind="rooster" range={90} ph={2} /><HenX x={960} y={1000} f={f} kind="hen" range={90} ph={5} /></g> },
    { key: "goat", y: 1010, node: <g><GoatX x={1740} y={1020} f={f} dir={-1} range={140} ph={1} /><GoatX x={1560} y={1030} f={f} kid color="spotted" range={90} ph={3} /></g> },
    { key: "dog", y: 1004, node: <DogX x={430} y={1004} f={f} breed="deshi" range={260} ph={1} collar /> },
    { key: "cat", y: 840, node: <CatX x={500} y={842} f={f} color="orange" ph={2} /> },
    { key: "shalik", y: 960, node: <g><Shalik x={700} y={962} f={f} range={100} ph={1} /><Shalik x={760} y={972} f={f} range={80} ph={2} dir={-1} /></g> },
    { key: "ducks", y: 990, node: <DuckFlock x={240} y={990} f={f} n={4} range={200} ph={1} /> },
    { key: "pole", y: 790, node: <PowerPole x={1900} y={800} h={820} s={1} /> },
    { key: "crow", y: 760, node: <g><CrowX x={1160} y={118} f={f} ph={1} dir={-1} /><Parrot x={700} y={140} f={f} ph={2} /><Sparrow x={760} y={146} f={f} ph={1} perch /><Sparrow x={790} y={148} f={f} ph={3} dir={-1} perch /><Sparrow x={822} y={150} f={f} ph={5} perch /></g> },
    { key: "sky-birds", y: 761, node: <g><Flock y={210} f={f} n={5} kind="egret" period={1500} ph={0.3} s={0.55} /><FlyingBird y={120} f={f} kind="kite" period={1800} ph={0.6} s={0.7} dir={-1} wobble={40} /></g> },
    { key: "doyel", y: 760, node: <DoyelX x={888} y={706} f={f} /> },
    { key: "smoke", y: 790, node: <Smoke x={1760} y={430} f={f} n={7} s={1.4} color="#d6d2cc" rise={380} /> },
  ];
};

const Front: SceneDef["Front"] = ({ ctx }) => {
  const f = ctx.f;
  return (
    <g>
      <CoconutPalm x={-30} y={1160} s={1.35} f={f} ph={0} h={1200} lean={80} />
      <Grass x={1400} y={1090} w={520} h={50} f={f} seed={7} />
    </g>
  );
};

const Glows: SceneDef["Glow"] = ({ ctx }) => {
  const L = useLight();
  return (
    <g>
      <Glow x={1700} y={760} r={220} f={ctx.f} o={0.5 + L.lamp * 0.4} flicker={0.4} />
      {L.lamp > 0.3 && <Glow x={560} y={470} r={240} f={ctx.f} o={0.6} />}
    </g>
  );
};

export const courtyard: SceneDef = {
  id: "courtyard",
  name: "গ্রামের উঠান",
  en: "Village courtyard",
  blurb: "ভিটার উপর মাটির দোচালা টিনের ঘর, দাওয়া, আলাদা রান্নাঘর, নলকূপ, আম-কাঁঠাল-সুপারি, বাঁশের বেড়া, উঠানে ধান শুকানো",
  time: "দুপুর",
  floor: FLOOR,
  defaultEnv: { tod: "noon" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "pidi", kind: "sit", x: 690, y: 895, seatH: 38, face: 1, why: "বারান্দার সামনে রোদে পিঁড়িতে বসে কাজ করছে", roles: ["elder", "family", "mother"] },
    { id: "door-step", kind: "stand", x: 585, y: 818, face: 1, why: "ঘরের দরজার সামনে, ভেতর থেকে বেরিয়েছে", roles: ["family", "mother", "elder", "kid"] },
    { id: "kitchen", kind: "stand", x: 1640, y: 830, face: -1, why: "রান্নাঘরের দরজায় – চুলায় কাজ করছিল", roles: ["family", "mother", "female"] },
    { id: "yard-center", kind: "stand", x: 1020, y: 935, face: -1, why: "উঠানের মাঝখানে, সবার সামনে", roles: ["*"] },
    { id: "yard-right", kind: "stand", x: 1340, y: 950, face: -1, why: "উঠানের ডানদিকে গাছের ছায়ায়", roles: ["*"] },
  ],
  blocked: [
    { x: -120, y: 380, w: 880, h: 420 },
    { x: 1520, y: 500, w: 420, h: 300 },
    { x: 1250, y: 640, w: 60, h: 160 },
    { x: 1430, y: 790, w: 80, h: 58 },
    { x: 1760, y: 840, w: 140, h: 70 },
  ],
  points: { door: { x: 590, y: 600 }, kitchen: { x: 1700, y: 650 }, hens: { x: 1100, y: 940 }, sky: { x: 1000, y: 200 }, path: { x: 1960, y: 900 } },
  entrances: { right: { x: 2040, y: 960 }, left: { x: -120, y: 960 } },
  Far: () => <VillageFar horizon={600} ground={790} seed={5} mosque poles />,
  Back,
  layers,
  Front,
  Glow: Glows,
  grade: { warm: "rgba(255,244,210,0.05)", dark: 0.1 },
};
void CastShadow; void Contact; void pat; void At;
