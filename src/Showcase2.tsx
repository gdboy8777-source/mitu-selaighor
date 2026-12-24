import React, { useMemo, useState } from "react";
import { compile } from "./engine/timeline";
import { EpisodeFrame } from "./engine/Episode";
import { ENGINE } from "./engine/fx";
import { SCENES } from "./engine/scenes";
import { CUTAWAYS, STORY_BY_KEY } from "./engine/stories";
import { DEFAULT_ENV, Env, LightProvider, Patterns, Sky } from "./engine/bd/light";
import type { Tod } from "./engine/bd/light";
import { FxDefs } from "./engine/bd/fx";
import { Scaled, useTick } from "./Showcase";
import { CowX, Calf, CowAndCalf, DogX, CatX, GoatX, HenX, HenBrood, DuckX, DuckFlock, Shalik, DoyelX, Parrot, Sparrow, Pigeon, Machranga, EgretX, CrowX, JumpingFish, Reflect, WaterGlint, FlyingBird } from "./engine/bd/fauna";
import type { CowBreed, DogBreed } from "./engine/bd/fauna";
import { TeaStallX, SchoolX, HouseX } from "./engine/bd/places";
import { Ghar, Shop } from "./engine/bd/buildings";
import type { ShopKind } from "./engine/bd/buildings";

import bTea from "./assets/before/tea-stall.jpg";
import bCourt from "./assets/before/courtyard.jpg";
import bBazaar from "./assets/before/bazaar.jpg";
import bFlat from "./assets/before/flat.jpg";
import bGhat from "./assets/before/ghat.jpg";
import bLine from "./assets/before/lineup.jpg";
import bHeads from "./assets/before/heads.jpg";
import aTea from "./assets/after/tea-stall.jpg";
import aCourt from "./assets/after/courtyard.jpg";
import aBazaar from "./assets/after/bazaar.jpg";
import aFlat from "./assets/after/flat.jpg";
import aGhat from "./assets/after/ghat.jpg";
import aLine from "./assets/after/lineup.jpg";
import aHeads from "./assets/after/heads.jpg";
import aBedroom from "./assets/after/bedroom.jpg";
import aKitchen from "./assets/after/kitchen-flat.jpg";
import aDining from "./assets/after/dining.jpg";
import aPaddy from "./assets/after/aerial-paddy.jpg";
import aMustard from "./assets/after/aerial-mustard.jpg";
import aRiver from "./assets/after/aerial-river.jpg";
import aEye from "./assets/after/paddy-eye.jpg";
import aSky from "./assets/after/sky-peace.jpg";
import aScale from "./assets/after/scale.jpg";

// ═══════════ ছবি-তুলনা (wipe slider) ═══════════
const Wipe: React.FC<{ before: string; after: string; title: string; note?: string; aspect?: string }> = ({ before, after, title, note, aspect }) => {
  const [p, setP] = useState(50);
  return (
    <figure className="card p-3 space-y-2">
      <figcaption className="font-bold text-lg">{title}</figcaption>
      <div className="relative border-[3px] border-ink rounded-xl overflow-hidden select-none" style={aspect ? { aspectRatio: aspect } : undefined}>
        <img src={after} alt="পরে" className="block w-full" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - p}% 0 0)` }}>
          <img src={before} alt="আগে" className="block w-full h-full object-cover" />
        </div>
        <div className="absolute top-0 bottom-0 w-[4px] bg-white shadow" style={{ left: `calc(${p}% - 2px)` }} />
        <span className="absolute top-2 left-2 pill text-sm" style={{ background: "#f3c9c0" }}>আগে (v4)</span>
        <span className="absolute top-2 right-2 pill text-sm" style={{ background: "#c6e3c0" }}>পরে (v5)</span>
      </div>
      <input type="range" min={0} max={100} value={p} onChange={(e) => setP(Number(e.target.value))} className="w-full" />
      {note && <p className="text-sm opacity-80 leading-snug">{note}</p>}
    </figure>
  );
};

export function V5Compare() {
  return (
    <section className="space-y-4">
      <div className="card p-4 space-y-2">
        <h2 className="text-2xl font-bold">🔍 আগে ↔ পরে (v4 → v5) — স্লাইডার টেনে মিলিয়ে দেখো</h2>
        <p className="text-sm opacity-80">বাঁ দিকে আপনার পাঠানো প্রজেক্টের (v4) আসল রেন্ডার, ডান দিকে এই আপগ্রেডের (v5) রেন্ডার — একই গল্প, একই সিড, একই ফ্রেম। স্লাইডার বাঁ-ডানে টানুন।</p>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Wipe before={bHeads} after={aHeads} title="👩‍🦱 চুল: টাক-টাক ভাব শেষ — চুল এখন মাথার আউটলাইন ধরে পুরো ঢেকে রাখে" note="আগে চুলের ছাউনি মাথার চেয়ে ছোট ছিল, ওপরে চামড়া উঁকি দিত। এখন চুলের বাইরের কিনারা মাথার কিনারা ধরে আঁকা (সুপার-এলিপ্স), ভেতরে হেয়ারলাইন, সুতোর আঁচড় ও হাইলাইট। নাকও ছোট ও সুন্দর — ডগা সবসময় যেদিকে মুখ ফেরানো সেদিকে। হাত-পা ~৫০% মোটা।" />
        <Wipe before={bLine} after={aLine} title="🧍 পুরো ক্যারেক্টার-লাইনআপ (আগে ১৮ ধরন → এখন ২৯ ধরন)" note="নতুন: মোটা চাচা/খালা, এক-পা-নেই (ক্রাচ), অন্ধ বৃদ্ধ (সাদা লাঠি-কালো চশমা), পাকা-পাতলা চুল, ইমাম, জেন-জি ছেলে, ঢাকার আধুনিক মেয়ে (জিন্স-টপ, কুর্তি-জিন্স, ব্যাগ), শাড়ি-পরা শিক্ষিত নারী। জামায় কাপড়ের বুনন/চেক/ডোরা/বুটি/ফুলের টেক্সচার।" />
        <Wipe before={bCourt} after={aCourt} title="🏠 উঠান — স্কেল, প্রাণীজগৎ, ছায়া, বসার লেয়ার" note="পিঁড়ি এখন দাদির পেছনে (আগে ওপরে উঠে যেত)। গরু/বাছুর/ছাগল/মুরগি-ছানা/হাঁস/কুকুর/বিড়াল সব বাস্তব মাপে ও চলাফেরায়। আকাশে বক ও চিল, তারে টিয়া-চড়ুই।" />
        <Wipe before={bTea} after={aTea} title="🍵 চায়ের দোকান" note="সব প্রাণী গভীরতা-অনুযায়ী বাস্তব মাপে; কুকুর ঘুমায়/চুলকায়, কবুতর খুঁটে খায়, বিড়াল বসে থাকে।" />
        <Wipe before={bBazaar} after={aBazaar} title="🛒 হাটবাজার — বড় বাজার, পেছনে বহুতল মার্কেট" note="পেছনে ২–৪ তলা বিল্ডিংয়ের সারি, কাকের দল, টিয়া, কবুতর, ছাগল, কুকুর-বিড়াল।" />
        <Wipe before={bGhat} after={aGhat} title="⛵ নদীর ঘাট — প্রতিবিম্ব, মাছের লাফ" note="ওপারের গাছ-মসজিদের কাঁপা প্রতিবিম্ব, জলের ঝিলিক, ছোট মাছ হঠাৎ লাফ দিয়ে ঢেউ তুলে ডুবে যায়, বক জলে হাঁটে, হাঁস ভাসে।" />
        <Wipe before={bFlat} after={aFlat} title="🏢 ঢাকার ফ্ল্যাট (লিভিং রুম)" note="নতুন চরিত্র-হাত-পা ও আচরণ; এখন আরও ৩টি ঘর আলাদা দৃশ্য হিসেবে যোগ হয়েছে (নিচে)।" />
      </div>
      <div className="card p-4 space-y-3">
        <h3 className="text-xl font-bold">🆕 একেবারে নতুন দৃশ্য (আগে ছিল না)</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[[aBedroom, "শোবার ঘর — মশারি-টাঙানো খাট"], [aKitchen, "ফ্ল্যাটের রান্নাঘর"], [aDining, "খাবার ঘর (ডাইনিং)"], [aPaddy, "ড্রোন ভিউ — ধানক্ষেত"], [aMustard, "ড্রোন ভিউ — সরিষা ক্ষেত"], [aRiver, "ড্রোন ভিউ — নদী ও কাশবন"], [aEye, "ধানের শীষ — মাটির চোখে"], [aSky, "শান্ত গোধূলির আকাশ"]].map(([src, t]) => (
            <figure key={t}><img src={src} alt={t} className="w-full border-[3px] border-ink rounded-xl" /><figcaption className="text-sm font-semibold mt-1">{t}</figcaption></figure>
          ))}
        </div>
      </div>
    </section>
  );
}

// ═══════════ স্কেল-চার্ট ═══════════
export function ScaleChart() {
  const rows: [string, string, string][] = [
    ["দরজা", "১.৯ মি", "মানুষের চেয়ে সামান্য উঁচু"],
    ["প্রাপ্তবয়স্ক মানুষ", "১.৫৫–১.৬৫ মি", "পুরো সিস্টেমের রেফারেন্স (১ মি ≈ ২২৩ px)"],
    ["শিশু", "~১.১ মি", "বড়দের কোমর-বুক"],
    ["গরু", "কাঁধ ~১.০৮ মি", "মানুষের চেয়ে একটু খাটো, কিন্তু লম্বায় প্রায় ২ মি; বাছুর ০.৭৫ মি"],
    ["ছাগল / কুকুর / বিড়াল", "০.৭ / ০.৫ / ০.২৮ মি", "কুকুর মানুষের হাঁটুর ওপরে"],
    ["মুরগি / হাঁস / কাক", "০.৪ মি", "গোড়ালি-হাঁটুর মাঝামাঝি; চড়ুই ০.১৩, দোয়েল ০.২"],
    ["বক", "০.৯৫ মি (দাঁড়ানো)", "ছোট বাচ্চার সমান"],
    ["মাছ (রুই/কই/পুঁটি)", "০.১২–০.৩ মি", "লাফ দিলেও ১ মিটারের বেশি ওঠে না"],
  ];
  return (
    <section className="space-y-4">
      <div className="card p-4 space-y-3">
        <h2 className="text-2xl font-bold">📏 লজিক্যাল স্কেল-সিস্টেম — সবকিছু একই মিটার-রুলারে</h2>
        <p className="text-sm opacity-80">প্রতিটি প্রাণী/বস্তু এখন নিজের আসল উচ্চতা (মিটার) থেকে স্কেল পায়, আর মানুষের মতোই গভীরতা (কাছে-দূরে) অনুযায়ী ছোট-বড় হয়। আগে কুকুর-মুরগি ছিল খেলনার মতো ছোট, গরুও ছোট; এখন সবাই মানুষের সাথে মিলে।</p>
        <img src={aScale} alt="স্কেল চার্ট" className="w-full border-[3px] border-ink rounded-xl" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left border-b-[3px] border-ink"><th className="py-1 pr-3">বস্তু</th><th className="pr-3">আসল মাপ</th><th>মানুষের সাথে তুলনা</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-ink/20"><td className="py-1 pr-3 font-bold">{r[0]}</td><td className="pr-3">{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// ═══════════ ছোট ছোট লাইভ-টাইল ═══════════
type Tile = { name: string; w: number; h: number; ground?: number; water?: number; node: (f: number) => React.ReactNode };
const TileGrid: React.FC<{ tiles: Tile[]; env: Partial<Env>; f: number; cols?: string }> = ({ tiles, env, f, cols = "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" }) => {
  const full: Env = { ...DEFAULT_ENV, ...env };
  return (
    <div className={"grid gap-3 " + cols}>
      {tiles.map((t) => (
        <figure key={t.name} className="space-y-1">
          <svg viewBox={`0 0 ${t.w} ${t.h}`} className="w-full border-[3px] border-ink rounded-xl" style={{ background: "#fff" }}>
            <LightProvider env={full} f={f}>
              <Patterns />
              <FxDefs />
              <Sky x0={0} w={t.w} h={t.h} clouds={1} horizon={t.h} />
              <rect x={0} y={t.ground ?? t.h - 20} width={t.w} height={t.h} fill={full.season === "winter" ? "#a8b070" : "#7cb04e"} />
              {t.water !== undefined && <rect x={0} y={t.water} width={t.w} height={t.h - t.water} fill="#6aa9b8" />}
              {t.node(f)}
            </LightProvider>
          </svg>
          <figcaption className="text-sm font-semibold leading-snug">{t.name}</figcaption>
        </figure>
      ))}
    </div>
  );
};

const TODS: [string, Tod][] = [["সকাল", "morning"], ["দুপুর", "noon"], ["বিকেল", "afternoon"], ["গোধূলি", "dusk"], ["রাত", "night"]];
const TodPick: React.FC<{ v: Tod; set: (t: Tod) => void }> = ({ v, set }) => (
  <div className="flex flex-wrap gap-2">{TODS.map(([l, k]) => <button key={k} className={"btn !py-1 text-sm " + (k === v ? "" : "btn-ghost")} onClick={() => set(k)}>{l}</button>)}</div>
);

// ═══════════ প্রাণীজগৎ ═══════════
export function FaunaPark() {
  const [tod, setTod] = useState<Tod>("noon");
  const f = useTick(true);
  const cows: [CowBreed, string][] = [["deshi", "দেশি (কুঁজওয়ালা) গরু"], ["red", "লালচে গরু"], ["white", "সাদা গরু"], ["black", "কালো গরু"], ["dun", "ফিকে-বাদামি গরু (লম্বা শিং)"], ["holstein", "সাদা-কালো ছোপ (হলস্টেইন)"], ["brindle", "ডোরাকাটা গরু"], ["calico", "বাদামি-সাদা মিশ্র গরু"]];
  const dogs: [DogBreed, string][] = [["deshi", "দেশি কুকুর (তামাটে)"], ["black", "কালো কুকুর"], ["white", "সাদা কুকুর"], ["spotted", "ছোপ-ছোপ কুকুর"], ["grey", "ছাই-রঙা কুকুর"], ["red", "লাল-বাদামি কুকুর"], ["puppy", "কুকুরছানা"]];
  const tiles: Tile[] = [
    ...cows.map(([b, n], i): Tile => ({ name: `${n} — ঘাস খায়, হাঁটে, জাবর কাটে`, w: 700, h: 420, ground: 360, node: (t) => <CowX x={350} y={360} f={t} breed={b} range={160} ph={i} horns={i % 4 === 0 ? "short" : i % 4 === 1 ? "long" : i % 4 === 2 ? "lyre" : "none"} bell={i % 3 === 0} rope={i % 2 === 1} hump={b === "holstein" ? 0.3 : 1} k={1.3} /> })),
    { name: "মা-গরু ও দুধ-খাওয়া বাছুর", w: 700, h: 420, ground: 360, node: (t) => <CowAndCalf x={380} y={360} f={t} breed="deshi" k={1.2} /> },
    { name: "বাছুর লাফিয়ে খেলছে", w: 500, h: 360, ground: 300, node: (t) => <Calf x={250} y={300} f={t} mode="hop" breed="red" k={1.4} /> },
    ...dogs.map(([b, n], i): Tile => ({ name: `${n} — হাঁটে, বসে, চুলকায়, ঘেউ করে, ঘুমায়`, w: 520, h: 300, ground: 250, node: (t) => <DogX x={260} y={250} f={t + i * 60} breed={b} range={200} ph={i} collar={i === 3} k={1.6} /> })),
    ...(["tabby", "orange", "white", "black", "calico"] as const).map((c, i): Tile => ({ name: `বিড়াল (${c}) — বসে, চাটে, ঘুমায়, হাঁটে`, w: 420, h: 260, ground: 220, node: (t) => <CatX x={210} y={220} f={t + i * 90} color={c} range={120} ph={i} k={2} /> })),
    { name: "ছাগল ও ছাগলছানা (লাফায়)", w: 640, h: 340, ground: 290, node: (t) => <g><GoatX x={240} y={290} f={t} range={120} k={1.5} /><GoatX x={460} y={300} f={t} kid color="spotted" range={100} ph={2} k={1.5} /></g> },
    { name: "মুরগি-ছানার দল, মোরগ", w: 700, h: 300, ground: 240, node: (t) => <g><HenBrood x={230} y={250} f={t} range={150} k={1.5} /><HenX x={520} y={260} f={t} kind="rooster" range={100} k={1.6} /></g> },
    { name: "হাঁসের দল (ডাঙায় ও জলে)", w: 700, h: 300, ground: 150, water: 150, node: (t) => <g><DuckFlock x={200} y={260} f={t} n={4} range={200} k={1.5} /><DuckFlock x={500} y={190} f={t} n={3} swim range={160} k={1.5} /></g> },
    { name: "শালিক, দোয়েল, চড়ুই, টিয়া, কবুতর", w: 760, h: 300, ground: 250, node: (t) => <g><Shalik x={100} y={250} f={t} range={90} k={2.4} /><DoyelX x={250} y={250} f={t} ground k={2.4} /><Sparrow x={380} y={250} f={t} k={3} /><Parrot x={500} y={250} f={t} k={2.4} /><Pigeon x={640} y={250} f={t} range={80} k={2.2} /></g> },
    { name: "কাক, বক, মাছরাঙা (ডাইভ দেয়)", w: 700, h: 340, ground: 300, water: 240, node: (t) => <g><CrowX x={110} y={300} f={t} perch={false} k={1.6} /><EgretX x={300} y={280} f={t} wade k={1.3} /><Machranga x={560} y={150} f={t} water={250} k={2.2} /><rect x={554} y={152} width={8} height={100} fill="#8a6a3c" /></g> },
    { name: "জল থেকে হঠাৎ লাফিয়ে-ওঠা মাছ (ছোট, ~৩০ সেমি)", w: 800, h: 360, ground: 360, water: 90, node: (t) => <g><WaterGlint x={0} y={96} w={800} h={250} f={t} n={26} /><JumpingFish x={200} y={200} f={t} period={150} kind="rui" dist={240} /><JumpingFish x={520} y={260} f={t} period={190} ph={0.5} kind="koi" dist={220} /><JumpingFish x={680} y={170} f={t} period={170} ph={0.8} kind="puti" dist={200} /></g> },
    { name: "জলের ওপর গাছ-বকের প্রতিবিম্ব", w: 800, h: 360, ground: 360, water: 200, node: (t) => <g><EgretX x={300} y={200} f={t} wade k={1.4} /><Reflect y={200} f={t} o={0.35} x0={0} w={800} depth={160}><EgretX x={300} y={200} f={t} wade k={1.4} /></Reflect><DuckX x={560} y={260} f={t} swim range={160} k={1.5} /></g> },
    { name: "আকাশে উড়ন্ত বক-কাক-চিল", w: 800, h: 300, ground: 300, node: (t) => <g><FlyingBird y={80} f={t} kind="egret" x0={0} x1={800} period={300} s={0.9} /><FlyingBird y={150} f={t} kind="crow" x0={0} x1={800} period={380} s={0.9} ph={0.4} dir={-1} /><FlyingBird y={220} f={t} kind="kite" x0={0} x1={800} period={500} s={0.9} wobble={30} /></g> },
  ];
  return (
    <section className="space-y-4">
      <div className="card p-4 space-y-3">
        <h2 className="text-2xl font-bold">🐄 প্রাণী-পাখির নতুন ভান্ডার — প্রতিটির আলাদা ডিজাইন, চলাফেরা ও বাস্তব মাপ</h2>
        <p className="text-sm opacity-80">সবাই স্থির দাঁড়িয়ে নেই: হাঁটে → থামে → ঘাস খায় → জাবর কাটে; কুকুর বসে-চুলকায়-ঘেউ করে-ঘুমায়; বাছুর দুধ খায়; ছানারা মায়ের পেছনে; মাছ লাফ দেয়। সময় বদলালে ছায়া-আলো বদলায়।</p>
        <TodPick v={tod} set={setTod} />
      </div>
      <div className="card p-4"><TileGrid tiles={tiles} env={{ tod }} f={f} /></div>
    </section>
  );
}

// ═══════════ ঘর-দোকান-স্কুল ═══════════
export function PlacesGallery() {
  const [tod, setTod] = useState<Tod>("afternoon");
  const f = useTick(true);
  const shops: ShopKind[] = ["mudi", "pharmacy", "salon", "sweets", "electric", "cloth", "shoe", "tea", "tailor", "grocery", "mobile"];
  const tiles: Tile[] = [
    { name: "চায়ের দোকান ১ — বাঁশ-খড়ের ছাউনি, বেঞ্চ, কলার কাঁদি", w: 700, h: 480, ground: 420, node: (t) => <TeaStallX x={60} y={420} kind="thatch" f={t} /> },
    { name: "চায়ের দোকান ২ — টিনের চালা, ঠান্ডা-পানীয় ফ্রিজ", w: 780, h: 480, ground: 420, node: (t) => <TeaStallX x={80} y={420} kind="tin" f={t} name="মায়ের দোয়া চা" /> },
    { name: "চায়ের দোকান ৩ — পাকা ইটের দেয়াল, শাটার, সাইনবোর্ড", w: 700, h: 520, ground: 470, node: (t) => <TeaStallX x={60} y={470} kind="pucca" f={t} name="স্টার টি-কর্নার" /> },
    { name: "চায়ের দোকান ৪ — চা-ওয়ালার ভ্যান (ভ্রাম্যমাণ)", w: 600, h: 480, ground: 420, node: (t) => <TeaStallX x={90} y={420} kind="van" f={t} /> },
    { name: "সরকারি প্রাথমিক বিদ্যালয় — একতলা, নীল পাড়, পতাকা", w: 1100, h: 420, ground: 380, node: (t) => <SchoolX x={60} y={380} kind="primary" f={t} w={800} /> },
    { name: "উচ্চ বিদ্যালয় — দোতলা, বারান্দা", w: 1100, h: 620, ground: 580, node: (t) => <SchoolX x={80} y={580} kind="high" f={t} w={780} /> },
    { name: "মাদ্রাসা — সবুজ-সাদা, গম্বুজ", w: 1000, h: 520, ground: 480, node: (t) => <SchoolX x={80} y={480} kind="madrasa" f={t} w={760} /> },
    { name: "পাকা ইটের ঘর + টিনের চাল", w: 820, h: 480, ground: 430, node: (t) => <HouseX x={80} y={430} kind="brick-tin" f={t} w={620} /> },
    { name: "পাথরের দেয়াল + টালির চাল", w: 820, h: 520, ground: 470, node: (t) => <HouseX x={80} y={470} kind="stone-tile" f={t} w={620} seed={3} /> },
    { name: "টিনের বেড়ার ঘর (সবুজ টিন, মরিচা)", w: 820, h: 400, ground: 350, node: (t) => <HouseX x={80} y={350} kind="tin-shed" f={t} w={600} seed={2} /> },
    { name: "দোতলা আধা-পাকা বাড়ি (ট্যাংক, গ্রিল)", w: 820, h: 700, ground: 640, node: (t) => <HouseX x={80} y={640} kind="double" f={t} w={640} seed={4} /> },
    { name: "বাঁশ-পাটকাঠির কাঁচা ঘর, খড়ের চাল", w: 820, h: 440, ground: 390, node: (t) => <HouseX x={80} y={390} kind="bamboo-kacha" f={t} w={600} seed={5} /> },
    { name: "মাটির ঘর – টিনের চৌচালা (আগের)", w: 1000, h: 700, ground: 640, node: (t) => <Ghar x={120} y={640} w={760} f={t} walls="mud" seed={2} scribble peel /> },
    { name: "ইটের দেয়াল ও খড়ের চালের ঘর", w: 1000, h: 700, ground: 640, node: (t) => <Ghar x={120} y={640} w={760} f={t} walls="brick" roof="thatch" seed={8} /> },
    { name: "পাটের বেড়ার ঘর", w: 1000, h: 700, ground: 640, node: (t) => <Ghar x={120} y={640} w={760} f={t} walls="jute" seed={9} /> },
    { name: "ছোট টিনের ঘর (সরু)", w: 700, h: 600, ground: 540, node: (t) => <Ghar x={80} y={540} w={540} wallH={380} f={t} walls="tin" wallColor="#c5b7a0" seed={11} /> },
    ...shops.slice(0, 8).map((k, i): Tile => ({ name: `বাজারের দোকান: ${k}`, w: 360, h: 500, ground: 480, node: (t) => <Shop x={30} y={480} w={300} h={420} kind={k} f={t} seed={i + 3} /> })),
  ];
  return (
    <section className="space-y-4">
      <div className="card p-4 space-y-3">
        <h2 className="text-2xl font-bold">🏘️ ঘর, দোকান, স্কুল — অনেক ভেরিয়েশন</h2>
        <p className="text-sm opacity-80">৪ ধরনের চায়ের দোকান, ৩ ধরনের শিক্ষাপ্রতিষ্ঠান, ৯ ধরনের বাড়ি (মাটি/ইট/পাথর/টিন/পাট/বাঁশ/দোতলা), আর ১১ রকম বাজারের দোকান। স্কুলের গড়ন বাংলাদেশের টিনশেড/এলজিইডি একতলা ও আধা-পাকা ভবনের বিবরণ থেকে নেওয়া।</p>
        <TodPick v={tod} set={setTod} />
      </div>
      <div className="card p-4"><TileGrid tiles={tiles} env={{ tod }} f={f} cols="sm:grid-cols-2 lg:grid-cols-3" /></div>
    </section>
  );
}

// ═══════════ কাটঅ্যাওয়ে ও নতুন ঘর (লাইভ) ═══════════
const LIVE_KEYS = [...CUTAWAYS.map((s) => s.key), "bedroom", "kitchen-flat", "dining"];
export function Cutaways() {
  const [key, setKey] = useState("aerial-paddy");
  const [env, setEnv] = useState<Partial<Env>>({});
  const f = useTick(true);
  const story = STORY_BY_KEY[key];
  const tl = useMemo(() => { ENGINE.upgrade = true; return compile(key, 7); }, [key]);
  const ff = Math.min(tl.duration - 2, 60 + f);
  return (
    <section className="space-y-4">
      <div className="card p-4 space-y-3">
        <h2 className="text-2xl font-bold">🎥 ড্রোন ও বিশ্রামের শট + নতুন ঘর (লাইভ)</h2>
        <p className="text-sm opacity-80">নাটকীয় দৃশ্য বা মারামারির পরে চোখ জুড়াতে এই শটগুলো কাটঅ্যাওয়ে হিসেবে বসানো যায়। স্টুডিওর গল্প-তালিকাতেও এগুলো আছে। ড্রোন ভিউ আসল পারস্পেক্টিভ প্রজেকশনে আঁকা — ক্যামেরা সামনে উড়ে যায়, ধানের ঢেউ চলে।</p>
        <div className="flex flex-wrap gap-2">
          {LIVE_KEYS.map((k) => <button key={k} className={"btn !py-1 text-sm " + (k === key ? "" : "btn-ghost")} onClick={() => setKey(k)}>{SCENES[STORY_BY_KEY[k].scene].name}</button>)}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <TodPick v={(env.tod ?? SCENES[story.scene].defaultEnv?.tod ?? "noon") as Tod} set={(t) => setEnv({ ...env, tod: t })} />
        </div>
      </div>
      <Scaled label={SCENES[story.scene].name}>
        <EpisodeFrame tl={tl} f={ff} handheld={0} bubbles boil={false} grain={false} debug={false} env={env} upgrade />
      </Scaled>
      <p className="text-sm opacity-70">{SCENES[story.scene].blurb}</p>
    </section>
  );
}
