import React from "react";
import type { ActorFrame } from "../perform";
import { handWorldOf } from "../perform";
import { headCenterY } from "../skeleton";
import { CLIPS } from "./kit";
import type { Timeline } from "../timeline";
import { rigItems } from "./rigs";
import { siteItems } from "./sites";

const INK = "#2b1d33";
type P = { u: number; f: number; z?: string; s: number };
const Bar: React.FC<{ x1: number; y1: number; x2: number; y2: number; c?: string; w?: number }> = ({ x1, y1, x2, y2, c = "#9a6a3a", w = 8 }) => (
  <g strokeLinecap="round">
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={w + 5} />
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} />
  </g>
);
const sk = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const };
const Rect: React.FC<{ x: number; y: number; w: number; h: number; c: string; r?: number }> = ({ x, y, w, h, c, r = 4 }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={c} {...sk} />;
const Ell: React.FC<{ cx: number; cy: number; rx: number; ry: number; c: string }> = ({ cx, cy, rx, ry, c }) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c} {...sk} />;

// সব টুলের আঁকা: গ্রিপ = (0,0), ওপরের দিকে (−y) তাক করা
export const TOOLS: Record<string, (p: P) => React.ReactNode> = {
  rod: () => <><Bar x1={0} y1={20} x2={14} y2={-150} c="#7a5a2a" w={5} /><path d="M 14,-150 Q 80,-150 96,-60" fill="none" stroke="#d8d4c4" strokeWidth={2} /><circle cx={96} cy={-56} r={5} fill="#d9503f" {...sk} /></>,
  kodal: () => <><Bar x1={0} y1={30} x2={0} y2={-110} /><path d="M -22,-112 L 22,-112 L 14,-150 L -14,-150 Z" fill="#9aa4ae" {...sk} /></>,
  sickle: () => <><Bar x1={0} y1={14} x2={0} y2={-30} c="#7a4a2a" w={9} /><path d="M 0,-30 Q 46,-40 40,-90 Q 30,-60 0,-44 Z" fill="#c9d0d8" {...sk} /></>,
  axe: () => <><Bar x1={0} y1={24} x2={0} y2={-110} /><path d="M -4,-110 L 40,-124 L 34,-80 L -4,-86 Z" fill="#aab2ba" {...sk} /></>,
  broom: () => <><Bar x1={0} y1={30} x2={0} y2={-120} w={6} /><path d="M -20,-120 L 20,-120 L 30,-170 L -30,-170 Z" fill="#c9a24a" {...sk} /></>,
  bat: () => <><Bar x1={0} y1={14} x2={0} y2={-40} c="#d8c8a0" w={8} /><Rect x={-11} y={-120} w={22} h={80} c="#e8d4a0" r={8} /></>,
  ball: ({ s }) => <g transform={`scale(${s})`}><circle r={15} fill="#f6f1e6" {...sk} /><path d="M -12,-8 Q 0,0 -12,8 M 12,-8 Q 0,0 12,8" fill="none" stroke={INK} strokeWidth={3} /></g>,
  oar: () => <><Bar x1={0} y1={30} x2={0} y2={-150} w={6} /><path d="M -14,-150 L 14,-150 L 10,-210 L -10,-210 Z" fill="#c9a24a" {...sk} /></>,
  pole: () => <Bar x1={0} y1={60} x2={0} y2={-200} c="#b79a5a" w={7} />,
  phone: () => <Rect x={-9} y={-30} w={18} h={32} c="#223" r={4} />,
  book: () => <><Rect x={-34} y={-24} w={68} h={46} c="#c9573b" /><path d="M 0,-24 L 0,22" stroke={INK} strokeWidth={3} /><path d="M -28,-14 L -6,-14 M 6,-14 L 28,-14 M -28,-4 L -6,-4 M 6,-4 L 28,-4" stroke="#f6f1e6" strokeWidth={3} /></>,
  notebook: () => <><Rect x={-34} y={-12} w={64} h={48} c="#f6f1e6" /><path d="M -26,0 L 22,0 M -26,10 L 22,10 M -26,20 L 12,20" stroke="#6a7aa8" strokeWidth={2} /><Bar x1={30} y1={-6} x2={54} y2={-40} c="#3b6ea5" w={4} /></>,
  remote: () => <Rect x={-8} y={-34} w={16} h={40} c="#333" r={5} />,
  toothbrush: () => <><Bar x1={0} y1={0} x2={0} y2={-44} c="#4aa8d8" w={5} /><Rect x={-5} y={-56} w={10} h={14} c="#fff" r={2} /></>,
  brush: () => <><Bar x1={0} y1={10} x2={0} y2={-60} c="#7a5a2a" w={6} /><path d="M -9,-60 L 9,-60 L 12,-84 L -12,-84 Z" fill="#d9a03f" {...sk} /></>,
  hammer: () => <><Bar x1={0} y1={20} x2={0} y2={-80} /><Rect x={-26} y={-104} w={52} h={26} c="#8f9aa4" r={4} /></>,
  saw: () => <><Rect x={-6} y={-8} w={12} h={30} c="#7a4a2a" /><path d="M 0,-4 L 0,-120 L 26,-100 L 26,-4 Z" fill="#c9d0d8" {...sk} transform="rotate(0)" /></>,
  fan: () => <><Bar x1={0} y1={14} x2={0} y2={-20} c="#8a5a2c" w={5} /><Ell cx={0} cy={-46} rx={30} ry={30} c="#e3c27a" /><path d="M -22,-46 L 22,-46 M 0,-72 L 0,-20" stroke={INK} strokeWidth={2} /></>,
  bell: ({ u }) => <g transform={`rotate(${Math.sin(u * 60) * 14} 0 -30)`}><Bar x1={0} y1={0} x2={0} y2={-30} c="#c9a24a" w={5} /><path d="M -18,-30 Q -18,-70 0,-70 Q 18,-70 18,-30 Z" fill="#e3b83b" {...sk} /></g>,
  shankh: () => <path d="M -26,0 Q -34,-40 0,-54 Q 36,-50 30,-10 Q 14,10 -26,0 Z" fill="#f6efe2" {...sk} />,
  dhunuchi: ({ f }) => <><Rect x={-20} y={-14} w={40} h={20} c="#b5663a" /><path d={`M -10,-16 Q ${Math.sin(f / 3) * 6},-44 0,-60`} stroke="#999" strokeWidth={5} fill="none" opacity={0.7} /><circle cx={0} cy={-16} r={5} fill="#ff8a2a" /></>,
  tasbih: ({ f }) => <>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={Math.sin(i * 0.5) * 6} cy={i * 8 + Math.sin(f / 5) * 1.5} r={4.4} fill="#7a4a2a" {...sk} strokeWidth={2} />)}</>,
  lathi: () => <Bar x1={0} y1={44} x2={0} y2={-170} c="#8a5a2c" w={7} />,
  basket: () => <><path d="M -40,0 Q -44,-26 -30,-36 L 30,-36 Q 44,-26 40,0 Z" fill="#d1a85a" {...sk} /><path d="M -34,-12 L 34,-12 M -30,-24 L 30,-24" stroke="#8a6a2a" strokeWidth={2.5} /><path d="M -34,-36 Q 0,-70 34,-36" fill="#e9c27a" stroke={INK} strokeWidth={3} /></>,
  bank: () => <><Bar x1={-110} y1={-4} x2={110} y2={-4} c="#b79a5a" w={7} /><Ell cx={-100} cy={52} rx={30} ry={20} c="#d1a85a" /><Ell cx={100} cy={52} rx={30} ry={20} c="#d1a85a" /><path d="M -100,-4 L -100,36 M 100,-4 L 100,36" stroke={INK} strokeWidth={2} /></>,
  bucket: () => <><path d="M -24,0 L 24,0 L 18,-40 L -18,-40 Z" fill="#9aa4ae" {...sk} /><path d="M -18,-40 Q 0,-64 18,-40" fill="none" stroke={INK} strokeWidth={3} /></>,
  rope: () => <path d="M -50,20 Q -20,-10 0,0 T 60,-20" fill="none" stroke="#c9a86a" strokeWidth={6} strokeLinecap="round" />,
  ropev: () => <Bar x1={0} y1={0} x2={0} y2={-480} c="#c9a86a" w={7} />,
  mic: () => <><Bar x1={0} y1={10} x2={0} y2={-24} c="#333" w={7} /><circle cx={0} cy={-34} r={11} fill="#8f9aa4" {...sk} /></>,
  camera: () => <><Rect x={-26} y={-20} w={52} h={34} c="#2d2d33" /><circle cx={0} cy={-3} r={11} fill="#8ad" {...sk} /></>,
  flute: () => <><Bar x1={0} y1={30} x2={0} y2={-70} c="#d9b25a" w={7} />{[-30, -14, 2].map((y) => <circle key={y} cx={0} cy={y} r={2.5} fill={INK} />)}</>,
  ektara: ({ f }) => <><Bar x1={0} y1={-30} x2={0} y2={-130} c="#7a4a2a" w={5} /><Ell cx={0} cy={0} rx={22} ry={28} c="#d98a3a" /><path d={`M 0,-30 L 0,-6`} stroke="#fff" strokeWidth={1.6 + Math.sin(f) * 0.3} /></>,
  dhol: ({ u }) => <g transform="translate(0,-86)"><path d="M -44,0 Q -52,-30 -30,-44 L 30,-44 Q 52,-30 44,0 Z" fill="#b5663a" {...sk} /><Ell cx={0} cy={-44} rx={30} ry={8} c={u > 0 ? "#f1e2b8" : "#f1e2b8"} /><Ell cx={0} cy={0} rx={44} ry={9} c="#f1e2b8" /></g>,
  tabla: () => <g transform="translate(0,-26)"><Ell cx={-20} cy={0} rx={22} ry={14} c="#b5663a" /><Ell cx={30} cy={-4} rx={18} ry={22} c="#8a5a2c" /><Ell cx={30} cy={-24} rx={15} ry={6} c="#222" /></g>,
  steering: () => <g transform="translate(0,0)"><circle r={34} fill="none" stroke={INK} strokeWidth={13} /><circle r={34} fill="none" stroke="#444" strokeWidth={8} /><path d="M -34,0 L 34,0 M 0,0 L 0,34" stroke="#444" strokeWidth={7} /></g>,
  yoke: () => <><Bar x1={0} y1={60} x2={0} y2={0} c="#555" w={10} /><path d="M -40,-18 Q 0,-30 40,-18" fill="none" stroke={INK} strokeWidth={13} /><path d="M -40,-18 Q 0,-30 40,-18" fill="none" stroke="#444" strokeWidth={8} /></>,
  handlebar: () => <><Bar x1={-34} y1={-4} x2={34} y2={-4} c="#444" w={7} /><Bar x1={0} y1={-4} x2={0} y2={60} c="#c9573b" w={9} /></>,
  umbrella: () => <><Bar x1={0} y1={50} x2={0} y2={-70} c="#5a4a3a" w={5} /><path d="M -90,-70 Q 0,-170 90,-70 Q 60,-84 30,-70 Q 0,-84 -30,-70 Q -60,-84 -90,-70 Z" fill="#c0392b" {...sk} /></>,
  gamchha: ({ f }) => <path d={`M -22,-6 Q ${Math.sin(f / 4) * 4},-30 22,-6 L 18,30 L -18,30 Z`} fill="#d9503f" {...sk} />,
  cloth: () => <path d="M -34,-16 Q 0,-30 34,-16 L 30,22 Q 0,34 -30,22 Z" fill="#6aa5d9" {...sk} />,
  glass: () => <path d="M -11,-34 L 11,-34 L 8,0 L -8,0 Z" fill="#cfe8f5" {...sk} />,
  plate: () => <><Ell cx={0} cy={0} rx={38} ry={10} c="#f4f0e6" /><Ell cx={0} cy={-4} rx={22} ry={6} c="#e8d29a" /></>,
  tray: () => <><Ell cx={0} cy={0} rx={44} ry={9} c="#b0b8c0" /><path d="M -20,-4 L -20,-26 L -8,-26 L -8,-4 M 8,-4 L 8,-26 L 20,-26 L 20,-4" fill="#f6efe2" stroke={INK} strokeWidth={3} /></>,
  kettle: () => <><path d="M -22,0 L 22,0 L 18,-34 L -18,-34 Z" fill="#b0b8c0" {...sk} /><path d="M 22,-26 L 42,-40 L 42,-34" fill="none" stroke={INK} strokeWidth={5} /><path d="M -14,-34 Q 0,-56 14,-34" fill="none" stroke={INK} strokeWidth={4} /></>,
  jug: () => <><path d="M -16,0 L 16,0 L 14,-40 L -14,-40 Z" fill="#6aa5d9" {...sk} /><path d="M 14,-30 Q 30,-30 28,-12" fill="none" stroke={INK} strokeWidth={5} /></>,
  ladle: () => <><Bar x1={0} y1={20} x2={0} y2={-70} c="#9aa4ae" w={5} /><Ell cx={0} cy={-80} rx={14} ry={10} c="#9aa4ae" /></>,
  candle: () => <><Rect x={-6} y={-30} w={12} h={34} c="#f6efe2" r={2} /><path d="M 0,-34 Q 8,-48 0,-60 Q -8,-48 0,-34 Z" fill="#ffb03a" {...sk} strokeWidth={2} /></>,
  cash: () => <>{[0, 1, 2].map((i) => <Rect key={i} x={-26 + i * 4} y={-14 - i * 4} w={50} h={26} c={["#8fbf7f", "#a9d29a", "#c4e2b6"][i]} r={2} />)}</>,
  chalk: () => <Bar x1={0} y1={6} x2={0} y2={-16} c="#f6f6f0" w={7} />,
  knife: () => <><Bar x1={0} y1={14} x2={0} y2={-6} c="#7a4a2a" w={9} /><path d="M -6,-6 L 6,-6 L 8,-70 Q 0,-76 -6,-66 Z" fill="#c9d0d8" {...sk} /></>,
  belna: () => <><Bar x1={-44} y1={0} x2={44} y2={0} c="#d1a85a" w={9} /></>,
  nora: () => <><Bar x1={-30} y1={0} x2={30} y2={0} c="#7a7a80" w={16} /></>,
  scissors: ({ f }) => <g transform={`rotate(${Math.sin(f / 2) * 8})`}><Bar x1={0} y1={0} x2={-8} y2={-50} c="#c9d0d8" w={4} /><Bar x1={0} y1={0} x2={8} y2={-50} c="#c9d0d8" w={4} /><circle cx={-6} cy={14} r={7} fill="none" stroke={INK} strokeWidth={4} /></g>,
  steth: () => <path d="M -20,-40 Q -20,10 0,10 Q 20,10 20,-40" fill="none" stroke="#333" strokeWidth={5} />,
  whistle: () => <><Rect x={-10} y={-8} w={24} h={14} c="#c9d0d8" r={5} /></>,
  baton: () => <Bar x1={0} y1={10} x2={0} y2={-90} c="#f4f0e6" w={4} />,
  laptop: () => <><Rect x={-36} y={-4} w={72} h={10} c="#555" /><path d="M -30,-4 L -24,-48 L 24,-48 L 30,-4 Z" fill="#8ad" {...sk} /></>,
  seedling: () => <><path d="M -6,0 L 0,-30 L 6,0 Z" fill="#5a8f5a" {...sk} strokeWidth={2} /><path d="M 0,-30 Q -14,-44 -22,-36 M 0,-30 Q 14,-44 22,-36" stroke="#5a8f5a" strokeWidth={5} fill="none" /></>,
  paddy: () => <path d="M -34,6 Q -10,-40 0,-50 Q 14,-30 34,6 Z" fill="#d9b84a" {...sk} />,
  kula: () => <path d="M -44,4 Q -50,-30 -20,-26 L 44,-18 Q 50,4 20,10 Z" fill="#d1a85a" {...sk} />,
  langol: () => <><Bar x1={0} y1={20} x2={0} y2={-100} w={6} /><Bar x1={0} y1={20} x2={-70} y2={86} c="#6a4a2a" w={8} /><path d="M -70,86 L -100,100 L -60,100 Z" fill="#8f9aa4" {...sk} /></>,
  net: ({ u }) => <path d={`M -60,-10 Q 0,${-60 + u * 40} 60,-10 L 40,40 L -40,40 Z`} fill="rgba(150,180,160,0.45)" stroke={INK} strokeWidth={3} strokeDasharray="6 4" />,
  bamboo: () => <><Bar x1={-40} y1={0} x2={40} y2={-14} c="#b79a5a" w={7} /><Bar x1={-30} y1={-14} x2={50} y2={4} c="#d1b46a" w={7} /></>,
  bricks: () => <>{[0, 1, 2].map((i) => <Rect key={i} x={-26} y={-i * 18 - 16} w={52} h={16} c="#b5523a" r={2} />)}</>,
  crate: () => <><Rect x={-34} y={-44} w={68} h={50} c="#c9a05a" /><path d="M -34,-26 L 34,-26 M -10,-44 L -10,6" stroke={INK} strokeWidth={3} /></>,
  sack: ({ z }) => (z === "front" ? <g transform="translate(0,-60)"><path d="M -30,60 Q -40,0 -20,-30 L 20,-30 Q 40,0 30,60 Z" fill="#c9a86a" {...sk} /></g> : <g transform="translate(-34,-150)"><path d="M -34,34 Q -44,-30 -20,-50 L 20,-50 Q 46,-30 36,34 Z" fill="#c9a86a" {...sk} /><path d="M -14,-50 L 14,-50" stroke={INK} strokeWidth={5} /></g>),
  barbell: () => <><Bar x1={-90} y1={0} x2={90} y2={0} c="#555" w={7} /><Rect x={-110} y={-30} w={20} h={60} c="#333" /><Rect x={90} y={-30} w={20} h={60} c="#333" /></>,
  dumbbell: () => <><Bar x1={-18} y1={0} x2={18} y2={0} c="#555" w={6} /><Rect x={-28} y={-12} w={12} h={24} c="#333" /><Rect x={16} y={-12} w={12} h={24} c="#333" /></>,
  skiprope: ({ u, f }) => <path d={`M -34,0 Q 0,${Math.sin(f / 3 + u) > 0 ? -150 : 130} 34,0`} fill="none" stroke="#d9503f" strokeWidth={4} />,
  kite: ({ f }) => <g transform={`translate(0,-250) rotate(${Math.sin(f / 9) * 10})`}><path d="M 0,-44 L 30,0 L 0,56 L -30,0 Z" fill="#e3a83b" {...sk} /><path d="M 0,-44 L 0,56 M -30,0 L 30,0" stroke={INK} strokeWidth={2} /><path d="M 0,56 Q 14,90 0,120" stroke="#d9503f" strokeWidth={4} fill="none" /><path d="M 0,56 L 0,250" stroke="#f6f1e6" strokeWidth={1.5} /></g>,
  flag: ({ f }) => <><Bar x1={0} y1={30} x2={0} y2={-130} c="#8a5a2c" w={5} /><path d={`M 3,-128 Q 40,${-136 + Math.sin(f / 4) * 6} 80,-120 Q 44,${-98 + Math.sin(f / 4 + 1) * 6} 3,-96 Z`} fill="#2e7d5b" {...sk} /><circle cx={38} cy={-112} r={12} fill="#c0392b" /></>,
  flowers: () => <>{[-12, 0, 12].map((x, i) => <circle key={i} cx={x} cy={-4 - (i % 2) * 6} r={8} fill={["#e8a0b8", "#f4d03f", "#e67e22"][i]} {...sk} strokeWidth={2.5} />)}</>,
  incense: () => <><Bar x1={0} y1={14} x2={0} y2={-50} c="#b5663a" w={4} /><circle cx={0} cy={-52} r={3} fill="#ff6a2a" /></>,
  rehal: () => <><path d="M -34,20 L 0,-6 L 34,20 M -34,-20 L 0,-40 L 34,-20 L 34,20 L -34,20 Z" fill="#8a5a2c" {...sk} /><Rect x={-26} y={-24} w={52} h={30} c="#f6efe2" /></>,
  aarti: ({ f }) => <><Ell cx={0} cy={0} rx={34} ry={10} c="#d9a03f" />{[-20, -10, 0, 10, 20].map((x) => <path key={x} d={`M ${x},-6 Q ${x + 4 + Math.sin(f / 3 + x) * 2},-24 ${x},-34 Q ${x - 4},-24 ${x},-6 Z`} fill="#ff9a2a" {...sk} strokeWidth={2} />)}</>,
  scale: ({ f }) => <g transform={`rotate(${Math.sin(f / 8) * 5} 0 -60)`}><Bar x1={-50} y1={-60} x2={50} y2={-60} c="#9a6a3a" w={5} /><path d="M -50,-60 L -66,-20 L -34,-20 Z M 50,-60 L 34,-20 L 66,-20 Z" fill="#d1a85a" {...sk} strokeWidth={2.5} /></g>,
  trowel: () => <><Bar x1={0} y1={10} x2={0} y2={-14} c="#7a4a2a" w={7} /><path d="M -14,-14 L 14,-14 L 0,-60 Z" fill="#c9d0d8" {...sk} /></>,
  javelin: () => <Bar x1={0} y1={90} x2={0} y2={-150} c="#b5a06a" w={4} />,
  racket: () => <><Bar x1={0} y1={10} x2={0} y2={-40} c="#555" w={5} /><Ell cx={0} cy={-76} rx={24} ry={32} c="rgba(240,240,230,0.5)" /></>,
  paddle: () => <><Bar x1={0} y1={10} x2={0} y2={-14} c="#7a4a2a" w={7} /><Ell cx={0} cy={-38} rx={22} ry={22} c="#c0392b" /></>,
  cue: () => <Bar x1={0} y1={90} x2={0} y2={-90} c="#d8b878" w={5} />,
  bow: () => <><path d="M 0,-80 Q 44,0 0,80" fill="none" stroke={INK} strokeWidth={9} /><path d="M 0,-80 Q 44,0 0,80" fill="none" stroke="#8a5a2c" strokeWidth={5} /><path d="M 0,-80 L 0,80" stroke="#ddd" strokeWidth={1.5} /></>,
  marble: () => <circle r={8} fill="#6ab0e8" {...sk} strokeWidth={2.5} />,
  wheel: ({ f }) => <g transform="translate(0,-34)"><Ell cx={0} cy={0} rx={44} ry={11} c="#8a6a4a" /><Ell cx={0} cy={-8} rx={22} ry={8} c="#c9835a" /><path d={`M ${Math.cos(f / 3) * 40},${Math.sin(f / 3) * 9} L ${-Math.cos(f / 3) * 40},${-Math.sin(f / 3) * 9}`} stroke={INK} strokeWidth={2} /></g>,
  trunk: () => <g><Rect x={-26} y={-520} w={52} h={560} c="#8a6a4a" r={6} /><path d="M -12,-480 L -12,-380 M 8,-340 L 8,-220 M -8,-180 L -8,-60 M 14,-440 L 14,-420" stroke="#5a3f27" strokeWidth={3} /><path d="M -26,-460 Q -80,-500 -110,-470 M 26,-300 Q 90,-340 110,-300" stroke="#5a8f5a" strokeWidth={14} fill="none" strokeLinecap="round" /></g>,
  peel: () => <path d="M -24,2 Q -8,-14 6,-2 Q 20,-10 26,4 Q 8,10 -24,2 Z" fill="#f4d03f" {...sk} />,
  anvil: ({ u }) => {
    const t = Math.min(1, Math.max(0, (u - 0.25) / 0.17));
    const away = Math.max(0, (u - 0.74) / 0.12);
    const y = -50 - (1 - t * t) * 520 - away * 600;
    return <g transform={`translate(0,${y})`}><path d="M -40,0 L 40,0 L 30,-24 L 54,-30 L 54,-44 L -54,-44 L -54,-30 L -30,-24 Z" fill="#555a62" {...sk} /><text x={0} y={-12} textAnchor="middle" fontSize={16} fontWeight={700} fill="#ddd">১০০০</text></g>;
  },
  kid_on_shoulders: ({ f }) => <g transform={`translate(0,-14) rotate(${Math.sin(f / 9) * 3})`}><Ell cx={0} cy={-8} rx={30} ry={26} c="#e3a83b" /><circle cx={0} cy={-62} r={24} fill="#c68e5f" {...sk} /><path d="M -20,-74 Q 0,-96 20,-74" fill="#1d1520" {...sk} /><circle cx={-8} cy={-60} r={2.6} fill={INK} /><circle cx={8} cy={-60} r={2.6} fill={INK} /><path d="M -6,-50 Q 0,-45 6,-50" fill="none" stroke={INK} strokeWidth={2.5} /><Bar x1={-26} y1={0} x2={-40} y2={30} c="#c68e5f" w={9} /><Bar x1={26} y1={0} x2={40} y2={30} c="#c68e5f" w={9} /><Bar x1={-14} y1={-20} x2={-30} y2={-50} c="#c68e5f" w={8} /><Bar x1={14} y1={-20} x2={30} y2={-50} c="#c68e5f" w={8} /></g>,
  kid_hand: ({ f }) => <g transform={`translate(0,0)`}><Bar x1={0} y1={-80} x2={0} y2={-124} c="#c68e5f" w={9} /><Rect x={-18} y={-70} w={36} h={72} c="#6aa56a" r={10} /><circle cx={0} cy={-100} r={22} fill="#c68e5f" {...sk} /><path d="M -18,-110 Q 0,-132 18,-110" fill="#1d1520" {...sk} /><circle cx={-7} cy={-98} r={2.4} fill={INK} /><circle cx={7} cy={-98} r={2.4} fill={INK} /><Bar x1={-8} y1={2} x2={-10 + Math.sin(f / 5) * 8} y2={52} c="#8a6a4a" w={10} /><Bar x1={8} y1={2} x2={10 - Math.sin(f / 5) * 8} y2={52} c="#8a6a4a" w={10} /></g>,
  baby: () => <><Ell cx={0} cy={0} rx={34} ry={16} c="#f4e8c8" /><circle cx={-24} cy={-4} r={13} fill="#d8a678" {...sk} /><path d="M 4,-8 L 30,-4" stroke="#e8b0c0" strokeWidth={8} strokeLinecap="round" /></>,
  rim: ({ f }) => <g transform="translate(0,-34)"><circle r={34} fill="none" stroke={INK} strokeWidth={8} /><circle r={34} fill="none" stroke="#8f9aa4" strokeWidth={4} /><path d={`M 0,0 L ${Math.cos(f / 2) * 32},${Math.sin(f / 2) * 32} M 0,0 L ${-Math.cos(f / 2) * 32},${-Math.sin(f / 2) * 32}`} stroke="#8f9aa4" strokeWidth={2} /></g>,
  paper: () => <><path d="M -40,-30 L 40,-30 L 44,24 L -44,24 Z" fill="#f4efe0" {...sk} /><path d="M -32,-18 L 32,-18 M -32,-8 L 8,-8 M -32,2 L 32,2 M -32,12 L 8,12" stroke="#777" strokeWidth={2.5} /></>,
  cards: () => <>{[-12, 0, 12].map((x, i) => <Rect key={i} x={x - 10} y={-34 - i * 2} w={20} h={32} c="#fff" r={3} />)}</>,
  teacup: () => <><path d="M -14,-24 L 14,-24 L 10,0 L -10,0 Z" fill="#f6efe2" {...sk} /><Ell cx={0} cy={4} rx={22} ry={5} c="#e8e0d0" /></>,
  fish: () => <path d="M -40,0 Q -10,-26 30,0 Q -10,26 -40,0 M 30,0 L 52,-16 L 52,16 Z" fill="#b8c8d8" {...sk} />,
  tape: () => <path d="M -50,0 Q 0,30 50,0" fill="none" stroke="#e3c24a" strokeWidth={8} />,
  wok: ({ f }) => <g transform={`rotate(${Math.sin(f / 5) * 8})`}><Bar x1={0} y1={0} x2={0} y2={-50} w={7} c="#555" /><path d="M -34,-50 Q 0,-30 34,-50 Z" fill="#444" {...sk} /></g>,
  pool: ({ f, s }) => (
    <g opacity={0.82}>
      <path d={`M -200,-120 ${[...Array(8)].map((_, i) => `Q ${-200 + i * 50 + 25},${-120 + (i % 2 ? -7 : 7) + Math.sin(f / 5 + i) * 3} ${-200 + (i + 1) * 50},-120`).join(" ")} L 200,30 L -200,30 Z`} fill="#58a8d8" stroke="#2a6a9a" strokeWidth={3 / Math.max(0.4, s)} />
      <path d={`M -140,-40 q 20,-8 40,0 t 40,0 t 40,0 t 40,0 t 40,0`} fill="none" stroke="#bfe6f8" strokeWidth={3} />
    </g>
  ),
};

// ═════════ ইফেক্ট ═════════
type Pt = { x: number; y: number };
const ph = (f: number, k: number, sp = 1, len = 60) => ((f * sp + k * len * 0.37) % len) / len;
const FXA: Record<string, (c: { at: Pt; f: number; s: number; n: number; u: number }) => React.ReactNode> = {
  sweat: ({ f }) => <g>{[0, 1].map((k) => { const t = ph(f, k, 1, 50); return <path key={k} transform={`translate(${44 + k * -90},${-20 + t * 60})`} d="M 0,-12 Q 8,0 0,8 Q -8,0 0,-12 Z" fill="#a8e4ff" stroke="#2a7aaa" strokeWidth={2} opacity={1 - t * 0.8} />; })}</g>,
  zzz: ({ f, n }) => <g>{[...Array(n)].map((_, k) => { const t = ph(f, k, 0.8, 90); return <text key={k} x={30 + t * 40 + k * 14} y={-70 - t * 90} fontSize={22 + k * 6} fill="#4a5d8f" stroke="#fff" strokeWidth={1} opacity={1 - t} fontWeight={800}>Z</text>; })}</g>,
  notes: ({ f, n }) => <g>{[...Array(n)].map((_, k) => { const t = ph(f, k, 0.9, 80); return <text key={k} x={-40 + k * 40 + Math.sin(f / 7 + k) * 10} y={-70 - t * 90} fontSize={34} fill="#2b1d33" opacity={1 - t}>{k % 2 ? "♪" : "♫"}</text>; })}</g>,
  stars: ({ f, n }) => <g>{[...Array(Math.max(3, n))].map((_, k) => { const a = f / 9 + (k / Math.max(3, n)) * Math.PI * 2; return <path key={k} transform={`translate(${Math.cos(a) * 52},${-72 + Math.sin(a) * 14}) scale(0.7)`} d="M 0,-14 L 4,-4 L 14,0 L 4,4 L 0,14 L -4,4 L -14,0 L -4,-4 Z" fill="#ffd84a" stroke="#a8841a" strokeWidth={2} />; })}</g>,
  dust: ({ f }) => <g>{[0, 1, 2, 3].map((k) => { const t = ph(f, k, 1.2, 40); return <circle key={k} cx={-50 + k * 34 - t * 14} cy={-6 - t * 22} r={8 + t * 12} fill="#d9c9a8" opacity={0.7 * (1 - t)} />; })}</g>,
  splash: ({ f }) => <g>{[0, 1, 2, 3, 4].map((k) => { const t = ph(f, k, 1.5, 30); return <circle key={k} cx={(k - 2) * 22} cy={-t * 40 + t * t * 40} r={4} fill="#8ad0f0" stroke="#2a7aaa" strokeWidth={1.5} opacity={1 - t} />; })}</g>,
  heart: ({ f, n }) => <g>{[...Array(n)].map((_, k) => { const t = ph(f, k, 0.9, 90); return <path key={k} transform={`translate(${-30 + k * 34 + Math.sin(f / 8 + k) * 8},${-80 - t * 80}) scale(${0.9 - t * 0.3})`} d="M 0,6 C -16,-8 -8,-20 0,-10 C 8,-20 16,-8 0,6 Z" fill="#e8527a" stroke="#a02a4a" strokeWidth={2} opacity={1 - t} />; })}</g>,
  sparkle: ({ f }) => <g>{[0, 1, 2].map((k) => { const t = ph(f, k, 1.3, 36); return <path key={k} transform={`translate(${(k - 1) * 40},${-60 - k * 12}) scale(${Math.sin(t * Math.PI) * 0.8})`} d="M 0,-14 L 3,-3 L 14,0 L 3,3 L 0,14 L -3,3 L -14,0 L -3,-3 Z" fill="#fff6a0" stroke="#d9a02a" strokeWidth={2} />; })}</g>,
  speed: ({ f }) => <g stroke="#2b1d33" strokeWidth={3} opacity={0.6} strokeLinecap="round">{[0, 1, 2, 3].map((k) => { const t = ph(f, k, 2, 20); return <line key={k} x1={-70 - t * 40} y1={-120 + k * 34} x2={-130 - t * 40} y2={-120 + k * 34} />; })}</g>,
  steam: ({ f }) => <g fill="none" stroke="#e8eef2" strokeWidth={6} strokeLinecap="round" opacity={0.8}>{[0, 1, 2].map((k) => { const t = ph(f, k, 1, 50); return <path key={k} d={`M ${-14 + k * 14},${-t * 60} q 8,-14 0,-28 q -8,-14 0,-28`} opacity={1 - t} />; })}</g>,
  anger: ({ f }) => { const k = 1 + Math.sin(f / 3) * 0.14; return <g transform={`translate(78,-96) scale(${k})`} stroke="#d9302a" strokeWidth={6} fill="none" strokeLinecap="round"><path d="M -14,-14 q 8,2 8,10 M 14,-14 q -8,2 -8,10 M -14,14 q 8,-2 8,-10 M 14,14 q -8,-2 -8,-10" /></g>; },
  bubbles: ({ f }) => <g>{[0, 1, 2, 3].map((k) => { const t = ph(f, k, 0.9, 40); return <circle key={k} cx={30 + k * 10 + Math.sin(f / 5 + k) * 4} cy={-20 - t * 50} r={6 + k} fill="rgba(255,255,255,0.8)" stroke="#6aa8c8" strokeWidth={2} opacity={1 - t} />; })}</g>,
  question: ({ f }) => <text x={30} y={-110 + Math.sin(f / 6) * 4} fontSize={64} fontWeight={800} fill="#2b1d33" stroke="#fff" strokeWidth={3} paintOrder="stroke" transform={`rotate(${Math.sin(f / 9) * 8} 30 -110)`}>?</text>,
  exclaim: ({ u }) => <text x={30} y={-110} fontSize={64} fontWeight={900} fill="#d9302a" stroke="#fff" strokeWidth={3} paintOrder="stroke" transform={`scale(${0.7 + Math.min(1, u * 8) * 0.3})`}>!</text>,
  tears: ({ f }) => <g>{[-1, 1].map((sd) => { const t = ph(f, sd + 2, 1.4, 50); return <path key={sd} transform={`translate(${sd * 42},${-2 + t * 90})`} d="M 0,-10 Q 8,2 0,8 Q -8,2 0,-10 Z" fill="#7ec8f0" stroke="#2a6a9a" strokeWidth={2} opacity={1 - t * 0.8} />; })}</g>,
  smoke: ({ f }) => <g>{[0, 1, 2].map((k) => { const t = ph(f, k, 0.8, 70); return <circle key={k} cx={Math.sin(f / 9 + k) * 12 + k * 8} cy={-t * 90} r={8 + t * 18} fill="#9a9aa0" opacity={0.6 * (1 - t)} />; })}</g>,
  ripple: ({ f }) => <g fill="none" stroke="#fff" strokeWidth={3} opacity={0.8}>{[0, 1].map((k) => { const t = ph(f, k, 0.8, 60); return <ellipse key={k} cx={0} cy={0} rx={20 + t * 90} ry={5 + t * 20} opacity={1 - t} />; })}</g>,
  confetti: ({ f }) => <g>{[...Array(14)].map((_, k) => { const t = ph(f, k, 0.9, 80); return <rect key={k} x={-120 + k * 18 + Math.sin(f / 6 + k) * 10} y={-200 + t * 220} width={8} height={5} fill={["#e3a83b", "#d9503f", "#3b6ea5", "#7f9a55", "#c0396b"][k % 5]} transform={`rotate(${f * 6 + k * 40} ${-116 + k * 18} ${-198 + t * 220})`} opacity={1 - t * 0.5} />; })}</g>,
  glow: () => <ellipse cx={0} cy={-60} rx={90} ry={70} fill="rgba(120,180,255,0.18)" />,
  shock: ({ u }) => <g stroke="#2b1d33" strokeWidth={4} strokeLinecap="round" opacity={Math.min(1, u * 6)}>{[-40, -20, 0, 20, 40].map((a) => <line key={a} x1={Math.sin((a * Math.PI) / 180) * 80} y1={-70 - Math.cos((a * Math.PI) / 180) * 80} x2={Math.sin((a * Math.PI) / 180) * 108} y2={-70 - Math.cos((a * Math.PI) / 180) * 108} />)}</g>,
  sneeze: ({ f, u }) => <g fill="#cfe8f5" stroke="#6aa8c8" strokeWidth={2} opacity={u > 0.5 ? 1 : 0}>{[0, 1, 2, 3, 4].map((k) => { const t = ph(f, k, 2, 20); return <circle key={k} cx={60 + t * 60} cy={-30 + (k - 2) * 8 * t} r={3 + k % 2 * 2} opacity={1 - t} />; })}</g>,
  leaf: ({ f }) => <g>{[0, 1, 2].map((k) => { const t = ph(f, k, 0.9, 70); return <path key={k} transform={`translate(${-40 + k * 40 + Math.sin(f / 6 + k) * 16},${-20 - t * 60}) rotate(${f * 4 + k * 60})`} d="M 0,-8 Q 8,0 0,8 Q -8,0 0,-8 Z" fill="#7f9a55" stroke="#4a5d2f" strokeWidth={1.5} opacity={1 - t} />; })}</g>,
  spark: ({ f, u }) => <g stroke="#ffb03a" strokeWidth={4} strokeLinecap="round">{[0, 1, 2, 3, 4, 5].map((k) => { const t = ph(f, k, 1.6, 24); const a = (k / 6) * Math.PI * 2; return <line key={k} x1={Math.cos(a) * (10 + t * 18)} y1={Math.sin(a) * (10 + t * 18)} x2={Math.cos(a) * (20 + t * 28)} y2={Math.sin(a) * (20 + t * 28)} opacity={(1 - t) * (u >= 0 ? 1 : 0)} />; })}</g>,
  drop: ({ f }) => <g stroke="#7aa8c8" strokeWidth={3} strokeLinecap="round">{[...Array(8)].map((_, k) => { const t = ph(f, k, 2, 30); return <line key={k} x1={-90 + k * 26} y1={-220 + t * 160} x2={-94 + k * 26} y2={-196 + t * 160} opacity={0.8} />; })}</g>,
  bulb: ({ f, u }) => <g transform={`translate(0,${-130 - Math.sin(f / 6) * 3}) scale(${Math.min(1, u * 5) * 0.9 + 0.1})`}><circle r={20} fill="#ffe36a" stroke="#a8841a" strokeWidth={3} /><rect x={-8} y={18} width={16} height={12} fill="#888" stroke={INK} strokeWidth={2} /><path d="M -34,-20 L -46,-26 M 34,-20 L 46,-26 M 0,-34 L 0,-46" stroke="#d9a02a" strokeWidth={3} /></g>,
  cloud: ({ f }) => <g transform={`translate(0,${-124 + Math.sin(f / 10) * 3})`} fill="#c9d0d8" stroke={INK} strokeWidth={3}><circle cx={-20} cy={0} r={18} /><circle cx={4} cy={-8} r={22} /><circle cx={28} cy={2} r={16} /><rect x={-34} y={0} width={76} height={16} stroke="none" /></g>,
  puff: ({ f }) => <g>{[0, 1].map((k) => { const t = ph(f, k, 0.9, 50); return <circle key={k} cx={56 + t * 50} cy={-30 - t * 20} r={8 + t * 14} fill="#e8eef2" opacity={0.7 * (1 - t)} />; })}</g>,
};

// ═════════ Episode-র আইটেম-তালিকায় বসানোর জন্য ═════════
export interface ClipItem { key: string; y: number; node: React.ReactNode }
export function clipItems(actors: ActorFrame[], f: number, tl?: Timeline): ClipItem[] {
  const out: ClipItem[] = [];
  // v15: ফিজিক্যাল রিগ (ছিপ/জাল/সাঁতার/দাঁড়/রান্না/কাপড়-কাচা/গোসল) — থাকলে সমতল ডিফল্ট টুল/ইফেক্টের বদলে এটাই
  const rg = rigItems(actors, f, tl);
  rg.items.forEach((it) => out.push(it));
  siteItems(actors, f, tl).forEach((it) => out.push(it)); // v17: স্থির কাজের স্টেশন গল্পের শুরু থেকেই আঁকা
  for (const a of actors) {
    if (!a.visible || !a.clip) continue;
    const d = CLIPS[a.clip.kind];
    if (!d) continue;
    const u = a.clip.u;
    const hand = (h: "D" | "O") => handWorldOf(a, (h === "D" ? a.prof.dominant : a.prof.dominant === "R" ? "L" : "R"));
    const headTop = { x: a.x, y: a.y + headCenterY(a.d, a.P) * a.s - 70 * a.s };
    if (d.tool && !rg.skipTool.has(a.id)) {
      const t = d.tool;
      let at: Pt;
      if (t.h === "both") { const p = hand("D"), q = hand("O"); at = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }
      else if (t.h === "feet") at = { x: a.x + (t.ox ?? 0) * a.face * a.s, y: a.y };
      else if (t.h === "head") at = headTop;
      else at = hand(t.h);
      const Art = TOOLS[t.k];
      if (Art) {
        const rot = a.face * ((t.a ?? 0) + a.clip.tr);
        const sc = a.s * (t.s ?? 1) * (t.h === "feet" || t.h === "head" ? 1 : 1);
        const front = t.z !== "back";
        out.push({
          key: `tool-${a.id}`,
          y: a.y + (front ? 0.6 : -0.6),
          node: <g transform={`translate(${at.x + (t.h === "feet" ? 0 : (t.ox ?? 0) * a.face * a.s)},${at.y + (t.oy ?? 0) * a.s}) scale(${a.face * sc},${sc}) rotate(${t.h === "feet" || t.h === "head" ? 0 : rot * a.face})`}>{Art({ u, f, z: t.z, s: sc })}</g>,
        });
      }
    }
    if (rg.skipFx.has(a.id)) continue;
    d.fx?.forEach((fx, i) => {
      const A = FXA[fx.k];
      if (!A) return;
      const at: Pt = fx.at === "head" ? { x: a.x, y: a.y + headCenterY(a.d, a.P) * a.s + 10 * a.s }
        : fx.at === "above" ? { x: a.x, y: a.y + headCenterY(a.d, a.P) * a.s - 40 * a.s }
        : fx.at === "hand" ? hand("D")
        : fx.at === "feet" ? { x: a.x + 20 * a.face * a.s, y: a.y }
        : { x: a.x, y: a.y - 100 * a.s };
      out.push({ key: `fx-${a.id}-${i}`, y: 99990 + i, node: <g transform={`translate(${at.x},${at.y}) scale(${a.s * 1.25 * (fx.at === "head" || fx.at === "above" ? 1 : 0.9)})`}>{A({ at, f, s: a.s, n: fx.n ?? 2, u })}</g> });
    });
  }
  return out;
}
export const TOOL_KINDS = Object.keys(TOOLS);
export const FX_KINDS = Object.keys(FXA);
