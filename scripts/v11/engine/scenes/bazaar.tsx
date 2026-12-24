import type { SceneDef } from "../types";
import { Contact, CastShadow, Dapple, mat, mix, pat, useLight } from "../bd/light";
import { Glow, Puddle } from "../bd/fx";
import { Shop, Signboard, HipRoof, Pucca } from "../bd/buildings";
import type { ShopKind } from "../bd/buildings";
import { Rickshaw, VanGari } from "../bd/vehicles";
import { Daripalla, FishTray, Festoon, Garbage, Poster, PowerPole, VegHeap, WallWriting, WireSpan, WireTangle, Doyel } from "../bd/props";
import { FLOOR, Ground, Shell, VillageFar, At } from "../bd/world";
import { Cat, Crow } from "../furniture";
import { frand } from "../math";
import { Basket } from "../furniture";
import { CowX, DogX, CatX, GoatX, HenX, HenBrood, DuckFlock, Shalik, DoyelX, Sparrow, CrowX, Flock, FlyingBird, Pigeon, Parrot } from "../bd/fauna";

const KINDS: ShopKind[] = ["sweets", "cloth", "mobile", "pharmacy", "electric", "salon", "shoe"];

/** দূরের ভিড় – ছোট ছোট চলমান মানুষ (শুধু পরিবেশ) */
const Crowd: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {Array.from({ length: 16 }).map((_, i) => {
      const dir = i % 2 ? 1 : -1;
      const x = ((frand("cr", i) * 2400 + f * dir * (0.5 + frand("cs", i) * 0.7) + 2400) % 2400) - 240;
      const y = 742 + frand("cy", i) * 18;
      const col = ["#d9503f", "#3b6ea5", "#4f8a4a", "#e3a83b", "#8e5aa8", "#2f7a7a", "#f0ede0"][i % 7];
      const bob = Math.sin(f * 0.3 + i) * 2;
      return (
        <g key={i} transform={`translate(${x},${y + bob}) scale(0.44)`} opacity={0.96}>
          <ellipse cy={4} rx={34} ry={7} fill="#000" opacity={0.2} />
          <path d={`M -18,0 L -14,-110 L 14,-110 L 18,0 Z`} fill={i % 3 === 0 ? "#f0ede0" : "#3a3f5a"} stroke="#2b1d33" strokeWidth={4} />
          <path d={`M -22,-104 Q 0,-124 22,-104 L 20,-160 L -20,-160 Z`} fill={col} stroke="#2b1d33" strokeWidth={4} />
          <circle cy={-188} r={25} fill={["#c58a62", "#a8744c", "#d9a07a", "#8a5a3c"][i % 4]} stroke="#2b1d33" strokeWidth={4} />
          {i % 4 === 0 && <path d="M -24,-196 Q 0,-232 24,-196 Z" fill="#f6f1e2" stroke="#2b1d33" strokeWidth={3} />}
          {i % 5 === 1 && <path d="M 18,-150 q 36,10 30,50 h -30 Z" fill="#c9a24a" stroke="#2b1d33" strokeWidth={3} />}
        </g>
      );
    })}
  </g>
);

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  return (
    <Shell>
      {/* বাজার আরও বড়: পেছনে বহুতল বিল্ডিং, মার্কেট-কমপ্লেক্স ও দূরের মিনার */}
      {[0, 1, 2, 3, 4].map((i) => <Pucca key={"bg" + i} x={-120 + i * 440} y={330} w={380} floors={2 + (i % 3)} f={f} seed={i + 11} />)}
      {/* পেছনের সারির দোকান */}
      {KINDS.map((k, i) => (
        <g key={i}>
          <Shop x={-40 + i * 292} y={726} w={282} h={470} kind={k} f={f} seed={i + 1} />
        </g>
      ))}
      {/* দোকানের মাথার ঢেউটিনের ছাউনি ও ঝুলন্ত সাইনবোর্ড */}
      <HipRoof x={-60} y={262} w={2100} h={60} over={20} kind="tin" seed={7} sideD={30} />
      <Signboard x={910} y={258} w={110} h={44} text="তরকারি পট্টি" bg="#3a8a4a" size={22} rot={-2} />
      <Signboard x={1030} y={258} w={110} h={44} text="মাছ বাজার" bg="#2f6a9a" size={22} rot={2} />
      <Poster x={870} y={420} w={50} h={72} kind="vote" seed={3} rot={-3} />
      <Poster x={1100} y={500} w={56} h={78} kind="cinema" seed={2} rot={2} />
      <WallWriting x={1120} y={420} text="হাট: সোম ও বৃহস্পতিবার" size={22} color="#7a2a1a" />
      <Festoon x1={-40} y1={332} x2={960} y2={346} sag={54} f={f} />
      <Festoon x1={960} y1={346} x2={1960} y2={332} sag={54} f={f} />
      <WireSpan x1={-60} y1={190} x2={1000} y2={160} sag={50} n={4} f={f} />
      <WireSpan x1={1000} y1={160} x2={2000} y2={200} sag={44} n={4} f={f} />
      {/* মেঝে – ভেজা, কাদাটে ইট-মাটির বাজার */}
      <Ground y={724} h={520} kind="yard" color="#b79d78" seed={11} f={f} />
      <Ground y={940} h={300} kind="brick" color="#a6785c" seed={3} />
      <rect x={-700} y={936} width={3400} height={8} fill="#000" opacity={0.2} />
      <Crowd f={f} />
      <At x={960} y={780} k={0.55}><VanGari x={0} y={0} f={f} moving={false} load="veg" /></At>
      <At x={1520} y={760} k={0.5}><Rickshaw x={0} y={0} f={f} moving={false} hood="#e3a83b" art={2} dir={-1} /></At>
      <Puddle x={900} y={880} w={220} f={f} seed={1} />
      <Puddle x={1320} y={1000} w={260} f={f} seed={2} />
      <Puddle x={640} y={1020} w={180} f={f} seed={3} />
      {/* সবজির পাতা, ময়লা */}
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${200 + i * 130},${960 + (i % 4) * 22} q 12,-10 24,0 q -12,8 -24,0`} fill={["#5fae48", "#8bc65a", "#c9b050"][i % 3]} opacity={0.75} />)}
      <Garbage x={1850} y={900} s={0.8} seed={2} />
      <Dapple x={800} y={760} w={520} h={140} seed={6} n={10} />

      {/* ───── সবজি দোকান: বাঁশের কাঠামো + পলিথিনের ছাউনি ───── */}
      {[96, 420, 744].map((px) => <rect key={px} x={px - 7} y={420} width={14} height={410} fill={mat(L, "#b09a5a").mid} stroke={mat(L, "#b09a5a").edge} strokeWidth={1.6} />)}
      <path d="M 70,420 L 770,420 L 800,500 L 40,500 Z" fill={mat(L, "#3a79b5").mid} />
      {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M ${70 + i * 70},420 L ${70 + i * 70 + 35},420 L ${40 + i * 76 + 38},500 L ${40 + i * 76},500 Z`} fill="#fff" opacity={i % 2 ? 0.0 : 0.85} />)}
      <path d="M 70,420 L 770,420 L 800,500 L 40,500 Z" fill="#0b1228" opacity={0.1} />
      <path d={`M 40,500 ${Array.from({ length: 20 }).map(() => `q 19,12 38,0`).join(" ")}`} stroke="#27527a" strokeWidth={3} fill="none" />
      {/* ঝুলন্ত কলা, লাউ, ডাব */}
      {[150, 300, 560].map((hx, i) => (
        <g key={i} transform={`translate(${hx},500) rotate(${Math.sin(f / 22 + i) * 2.4})`}>
          <path d="M 0,0 v 28" stroke="#4a3a2a" strokeWidth={2.4} />
          {i === 0 && Array.from({ length: 12 }).map((_, k) => <path key={k} d={`M ${(k % 4) * 12 - 18},${30 + Math.floor(k / 4) * 14} q 8,14 18,0`} stroke="#d8c04a" strokeWidth={8} fill="none" strokeLinecap="round" />)}
          {i === 1 && <g><path d="M -14,30 C -22,70 -16,110 -4,126 C 12,130 18,90 14,32 Z" fill="#bcd98a" stroke="#6f8a3e" strokeWidth={1.6} /><path d="M 40,30 C 34,66 40,100 50,112 C 62,110 66,74 60,32 Z" fill="#c5e093" stroke="#6f8a3e" strokeWidth={1.6} /></g>}
          {i === 2 && [0, 1, 2].map((k) => <ellipse key={k} cx={k * 34 - 34} cy={50 + (k % 2) * 14} rx={15} ry={20} fill="#8ac26a" stroke="#4a7a30" strokeWidth={1.6} />)}
        </g>
      ))}
      <Daripalla x={640} y={500} f={f} s={1.0} />
      <rect x={90} y={460} width={660} height={9} fill={mat(L, "#b09a5a").mid} />

      {/* ───── মাছ বাজার: ঢেউটিনের শেড, কংক্রিটের স্ল্যাব ───── */}
      <HipRoof x={1176} y={430} w={648} h={90} over={50} kind="tin" seed={5} sideD={60} />
      {[1190, 1500, 1810].map((px) => <rect key={px} x={px - 8} y={430} width={16} height={400} fill={mat(L, "#8a8a82").mid} stroke={mat(L, "#8a8a82").edge} strokeWidth={1.6} />)}
      <rect x={1176} y={430} width={648} height={36} fill="#0b1228" opacity={0.2} />
      {/* ঝুলন্ত শুঁটকি ও দাঁড়িপাল্লা */}
      <path d="M 1230,500 H 1780" stroke="#5a4a3a" strokeWidth={3} />
      {Array.from({ length: 14 }).map((_, i) => <g key={i} transform={`translate(${1250 + i * 38},500) rotate(${Math.sin(f / 26 + i) * 3})`}><path d="M 0,0 v 10" stroke="#5a4a3a" strokeWidth={2} /><path d={`M -7,10 q 7,${40 + (i % 3) * 10} 14,0 Z`} fill="#b99a6a" stroke="#6a5030" strokeWidth={1.2} /></g>)}
      <Daripalla x={1660} y={540} f={f + 20} s={0.9} />
      <Signboard x={1360} y={444} w={260} h={50} text="ফ্রেশ মাছ · ইলিশ · রুই" bg="#2f6a9a" size={22} />
      <Contact x={0} y={0} w={0} />
    </Shell>
  );
};

const VegCounter: React.FC<{ f: number }> = ({ f }) => {
  const L = useLight();
  const bm = mat(L, "#b69a5a");
  const kinds = ["tomato", "potato", "chili", "eggplant", "greens", "pumpkin", "onion", "lemon", "cauli"] as const;
  return (
    <g>
      <CastShadow x={420} y={832} w={660} h={140} soft={0.7} />
      {/* বাঁশের মাচা-তাক: ঢালু করে সাজানো ডালা */}
      <path d="M 96,684 L 744,684 L 770,716 L 70,716 Z" fill={bm.top} stroke={bm.edge} strokeWidth={2} />
      <rect x={70} y={716} width={700} height={116} fill={bm.mid} stroke={bm.edge} strokeWidth={2.2} />
      <rect x={70} y={716} width={700} height={116} fill={pat(L, "bamboo")} />
      <rect x={70} y={716} width={700} height={22} fill="#000" opacity={0.15} />
      <rect x={70} y={800} width={700} height={32} fill="#000" opacity={0.18} />
      {kinds.map((k, i) => <VegHeap key={k} x={138 + i * 68} y={700} w={78} kind={k} seed={i + 3} />)}
      <g transform="translate(110,832)"><Basket x={0} y={0} w={120} items="tomato" /></g>
      <g transform="translate(640,832)"><Basket x={0} y={0} w={130} items="potato" /></g>
      <rect x={300} y={744} width={170} height={52} fill="#f6f1e2" stroke="#6a5a3a" strokeWidth={2} transform="rotate(-2 385 770)" />
      <text x={385} y={768} textAnchor="middle" fontFamily="'Hind Siliguri',sans-serif" fontWeight={700} fontSize={22} fill="#c8402a" transform="rotate(-2 385 770)">আলু ৪৫ · টমেটো ৮০</text>
      <text x={385} y={788} textAnchor="middle" fontFamily="'Hind Siliguri',sans-serif" fontWeight={600} fontSize={14} fill="#333" transform="rotate(-2 385 770)">(কেজি) — দরদাম নাই</text>
      <Contact x={420} y={832} w={720} o={0.3} />
      {f < 0 && null}
    </g>
  );
};

const FishCounter: React.FC<{ f: number }> = ({ f }) => {
  const L = useLight();
  const c = mat(L, "#aeb2ab");
  return (
    <g>
      <CastShadow x={1500} y={832} w={660} h={140} soft={0.7} />
      <rect x={1176} y={712} width={648} height={120} fill={c.mid} stroke={c.edge} strokeWidth={2.4} />
      <rect x={1176} y={712} width={648} height={120} fill={pat(L, "plaster")} />
      <rect x={1176} y={712} width={648} height={120} fill={pat(L, "stain")} opacity={0.9} />
      <path d="M 1160,684 L 1840,684 L 1824,712 L 1176,712 Z" fill={c.top} stroke={c.edge} strokeWidth={2} />
      <rect x={1176} y={800} width={648} height={32} fill="#1d4a6a" opacity={0.25} />
      {[0, 1, 2, 3].map((i) => <FishTray key={i} x={1200 + i * 156} y={708} w={146} kind={(["ilish", "rui", "small", "koi"] as const)[i]} f={f} seed={i + 2} />)}
      <g transform="translate(1790,832)"><rect x={-36} y={-70} width={72} height={70} fill="#f2f2ec" stroke="#8a8a84" strokeWidth={2} /><rect x={-36} y={-70} width={72} height={12} fill="#cfd6d6" /><text x={0} y={-30} textAnchor="middle" fontFamily="'Hind Siliguri',sans-serif" fontWeight={700} fontSize={16} fill="#2f6a9a">বরফ</text></g>
      {/* ভেজা মেঝেতে পানির ধারা */}
      <path d="M 1300,832 q 30,40 -20,80 M 1620,832 q 40,30 10,70" stroke="#7fb4cf" strokeWidth={5} fill="none" opacity={0.35} />
    </g>
  );
};

const layers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  return [
    { key: "veg", y: 830, node: <VegCounter f={f} /> },
    { key: "fish", y: 830, node: <FishCounter f={f} /> },
    { key: "cat", y: 912, node: <g><CatX x={1180} y={914} f={f} color="white" range={150} ph={1} /><DogX x={1500} y={990} f={f} breed="spotted" range={260} ph={2} /><GoatX x={420} y={1000} f={f} color="brown" range={120} ph={1} /><Pigeon x={900} y={1010} f={f} range={120} ph={2} /><Pigeon x={960} y={1016} f={f} range={80} ph={4} dir={-1} /></g> },
    { key: "crow", y: 700, node: <CrowX x={1700} y={436} f={f} ph={1} dir={-1} /> },
    { key: "crow2", y: 700, node: <CrowX x={300} y={430} f={f} ph={3} dir={1} /> },
    { key: "pole", y: 830, node: <PowerPole x={960} y={830} h={780} s={0.95} transformer={false} poster seed={3} /> },
    { key: "pole-t", y: 831, node: <WireTangle x={960} y={330} seed={9} /> },
    { key: "doyel", y: 700, node: <g><DoyelX x={110} y={420} f={f} /><Parrot x={600} y={430} f={f} ph={1} /><Sparrow x={640} y={436} f={f} ph={2} perch /><Flock y={150} f={f} n={5} kind="crow" period={1700} ph={0.2} s={0.5} /></g> },
  ];
};

const Glows: SceneDef["Glow"] = ({ ctx }) => {
  const L = useLight();
  return <g>{L.lamp > 0.3 && [150, 700, 1250, 1650].map((x) => <Glow key={x} x={x} y={560} r={260} o={0.5} f={ctx.f} flicker={0.05} />)}</g>;
};

export const bazaar: SceneDef = {
  id: "bazaar",
  name: "বাজার",
  en: "Haat bazaar",
  blurb: "সারি সারি দোকান (মিষ্টি, কাপড়, মোবাইল, ফার্মেসি, ইলেকট্রিক, সেলুন, জুতা), সবজি-পট্টি, মাছের শেড, ভেজা কাদাটে মেঝে, ভিড়",
  time: "সকাল",
  floor: FLOOR,
  defaultEnv: { tod: "morning" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "veg-stall", kind: "stand", x: 420, y: 826, face: 1, counter: true, why: "নিজের সবজির দোকানের পেছনে দাঁড়িয়ে বিক্রি করছে", roles: ["seller"] },
    { id: "fish-stall", kind: "stand", x: 1500, y: 826, face: -1, counter: true, why: "মাছের দোকানের পেছনে দাঁড়িয়ে বিক্রি করছে", roles: ["seller"] },
    { id: "cust-A", kind: "stand", x: 840, y: 950, face: -1, why: "সবজি কেনার জন্য দোকানের সামনে এসে দাঁড়িয়েছে", roles: ["customer", "passerby", "family", "kid", "passenger"] },
    { id: "cust-B", kind: "stand", x: 1080, y: 965, face: 1, why: "বাজার করতে এসে মাঝের পথে থেমেছে", roles: ["*"] },
    { id: "cust-C", kind: "stand", x: 1260, y: 940, face: 1, why: "মাছ কেনার জন্য দোকানের সামনে", roles: ["customer", "passerby", "family", "kid", "passenger"] },
  ],
  blocked: [
    { x: 96, y: 684, w: 648, h: 146 },
    { x: 1176, y: 684, w: 648, h: 146 },
  ],
  points: { scale: { x: 640, y: 540 }, veg: { x: 470, y: 654 }, fish: { x: 1500, y: 660 }, crowd: { x: 960, y: 700 } },
  entrances: { left: { x: -120, y: 970 }, right: { x: 2040, y: 970 } },
  Far: () => <VillageFar horizon={400} ground={420} seed={9} mosque poles={false} paddy={false} />,
  Back,
  layers,
  Glow: Glows,
  grade: { warm: "rgba(255,240,200,0.05)", dark: 0.14 },
};
void mix;
