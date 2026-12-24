import type { Mover, SceneDef } from "../types";
import { Contact, Dapple, mat, pat, useLight } from "../bd/light";
import { Glow, Puddle } from "../bd/fx";
import { Pucca, Shop, Signboard } from "../bd/buildings";
import type { ShopKind } from "../bd/buildings";
import { Bus, CNG, Rickshaw } from "../bd/vehicles";
import { BrokenRoad, Garbage, Poster, PowerPole, WallWriting, WireSpan, WireTangle, Doyel } from "../bd/props";
import { Krishnachura, NeemTree } from "../bd/nature";
import { FLOOR, Ground, Shell, CityFar, At } from "../bd/world";
import { Crow } from "../furniture";
import { CowX, DogX, CatX, GoatX, HenX, HenBrood, DuckFlock, Shalik, DoyelX, Sparrow, CrowX, Flock, FlyingBird, Pigeon, Parrot } from "../bd/fauna";

// দুটি লেন – যানগুলো সত্যিকারের চলমান বাধা: ফুটপ্রিন্ট প্রতি ফ্রেমে জানা, তাই পথচারী থামে/ঘোরে
export const STREET_MOVERS: Mover[] = [
  { id: "cng", label: "সিএনজি", w: 400, d: 56, at: (f) => ({ x: -330 + ((f * 13 + 400) % 2600), y: 924 }) },
  { id: "rickshaw", label: "রিকশা", w: 380, d: 50, at: (f) => ({ x: 2300 - ((f * 8 + 900) % 2700), y: 876 }) },
];

const SHOPS: ShopKind[] = ["grocery", "tailor", "tea", "mobile", "sweets"];

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  const kerb = mat(L, "#c9c2b0");
  return (
    <Shell>
      {/* ওপারের পাকা বিল্ডিংয়ের সারি – ৩-৪ তলা, নিচে দোকান */}
      {[0, 1, 2, 3, 4].map((i) => {
        const w = 410 + (i % 3) * 20;
        const x = -100 + i * 420;
        return (
          <g key={i}>
            <Pucca x={x} y={776} w={w} floors={3 + (i % 2)} seed={i + 1} f={f} shops={false} tank={i % 2 === 0} />
            <Shop x={x + 10} y={776} w={w - 20} h={252} kind={SHOPS[i]} f={f} seed={i + 4} />
          </g>
        );
      })}
      <Signboard x={760} y={290} w={380} h={88} text="নিউ মার্কেট কমপ্লেক্স" sub="ভাড়া দেওয়া হইবে" bg="#2e6fb3" size={38} />
      <WallWriting x={80} y={520} text="দাদের মহৌষধ — ক্লিক করুন" size={26} color="#8a1f1f" rot={-2} />
      <Poster x={1430} y={540} w={70} h={96} kind="coaching" seed={1} />
      <Poster x={1500} y={560} w={64} h={90} kind="vote" seed={4} rot={-3} />
      {/* ফুটপাত (ওপার) – উঁচু কার্ব */}
      <Ground y={776} h={86} kind="brick" color="#cbbfae" seed={4} />
      <rect x={-700} y={846} width={3400} height={14} fill={kerb.shade} /><rect x={-700} y={838} width={3400} height={10} fill={kerb.top} />
      {/* রাস্তা – ভাঙা, গর্ত, ফিকে দাগ */}
      <BrokenRoad x={-700} y={860} w={3400} h={112} f={f} seed={2} potholes={9} />
      {Array.from({ length: 16 }).map((_, i) => <rect key={i} x={-300 + i * 170} y={912} width={86} height={7} fill="#e8e4d4" opacity={0.5} />)}
      <Puddle x={420} y={940} w={260} f={f} seed={3} />
      <Puddle x={1660} y={900} w={220} f={f} seed={5} />
      {/* কাছের ফুটপাত */}
      <rect x={-700} y={968} width={3400} height={12} fill={kerb.top} /><rect x={-700} y={980} width={3400} height={10} fill={kerb.shade} />
      <Ground y={990} h={300} kind="brick" color="#d2c8b4" seed={8} />
      <Dapple x={200} y={1000} w={500} h={80} seed={9} n={10} />
      {/* দূরে পার্ক করা বাস (পথচারীর চেয়ে অনেক বড়) */}
      <At x={1740} y={800} k={0.62}><Bus x={0} y={0} f={f} dir={-1} moving={false} color="#2f8a6a" route="ঢাকা – টাঙ্গাইল" /></At>
      <WireSpan x1={-60} y1={300} x2={952} y2={240} sag={54} n={4} f={f} />
      <WireSpan x1={952} y1={240} x2={2000} y2={310} sag={50} n={4} f={f} />
      <WireSpan x1={-60} y1={380} x2={952} y2={330} sag={70} n={3} f={f} />
      <WireSpan x1={952} y1={330} x2={2000} y2={400} sag={60} n={3} f={f} />
    </Shell>
  );
};

const layers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  return [
    ...STREET_MOVERS.map((m) => {
      const p = m.at(f);
      return {
        key: "mv-" + m.id,
        y: p.y + 30,
        node: m.id === "cng" ? <CNG x={p.x} y={p.y + 30} f={f} dir={1} s={0.9} /> : <Rickshaw x={p.x} y={p.y + 24} f={f} dir={-1} s={0.9} art={2} />,
      };
    }),
    { key: "pole", y: 832, node: <PowerPole x={952} y={832} h={920} transformer poster seed={5} /> },
    { key: "tangle", y: 833, node: <WireTangle x={952} y={350} w={220} n={22} seed={3} /> },
    { key: "garbage", y: 1010, node: <Garbage x={150} y={1012} s={0.9} seed={3} /> },
    { key: "tree", y: 1000, node: <NeemTree x={1850} y={1010} s={0.9} f={f} seed={5} /> },
    { key: "crow", y: 700, node: <g><CrowX x={968} y={252} f={f} ph={2} dir={-1} /><FlyingBird y={150} f={f} kind="kite" period={1600} ph={0.5} s={0.7} wobble={40} /></g> },
    { key: "doyel", y: 700, node: <g><DoyelX x={940} y={264} f={f} /></g> },
    { key: "street-cow", y: 1000, node: <CowX x={1500} y={1000} f={f} breed="white" range={220} ph={2} k={0.9} /> },
  ];
};

const Front: SceneDef["Front"] = ({ ctx }) => (
  <g>
    <Krishnachura x={-60} y={1180} s={0.9} f={ctx.f} />
  </g>
);

const Glows: SceneDef["Glow"] = ({ ctx }) => {
  const L = useLight();
  return <g>{L.lamp > 0.3 && [200, 700, 1200, 1700].map((x) => <Glow key={x} x={x} y={640} r={300} o={0.5} f={ctx.f} />)}</g>;
};

export const street: SceneDef = {
  id: "street",
  name: "রাস্তার মোড়",
  en: "Town street junction",
  blurb: "ভাঙা পিচের রাস্তা, গর্ত ও কাদা-পানি, দু-পাশে পাকা বিল্ডিং ও দোকান, খুঁটিতে তারের জট, সিএনজি-রিকশা, পার্ক করা বাস",
  time: "দুপুর",
  floor: FLOOR,
  defaultEnv: { tod: "noon" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "near-L", kind: "stand", x: 420, y: 996, face: 1, why: "রাস্তা পার হওয়ার জন্য কাছের ফুটপাতে দাঁড়িয়ে", roles: ["*"] },
    { id: "near-R", kind: "stand", x: 1500, y: 994, face: -1, why: "ফুটপাতে দাঁড়িয়ে ওপারের দিকে চেয়ে আছে", roles: ["*"] },
    { id: "far-L", kind: "stand", x: 520, y: 820, face: 1, why: "ওপারের ফুটপাতে দোকানের সামনে", roles: ["*"] },
    { id: "far-R", kind: "stand", x: 1380, y: 818, face: -1, why: "ওপারের ফুটপাতে অপেক্ষা করছে", roles: ["*"] },
  ],
  blocked: [{ x: 934, y: 790, w: 36, h: 44 }],
  points: { shop: { x: 940, y: 590 }, sky: { x: 960, y: 150 }, road: { x: 960, y: 900 } },
  entrances: { left: { x: -120, y: 996 }, right: { x: 2040, y: 996 } },
  Far: () => <CityFar base={560} seed={3} />,
  Back,
  layers,
  Front,
  Glow: Glows,
  grade: { warm: "rgba(255,244,210,0.04)", dark: 0.1 },
  movers: STREET_MOVERS,
};
void Contact; void pat;
