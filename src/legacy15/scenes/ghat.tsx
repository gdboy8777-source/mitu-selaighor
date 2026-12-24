import type { SceneDef } from "../types";
import { Contact, Dapple, mat, mix, pat, useLight } from "../bd/light";
import { Glow, Water } from "../bd/fx";
import { BambooClump, BananaClump, CoconutPalm, Kash, MangoTree, Shapla, TalPalm, WaterHyacinth, Grass } from "../bd/nature";
import { Duck, Egret, Kingfisher, VesalNet, ClayPot, Dog } from "../bd/props";
import { Nouka } from "../bd/vehicles";
import { FLOOR, Ground, Shell, TreeLine, VillageFar, At } from "../bd/world";
import { Mosque } from "../bd/buildings";
import { Haze } from "../bd/light";
import { CowX, DogX, DuckFlock, DuckX, EgretX, Machranga, JumpingFish, Reflect, WaterGlint, Flock, FlyingBird, CrowX, HenX, Shalik } from "../bd/fauna";

const DECK_Y = 776;
const bob = (f: number) => Math.sin(f / 22) * 5;

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  const brick = mat(L, "#b5755a");
  return (
    <Shell>
      {/* ওপারের গ্রাম */}
      <TreeLine y={600} h={170} seed={6} far color="#4f8a46" f={f} />
      <g transform="translate(560,600) scale(0.3)"><Mosque x={0} y={0} f={f} /></g>
      <TalPalm x={1380} y={604} h={260} f={f} s={0.9} ph={2} lean={10} />
      <TalPalm x={1440} y={606} h={220} f={f} s={0.8} ph={3} lean={-8} />
      <Haze y={470} h={140} k={1.2} />
      {/* নদী */}
      <Water x={-700} y={592} w={3400} h={300} f={f} tint="#6a9a86" flow={0.35} id="rv" />
      <rect x={-700} y={592} width={3400} height={12} fill="#2d4a3a" opacity={0.25} />
      {/* দূরে মাছ ধরার নৌকা, ভেসাল জাল, বক */}
      <Nouka x={1500} y={652 + Math.sin(f / 30) * 1.5} f={f} s={0.32} dir={-1} />
      <Nouka x={420} y={640} f={f + 30} s={0.26} dir={1} chhoi={false} />
      <VesalNet x={1790} y={690} f={f} s={0.7} />
      <WaterHyacinth x={1560} y={710} w={240} f={f} seed={2} />
      <WaterHyacinth x={1180} y={640} w={160} f={f} seed={5} />
      <Shapla x={640} y={736} w={260} f={f} seed={3} />
      {/* ওপারের তীর ও মসজিদের নরম প্রতিবিম্ব নদীর জলে */}
      <Reflect y={598} f={f} o={0.22} depth={180}>
        <TreeLine y={600} h={170} seed={6} far color="#4f8a46" f={f} />
        <g transform="translate(560,600) scale(0.3)"><Mosque x={0} y={0} f={f} /></g>
      </Reflect>
      <WaterGlint x={-100} y={620} w={2200} h={240} f={f} n={46} />
      <EgretX x={1640} y={618} f={f} ph={1} dir={-1} wade k={0.9} />
      <EgretX x={1520} y={626} f={f} ph={3} dir={-1} wade k={0.8} />
      <DuckFlock x={1250} y={812} f={f} n={4} swim range={260} ph={1} k={1} />
      {/* হঠাৎ লাফিয়ে-ওঠা মাছ – ছোট (~৩০ সেমি), নদীর নানা জায়গায় */}
      <JumpingFish x={960} y={700} f={f} ph={0.2} period={240} kind="rui" />
      <JumpingFish x={1400} y={760} f={f} ph={0.7} period={310} kind="koi" />
      <JumpingFish x={300} y={730} f={f} ph={0.5} period={280} kind="puti" />
      <JumpingFish x={1700} y={680} f={f} ph={0.9} period={350} kind="ilish" />
      <Flock y={300} f={f} n={5} kind="egret" period={1400} ph={0.1} s={0.6} dir={-1} />
      {/* খুঁটির ওপর মাছরাঙা */}
      <g>
        <path d="M 1700,820 L 1690,700" stroke={mat(L, "#8a6a3c").mid} strokeWidth={9} strokeLinecap="round" />
        <Machranga x={1692} y={696} f={f} dir={-1} water={760} />
      </g>
      {/* তীরের মাটি */}
      <Ground y={880} h={420} kind="bank" seed={7} f={f} />
      <path d="M -700,880 Q -300,866 200,880 T 1000,880 T 1900,872 T 2700,880 L 2700,904 L -700,904 Z" fill={mat(L, "#8a7552").shade} opacity={0.5} />
      <Dapple x={-60} y={880} w={600} h={140} seed={4} n={18} />
      {/* ঘাটের ইটের সিঁড়ি – ধাপে ধাপে পানিতে নামা, শ্যাওলা */}
      {[0, 1, 2, 3].map((i) => {
        const y = 890 - i * 18;
        const x0 = 440 + i * 14;
        const x1 = 980 - i * 6;
        return (
          <g key={i}>
            <rect x={x0} y={y - 18} width={x1 - x0} height={18} fill={brick.top} />
            <rect x={x0} y={y - 18} width={x1 - x0} height={18} fill={pat(L, "brick")} />
            <rect x={x0} y={y - 2} width={x1 - x0} height={6} fill="#000" opacity={0.28} />
            <rect x={x0} y={y - 18} width={x1 - x0} height={5} fill="#fff" opacity={0.12} />
            {i > 1 && <rect x={x0} y={y - 14} width={x1 - x0} height={14} fill="#2f5a2a" opacity={0.28} />}
          </g>
        );
      })}
      <rect x={440} y={890} width={540} height={14} fill={brick.shade} />
      <path d="M 450,820 q 280,-14 540,0" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} fill="none" />
      {/* ঘাটের কিনারে ঝোপ, কলসি, কাপড় ধোয়ার পাটা */}
      <g transform="translate(520,884)"><rect x={0} y={-22} width={110} height={22} fill={mat(L, "#9a9a92").mid} stroke="#555" strokeWidth={1.4} /><rect x={0} y={-22} width={110} height={8} fill="#fff" opacity={0.25} /></g>
      <ClayPot x={680} y={886} s={0.9} />
      <BambooClump x={290} y={796} s={0.8} f={f} n={9} seed={4} />
      <BananaClump x={1860} y={888} s={0.9} f={f} />
      <Kash x={1250} y={930} w={300} f={f} />
    </Shell>
  );
};

const HullBack: React.FC<{ f: number }> = ({ f }) => {
  const L = useLight();
  const y0 = DECK_Y + bob(f);
  const w = mat(L, "#6b4a2e");
  const mt = mat(L, "#b9a066");
  return (
    <g>
      {/* ওপারের পাশ + ভেতরটা */}
      <path d={`M 1000,${y0 - 74} Q 1150,${y0 - 36} 1320,${y0 - 30} Q 1500,${y0 - 36} 1620,${y0 - 96} L 1620,${y0 - 80} Q 1500,${y0 - 20} 1320,${y0 - 14} Q 1150,${y0 - 20} 1000,${y0 - 58} Z`} fill={w.shade} stroke={w.edge} strokeWidth={2} />
      <path d={`M 1040,${y0 - 40} Q 1300,${y0 - 6} 1590,${y0 - 70} L 1590,${y0 + 6} L 1040,${y0 + 6} Z`} fill={w.mid} />
      <path d={`M 1040,${y0 - 40} Q 1300,${y0 - 6} 1590,${y0 - 70} L 1590,${y0 + 6} L 1040,${y0 + 6} Z`} fill={pat(L, "plank")} />
      {/* পাটাতনের সিট */}
      {[1280, 1470].map((tx) => <rect key={tx} x={tx - 52} y={y0 - 56} width={104} height={11} rx={3} fill={mat(L, "#a4713f").top} stroke={w.edge} strokeWidth={2} />)}
      {/* ছই – বাঁশের চাটাই, ভেতর অন্ধকার */}
      <path d={`M 1380,${y0 - 20} Q 1380,${y0 - 230} 1500,${y0 - 232} Q 1620,${y0 - 230} 1620,${y0 - 40} Z`} fill="#1d1712" />
      <path d={`M 1366,${y0 - 14} Q 1360,${y0 - 252} 1500,${y0 - 252} Q 1640,${y0 - 252} 1634,${y0 - 40} L 1618,${y0 - 40} Q 1624,${y0 - 232} 1500,${y0 - 232} Q 1382,${y0 - 232} 1384,${y0 - 14} Z`} fill={mt.mid} stroke={mt.edge} strokeWidth={2.4} />
      <path d={`M 1366,${y0 - 14} Q 1360,${y0 - 252} 1500,${y0 - 252} L 1500,${y0 - 232} Q 1382,${y0 - 232} 1384,${y0 - 14} Z`} fill={mt.top} opacity={0.3} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${1384 + i * 40},${y0 - 30 - (i % 2) * 6} Q ${1380 + i * 41},${y0 - 200} ${1500 + (i - 3) * 8},${y0 - 246}`} stroke="#5a4a28" strokeWidth={2.4} fill="none" opacity={0.5} />)}
      {/* মাস্তুল + তালিমারা পাল */}
      <rect x={1156} y={y0 - 380} width={12} height={372} fill={w.mid} stroke={w.edge} strokeWidth={1.6} />
      <g transform={`rotate(${Math.sin(f / 30) * 1.2},1162,${y0 - 370})`}>
        <path d={`M 1170,${y0 - 370} L 1170,${y0 - 90} L 1290,${y0 - 92} Q 1260,${y0 - 250} 1170,${y0 - 370} Z`} fill={mat(L, "#f2e6cf").mid} stroke="#8a7a5a" strokeWidth={2} />
        <path d={`M 1170,${y0 - 370} Q 1230,${y0 - 250} 1290,${y0 - 92} L 1250,${y0 - 92} Q 1220,${y0 - 240} 1170,${y0 - 370} Z`} fill="#000" opacity={0.08} />
        <rect x={1196} y={y0 - 250} width={46} height={40} fill="#d9a07a" stroke="#8a5a3a" strokeWidth={1.6} />
        <rect x={1210} y={y0 - 170} width={40} height={34} fill="#9fb6c8" stroke="#5a7a8a" strokeWidth={1.6} />
        <path d="M 1200,-0 " stroke="none" />
      </g>
      <line x1={1580} y1={y0 - 60} x2={1650} y2={y0 + 40} stroke={mat(L, "#8a5a38").mid} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};

const HullFront: React.FC<{ f: number }> = ({ f }) => {
  const L = useLight();
  const y0 = DECK_Y + bob(f);
  const w = mat(L, "#6b4a2e");
  const tar = mat(L, "#2b2622");
  return (
    <g>
      <path d={`M 996,${y0 - 76} Q 1150,${y0 - 24} 1320,${y0 - 14} Q 1500,${y0 - 24} 1626,${y0 - 100} Q 1630,${y0 + 6} 1560,${y0 + 30} Q 1300,${y0 + 52} 1060,${y0 + 30} Q 1000,${y0 - 10} 996,${y0 - 76} Z`} fill={w.mid} stroke={w.edge} strokeWidth={2.4} />
      <path d={`M 996,${y0 - 76} Q 1150,${y0 - 24} 1320,${y0 - 14} Q 1500,${y0 - 24} 1626,${y0 - 100} Q 1630,${y0 + 6} 1560,${y0 + 30} Q 1300,${y0 + 52} 1060,${y0 + 30} Q 1000,${y0 - 10} 996,${y0 - 76} Z`} fill={pat(L, "plank")} opacity={0.6} />
      <path d={`M 1040,${y0 + 22} Q 1300,${y0 + 52} 1560,${y0 + 26} Q 1300,${y0 + 40} 1040,${y0 + 22} Z`} fill={tar.mid} />
      <path d={`M 1000,${y0 - 62} Q 1150,${y0 - 10} 1320,${y0} Q 1500,${y0 - 10} 1620,${y0 - 86}`} fill="none" stroke={mat(L, "#d9503f").mid} strokeWidth={9} />
      <path d={`M 1010,${y0 - 40} Q 1150,${y0 + 8} 1320,${y0 + 16} Q 1480,${y0 + 8} 1600,${y0 - 52}`} fill="none" stroke="#f3e4b8" strokeWidth={5} />
      <circle cx={1040} cy={y0 - 40} r={7} fill="#f3e4b8" stroke={w.edge} strokeWidth={1.6} /><circle cx={1590} cy={y0 - 56} r={7} fill="#f3e4b8" stroke={w.edge} strokeWidth={1.6} />
      <g stroke="#fff6dc" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.75}>
        <path d={`M 1010,${y0 + 38} q 30,-8 60,0 t 60,0`} />
        <path d={`M 1420,${y0 + 44} q 30,-8 60,0 t 60,0 t 60,0`} />
      </g>
      <Contact x={1320} y={y0 + 40} w={620} o={0.25} />
    </g>
  );
};

const Mooring: React.FC<{ f: number }> = ({ f }) => {
  const L = useLight();
  const m = mat(L, "#7a5a34");
  return (
    <g>
      <rect x={992} y={720} width={18} height={140} rx={5} fill={m.mid} stroke={m.edge} strokeWidth={2} />
      <rect x={1001} y={720} width={9} height={140} fill={m.shade} opacity={0.7} />
      <path d={`M 1002,${735} Q 1004,${DECK_Y - 20} 1006,${DECK_Y + bob(f) - 40}`} fill="none" stroke="#e8d9b8" strokeWidth={4} />
    </g>
  );
};

const layers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  const dy = bob(f);
  return [
    { key: "tree", y: 806, node: <MangoTree x={180} y={806} s={1.6} f={f} seed={9} /> },
    { key: "boat-back", y: DECK_Y + dy - 3, node: <HullBack f={f} /> },
    { key: "mooring", y: 862, node: <Mooring f={f} /> },
    { key: "boat-front", y: DECK_Y + dy + 3, node: <HullFront f={f} /> },
    { key: "dog", y: 974, node: <DogX x={760} y={974} f={f} breed="grey" range={300} ph={2} /> },
    { key: "cow-ghat", y: 912, node: <CowX x={1760} y={940} f={f} dir={-1} breed="dun" horns="lyre" range={90} ph={2} rope /> },
    { key: "shalik", y: 950, node: <g><Shalik x={1100} y={952} f={f} range={140} ph={1} /><CrowX x={1260} y={930} f={f} ph={2} perch={false} dir={-1} /></g> },
  ];
};

const Front: SceneDef["Front"] = ({ ctx }) => {
  const f = ctx.f;
  return (
    <g opacity={0.95}>
      <Kash x={40} y={1130} w={260} f={f} h={220} />
      <Kash x={1760} y={1130} w={240} f={f} h={200} />
      <CoconutPalm x={1960} y={1200} s={1.3} f={f} ph={2} h={1180} lean={-90} />
      <Grass x={300} y={1100} w={480} h={46} f={f} seed={3} />
    </g>
  );
};

const Glows: SceneDef["Glow"] = ({ ctx }) => {
  const L = useLight();
  return <g>{L.sunXY && !L.moon && <Glow x={L.sunXY.x} y={L.sunXY.y + 60} r={420} o={0.35} f={ctx.f} />}</g>;
};

export const ghat: SceneDef = {
  id: "ghat",
  name: "নদীর ঘাট",
  en: "River ghat",
  blurb: "ইটের সিঁড়ির ঘাট, ছইওয়ালা নৌকা, ভেসাল জাল, কচুরিপানা-শাপলা, কাশবন, খুঁটিতে মাছরাঙা, ওপারে গ্রাম ও মসজিদ",
  time: "বিকেল / গোধূলি",
  floor: FLOOR,
  defaultEnv: { tod: "afternoon" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "ghat-A", kind: "stand", x: 560, y: 880, face: 1, why: "ঘাটের মাথায় দাঁড়িয়ে নৌকার জন্য অপেক্ষা করছে", roles: ["passenger", "passerby", "customer", "family", "kid"] },
    { id: "ghat-B", kind: "stand", x: 880, y: 864, face: 1, why: "ঘাটের শেষ ধাপে, নৌকায় ওঠার জন্য", roles: ["passenger", "passerby", "customer", "family", "kid"] },
    { id: "boat-stand", kind: "stand", x: 1130, y: DECK_Y, face: -1, why: "নিজের নৌকার গলুইয়ে দাঁড়িয়ে যাত্রী ডাকছে", roles: ["boatman"], floats: true },
    { id: "stern-sit", kind: "sit", x: 1470, y: DECK_Y, seatH: 56, face: -1, why: "নৌকার পাটাতনে বসে বৈঠা ধরে আছে", roles: ["boatman", "passenger", "customer"], floats: true },
    { id: "mid-sit", kind: "sit", x: 1280, y: DECK_Y, seatH: 56, face: -1, why: "নৌকার মাঝখানে যাত্রী হয়ে বসেছে", roles: ["passenger", "customer", "family", "kid"], floats: true },
    { id: "river-swim", kind: "stand", x: 770, y: 748, face: 1, why: "নদীর গভীর জলে সাঁতার কাটছে (শরীরের নিচের অংশ জলের নিচে)", roles: ["*"] },
    { id: "river-swim-2", kind: "stand", x: 1010, y: 756, face: 1, why: "নদীর জলে সাঁতার কেটে এগোচ্ছে", roles: ["*"] },
    { id: "bank-C", kind: "stand", x: 1300, y: 950, face: -1, why: "নদীর পাড়ে কাশবনের কাছে দাঁড়িয়ে নৌকা দেখছে", roles: ["*"] },
  ],
  blocked: [
    { x: 992, y: 700, w: 20, h: 160 },
    { x: 100, y: 500, w: 160, h: 300 },
  ],
  points: { sun: { x: 1500, y: 430 }, river: { x: 1400, y: 560 }, boat: { x: 1300, y: 700 }, sky: { x: 900, y: 200 } },
  entrances: { left: { x: -120, y: 900 }, right: { x: 2040, y: 960 } },
  Far: () => <VillageFar horizon={600} ground={600} seed={7} mosque={false} poles={false} paddy={false} />,
  Back,
  layers,
  Front,
  Glow: Glows,
  floatAt: bob,
  grade: { warm: "rgba(255,236,200,0.08)", dark: 0.14 },
};
void Dapple; void mix; void At;
