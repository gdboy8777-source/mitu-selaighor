import type { SceneDef } from "../types";
import { CastShadow, Contact, mat, mix, pat, useLight } from "../bd/light";
import { Glow, Smoke } from "../bd/fx";
import { Door, Wall, Window } from "../bd/buildings";
import { Almirah, Calendar, CeilingFan, ClayPot, WallClock, Poster } from "../bd/props";
import { FLOOR, Ground, Shell } from "../bd/world";
import { frand } from "../math";
import { flat as legacyFlat } from "./legacy/flat";
import { FONT } from "../fonts";

/** জানালার বাইরে সন্ধ্যার ঢাকা – পাশের বিল্ডিং, জ্বলা জানালা, ঝুলে থাকা তার */
const OutsideView: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const L = useLight();
  const sky = mix(L.sky[1], L.sky[2], 0.5);
  return (
    <g>
      <clipPath id={`${L.uid}-fv`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      <g clipPath={`url(#${L.uid}-fv)`}>
        <rect x={x} y={y} width={w} height={h} fill={sky} />
        {[0, 1, 2, 3].map((i) => {
          const bw = 70 + (i % 2) * 40;
          const bh = 120 + i * 30;
          const bx = x + i * 66;
          return (
            <g key={i}>
              <rect x={bx} y={y + h - bh} width={bw} height={bh} fill={mix(["#b9b0a0", "#a9b4b8", "#c4a99a", "#9fa8b8"][i], L.haze, 0.3)} />
              {Array.from({ length: 6 }).map((_, k) => <rect key={k} x={bx + 10 + (k % 2) * 28} y={y + h - bh + 16 + Math.floor(k / 2) * 34} width={16} height={20} fill={L.lamp > 0.3 && frand("ow" + i, k) > 0.4 ? "#ffe29a" : "#52627a"} opacity={0.9} />)}
            </g>
          );
        })}
        <path d={`M ${x},${y + 30} Q ${x + w / 2},${y + 70} ${x + w},${y + 40}`} stroke="#1a1c22" strokeWidth={2.4} fill="none" />
        <rect x={x} y={y} width={w} height={h} fill="#fff" opacity={0.0} />
      </g>
    </g>
  );
};

const TvScreen: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={0} y={0} width={230} height={130} fill="#12331f" />
    <rect x={0} y={20} width={230} height={90} fill="#2f8a4a" />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 40} y={20} width={20} height={90} fill="#fff" opacity={0.05} />)}
    <ellipse cx={115} cy={65} rx={50} ry={20} fill="none" stroke="#fff" strokeWidth={1.6} opacity={0.6} />
    {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={30 + ((frand("tp", i) * 170 + Math.sin(f / 18 + i) * 14) % 180)} cy={44 + (i % 4) * 14 + Math.cos(f / 22 + i) * 3} r={3.6} fill={i % 2 ? "#e8e0c0" : "#3b6ea5"} />)}
    <circle cx={115 + Math.sin(f / 14) * 60} cy={60 + Math.cos(f / 9) * 14} r={2.8} fill="#fff" />
    <rect x={8} y={6} width={70} height={14} fill="#0b1b3a" /><text x={12} y={17} fontFamily={FONT} fontWeight={700} fontSize={11} fill="#ffcf4a">BAN 187/4</text>
    <rect x={0} y={112} width={230} height={18} fill="#c8402a" /><text x={8} y={125} fontFamily={FONT} fontWeight={700} fontSize={12} fill="#fff">সরাসরি ক্রিকেট</text>
  </g>
);

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  const dado = mat(L, "#6f9a8a");
  const wallC = "#ece1c6";
  return (
    <Shell>
      <Wall x={-700} y={800} w={3400} h={1000} kind="plaster" color={wallC} seed={31} damp={false} eave={120} />
      {/* দেয়ালের নিচের ডাডো-পেইন্ট ও স্কার্টিং */}
      <rect x={-700} y={700} width={3400} height={100} fill={dado.mid} />
      <rect x={-700} y={696} width={3400} height={8} fill={mat(L, "#f4eee0").mid} />
      <rect x={-700} y={784} width={3400} height={16} fill={mat(L, "#f4eee0").shade} />
      {/* সিলিং-এর কার্নিশ, আলো */}
      <rect x={-700} y={-300} width={3400} height={330} fill={mat(L, "#f6f1e4").mid} />
      <rect x={-700} y={20} width={3400} height={14} fill={mat(L, "#d8cdb2").shade} />
      <rect x={-700} y={34} width={3400} height={30} fill="#000" opacity={0.08} />
      {/* জানালা – বাইরের সন্ধ্যা, পর্দা */}
      <g>
        <rect x={290} y={246} width={300} height={380} fill={mat(L, "#8a6a44").mid} />
        <OutsideView x={304} y={260} w={272} h={352} />
        <path d="M 440,260 V 612 M 304,436 H 576" stroke="#3a3a3a" strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${326 + i * 52},260 V 612`} stroke="#444" strokeWidth={0} />)}
        <path d="M 270,238 H 610 L 590,630 H 290 Z" fill="none" />
        <path d="M 258,236 q 20,6 40,0 v 430 q -20,10 -40,0 Z" fill={mat(L, "#c0576a").mid} opacity={0.95} />
        <path d="M 582,236 q 20,6 40,0 v 430 q -20,10 -40,0 Z" fill={mat(L, "#c0576a").shade} opacity={0.95} />
        <rect x={250} y={226} width={380} height={10} fill="#6a4a2a" />
        <rect x={282} y={626} width={316} height={14} fill={mat(L, "#d8cdb2").lit} />
        <path d="M 300,250 L 470,250 L 400,616 L 300,616 Z" fill="#fff" opacity={0.06} />
      </g>
      {/* দেয়ালের সাজ: আয়াতুল কুরসি, ছবি, ক্যালেন্ডার, ঘড়ি */}
      <g transform="translate(700,140)"><rect width={300} height={170} fill="#3a2f26" /><rect x={10} y={10} width={280} height={150} fill="#0f4f3a" /><text x={150} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={42} fill="#e8c25a">بسم الله</text><rect x={22} y={22} width={256} height={126} fill="none" stroke="#e8c25a" strokeWidth={2} /></g>
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${1060 + i * 78},${150 + (i % 2) * 22})`}><rect width={62} height={80} fill="#3a2f26" /><rect x={5} y={5} width={52} height={70} fill={["#9fb6c8", "#d9b8a0", "#b8c8a0"][i]} /><circle cx={31} cy={34} r={12} fill="#d9a07a" /><path d="M 10,72 q 21,-30 42,0" fill={["#3b6ea5", "#d9503f", "#4f8a4a"][i]} /></g>)}
      <WallClock x={1340} y={200} r={40} f={f} />
      <Calendar x={140} y={320} rot={-2} />
      <Poster x={1660} y={170} w={90} h={120} kind="mela" seed={1} />
      <CeilingFan x={900} y={0} f={f} len={90} />
      <CeilingFan x={1500} y={0} f={f} len={90} />
      <g transform="translate(900,0)"><rect x={-90} y={64} width={180} height={12} rx={6} fill="#f6f6ee" stroke="#8a8a80" strokeWidth={1.6} /><rect x={-86} y={68} width={172} height={5} fill={L.lamp > 0.1 || L.night ? "#fffbe0" : "#f0f0e0"} /></g>
      {/* স্প্লিট এসি */}
      <g transform="translate(820,300)"><rect width={230} height={62} rx={14} fill={mat(L, "#f4f6f4").mid} stroke="#a8aca8" strokeWidth={2} /><rect x={12} y={44} width={206} height={8} rx={4} fill="#c8ccc8" /><circle cx={204} cy={20} r={3} fill="#4fc86a" /></g>
      {/* রান্নাঘরের দরজা – ভেতরে আলো, গ্যাসের চুলা, ধোঁয়া */}
      <g>
        <rect x={1296} y={372} width={170} height={428} fill="#201c18" />
        <rect x={1306} y={382} width={150} height={410} fill={L.night ? "#d8c89a" : "#e8dcba"} />
        <rect x={1306} y={640} width={150} height={150} fill="#b8a880" /><rect x={1306} y={640} width={150} height={14} fill="#9a8a62" />
        <rect x={1330} y={600} width={100} height={42} rx={4} fill="#3a3a3e" /><circle cx={1360} cy={606} r={10} fill="#222" /><circle cx={1400} cy={606} r={10} fill="#222" />
        <path d="M 1340,600 q 10,-44 50,-44 q 30,0 30,44 Z" fill="#c8cdd0" stroke="#5a5e60" strokeWidth={2} />
        <Smoke x={1380} y={540} f={f} n={3} s={0.3} color="#fff" rise={100} />
        <rect x={1296} y={372} width={170} height={428} fill="none" stroke={mat(L, "#8a6a44").edge} strokeWidth={12} />
        <rect x={1296} y={362} width={170} height={14} fill={mat(L, "#8a6a44").mid} />
      </g>
      {/* মেঝে: টাইল, গালিচা */}
      <Ground y={800} h={460} kind="floor" color="#e7e0cf" seed={13} />
      <rect x={-700} y={800} width={3400} height={10} fill="#000" opacity={0.18} />
      <path d="M 560,892 L 1360,892 L 1420,1010 L 500,1010 Z" fill={mat(L, "#9a3f3a").mid} />
      <path d="M 560,892 L 1360,892 L 1420,1010 L 500,1010 Z" fill={pat(L, "plaster")} />
      <path d="M 590,906 L 1330,906 L 1380,996 L 540,996 Z" fill="none" stroke="#e8c25a" strokeWidth={3} opacity={0.8} />
      <path d="M 640,920 h 640 M 620,940 h 680 M 600,960 h 720" stroke="#e8c25a" strokeWidth={1.6} opacity={0.4} />
      {/* অন্ধকার/সন্ধ্যার আলো-ছায়া: জানালার আলো মেঝেতে */}
      <path d="M 304,626 L 590,626 L 800,980 L 380,980 Z" fill={L.sun} opacity={L.night ? 0.0 : 0.1} />
      <Contact x={0} y={0} w={0} />
    </Shell>
  );
};

const SofaArt: React.FC = () => {
  const L = useLight();
  const m = mat(L, "#9a4f45");
  const cushion = ["#e3a83b", "#3f7a8a", "#d9a0a0"];
  return (
    <g>
      <CastShadow x={960} y={884} w={640} h={130} soft={0.7} />
      {/* পেছন ও পাশের হাতল */}
      <rect x={650} y={600} width={620} height={200} rx={34} fill={m.shade} stroke={m.edge} strokeWidth={2.4} />
      <rect x={650} y={600} width={620} height={90} rx={34} fill={m.mid} />
      {[0, 1, 2].map((i) => <rect key={i} x={676 + i * 198} y={612} width={188} height={150} rx={26} fill={m.lit} stroke={m.edge} strokeWidth={2} />)}
      {[0, 1, 2].map((i) => <path key={i} d={`M ${700 + i * 198},640 q 70,16 140,0`} stroke={m.deep} strokeWidth={2} fill="none" opacity={0.5} />)}
      <rect x={640} y={700} width={64} height={174} rx={26} fill={m.mid} stroke={m.edge} strokeWidth={2.4} />
      <rect x={1216} y={700} width={64} height={174} rx={26} fill={m.shade} stroke={m.edge} strokeWidth={2.4} />
      {/* আসনের গদি */}
      {[0, 1, 2].map((i) => <rect key={i} x={702 + i * 172} y={768} width={166} height={52} rx={14} fill={m.top} stroke={m.edge} strokeWidth={2} />)}
      <rect x={650} y={812} width={620} height={66} rx={10} fill={m.mid} stroke={m.edge} strokeWidth={2.4} />
      <rect x={650} y={812} width={620} height={66} rx={10} fill={pat(L, "plaster")} />
      <rect x={650} y={858} width={620} height={20} fill="#000" opacity={0.2} />
      {[672, 1250].map((px) => <rect key={px} x={px} y={874} width={18} height={14} fill="#3a2a22" />)}
      {/* কুশন */}
      {cushion.map((c, i) => <g key={i} transform={`translate(${728 + i * 224},690) rotate(${(i - 1) * 8})`}><rect width={74} height={74} rx={14} fill={mat(L, c).mid} stroke={mat(L, c).edge} strokeWidth={2} /><path d="M 12,12 l 50,50 M 62,12 l -50,50" stroke="#fff" strokeOpacity={0.4} strokeWidth={3} /></g>)}
      <Contact x={960} y={884} w={660} o={0.3} />
    </g>
  );
};

const TableArt: React.FC = () => {
  const L = useLight();
  const wd = mat(L, "#6f4a2e");
  return (
    <g>
      <CastShadow x={960} y={988} w={320} h={80} soft={0.6} />
      <rect x={808} y={940} width={14} height={46} fill={wd.shade} />
      <rect x={1098} y={940} width={14} height={46} fill={wd.mid} />
      <path d="M 800,928 L 1120,928 L 1100,958 L 820,958 Z" fill={mix(L.sky[1], "#aee0e8", 0.5)} fillOpacity={0.55} stroke="#6a8a90" strokeWidth={2.4} />
      <rect x={812} y={958} width={296} height={12} fill={wd.mid} stroke={wd.edge} strokeWidth={1.6} />
      {/* চায়ের সেট ও ফল */}
      <g transform="translate(900,930)"><path d="M -30,0 q 0,-34 30,-34 q 30,0 30,34 Z" fill="#f2ece0" stroke="#8a7a6a" strokeWidth={1.8} /><path d="M 30,-14 q 16,0 16,14" stroke="#8a7a6a" strokeWidth={4} fill="none" /><path d="M -10,-34 l 8,-12 h 4 l 8,12" fill="#d8ccb8" /></g>
      {[1000, 1040].map((px, i) => <g key={px} transform={`translate(${px},930)`}><path d="M -16,0 L 16,0 L 14,-20 L -14,-20 Z" fill="#f2ece0" stroke="#8a7a6a" strokeWidth={1.8} /><ellipse cy={-20} rx={14} ry={4} fill="#c88a3a" /></g>)}
      <g transform="translate(1076,930)">{[0, 1, 2].map((i) => <circle key={i} cx={i * 12 - 12} cy={-8 + (i % 2) * -8} r={11} fill={["#e8a43a", "#d9503f", "#9ac74a"][i]} stroke="#6a4a2a" strokeWidth={1.4} />)}</g>
    </g>
  );
};

const TVUnit: React.FC<{ f: number }> = ({ f }) => {
  const L = useLight();
  const wd = mat(L, "#5a3d2a");
  return (
    <g>
      <CastShadow x={1710} y={834} w={340} h={300} soft={0.6} />
      <rect x={1540} y={640} width={340} height={192} fill={wd.mid} stroke={wd.edge} strokeWidth={2.4} />
      <rect x={1540} y={640} width={340} height={192} fill={pat(L, "plank")} opacity={0.6} />
      <rect x={1556} y={706} width={150} height={112} fill={wd.shade} /><rect x={1722} y={706} width={142} height={112} fill={wd.shade} />
      <rect x={1556} y={706} width={150} height={112} fill="none" stroke={wd.edge} strokeWidth={2} /><rect x={1722} y={706} width={142} height={112} fill="none" stroke={wd.edge} strokeWidth={2} />
      <rect x={1620} y={756} width={22} height={5} fill="#d8b24a" /><rect x={1790} y={756} width={22} height={5} fill="#d8b24a" />
      {/* কেবল বক্স */}
      <rect x={1560} y={652} width={90} height={18} rx={3} fill="#2a2d32" stroke="#111" strokeWidth={1.4} /><circle cx={1636} cy={661} r={3} fill="#4fc86a" />
      {/* টিভি */}
      <g transform="translate(1596,500)">
        <rect x={-10} y={-10} width={250} height={150} rx={6} fill="#14161a" stroke="#000" strokeWidth={3} />
        <TvScreen f={f} />
        <path d="M 0,0 L 120,130 L 60,130 L 0,60 Z" fill="#fff" opacity={0.06} />
        <rect x={100} y={140} width={30} height={12} fill="#14161a" /><rect x={70} y={150} width={90} height={8} rx={3} fill="#2a2d32" />
      </g>
      {/* শোপিস */}
      <g transform="translate(1850,640)"><path d="M -16,0 v -34 q 16,-20 32,0 v 34 Z" fill="#c9783a" stroke="#6a3a1a" strokeWidth={1.6} /><circle cy={-40} r={5} fill="#e8c25a" /></g>
    </g>
  );
};

const layers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  const L = ctx.doorOpen;
  return [
    { key: "tvunit", y: 832, node: <TVUnit f={f} /> },
    { key: "sofa", y: 868, node: <SofaArt /> },
    { key: "table", y: 986, node: <TableArt /> },
    { key: "almirah", y: 806, node: <Almirah x={20} y={806} w={180} h={420} color="#7a5a3a" /> },
    { key: "door", y: 808, node: <Door x={72} y={800} w={176} h={498} color="#8a6a4a" open={L * 0.88} lock seed={1} /> },
    { key: "pot", y: 800, node: <ClayPot x={1500} y={804} s={0.9} kind="matka" /> },
    { key: "plant", y: 1010, node: <g transform="translate(1480,1012)"><path d="M -30,0 L 30,0 L 24,-60 L -24,-60 Z" fill="#b2694a" stroke="#6a3a22" strokeWidth={2} />{[-40, -14, 12, 36].map((a, i) => <path key={i} transform={`translate(0,-60) rotate(${a + Math.sin(f / 40 + i) * 2})`} d="M 0,0 Q -40,-70 -4,-150 Q 40,-70 0,0 Z" fill={i % 2 ? "#4f9a4a" : "#3b8a46"} stroke="#255a2a" strokeWidth={2} />)}</g> },
  ];
};

const Glows: SceneDef["Glow"] = ({ ctx }) => {
  const b = 1 - ctx.blackout;
  return (
    <g opacity={b}>
      <Glow x={1710} y={570} r={340} o={0.35} f={ctx.f} flicker={0.2} />
      <Glow x={900} y={120} r={420} o={0.4} f={ctx.f} />
      <Glow x={1500} y={110} r={320} o={0.3} f={ctx.f} />
    </g>
  );
};

export const flat: SceneDef = {
  id: "flat",
  name: "ঢাকার ফ্ল্যাট",
  en: "Dhaka flat · living room",
  blurb: "ডাডো-রঙের দেয়াল, টাইলের মেঝে, তিন-সিটের সোফা, ক্রিকেট চলা টিভি, গালিচা, সিলিং ফ্যান, এসি, রান্নাঘরের দরজা, জানালায় সন্ধ্যার ঢাকা",
  time: "সন্ধ্যা",
  floor: FLOOR,
  interior: true,
  defaultEnv: { tod: "dusk" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "sofa-L", kind: "sit", pose: "sofa", x: 800, y: 880, seatH: 90, face: 1, why: "সোফার বাঁ-পাশে বসে টিভি দেখছে", roles: ["family", "customer", "elder", "father", "kid"] },
    { id: "sofa-M", kind: "sit", pose: "sofa", x: 960, y: 880, seatH: 90, face: 1, why: "সোফার মাঝখানে বসে আছে", roles: ["family", "customer", "elder", "father", "kid"] },
    { id: "sofa-R", kind: "sit", pose: "sofa", x: 1120, y: 880, seatH: 90, face: -1, why: "সোফার ডান-পাশে বসে আছে", roles: ["family", "customer", "elder", "father", "kid"] },
    { id: "kitchen-door", kind: "stand", x: 1380, y: 830, face: -1, why: "রান্নাঘর থেকে বেরিয়েছে, হাতে কাজ", roles: ["mother", "family", "female"] },
    { id: "by-tv", kind: "stand", x: 1560, y: 965, face: -1, why: "টিভির পাশে দাঁড়িয়ে খেলা দেখছে", roles: ["family", "kid", "customer", "father"] },
    { id: "mid", kind: "stand", x: 600, y: 975, face: 1, why: "ঘরের মাঝখানে, সবার মুখোমুখি", roles: ["*"] },
  ],
  blocked: [
    { x: 650, y: 670, w: 620, h: 212 },
    { x: 800, y: 922, w: 320, h: 64 },
    { x: 1540, y: 500, w: 340, h: 332 },
  ],
  points: { tv: { x: 1710, y: 590 }, door: { x: 160, y: 480 }, window: { x: 440, y: 360 }, kitchen: { x: 1340, y: 610 }, clock: { x: 1340, y: 200 }, table: { x: 960, y: 930 } },
  entrances: { door: { x: 170, y: 810 } },
  Back,
  layers,
  Glow: Glows,
  Overlay: legacyFlat.Overlay,
  grade: { warm: "rgba(255,226,170,0.08)", dark: 0.18 },
};
