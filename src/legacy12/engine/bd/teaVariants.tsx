import React from "react";
import { rng } from "../math";
import { mat, useLight } from "./light";
import { Poster } from "./props";
import { Signboard } from "./buildings";

// ═════════════════════════════════════════════════════════════════════════
//  v9 · চায়ের দোকানের ভ্যারিয়েশন — প্রতিটি ভিডিওতে (সিড) আলাদা: সাইনবোর্ডের নাম/রং, ছাউনির ধরন,
//  তাকের বয়ামের সংখ্যা-রং-জিনিস, ঝোলানো কলার কাঁদি, পাউরুটি, চিপস-বিস্কুটের প্যাকেট, নির্বাচনী পোস্টার (মাঝে মাঝে),
//  কাউন্টারের খাবার (সিঙ্গারা, ডিম, বন-রুটি, কেক, মুড়ির বয়াম), ঘড়ি/ক্যালেন্ডার/রেডিও।
// ═════════════════════════════════════════════════════════════════════════
const NAMES: [string, string, string][] = [
  ["রহিমের চায়ের দোকান", "দুধ চা · লাল চা", "#2f6a9a"],
  ["মায়ের দোয়া টি স্টল", "সকাল-সন্ধ্যা গরম চা", "#a8322f"],
  ["নূর হোটেল ও চা ঘর", "পরোটা · ডিম · চা", "#2f7a4a"],
  ["বিসমিল্লাহ টি ষ্টল", "এখানে ফ্রেশ চা পাওয়া যায়", "#6a2a8a"],
  ["কালু মিয়ার চা-বিস্কুট", "বাকি চাহিয়া লজ্জা দিবেন না", "#b8741a"],
  ["সাত ভাই চায়ের আড্ডা", "আড্ডা · চা · গল্প", "#1f6a6a"],
  ["নতুন বাজার টি-কর্নার", "মালাই চা · আদা চা", "#3a4a8a"],
  ["হাজী সাহেবের চা দোকান", "৩০ বছরের পুরনো ঠিকানা", "#8a4a2a"],
];
const SYMBOLS = ["নৌকা", "ধানের শীষ", "লাঙ্গল", "কুঁড়েঘর", "সূর্য", "আনারস"];

export interface TeaV {
  name: [string, string, string];
  roof: "tin" | "thatch";
  roofColor?: string;
  shelfRows: number;
  jars: number;
  bananas: number;
  bread: number;
  chips: number;
  election: boolean;
  symbol: string;
  cinema: boolean;
  calendar: boolean;
  radio: boolean;
  clock: boolean;
  goods: number[]; // কাউন্টারের খাবারের ধরন
  cups: number;
  twoBench: boolean;
  lantern: boolean;
  jarColors: string[];
}
export function teaVariant(seed: number): TeaV {
  const r = rng(Math.floor(seed * 100000) + 31);
  const jc = ["#e8c56a", "#d9a06a", "#f1e4b8", "#c97a4a", "#e8d7a0", "#b99a6a", "#a8c87a", "#e8a0a0"];
  return {
    name: r.pick(NAMES),
    roof: r.chance(0.65) ? "tin" : "thatch",
    roofColor: r.chance(0.3) ? r.pick(["#b8c4c8", "#9aa4a8", "#c9b8a0"]) : undefined,
    shelfRows: r.pick([1, 2, 2, 3]),
    jars: r.pick([3, 4, 5, 6]),
    bananas: r.pick([0, 1, 1, 2, 3]),
    bread: r.pick([0, 1, 2, 3]),
    chips: r.pick([0, 4, 6, 8]),
    election: r.chance(0.4),
    symbol: r.pick(SYMBOLS),
    cinema: r.chance(0.5),
    calendar: r.chance(0.6),
    radio: r.chance(0.35),
    clock: r.chance(0.4),
    goods: [0, 1, 2, 3, 4].filter(() => r.chance(0.55)),
    cups: r.pick([2, 3, 4, 5]),
    twoBench: r.chance(0.4),
    lantern: r.chance(0.3),
    jarColors: Array.from({ length: 8 }).map(() => r.pick(jc)),
  };
}

const FONT = "'Hind Siliguri',sans-serif";
/** দেয়াল/তাকের সব জিনিস: বয়াম, কলা, পাউরুটি, চিপস, পোস্টার, ক্যালেন্ডার */
export const TeaWall: React.FC<{ v: TeaV; f: number }> = ({ v, f }) => {
  const L = useLight();
  const wood = mat(L, "#6b4a2a");
  const rows = [470, 560, 380].slice(0, v.shelfRows);
  return (
    <g>
      {rows.map((sy, r) => (
        <g key={r}>
          <rect x={190} y={sy} width={420} height={9} fill="#6b4a2a" stroke="#3a2815" strokeWidth={1.4} />
          {Array.from({ length: v.jars }).map((_, i) => {
            const gx = 214 + i * (396 / Math.max(1, v.jars - 1)) * 0.93;
            return (
              <g key={i} transform={`translate(${gx},${sy})`}>
                <rect x={-18} y={-50} width={36} height={50} rx={6} fill="#dfe8ea" fillOpacity={0.6} stroke="#5a6a6e" strokeWidth={1.6} />
                <rect x={-14} y={-38 + (i % 3) * 6} width={28} height={32 - (i % 3) * 6} rx={3} fill={v.jarColors[(i + r * 2) % 8]} opacity={0.85} />
                <rect x={-20} y={-56} width={40} height={8} rx={2} fill="#c9a24a" stroke="#6a5420" strokeWidth={1.2} />
              </g>
            );
          })}
          {r === 0 && v.radio && <g transform={`translate(${560},${sy})`}><rect x={-34} y={-40} width={64} height={40} rx={5} fill="#2a2630" stroke="#111" strokeWidth={1.6} /><circle cx={-12} cy={-20} r={11} fill="#5a5560" stroke="#111" strokeWidth={1.4} /><rect x={8} y={-30} width={16} height={6} fill="#c9a24a" /><path d="M 20,-40 L 52,-76" stroke="#888" strokeWidth={2} /></g>}
        </g>
      ))}
      {/* ঝুলন্ত কলার কাঁদি */}
      {Array.from({ length: v.bananas }).map((_, b) => (
        <g key={"bn" + b} transform={`translate(${650 + b * 54},${330}) rotate(${Math.sin(f / 50 + b) * 1.6} 0 0)`}>
          <path d="M 0,0 V 26" stroke="#5a4a2a" strokeWidth={3} />
          {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M ${-4 + (i % 2) * 6},${24 + i * 4} q ${-12 + (i % 2) * 20},${14} ${-4 + (i % 2) * 8},${42} q 8,-10 6,-42 Z`} fill={i < 5 ? "#f2cf3a" : "#e0c030"} stroke="#7a6a14" strokeWidth={1.2} transform={`translate(${(i - 3) * 3},0)`} />)}
        </g>
      ))}
      {/* ঝুলন্ত পাউরুটির প্যাকেট (পলিথিনে) */}
      {Array.from({ length: v.bread }).map((_, b) => (
        <g key={"br" + b} transform={`translate(${690 + b * 56 + (v.bananas ? v.bananas * 54 : 0)},${338})`}>
          <path d="M 0,0 V 18" stroke="#8a7a5a" strokeWidth={2} />
          <rect x={-22} y={18} width={44} height={56} rx={8} fill="#f3e4be" fillOpacity={0.85} stroke="#8a6a2a" strokeWidth={1.6} />
          <path d="M -16,34 q 16,-16 32,0 v 22 h -32 Z" fill="#c98a3a" stroke="#6a4a1a" strokeWidth={1.2} />
          <path d="M -14,28 h 28" stroke="#e8573a" strokeWidth={4} />
          <rect x={-8} y={42} width={16} height={8} fill="#fff" opacity={0.7} />
        </g>
      ))}
      {/* চিপস / বিস্কুটের সারি */}
      {Array.from({ length: v.chips }).map((_, i) => <path key={"ch" + i} d={`M ${300 + i * 34},340 v 36 l -9,6 v 32 h 18 v -32 l -9,-6`} fill={["#d9503f", "#e3a83b", "#3b6ea5", "#4f8a4a", "#8e5aa8", "#e87a9a", "#f0ede0", "#2f9a9a"][i % 8]} stroke="#3a2f26" strokeWidth={1.2} transform={`rotate(${Math.sin(f / 40 + i) * 1.4} ${300 + i * 34} 340)`} />)}
      {v.calendar && <g transform="translate(760,470) rotate(-3)"><rect width={124} height={52} fill="#f6f1e2" stroke="#6a5a3a" strokeWidth={2} /><text x={62} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={18} fill="#c8402a">চা ৫ টাকা</text><text x={62} y={42} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={14} fill="#333">বাকি বন্ধ</text></g>}
      {v.election && (
        <g>
          <Poster x={822} y={560} w={74} h={100} kind="vote" seed={Math.floor(v.name[0].length)} rot={2} />
          <text x={859} y={648} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={13} fill="#1f5a3a">{v.symbol} মার্কায়</text>
          <text x={859} y={575} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={11} fill="#a8322f">ভোট দিন</text>
        </g>
      )}
      {v.cinema && <Poster x={742} y={600} w={58} h={76} kind="cinema" seed={2} rot={-4} />}
      {!v.cinema && <Poster x={742} y={600} w={58} h={76} kind="torn" seed={1} rot={-4} />}
      {v.clock && <g transform="translate(600,430)"><circle r={24} fill="#f6f1e2" stroke="#3a2a1a" strokeWidth={3} /><path d={`M 0,0 L 0,-15 M 0,0 L ${10 * Math.cos(f / 900)},${10 * Math.sin(f / 900)}`} stroke="#222" strokeWidth={2.4} /></g>}
      <rect x={150} y={330} width={780} height={6} fill={wood.deep} opacity={0.0} />
    </g>
  );
};

export const TeaSign: React.FC<{ v: TeaV }> = ({ v }) => <Signboard x={380} y={266} w={300} h={64} text={v.name[0]} sub={v.name[1]} bg={v.name[2]} size={v.name[0].length > 16 ? 26 : 30} lit />;

/** কাউন্টারের ওপরে খাবার: সিঙ্গারার থালা, ডিমের ঝুড়ি, বন-রুটি, কেক-বয়াম, মুড়ির বয়াম */
export const TeaGoods: React.FC<{ v: TeaV }> = ({ v }) => (
  <g>
    {v.goods.map((g, i) => {
      const x = 380 + i * 0 + [0, 40, 80, 120, 160][i] * 0;
      void x;
      return null;
    })}
    {v.goods.includes(0) && <g transform="translate(420,628)"><ellipse cx={0} cy={-3} rx={34} ry={7} fill="#e8e4dc" stroke="#8a8a80" strokeWidth={1.6} />{[-16, 0, 16].map((o) => <path key={o} d={`M ${o - 10},-6 L ${o},-26 L ${o + 10},-6 Z`} fill="#d9a04a" stroke="#6a4a1a" strokeWidth={1.4} />)}</g>}
    {v.goods.includes(1) && <g transform="translate(870,628)"><path d="M -22,0 Q -26,-22 0,-24 Q 26,-22 22,0 Z" fill="#a8803a" stroke="#4a3010" strokeWidth={1.8} />{[-10, 2, 12].map((o) => <ellipse key={o} cx={o} cy={-22} rx={8} ry={10} fill="#f6f1e2" stroke="#8a8a70" strokeWidth={1.2} />)}</g>}
    {v.goods.includes(2) && <g transform="translate(840,628)">{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={-14 + i * 10} cy={-8 - (i % 2) * 7} rx={9} ry={7} fill="#d9a05a" stroke="#6a4a1a" strokeWidth={1.2} />)}</g>}
    {v.goods.includes(3) && <g transform="translate(640,628)"><rect x={-20} y={-46} width={40} height={46} rx={6} fill="#e0eef0" fillOpacity={0.55} stroke="#5a6a6e" strokeWidth={1.8} /><rect x={-16} y={-34} width={32} height={28} rx={3} fill="#e8d7a0" opacity={0.9} />{Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={-10 + (i % 3) * 10} cy={-28 + Math.floor(i / 3) * 8} r={2.4} fill="#f8f0d0" />)}</g>}
    {v.goods.includes(4) && <g transform="translate(790,628)"><path d="M -26,0 L -22,-30 H 22 L 26,0 Z" fill="#c9573b" stroke="#5a2a1a" strokeWidth={1.8} /><ellipse cx={0} cy={-30} rx={22} ry={5} fill="#f1e4b8" stroke="#8a6a2a" strokeWidth={1.2} /></g>}
  </g>
);
