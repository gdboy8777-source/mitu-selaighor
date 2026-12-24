import type { SceneDef } from "../types";
import { CastShadow, Contact, Dapple, mat, pat, useLight } from "../bd/light";
import { Flame, Glow, MugSteam, Smoke } from "../bd/fx";
import { BananaClump, BetelPalm, MangoTree, Grass } from "../bd/nature";
import { Pucca, Shop, Signboard, HipRoof } from "../bd/buildings";
import { Rickshaw, VanGari } from "../bd/vehicles";
import { BulbHang, Doyel, Dog, Festoon, Poster, PowerPole, WireSpan, WireTangle, WallWriting, ClayPot } from "../bd/props";
import { FLOOR, Ground, Shell, VillageFar, At } from "../bd/world";
import { Hen } from "../furniture";
import React from "react";
import { TeaGoods, TeaSign, TeaWall, teaVariant } from "../bd/teaVariants";
import { CowX, DogX, CatX, GoatX, HenX, HenBrood, DuckFlock, Shalik, DoyelX, Sparrow, CrowX, Flock, FlyingBird, Pigeon, Parrot } from "../bd/fauna";

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const tv = teaVariant(ctx.variant ?? 0.3);
  const L = useLight();
  const w = mat(L, "#a58a62");
  return (
    <Shell>
      {/* দূরের রাস্তা – ডান দিকে, যেখানে রিকশা-ভ্যান যায় */}
      <Ground y={706} h={110} kind="road" x0={900} w={1500} seed={4} />
      <rect x={900} y={700} width={1500} height={10} fill="#a89f8a" opacity={0.9} />
      <At x={1500 - ((f * 3) % 2600) + 1200} y={758} k={0.5}><Rickshaw x={0} y={0} f={f} dir={-1} hood="#2f7a9a" art={1} /></At>
      <At x={-200 + ((f * 2.2) % 2800)} y={742} k={0.46}><VanGari x={0} y={0} f={f} dir={1} load="rice" /></At>
      {/* ডান দিকে দোতলা পাকা বিল্ডিং – নিচে দোকান */}
      <Pucca x={1380} y={796} w={560} floors={2} seed={3} f={f} shops={false} />
      <Shop x={1392} y={796} w={268} h={290} kind="mudi" f={f} seed={2} />
      <Shop x={1668} y={796} w={260} h={290} kind="pharmacy" f={f} seed={5} />
      {/* বামে আম গাছ, কলা ঝাড়, সুপারি */}
      <MangoTree x={50} y={790} s={1.25} f={f} seed={3} />
      <BananaClump x={1010} y={796} s={1.1} f={f} bunch />
      <BetelPalm x={1090} y={796} h={520} f={f} ph={2} />
      <BetelPalm x={1130} y={796} h={470} f={f} ph={4} />
      {/* চালার পেছনের দেয়াল – টিন ও বাঁশের বেড়া */}
      <rect x={150} y={330} width={780} height={480} fill={w.mid} />
      <rect x={150} y={330} width={780} height={480} fill={pat(L, "bamboo")} />
      <rect x={150} y={330} width={780} height={480} fill={pat(L, "stain")} opacity={0.5} />
      <rect x={150} y={330} width={780} height={90} fill="#0b1228" opacity={0.18} />
      <TeaWall v={tv} f={f} />
      {/* চালা-ঘরের ছাদ + সাইনবোর্ড */}
      <HipRoof x={110} y={290} w={850} h={80} over={46} kind={tv.roof} color={tv.roofColor} seed={12} sideD={60} />
      <TeaSign v={tv} />
      <Festoon x1={110} y1={346} x2={1010} y2={346} sag={46} f={f} />
      {/* মাটির মেঝে – সামনে ইটের রাস্তা */}
      <Ground y={800} h={420} kind="yard" seed={2} f={f} />
      <Ground y={944} h={200} kind="brick" color="#b0805f" x0={-700} w={3400} seed={9} />
      <rect x={-700} y={940} width={3400} height={8} fill="#000" opacity={0.2} />
      {/* ছায়া-আলোর ছোপ */}
      <Dapple x={-100} y={820} w={700} h={160} seed={2} n={20} />
      {/* তার-জট */}
      <WireSpan x1={-60} y1={150} x2={1330} y2={92} sag={60} n={4} f={f} />
      <WireSpan x1={1330} y1={92} x2={2000} y2={150} sag={44} n={3} f={f} />
      <Grass x={-60} y={805} w={200} f={f} seed={2} />
    </Shell>
  );
};

const Post: React.FC<{ x: number }> = ({ x }) => {
  const L = useLight();
  const m = mat(L, "#8f6c3f");
  return (
    <g>
      <rect x={x} y={286} width={30} height={528} fill={m.mid} stroke={m.edge} strokeWidth={2} />
      <rect x={x + (L.dir > 0 ? 15 : 0)} y={286} width={15} height={528} fill={m.shade} opacity={0.8} />
      <path d={`M ${x + 4},300 q 4,200 -2,500 M ${x + 20},300 q -3,160 3,500`} stroke={m.deep} strokeWidth={1.6} fill="none" opacity={0.5} />
    </g>
  );
};

const CounterArt: React.FC<{ f: number; v: ReturnType<typeof teaVariant> }> = ({ f, v }) => {
  const L = useLight();
  const wd = mat(L, "#9b7448");
  return (
    <g>
      <CastShadow x={540} y={812} w={700} h={170} soft={0.8} />
      <rect x={190} y={640} width={700} height={172} fill={wd.mid} stroke={wd.edge} strokeWidth={2.4} />
      <rect x={190} y={640} width={700} height={172} fill={pat(L, "plank")} />
      <rect x={190} y={640} width={700} height={14} fill={wd.top} />
      <rect x={176} y={628} width={728} height={20} rx={4} fill={mat(L, "#b48a58").top} stroke={wd.edge} strokeWidth={2.2} />
      <rect x={176} y={640} width={728} height={8} fill="#000" opacity={0.18} />
      <rect x={190} y={780} width={700} height={32} fill="#000" opacity={0.2} />
      {/* ভাঙা তক্তা ও লেখা */}
      <path d="M 690,700 l 36,-8 l 8,48 l -40,6 Z" fill="#000" opacity={0.18} />
      <WallWriting x={230} y={740} text="চা-নাশতা" size={34} color="#f2e2b8" />
      {/* চুলা + কেতলি (point: kettle 314,560) */}
      <g transform="translate(314,628)">
        <path d="M -54,0 Q -58,-34 -34,-42 H 34 Q 58,-34 54,0 Z" fill={mat(L, "#a9825c").mid} stroke="#5a3e24" strokeWidth={2} />
        <ellipse cx={0} cy={-8} rx={24} ry={14} fill="#1b1410" />
        <Flame x={0} y={-6} s={0.55} f={f} ph={1.3} />
        <g transform="translate(0,-42)">
          <path d="M -40,0 Q -46,-46 -16,-70 H 24 Q 46,-60 40,0 Z" fill="#b5bcc0" stroke="#4a4f52" strokeWidth={2.2} />
          <path d="M -40,0 Q -46,-46 -16,-70 H -4 Q -22,-40 -22,0 Z" fill="#fff" opacity={0.3} />
          <path d="M 36,-30 q 34,-12 38,-44 l -10,-2 q -6,26 -30,34" fill="#b5bcc0" stroke="#4a4f52" strokeWidth={2} />
          <path d="M -34,-40 q -36,-30 -4,-56 q 20,0 30,18" stroke="#3a3a3e" strokeWidth={5} fill="none" />
          <ellipse cx={-2} cy={-70} rx={16} ry={5} fill="#8a9094" stroke="#4a4f52" strokeWidth={1.6} />
        </g>
        <Smoke x={0} y={-130} f={f} n={4} s={0.5} color="#e8e8e8" rise={120} drift={0.4} />
        <Smoke x={30} y={-90} f={f} n={3} s={0.4} color="#fff" rise={90} drift={0.8} />
      </g>
      {/* গ্লাসের বয়াম, বিস্কুট, কেক */}
      <g transform="translate(700,628)">
        {[0, 1].map((i) => <g key={i} transform={`translate(${i * 70},0)`}><rect x={-26} y={-76} width={52} height={76} rx={8} fill="#e0eef0" fillOpacity={0.55} stroke="#5a6a6e" strokeWidth={2} />{Array.from({ length: 6 }).map((_, k) => <ellipse key={k} cx={(k % 2) * 14 - 7} cy={-12 - k * 10} rx={13} ry={4.4} fill={["#e8b86a", "#d9985a"][i]} stroke="#6a4a2a" strokeWidth={1} />)}<rect x={-30} y={-84} width={60} height={10} rx={3} fill="#c8a248" stroke="#6a5420" strokeWidth={1.4} /></g>)}
      </g>
      {/* চায়ের কাপ-পিরিচ (point: cups 560,616) */}
      {[470, 520, 570, 620, 670].slice(0, v.cups).map((gx, i) => (
        <g key={gx} transform={`translate(${gx},628)`}>
          <path d="M -12,0 L 12,0 L 10,-24 L -10,-24 Z" fill="#eef2f0" stroke="#5a6a6e" strokeWidth={1.8} />
          <rect x={-10} y={-18} width={20} height={6} fill="#c88a3a" opacity={0.5} />
          {i === 1 && <MugSteam x={0} y={-30} f={f} s={0.7} />}
        </g>
      ))}
      <TeaGoods v={v} />
      <Contact x={540} y={812} w={720} o={0.35} />
    </g>
  );
};

const BenchArt: React.FC = () => {
  const L = useLight();
  const m = mat(L, "#8f6a40");
  return (
    <g>
      <CastShadow x={1120} y={928} w={330} h={100} soft={0.7} />
      {[975, 1250].map((px) => <g key={px}><rect x={px - 6} y={846} width={16} height={82} fill={m.shade} stroke={m.edge} strokeWidth={1.6} /><rect x={px + 20} y={846} width={12} height={82} fill={m.mid} stroke={m.edge} strokeWidth={1.4} /></g>)}
      <rect x={955} y={838} width={332} height={26} rx={5} fill={m.top} stroke={m.edge} strokeWidth={2.2} />
      <rect x={955} y={838} width={332} height={26} rx={5} fill={pat(L, "plank")} opacity={0.8} />
      <rect x={955} y={858} width={332} height={8} fill="#000" opacity={0.25} />
      <rect x={966} y={872} width={310} height={12} fill={m.shade} stroke={m.edge} strokeWidth={1.2} />
      <Contact x={1120} y={928} w={340} o={0.35} />
    </g>
  );
};

const layers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  return [
    { key: "post-L", y: 810, node: <Post x={118} /> },
    { key: "counter", y: 810, node: <CounterArt f={f} v={teaVariant(ctx.variant ?? 0.3)} /> },
    { key: "post-R", y: 810, node: <Post x={930} /> },
    { key: "bench", y: 920, node: <BenchArt /> },
    ...(teaVariant(ctx.variant ?? 0.3).twoBench ? [{ key: "bench2", y: 1010, node: <g transform="translate(-620,0) scale(1)"><g transform="translate(0,56)"><BenchArt /></g></g> }] : []),
    { key: "pole", y: 860, node: <PowerPole x={1340} y={860} h={880} transformer poster seed={2} /> },
    { key: "pole-tangle", y: 861, node: <WireTangle x={1340} y={520} seed={4} /> },
    { key: "hen", y: 990, node: <g><HenBrood x={1620} y={992} f={f} range={140} ph={1} /><Pigeon x={1420} y={1010} f={f} range={80} ph={1} /><Pigeon x={1470} y={1018} f={f} range={60} ph={3} dir={-1} /></g> },
    { key: "dog", y: 972, node: <DogX x={820} y={972} f={f} dir={-1} breed="black" mode="auto" ph={3} /> },
    { key: "pot", y: 800, node: <ClayPot x={160} y={812} s={0.9} /> },
    { key: "tea-cat", y: 1000, node: <CatX x={1760} y={1000} f={f} color="tabby" ph={1} /> },
    { key: "doyel", y: 700, node: <g><DoyelX x={1010} y={284} f={f} dir={-1} /><Sparrow x={1090} y={300} f={f} ph={2} perch /><Sparrow x={1118} y={302} f={f} ph={4} dir={-1} perch /></g> },
    { key: "bulb", y: 790, node: <BulbHang x={540} y={296} len={70} f={f} /> },
  ];
};

const Front: SceneDef["Front"] = ({ ctx }) => {
  const L = useLight();
  const f = ctx.f;
  return (
    <g opacity={0.95}>
      <ellipse cx={0} cy={-40} rx={380} ry={110} fill={mat(L, "#3f7a3a").shade} transform={`translate(${Math.sin(f / 60) * 4},0)`} />
      <ellipse cx={80} cy={-20} rx={300} ry={70} fill={mat(L, "#4f8a44").mid} transform={`translate(${Math.sin(f / 60) * 4},0)`} />
    </g>
  );
};

const Glows: SceneDef["Glow"] = ({ ctx }) => {
  const L = useLight();
  return (
    <g>
      <Glow x={540} y={366} r={260} f={ctx.f} o={L.lamp * 0.9} flicker={0.05} />
      <Glow x={314} y={600} r={170} f={ctx.f} o={0.55} flicker={0.4} />
      {L.lamp > 0.3 && <Glow x={1500} y={600} r={260} f={ctx.f} o={0.5} />}
    </g>
  );
};

export const teaStall: SceneDef = {
  id: "tea-stall",
  name: "চায়ের দোকান",
  en: "Village tea stall",
  blurb: "গ্রামের মোড়ের চালা-ঘর — টিনের চাল, বাঁশের খুঁটি, কাঠের বেঞ্চ, চুলায় কেতলি, পাশে পাকা বিল্ডিং ও বিদ্যুতের খুঁটি",
  time: "সকাল",
  floor: FLOOR,
  defaultEnv: { tod: "morning" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "counter", kind: "stand", x: 520, y: 790, face: 1, counter: true, why: "কাউন্টারের পেছনে দাঁড়িয়ে চা বানায়, কেতলি হাতের নাগালে", roles: ["seller"] },
    { id: "bench-L", kind: "sit", x: 1050, y: 925, seatH: 90, face: -1, why: "চা খেতে বেঞ্চে বসেছে", roles: ["customer", "elder", "passerby", "family"] },
    { id: "bench-R", kind: "sit", x: 1200, y: 925, seatH: 90, face: -1, why: "বেঞ্চের অন্য মাথায় বসে খবরের কাগজ দেখছে", roles: ["customer", "elder", "passerby", "family"] },
    { id: "front-counter", kind: "stand", x: 700, y: 940, face: -1, why: "চা কিনতে কাউন্টারের সামনে দাঁড়িয়েছে", roles: ["customer", "passerby", "kid", "family"] },
    { id: "street", kind: "stand", x: 1520, y: 960, face: -1, why: "রাস্তা দিয়ে যেতে যেতে থেমেছে", roles: ["customer", "passerby", "kid", "family", "passenger"] },
  ],
  blocked: [
    { x: 190, y: 640, w: 700, h: 170 },
    { x: 955, y: 836, w: 330, h: 92 },
    { x: 118, y: 180, w: 30, h: 640 },
    { x: 930, y: 180, w: 30, h: 640 },
  ],
  points: { kettle: { x: 314, y: 560 }, cups: { x: 560, y: 616 }, road: { x: 1100, y: 690 }, sign: { x: 530, y: 300 }, sky: { x: 960, y: 150 } },
  entrances: { left: { x: -120, y: 960 }, right: { x: 2040, y: 960 } },
  Far: ({ ctx }) => <VillageFar horizon={620} ground={800} seed={2} mosque poles />,
  Back,
  layers,
  Front,
  Glow: Glows,
  grade: { warm: "rgba(255,240,200,0.06)", dark: 0.12 },
};
void Dapple;
