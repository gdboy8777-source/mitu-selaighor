import React from "react";
import type { SceneDef } from "../types";
import { Ground } from "../bd/world";
import { Water } from "../bd/fx";
import { Ghar, Pucca, Shop, Tubewell, Mosque } from "../bd/buildings";
import { MangoTree, NeemTree, JackfruitTree, TalPalm, CoconutPalm, BananaClump, BambooClump, HayStack, Kash, Shapla, Grass } from "../bd/nature";
import { Rickshaw, VanGari } from "../bd/vehicles";
import { Haze } from "../bd/light";
import { WingLife } from "./panoramaLife";

// ════════════════════════════════════════════════════════════════════════════════════════
//  v15 · PANORAMIC ENVIRONMENT — দৃশ্য আগে ছিল ১৯২০px (একটি "ঘর")। এখন বাম-ডানে ~৩৭২০px:
//  মূল দৃশ্য অক্ষত থাকে; দু'পাশে (x<০ ও x>১৯২০) একই আর্ট-স্টাইলের পাড়া: ঘর, গাছ, পুকুর/নদী, রাস্তা, দোকান।
//  ক্যামেরা প্যান করতে পারে (প্যানোরামিক ওপেনিং), চরিত্র `far-left` / `far-right` স্পটে হেঁটে যেতে পারে।
//  স্কেল: ঘরের দেয়াল ≈ ৪৩০px (মানুষ ≈ ৪৬০px-এর কাছাকাছি, দরজা ≈ ৩২০px) — SCALE-RULE।
// ════════════════════════════════════════════════════════════════════════════════════════
type Theme = "village" | "river" | "market";
interface Cfg { theme: Theme; gy: number; kind: "yard" | "grass" | "bank" | "brick"; color?: string }
const CFG: Record<string, Cfg> = {
  courtyard: { theme: "village", gy: 800, kind: "yard" }, "bath-yard": { theme: "village", gy: 800, kind: "yard" }, "pati-meal": { theme: "village", gy: 800, kind: "yard", color: "#b99366" },
  playground: { theme: "village", gy: 800, kind: "grass" }, "tea-stall": { theme: "market", gy: 800, kind: "yard" },
  ghat: { theme: "river", gy: 880, kind: "bank" }, bazaar: { theme: "market", gy: 724, kind: "yard", color: "#b79d78" }, street: { theme: "market", gy: 776, kind: "brick", color: "#cbbfae" }, lane: { theme: "market", gy: 880, kind: "brick", color: "#b6a58c" },
};
export const PANORAMA_BOUNDS = { x0: -900, x1: 2820 };

const VillageWing: React.FC<{ side: -1 | 1; gy: number; f: number }> = ({ side, gy, f }) => {
  const o = side < 0 ? 0 : 1920;
  const X = (d: number) => (side < 0 ? o - d : o + d); // d = দৃশ্যের কিনারা থেকে দূরত্ব
  return (
    <g>
      <TalPalm x={X(1180)} y={gy - 10} h={620} f={f} s={0.9} ph={2} lean={side * 14} />
      <CoconutPalm x={X(880)} y={gy - 6} h={560} f={f} s={0.95} ph={1} lean={-side * 30} />
      <Ghar x={side < 0 ? X(1040) : X(300)} y={gy} w={640} wallH={430} walls="mud" roof="tin" f={f} seed={side < 0 ? 31 : 41} scribble />
      <MangoTree x={X(160)} y={gy + 2} s={1.25} f={f} seed={side < 0 ? 5 : 9} />
      <BananaClump x={X(560)} y={gy + 70} s={1} f={f} ph={1} bunch />
      <BambooClump x={X(1240)} y={gy + 40} s={1.1} f={f} seed={side < 0 ? 3 : 8} />
      <HayStack x={X(760)} y={gy + 120} s={0.6} />
      <Tubewell x={X(430)} y={gy + 70} s={0.9} f={f} />
      <JackfruitTree x={X(1010)} y={gy + 6} s={1.1} f={f} seed={side < 0 ? 12 : 14} />
      <Grass x={side < 0 ? X(1300) : X(120)} y={gy + 150} w={1100} h={40} f={f} seed={side < 0 ? 4 : 6} />
    </g>
  );
};
const MarketWing: React.FC<{ side: -1 | 1; gy: number; f: number }> = ({ side, gy, f }) => {
  const o = side < 0 ? 0 : 1920;
  const X = (d: number) => (side < 0 ? o - d : o + d);
  const L = side < 0 ? (d: number, w: number) => X(d) - w : (d: number) => X(d);
  return (
    <g>
      <Pucca x={L(40, 520)} y={gy} w={520} floors={3} seed={side < 0 ? 7 : 11} f={f} shops />
      <Shop x={L(580, 300)} y={gy} w={300} kind={side < 0 ? "grocery" : "pharmacy"} f={f} seed={side < 0 ? 2 : 5} />
      <Pucca x={L(900, 460)} y={gy} w={460} floors={2} seed={side < 0 ? 17 : 19} f={f} shops />
      <NeemTree x={X(1450)} y={gy + 4} s={1.1} f={f} seed={side < 0 ? 4 : 6} />
      <g transform="translate(0,0)"><Rickshaw x={X(520)} y={gy + 170} f={f} dir={side < 0 ? 1 : -1} moving={false} s={0.9} /></g>
      <VanGari x={X(1100)} y={gy + 205} f={f} dir={side < 0 ? -1 : 1} moving={false} load="veg" s={0.9} />
    </g>
  );
};
const RiverWing: React.FC<{ side: -1 | 1; gy: number; f: number }> = ({ side, gy, f }) => {
  const o = side < 0 ? 0 : 1920;
  const X = (d: number) => (side < 0 ? o - d : o + d);
  return (
    <g>
      <Water x={side < 0 ? X(1500) : X(0)} y={592} w={1500} h={300} f={f} tint="#6a9a86" flow={0.35} id={`rvw${side}`} />
      <Shapla x={X(700)} y={736} w={300} f={f} seed={side < 0 ? 8 : 9} />
      <Kash x={X(300)} y={gy + 20} w={260} f={f} h={170} />
      <CoconutPalm x={X(980)} y={gy - 6} h={600} f={f} s={0.95} ph={side < 0 ? 1 : 3} lean={side * 28} />
      <Ghar x={side < 0 ? X(1500) : X(1000)} y={gy} w={560} wallH={420} walls="mud" roof="tin" f={f} seed={side < 0 ? 51 : 53} />
      <BananaClump x={X(520)} y={gy + 40} s={1} f={f} ph={2} />
      <BambooClump x={X(1230)} y={gy + 20} s={1.1} f={f} seed={side < 0 ? 5 : 7} />
      {side > 0 && <g transform="translate(2420,0)"><Mosque x={0} y={600} s={0.34} f={f} /></g>}
    </g>
  );
};

const Wings: React.FC<{ cfg: Cfg; f: number }> = ({ cfg, f }) => {
  const W = cfg.theme === "village" ? VillageWing : cfg.theme === "river" ? RiverWing : MarketWing;
  return (
    <g>
      <Ground y={cfg.gy} h={520} x0={-1500} w={800} kind={cfg.kind} color={cfg.color} seed={61} f={f} />
      <Ground y={cfg.gy} h={520} x0={2640} w={900} kind={cfg.kind} color={cfg.color} seed={62} f={f} />
      <Haze y={cfg.gy - 250} h={260} k={0.5} />
      <W side={-1} gy={cfg.gy} f={f} />
      <W side={1} gy={cfg.gy} f={f} />
      <WingLife theme={cfg.theme} side={-1} gy={cfg.gy} f={f} />
      <WingLife theme={cfg.theme} side={1} gy={cfg.gy} f={f} />
    </g>
  );
};

/** মূল দৃশ্য অক্ষত রেখে দু'পাশ বাড়ায় (bounds + Back-এ ডানা + হাঁটার নতুন স্পট) */
export function withPanorama(sc: SceneDef): SceneDef {
  const cfg = CFG[sc.id];
  if (!cfg) return sc;
  const OrigBack = sc.Back;
  const Back: SceneDef["Back"] = ({ ctx }) => (<><OrigBack ctx={ctx} /><Wings cfg={cfg} f={ctx.f} /></>);
  const fy = cfg.theme === "river" ? 940 : Math.max(900, cfg.gy + 130);
  return {
    ...sc,
    Back,
    bounds: { ...PANORAMA_BOUNDS },
    spots: [
      ...sc.spots,
      { id: "far-left", kind: "stand", x: -250, y: fy, face: 1, why: "পাশের পাড়া থেকে ফিরছে / বাঁ-দিকের পথ ধরে এসেছে", roles: ["*"] },
      { id: "far-right", kind: "stand", x: 2420, y: fy, face: -1, why: "ডান-দিকের পাড়ার পথে দাঁড়িয়ে আছে", roles: ["*"] },
    ],
  };
}
export const hasPanorama = (id: string) => id in CFG;
