import type { SceneDef } from "../types";
import { CastShadow, Contact, mat, pat, useLight } from "../bd/light";
import { Glow, Puddle } from "../bd/fx";
import { Door, Wall, Window } from "../bd/buildings";
import { ClayPot, Poster, WallWriting, WireSpan, WireTangle } from "../bd/props";
import { FLOOR, Ground, Shell } from "../bd/world";
import { Cat } from "../furniture";
import { CowX, DogX, CatX, GoatX, HenX, HenBrood, DuckFlock, Shalik, DoyelX, Sparrow, CrowX, Flock, FlyingBird, Pigeon, Parrot } from "../bd/fauna";

const Back: SceneDef["Back"] = ({ ctx }) => {
  const f = ctx.f;
  const L = useLight();
  const palette = ["#d8b9a0", "#c9d1c2", "#e0cfa0"];
  return (
    <Shell>
      {/* গলির দুই পাশের পাকা দেয়াল, পেছনে তিনতলা বাড়ি */}
      {[0, 1, 2].map((i) => <Wall key={i} x={-100 + i * 740} y={880} w={740} h={880} kind="plaster" color={palette[i]} seed={40 + i} peel={i === 1} />)}
      {[0, 1, 2].map((i) => <rect key={i} x={-100 + i * 740 + 736} y={0} width={8} height={880} fill="#000" opacity={0.18} />)}
      {/* জানালা, গ্রিল, এসি, ঝুলন্ত কাপড় */}
      {[0, 1, 2].map((fl) => [200, 640, 1500, 1780].map((x, i) => <Window key={fl + "-" + i} x={x} y={90 + fl * 220} w={110} h={140} kind={(i + fl) % 2 ? "bars" : "glass"} light={(i + fl) % 3 === 0} curtain={(i + fl) % 2 ? "#c0576a" : undefined} />))}
      <g transform="translate(1520,300)"><rect width={64} height={48} fill="#eceeea" stroke="#8a8e8c" strokeWidth={2} /><circle cx={32} cy={24} r={16} fill="none" stroke="#8a8e8c" strokeWidth={2} /><path d={`M 32,24 l ${Math.cos(f)} 12`} stroke="#8a8e8c" strokeWidth={2} /><path d="M 20,48 v 14" stroke="#4a86c8" strokeWidth={3} opacity={0.5} /></g>
      <g>
        <path d="M 120,250 Q 520,330 920,250" stroke="#333" strokeWidth={3} fill="none" />
        {[0.15, 0.4, 0.62, 0.85].map((u, i) => <path key={i} d={`M ${120 + u * 800},${272 + Math.sin(u * 3) * 10} l 6,64 l 44,-4 l -10,-62 z`} fill={["#d9503f", "#e3a83b", "#3b6ea5", "#f0ede0"][i]} opacity={0.95} transform={`rotate(${Math.sin(f / 18 + i) * 3} ${120 + u * 800} 270)`} />)}
      </g>
      {/* প্রবেশদরজা (point: door 1175,700) */}
      <rect x={1060} y={540} width={230} height={348} fill={mat(L, "#8a6a44").shade} />
      <Door x={1100} y={880} w={150} h={330} color="#6b4a44" lock seed={3} />
      <rect x={1080} y={540} width={190} height={30} fill={mat(L, "#d8cdb2").mid} />
      <WallWriting x={1086} y={532} text="বাড়ি নং ১৪/এ" size={26} color="#26437a" />
      <Poster x={760} y={660} w={60} h={84} kind="ad" seed={2} rot={-2} />
      <Poster x={830} y={690} w={56} h={78} kind="torn" seed={3} rot={3} />
      <WallWriting x={380} y={640} text="এখানে ময়লা ফেলিবেন না" size={28} color="#8a1f1f" rot={-1} />
      {/* ফুলের টব, ঝোলানো গাছ, নর্দমা */}
      {[330, 1380, 1720].map((x, i) => <g key={x}><ClayPot x={x} y={886} s={0.7} kind="hari" /><g transform={`translate(${x},${800})`}>{[-30, -8, 16, 34].map((a, k) => <path key={k} transform={`rotate(${a + Math.sin(f / 40 + k + i) * 2})`} d="M 0,0 Q -22,-50 -2,-96 Q 24,-50 0,0 Z" fill={k % 2 ? "#4f9a4a" : "#3b8a46"} />)}</g></g>)}
      <Ground y={880} h={420} kind="brick" color="#b6a58c" seed={7} f={f} />
      <rect x={-700} y={876} width={3400} height={8} fill="#000" opacity={0.2} />
      <rect x={-700} y={1000} width={3400} height={34} fill="#6f6a60" opacity={0.85} />
      <rect x={-700} y={1004} width={3400} height={12} fill="#2a2a28" opacity={0.6} />
      <Puddle x={700} y={950} w={220} f={f} seed={4} />
      <Puddle x={1700} y={980} w={160} f={f} seed={6} />
      <WireSpan x1={-60} y1={40} x2={1000} y2={20} sag={50} n={5} f={f} />
      <WireSpan x1={1000} y1={20} x2={2000} y2={50} sag={50} n={5} f={f} />
      <WireTangle x={300} y={160} w={240} n={14} seed={2} />
    </Shell>
  );
};

const layers: SceneDef["layers"] = (ctx) => {
  const f = ctx.f;
  return [
    {
      key: "table",
      y: 884,
      node: (
        <g>
          <CastShadow x={1165} y={884} w={262} h={130} soft={0.7} />
          <TableA />
        </g>
      ),
    },
    { key: "stool", y: 935, node: <StoolA x={1470} y={935} /> },
    { key: "buckets", y: 880, node: <Buckets /> },
    { key: "cat", y: 880, node: <g><CatX x={300} y={880} f={f} color="orange" range={160} ph={1} /><DogX x={1500} y={960} f={f} breed="red" range={240} ph={2} /></g> },
  ];
};

const TableA: React.FC = () => {
  const L = useLight();
  const m = mat(L, "#a97f50");
  return (
    <g>
      <rect x={1040} y={796} width={250} height={20} rx={5} fill={m.top} stroke={m.edge} strokeWidth={2} />
      <rect x={1040} y={796} width={250} height={20} rx={5} fill={pat(L, "plank")} opacity={0.8} />
      <rect x={1040} y={812} width={250} height={8} fill="#000" opacity={0.3} />
      <rect x={1060} y={816} width={16} height={68} fill={m.shade} stroke={m.edge} strokeWidth={1.6} />
      <rect x={1252} y={816} width={16} height={68} fill={m.mid} stroke={m.edge} strokeWidth={1.6} />
      <rect x={1070} y={850} width={190} height={8} fill={m.shade} />
      <Contact x={1165} y={884} w={270} o={0.3} />
    </g>
  );
};
const StoolA: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const L = useLight();
  const m = mat(L, "#a4713f");
  return (
    <g>
      <CastShadow x={x} y={y} w={70} h={80} soft={0.7} />
      <rect x={x - 38} y={y - 70} width={76} height={14} rx={5} fill={m.top} stroke={m.edge} strokeWidth={2} />
      <rect x={x - 28} y={y - 56} width={10} height={56} fill={m.shade} /><rect x={x + 18} y={y - 56} width={10} height={56} fill={m.mid} />
      <path d={`M ${x - 24},${y - 26} L ${x + 24},${y - 20}`} stroke={m.deep} strokeWidth={4} />
    </g>
  );
};
const Buckets: React.FC = () => {
  const L = useLight();
  return (
    <g>
      <path d="M 540,820 L 600,820 L 592,878 L 548,878 Z" fill={mat(L, "#4a78b8").mid} stroke={mat(L, "#4a78b8").edge} strokeWidth={2.4} />
      <ellipse cx={570} cy={820} rx={30} ry={6} fill="#2a3a5a" /><ellipse cx={570} cy={822} rx={26} ry={4.6} fill="#7fb4cf" />
      <path d="M 610,832 L 662,832 L 656,878 L 616,878 Z" fill={mat(L, "#d9503f").mid} stroke={mat(L, "#d9503f").edge} strokeWidth={2.4} />
      <ellipse cx={636} cy={832} rx={26} ry={5} fill="#7a2a20" />
      <path d="M 542,822 q 28,-34 56,0" stroke="#555" strokeWidth={3} fill="none" />
    </g>
  );
};

const Glows: SceneDef["Glow"] = ({ ctx }) => {
  const L = useLight();
  return <g>{L.lamp > 0.3 && <Glow x={1175} y={500} r={300} o={0.6} f={ctx.f} />}</g>;
};

export const lane: SceneDef = {
  id: "lane",
  name: "গলি (QA ল্যাব)",
  en: "Narrow lane",
  blurb: "সরু গলি — দু-পাশে পাকা দেয়াল, নর্দমা, ফুলের টব, মাথার ওপর তার; একটা টেবিল আর মোড়া — পাশ কাটানো, হাতবদল, লেখা, খাওয়া, বসা পরীক্ষার জায়গা",
  time: "বিকেল",
  floor: FLOOR,
  defaultEnv: { tod: "afternoon" },
  bounds: { x0: 0, x1: 1920 },
  spots: [
    { id: "lane-L", kind: "stand", x: 300, y: 940, face: 1, why: "গলির বাঁ-মাথায় দাঁড়িয়ে", roles: ["*"] },
    { id: "lane-R", kind: "stand", x: 1700, y: 944, face: -1, why: "গলির ডান-মাথায় দাঁড়িয়ে", roles: ["*"] },
    { id: "by-table", kind: "stand", x: 1010, y: 944, face: 1, why: "টেবিলের পাশে দাঁড়িয়ে", roles: ["*"] },
    { id: "table-far", kind: "stand", x: 1330, y: 944, face: -1, why: "টেবিলের অন্য পাশে দাঁড়িয়ে", roles: ["*"] },
    { id: "stool", kind: "sit", x: 1470, y: 935, seatH: 70, face: -1, why: "মোড়ায় বসে বিশ্রাম নিচ্ছে", roles: ["*"] },
  ],
  blocked: [
    { x: 1034, y: 836, w: 262, h: 46 },
    { x: 534, y: 818, w: 134, h: 64 },
  ],
  points: { table: { x: 1160, y: 796 }, "table-L": { x: 1090, y: 796 }, "table-R": { x: 1240, y: 796 }, door: { x: 1175, y: 700 }, sky: { x: 960, y: 120 } },
  entrances: { left: { x: -120, y: 944 }, right: { x: 2040, y: 944 } },
  Back,
  layers,
  Glow: Glows,
  grade: { warm: "rgba(255,236,190,0.05)", dark: 0.1 },
};
