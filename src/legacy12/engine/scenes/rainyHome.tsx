import type { SceneDef } from "../types";
import { CastShadow, Contact, mat, pat, useLight } from "../bd/light";
import { Glow, RainRings, RainSheet } from "../bd/fx";
import { Wall } from "../bd/buildings";
import { Almirah, Calendar, ClayPot, CotNet, Hurricane, TinTrunk } from "../bd/props";
import { FLOOR, Ground, Shell } from "../bd/world";
import { frand } from "../math";
import { flat as legacyFlat } from "./legacy/flat";

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  const open = ctx.doorOpen;
  const wood = mat(L, "#8a6a44");
  const tin = mat(L, "#a9b4b8");
  const dark = (L.night ? 0.6 : 0.3);
  return (
    <Shell>
      {/* দেয়াল: মাটির প্লাস্টার, খসে পড়া অংশ, বাচ্চাদের আঁকিবুকি */}
      <Wall x={-700} y={800} w={3400} h={1100} kind="mud" color="#c7a47c" seed={21} damp scribble peel eave={200} />
      <rect x={-700} y={-300} width={3400} height={1100} fill="#0b1228" opacity={dark * 0.4} />
      {/* টিনের চালের ভেতর দিক, বাঁশ-কাঠের কড়ি-বর্গা */}
      <rect x={-700} y={-300} width={3400} height={500} fill={tin.shade} />
      <rect x={-700} y={-300} width={3400} height={500} fill={pat(L, "tin")} />
      <rect x={-700} y={-300} width={3400} height={500} fill="#0b1228" opacity={0.45} />
      {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M ${-120 + i * 290},200 L ${-60 + i * 290},-300`} stroke={wood.deep} strokeWidth={14} opacity={0.9} />)}
      <rect x={-700} y={180} width={3400} height={26} fill={wood.mid} stroke={wood.edge} strokeWidth={2} />
      <rect x={-700} y={206} width={3400} height={14} fill="#000" opacity={0.3} />
      {/* ফুটো দিয়ে রাতের হালকা আলো */}
      <circle cx={420} cy={120} r={3} fill="#cfe0ff" opacity={0.8} />
      {/* জানালা – কাঠের পাল্লা, বাইরে বৃষ্টি ও বিদ্যুৎ চমক */}
      <g>
        <rect x={1050} y={190} width={200} height={190} fill={wood.mid} stroke={wood.edge} strokeWidth={4} />
        <rect x={1062} y={202} width={176} height={166} fill="#0a0f22" />
        <rect x={1062} y={202} width={176} height={166} fill="#fff" opacity={ctx.flash * 0.7} />
        <g clipPath={`url(#${L.uid}-win)`}>
          <clipPath id={`${L.uid}-win`}><rect x={1062} y={202} width={176} height={166} /></clipPath>
          <RainSheet f={f} x={1062} y={190} w={176} h={190} n={40} speed={30} o={0.5} seed="wn" len={44} />
        </g>
        {Array.from({ length: 4 }).map((_, i) => <line key={i} x1={1090 + i * 40} x2={1090 + i * 40} y1={202} y2={368} stroke="#6a6a64" strokeWidth={5} />)}
        <path d="M 1050,190 L 990,206 L 990,376 L 1050,380 Z" fill={wood.shade} stroke={wood.edge} strokeWidth={3} />
        <rect x={1040} y={380} width={220} height={12} fill={wood.top} stroke={wood.edge} strokeWidth={1.6} />
      </g>
      {/* হারিকেনের দড়ি (point: lamp 880,320) */}
      <path d="M 880,206 V 262" stroke="#3a2f26" strokeWidth={3} />
      {/* দরজা – ফ্রেম, খোলা হলে বাইরের ঝড়বৃষ্টি */}
      <g>
        <rect x={1596} y={306} width={268} height={494} fill={wood.mid} stroke={wood.edge} strokeWidth={4} />
        <rect x={1608} y={318} width={244} height={482} fill="#06091a" />
        <g clipPath={`url(#${L.uid}-door)`} opacity={open}>
          <clipPath id={`${L.uid}-door`}><rect x={1608} y={318} width={244} height={482} /></clipPath>
          <rect x={1608} y={318} width={244} height={482} fill="#1c2a44" />
          <rect x={1608} y={318} width={244} height={482} fill="#fff" opacity={ctx.flash * 0.65} />
          <path d="M 1608,700 L 1852,700 L 1852,800 L 1608,800 Z" fill="#26384e" />
          <RainSheet f={f} x={1608} y={300} w={244} h={520} n={90} speed={34} o={0.65} seed="dr" len={80} />
          <RainRings f={f} x={1608} y={730} w={244} h={60} n={10} seed="doorr" />
          <path d="M 1650,520 q 20,-60 60,-40 q 30,10 40,60" stroke="#0e1a14" strokeWidth={0} />
        </g>
        {/* দরজার পাল্লা (খোলার সময় সরে যায়) */}
        <g>
          <rect x={1608} y={318} width={244 * (1 - open * 0.86)} height={482} fill={wood.mid} stroke={wood.edge} strokeWidth={3} />
          <rect x={1608} y={318} width={244 * (1 - open * 0.86)} height={482} fill={pat(L, "plank")} opacity={0.8} />
          {open < 0.2 && <rect x={1830} y={560} width={12} height={30} rx={3} fill="#c9a24a" />}
        </g>
        {/* চৌকাঠে জমা পানি */}
        {open > 0.05 && <path d="M 1590,800 q 120,24 280,0 v 14 q -140,28 -280,0 Z" fill="#6f95b4" opacity={0.35 * open} />}
      </g>
      {/* মেঝে */}
      <Ground y={800} h={460} kind="yard" color="#a98a66" seed={22} />
      <rect x={-700} y={800} width={3400} height={16} fill="#000" opacity={0.2} />
      <path d="M 560,930 L 1240,930 L 1300,1010 L 500,1010 Z" fill={mat(L, "#c9b27a").mid} />
      <path d="M 560,930 L 1240,930 L 1300,1010 L 500,1010 Z" fill={pat(L, "bamboo")} opacity={0.7} />
      {/* ঘরের জিনিস: কাঁথা-কাপড়ের ঝোলা, ক্যালেন্ডার, হাড়ি */}
      <Calendar x={720} y={420} rot={2} />
      <g transform="translate(560,300)"><path d="M 0,0 q 60,14 120,0" stroke="#4a3a2a" strokeWidth={3} fill="none" />{[16, 52, 90].map((px, i) => <path key={i} d={`M ${px},6 l -8,70 q 18,8 36,0 l -6,-70 Z`} fill={["#9a4f45", "#3f6a8a", "#c8a24a"][i]} opacity={0.92} transform={`rotate(${Math.sin(f / 24 + i) * 2} ${px} 6)`} />)}</g>
      <Contact x={0} y={0} w={0} />
    </Shell>
  );
};

const LeakBucket: React.FC<{ f: number }> = ({ f }) => {
  const L = useLight();
  const t = (f * 0.07) % 1;
  return (
    <g>
      {/* ছাদের ফুটো থেকে টপটপ পানি */}
      <path d="M 760,206 q -2,6 0,14" stroke="#9fc4de" strokeWidth={3} />
      <ellipse cx={760} cy={220 + t * 560} rx={3.2} ry={7} fill="#bfdaf0" opacity={t < 0.98 ? 0.9 : 0} />
      <ellipse cx={760} cy={896} rx={42} ry={9} fill="#6f95b4" opacity={0.0} />
      <g transform="translate(760,912)">
        <ellipse cy={4} rx={50} ry={9} fill="#000" opacity={0.25} />
        <path d="M -40,-52 L 40,-52 L 32,0 L -32,0 Z" fill={mat(L, "#6a8aa8").mid} stroke="#2a3a4a" strokeWidth={2.4} />
        <ellipse cy={-52} rx={40} ry={9} fill="#2a3a4a" />
        <ellipse cy={-48} rx={36} ry={7} fill="#7fb4cf" />
        <ellipse cx={0} cy={-48} rx={4 + t * 24} ry={(4 + t * 24) * 0.25} fill="none" stroke="#fff" strokeWidth={1.6} opacity={1 - t} />
      </g>
    </g>
  );
};

const layers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  return [
    { key: "cot", y: 846, node: <CotNet x={70} y={880} w={460} f={f} net seatH={96} /> },
    { key: "leak", y: 912, node: <LeakBucket f={f} /> },
    { key: "almirah", y: 806, node: <Almirah x={560} y={806} w={170} h={420} color="#6e4e30" /> },
    { key: "trunk", y: 806, node: <TinTrunk x={1280} y={806} w={150} /> },
    { key: "matka", y: 806, node: <ClayPot x={1480} y={806} s={1.0} kind="kolshi" /> },
    { key: "hurricane", y: 640, node: <Hurricane x={880} y={330} f={f} s={1.1} on={ctx.blackout < 0.5} /> },
    { key: "pot2", y: 1000, node: <g><ClayPot x={1110} y={1000} s={0.9} kind="hari" /></g> },
  ];
};

const Front: SceneDef["Front"] = ({ ctx }) => {
  const L = useLight();
  return (
    <g opacity={0.6}>
      <rect x={-300} y={1000} width={2600} height={200} fill="#0b1228" opacity={0.3} />
      {L.night && <rect x={-300} y={-300} width={2600} height={260} fill="#000" opacity={0.2} />}
      {ctx.f < 0 && null}
    </g>
  );
};

const Overlay: SceneDef["Overlay"] = ({ ctx }) => (
  <g>
    {legacyFlat.Overlay && <legacyFlat.Overlay ctx={ctx} />}
    {ctx.flash > 0.02 && <rect x={-500} y={-400} width={3000} height={1800} fill="#e6eeff" opacity={ctx.flash * 0.25} />}
  </g>
);

const Glows: SceneDef["Glow"] = ({ ctx }) => {
  const on = 1 - ctx.blackout;
  return (
    <g opacity={on}>
      <Glow x={880} y={330} r={520} f={ctx.f} o={0.9} flicker={0.4} />
      <Glow x={880} y={900} r={380} f={ctx.f} o={0.25} flicker={0.4} />
    </g>
  );
};

export const rainyHome: SceneDef = {
  id: "rainy-home",
  name: "বৃষ্টির রাতের ঘর",
  en: "Rainy night · tin-shed home",
  blurb: "টিনের চালের ঘর, মশারি টানানো খাট, হারিকেন, চাল চুইয়ে বালতিতে টপটপ, বাইরে ঝড়-বৃষ্টি-বিদ্যুৎ চমক",
  time: "বৃষ্টির রাত",
  floor: FLOOR,
  interior: true,
  defaultEnv: { tod: "night", weather: "rain" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "cot-edge", kind: "sit", x: 410, y: 856, seatH: 96, face: 1, why: "খাটের কিনারায় বসে, দরজার দিকে চেয়ে অপেক্ষা করছে", roles: ["elder", "family", "mother"] },
    { id: "mid", kind: "stand", x: 900, y: 950, face: -1, why: "ঘরের মাঝখানে, ভাত বাড়ার জায়গায়", roles: ["*"] },
    { id: "by-door", kind: "stand", x: 1420, y: 940, face: -1, why: "দরজার কাছে, কেউ এলে সবার আগে দেখা যায়", roles: ["*"] },
  ],
  blocked: [
    { x: 70, y: 620, w: 460, h: 260 },
    { x: 730, y: 810, w: 60, h: 100 },
    { x: 1608, y: 318, w: 244, h: 482 },
  ],
  points: { door: { x: 1730, y: 560 }, lamp: { x: 880, y: 320 }, window: { x: 1150, y: 280 }, cot: { x: 300, y: 760 } },
  entrances: { door: { x: 1730, y: 812 } },
  Back,
  layers,
  Front,
  Overlay,
  Glow: Glows,
  grade: { warm: "rgba(255,200,130,0.06)", dark: 0.2 },
};
void CastShadow; void frand;
