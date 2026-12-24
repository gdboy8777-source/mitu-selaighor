import React, { useEffect, useMemo, useRef, useState } from "react";
import { compile } from "./engine/timeline";
import { EpisodeFrame } from "./engine/Episode";
import { CUTAWAYS, LAB_STORIES, STORIES } from "./engine/stories";
import { SCENES } from "./engine/scenes";
import { LEGACY_SCENES } from "./engine/scenes/legacy";
import { ENGINE } from "./engine/fx";
import type { SceneId } from "./engine/types";
import { Env, LightProvider, SEASON_LABEL, TOD_LABEL, WEATHER_LABEL, DEFAULT_ENV } from "./engine/bd/light";
import { Patterns, Sky } from "./engine/bd/light";
import { FxDefs } from "./engine/bd/fx";
import { frand } from "./engine/math";
import { Rickshaw, VanGari, CNG, Bus, Truck, Nouka, Bicycle } from "./engine/bd/vehicles";
import { BambooClump, BananaClump, BetelPalm, CoconutPalm, DatePalm, JackfruitTree, JamunTree, Krishnachura, MangoTree, NeemTree, TalPalm, WaterHyacinth, Shapla, HayStack, LauMancha } from "./engine/bd/nature";
import { Ghar, KitchenHut, Mosque, Pucca, School, Shop, Tubewell } from "./engine/bd/buildings";
import type { ShopKind } from "./engine/bd/buildings";
import { Cow, Dog, Doyel, Duck, Egret, FishTray, Hurricane, Kingfisher, Poster, VegHeap, VesalNet, CotNet, ClayPot, Almirah, PowerPole } from "./engine/bd/props";
import { Goat, Hen } from "./engine/furniture";

export const useTick = (on: boolean) => {
  const [f, setF] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setF((x) => x + 1), 66);
    return () => clearInterval(id);
  }, [on]);
  return f;
};

export const Scaled: React.FC<{ children: React.ReactNode; label?: string; tone?: string }> = ({ children, label, tone = "#2f7f7a" }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((e) => setW(e[0].contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="relative">
      {label && <span className="absolute top-2 left-2 z-10 pill text-sm" style={{ background: tone, color: "#fff" }}>{label}</span>}
      <div ref={ref} className="w-full relative overflow-hidden border-[3px] border-ink rounded-xl bg-ink" style={{ aspectRatio: "16/9" }}>
        <div style={{ width: 1920, height: 1080, transform: `scale(${w / 1920})`, transformOrigin: "0 0", position: "absolute", left: 0, top: 0 }}>{children}</div>
      </div>
    </div>
  );
};

const sceneStory = (id: SceneId) => [...STORIES, ...CUTAWAYS, ...LAB_STORIES].find((s) => s.scene === id)!;
const SCENE_IDS = Object.keys(SCENES) as SceneId[];
const LEGACY_IDS = SCENE_IDS.filter((id) => LEGACY_SCENES[id]);

function EnvPick({ env, set }: { env: Partial<Env>; set: (e: Partial<Env>) => void }) {
  const sel = (label: string, key: keyof Env, map: Record<string, string>) => (
    <label className="flex items-center gap-2 text-sm font-bold">
      {label}
      <select className="border-[3px] border-ink rounded-lg px-2 py-1 bg-cream" value={(env[key] as string) ?? "auto"} onChange={(e) => set({ ...env, [key]: e.target.value === "auto" ? undefined : e.target.value })}>
        <option value="auto">অটো</option>
        {Object.entries(map).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </label>
  );
  return <div className="flex flex-wrap gap-4">{sel("সময়", "tod", TOD_LABEL)}{sel("আবহাওয়া", "weather", WEATHER_LABEL)}{sel("মৌসুম", "season", SEASON_LABEL)}</div>;
}

// ═══════════ আগে ↔ পরে ═══════════
export function BeforeAfter() {
  const [sid, setSid] = useState<SceneId>("tea-stall");
  const [seed, setSeed] = useState(7);
  const [f, setF] = useState(150);
  const [env, setEnv] = useState<Partial<Env>>({});
  const [play, setPlay] = useState(false);
  const tick = useTick(play);
  const story = sceneStory(sid);
  const { before, after } = useMemo(() => {
    ENGINE.upgrade = false;
    const b = compile(story.key, seed, {}, LEGACY_SCENES[sid]!);
    ENGINE.upgrade = true;
    const a = compile(story.key, seed);
    return { before: b, after: a };
  }, [story.key, seed, sid]);
  const fb = Math.min(before.duration - 2, f + tick);
  const fa = Math.min(after.duration - 2, f + tick);
  return (
    <section className="space-y-4">
      <div className="card p-4 space-y-3">
        <h2 className="text-2xl font-bold">🔍 আগে ↔ পরে — একই গল্প, একই সিড, একই ফ্রেম</h2>
        <p className="text-sm opacity-80">বাঁ দিকে v3 (পুরোনো দৃশ্য + পুরোনো রিগ), ডান দিকে v4 আপগ্রেড। স্লাইডার টেনে সময় বদলাও, বা ▶ চালাও। আবহাওয়া-সময় শুধু ডানদিকে (নতুন পরিবেশে) প্রযোজ্য।</p>
        <div className="flex flex-wrap gap-2">
          {LEGACY_IDS.map((id) => (
            <button key={id} className={"btn !py-1 text-sm " + (id === sid ? "" : "btn-ghost")} onClick={() => setSid(id)}>{SCENES[id].name}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <label className="flex items-center gap-2 font-bold">ফ্রেম <input type="range" min={0} max={Math.max(10, after.duration - 2)} value={f} onChange={(e) => setF(Number(e.target.value))} /> {f}</label>
          <label className="flex items-center gap-2 font-bold">সিড <input type="number" className="w-20 border-[3px] border-ink rounded-lg px-2 py-1 bg-cream" value={seed} onChange={(e) => setSeed(Math.max(0, Number(e.target.value) || 0))} /></label>
          <button className="btn !py-1" onClick={() => { setPlay(!play); }}>{play ? "⏸ থামাও" : "▶ চালাও"}</button>
          <EnvPick env={env} set={setEnv} />
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Scaled label="আগে · v3" tone="#a14f63">
          <EpisodeFrame tl={before} f={fb} handheld={0} bubbles boil={false} grain={false} debug={false} upgrade={false} />
        </Scaled>
        <Scaled label="পরে · v4 আপগ্রেড">
          <EpisodeFrame tl={after} f={fa} handheld={0} bubbles boil={false} grain={false} debug={false} env={env} upgrade />
        </Scaled>
      </div>
      <p className="text-sm opacity-70">{SCENES[sid].blurb}</p>
    </section>
  );
}

// ═══════════ আলো-আবহাওয়া ফিল্মস্ট্রিপ ═══════════
export function EnvStrip() {
  const [sid, setSid] = useState<SceneId>("courtyard");
  const story = sceneStory(sid);
  const tl = useMemo(() => { ENGINE.upgrade = true; return compile(story.key, 7); }, [story.key]);
  const combos: { l: string; e: Partial<Env> }[] = [
    { l: "সকাল", e: { tod: "morning", weather: "clear", season: "summer" } },
    { l: "দুপুর", e: { tod: "noon", weather: "clear", season: "summer" } },
    { l: "বিকেল", e: { tod: "afternoon", weather: "clear", season: "summer" } },
    { l: "গোধূলি", e: { tod: "dusk", weather: "clear", season: "summer" } },
    { l: "রাত", e: { tod: "night", weather: "clear", season: "summer" } },
    { l: "বৃষ্টি", e: { tod: "afternoon", weather: "rain", season: "summer" } },
    { l: "মেঘলা", e: { tod: "noon", weather: "cloudy", season: "summer" } },
    { l: "শীতের কুয়াশা", e: { tod: "morning", weather: "fog", season: "winter" } },
  ];
  return (
    <section className="card p-4 space-y-3">
      <h2 className="text-2xl font-bold">🌤️ একই দৃশ্য — ৮ রকম আলো ও আবহাওয়া</h2>
      <div className="flex flex-wrap gap-2">{SCENE_IDS.map((id) => <button key={id} className={"btn !py-1 text-sm " + (id === sid ? "" : "btn-ghost")} onClick={() => setSid(id)}>{SCENES[id].name}</button>)}</div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {combos.map((c) => (
          <div key={c.l}>
            <Scaled label={c.l}><EpisodeFrame tl={tl} f={170} handheld={0} bubbles={false} boil={false} grain={false} debug={false} env={c.e} upgrade /></Scaled>
          </div>
        ))}
      </div>
    </section>
  );
}

// ═══════════ গ্রামের ম্যাপ ═══════════
const PLACES: { id: SceneId; label: string; icon: string; x: number; y: number; note: string }[] = [
  { id: "tea-stall", label: "মোড়ের চায়ের দোকান", icon: "🍵", x: 820, y: 470, note: "হাট-বাজার পেরিয়ে মোড়ে, বট-আমতলায়" },
  { id: "courtyard", label: "বাড়ির উঠান", icon: "🏠", x: 330, y: 330, note: "ভিটার উপর মাটির ঘর, পাশে পুকুর" },
  { id: "ghat", label: "নদীর ঘাট", icon: "⛵", x: 1330, y: 360, note: "ইটের ঘাট, নৌকা, ওপারে মসজিদ" },
  { id: "bazaar", label: "হাটবাজার", icon: "🛒", x: 960, y: 610, note: "সবজি-পট্টি, মাছের শেড, সারি সারি দোকান" },
  { id: "street", label: "রাস্তার মোড় (উপজেলা)", icon: "🛣️", x: 1230, y: 700, note: "পাকা রাস্তা, বাস-সিএনজি-রিকশা" },
  { id: "lane", label: "গলি", icon: "🏘️", x: 560, y: 650, note: "বাজার-সংলগ্ন সরু গলি" },
  { id: "flat", label: "শহুরে ফ্ল্যাট", icon: "🏢", x: 1480, y: 620, note: "উপজেলা শহরের পাকা বিল্ডিং" },
  { id: "rainy-home", label: "বৃষ্টির রাতের ঘর", icon: "🌧️", x: 210, y: 520, note: "টিনের চালের ঘর, হারিকেন" },
];

export function VillageMap() {
  const [sel, setSel] = useState<SceneId>("courtyard");
  const f = useTick(true);
  const story = sceneStory(sel);
  const tl = useMemo(() => { ENGINE.upgrade = true; return compile(story.key, 7); }, [story.key]);
  const R = (k: string, i: number) => frand(k, i);
  const trees = Array.from({ length: 110 }).map((_, i) => ({ x: 40 + R("mx", i) * 1520, y: 40 + R("my", i) * 820, r: 10 + R("mr", i) * 14 }));
  const houses = Array.from({ length: 46 }).map((_, i) => ({ x: 80 + R("hx", i) * 1440, y: 90 + R("hy", i) * 760, w: 34 + R("hw", i) * 30, h: 22 + R("hh", i) * 16, c: ["#a9b4b8", "#b8a37a", "#9fb0a8", "#c4a090"][i % 4], a: (R("ha", i) - 0.5) * 24 }));
  const roads = "M -20,560 C 220,520 420,640 700,600 S 1100,560 1260,660 S 1500,700 1640,640";
  return (
    <section className="space-y-4">
      <div className="card p-4 space-y-3">
        <h2 className="text-2xl font-bold">🗺️ গ্রামের ম্যাপ — কোন দৃশ্য কোথায়</h2>
        <p className="text-sm opacity-80">ওপর থেকে দেখা একটা বাংলাদেশি গ্রাম: ধানক্ষেতের চৌখুপি, নদী, পুকুর, মসজিদ-ঈদগাহ-স্কুল-খেলার মাঠ, হাটবাজার, ভাঙা-ইটের রাস্তা। পিনে ক্লিক করলে সেই জায়গার দৃশ্য নিচে দেখাবে।</p>
        <svg viewBox="0 0 1600 900" className="w-full border-[3px] border-ink rounded-xl" style={{ background: "#9cc66a" }}>
          <defs>
            <linearGradient id="mp-river" x1="0" x2="1"><stop offset="0" stopColor="#7fb7c8" /><stop offset="1" stopColor="#5fa0b8" /></linearGradient>
            <pattern id="mp-pad" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M0,6 H26 M0,19 H26" stroke="#000" strokeOpacity="0.08" strokeWidth="2" /></pattern>
          </defs>
          {/* ধানক্ষেতের চৌখুপি */}
          {Array.from({ length: 46 }).map((_, i) => {
            const cx = (i % 9) * 190 - 20 + R("pf", i) * 30;
            const cy = Math.floor(i / 9) * 180 + R("pg", i) * 30;
            return <rect key={i} x={cx} y={cy} width={170 + R("pw", i) * 20} height={160} rx={10} fill={["#8fc25a", "#b9c75a", "#7fb552", "#cdbf55", "#6fae4e"][i % 5]} stroke="#4c7a34" strokeOpacity={0.5} strokeWidth={3} transform={`rotate(${(R("pr", i) - 0.5) * 4} ${cx} ${cy})`} />;
          })}
          <rect width={1600} height={900} fill="url(#mp-pad)" />
          {/* নদী */}
          <path d="M 1180,-20 C 1280,160 1520,200 1400,420 S 1560,720 1480,920 L 1640,920 L 1640,-20 Z" fill="url(#mp-river)" />
          <path d="M 1250,0 C 1340,160 1560,210 1440,420 S 1590,720 1520,900" stroke="#fff" strokeOpacity={0.5} strokeWidth={4} fill="none" strokeDasharray="12 18" strokeDashoffset={-f} />
          {/* পুকুর (অনেকগুলো – ছোট/বড়) */}
          {[[300, 250, 90, 56], [150, 400, 60, 40], [620, 220, 110, 66], [560, 420, 70, 44], [980, 190, 80, 50], [760, 760, 100, 60], [260, 740, 70, 46]].map(([x, y, rx, ry], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={rx + 14} ry={ry + 12} fill="#6c8f4a" />
              <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#5fa8c4" stroke="#3d7a96" strokeWidth={3} />
              <path d={`M ${x - rx * 0.5},${y - 6} q ${rx * 0.3},-8 ${rx * 0.6},0`} stroke="#fff" strokeOpacity={0.6} strokeWidth={3} fill="none" />
              <rect x={x + rx - 8} y={y - 10} width={22} height={20} fill="#b5755a" />
            </g>
          ))}
          {/* রাস্তা: ভাঙা ইটের সড়ক + মাটির পথ */}
          <path d={roads} stroke="#8a6a52" strokeWidth={46} fill="none" strokeLinecap="round" />
          <path d={roads} stroke="#b7957a" strokeWidth={34} fill="none" strokeLinecap="round" />
          <path d={roads} stroke="#fff" strokeOpacity={0.5} strokeWidth={3} fill="none" strokeDasharray="22 26" />
          <path d="M 330,300 C 380,420 520,520 700,600 M 820,600 C 840,460 820,330 760,180 M 960,590 C 1000,720 1050,820 1100,900" stroke="#c9a77c" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M 1230,650 L 1400,650" stroke="#6b6b70" strokeWidth={44} />
          {/* ঘরবাড়ি (ওপর থেকে চালের ছাদ) */}
          {houses.map((h, i) => (
            <g key={i} transform={`translate(${h.x},${h.y}) rotate(${h.a})`}>
              <rect x={3} y={4} width={h.w} height={h.h} fill="#000" opacity={0.18} />
              <rect width={h.w} height={h.h} fill={h.c} stroke="#555" strokeWidth={1.5} />
              {Array.from({ length: Math.floor(h.w / 7) }).map((_, k) => <line key={k} x1={k * 7 + 3} x2={k * 7 + 3} y1={0} y2={h.h} stroke="#fff" strokeOpacity={0.35} strokeWidth={1.4} />)}
              <line x1={0} x2={h.w} y1={h.h / 2} y2={h.h / 2} stroke="#444" strokeOpacity={0.4} strokeWidth={2} />
            </g>
          ))}
          {/* মসজিদ, ঈদগাহ, স্কুল ও খেলার মাঠ, মাদ্রাসা, গোরস্থান */}
          <g transform="translate(700,330)"><rect x={-30} y={-24} width={60} height={48} fill="#efe9d6" stroke="#2e8b6a" strokeWidth={4} /><circle r={16} fill="#2f9a74" stroke="#1d5a44" strokeWidth={3} /><circle cx={-40} cy={-32} r={6} fill="#2f9a74" /><circle cx={40} cy={-32} r={6} fill="#2f9a74" /><text y={50} textAnchor="middle" fontSize={20} fontWeight={700} fill="#1d3a2a">মসজিদ</text></g>
          <g transform="translate(1000,360)"><rect x={-90} y={-50} width={180} height={100} fill="#a9d86e" stroke="#fff" strokeWidth={4} /><rect x={-14} y={-50} width={28} height={30} fill="none" stroke="#fff" strokeWidth={3} /><rect x={-14} y={20} width={28} height={30} fill="none" stroke="#fff" strokeWidth={3} /><circle r={16} fill="none" stroke="#fff" strokeWidth={3} /><text y={72} textAnchor="middle" fontSize={20} fontWeight={700} fill="#27481a">খেলার মাঠ</text></g>
          <g transform="translate(1030,260)"><rect x={-70} y={-24} width={140} height={34} fill="#e9e2cf" stroke="#3a73b5" strokeWidth={4} /><text y={-32} textAnchor="middle" fontSize={20} fontWeight={700} fill="#1d3a5a">প্রাথমিক বিদ্যালয়</text></g>
          <g transform="translate(470,160)"><rect x={-44} y={-20} width={88} height={40} fill="#e8dfc2" stroke="#8a6a3a" strokeWidth={3} /><text y={40} textAnchor="middle" fontSize={18} fontWeight={700} fill="#3a2a10">মাদ্রাসা</text></g>
          <g transform="translate(120,150)"><rect x={-50} y={-26} width={100} height={52} fill="#bfdc8e" stroke="#fff" strokeWidth={3} strokeDasharray="8 6" /><text y={46} textAnchor="middle" fontSize={18} fontWeight={700} fill="#27481a">ঈদগাহ</text></g>
          <g transform="translate(900,740)"><rect x={-56} y={-24} width={112} height={48} fill="#d8c8a0" stroke="#6a5030" strokeWidth={3} /><text y={44} textAnchor="middle" fontSize={18} fontWeight={700} fill="#3a2a10">কবরস্থান</text></g>
          {/* বাজারের চত্বর */}
          <g transform="translate(960,610)">{Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-110 + (i % 6) * 38} y={-40 + Math.floor(i / 6) * 50} width={32} height={40} fill={["#d9503f", "#3a79b5", "#e3a83b", "#2f7a4a"][i % 4]} stroke="#333" strokeWidth={1.4} opacity={0.9} />)}</g>
          {/* গাছ – আম/কাঁঠাল/তাল/নারকেল/বাঁশঝাড় */}
          {trees.map((t, i) => <g key={i}><circle cx={t.x + 3} cy={t.y + 5} r={t.r} fill="#000" opacity={0.14} /><circle cx={t.x} cy={t.y} r={t.r} fill={["#3f7a3a", "#4f8a44", "#2f6a37", "#5a9a48"][i % 4]} /><circle cx={t.x - t.r * 0.3} cy={t.y - t.r * 0.3} r={t.r * 0.5} fill="#8fcc6a" opacity={0.55} /></g>)}
          {/* নৌকা */}
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${1340 + i * 40 + Math.sin(f / 20 + i) * 4},${200 + i * 210})`}><path d="M -26,0 Q 0,12 26,0 Q 0,-8 -26,0 Z" fill="#6b4a2e" stroke="#2b1d33" strokeWidth={2} /></g>)}
          {/* পিন */}
          {PLACES.map((p) => (
            <g key={p.id} transform={`translate(${p.x},${p.y})`} onClick={() => setSel(p.id)} style={{ cursor: "pointer" }}>
              <circle r={sel === p.id ? 34 : 28} fill={sel === p.id ? "#e3a83b" : "#fffaf0"} stroke="#2b1d33" strokeWidth={5} />
              <text textAnchor="middle" y={11} fontSize={32}>{p.icon}</text>
              <rect x={-90} y={38} width={180} height={30} rx={14} fill="#fffaf0" stroke="#2b1d33" strokeWidth={3} />
              <text textAnchor="middle" y={60} fontSize={19} fontWeight={700} fill="#2b1d33">{p.label}</text>
            </g>
          ))}
          <g transform="translate(60,840)"><rect x={-20} y={-34} width={420} height={60} rx={14} fill="#fffaf0" stroke="#2b1d33" strokeWidth={3} opacity={0.94} /><text x={0} y={-8} fontSize={18} fontWeight={700} fill="#2b1d33">🟩 ধানক্ষেত  🟦 পুকুর/নদী  🟫 ভাঙা-ইটের সড়ক  🌳 গাছ</text></g>
        </svg>
      </div>
      <div className="grid lg:grid-cols-[1fr_320px] gap-4 items-start">
        <Scaled label={`${PLACES.find((p) => p.id === sel)!.icon} ${SCENES[sel].name}`}>
          <EpisodeFrame tl={tl} f={150 + f} handheld={0} bubbles={false} boil={false} grain={false} debug={false} upgrade />
        </Scaled>
        <div className="card p-4 space-y-2">
          <h3 className="font-bold text-lg">{PLACES.find((p) => p.id === sel)!.label}</h3>
          <p className="text-sm">{PLACES.find((p) => p.id === sel)!.note}</p>
          <p className="text-sm opacity-80">{SCENES[sel].blurb}</p>
        </div>
      </div>
    </section>
  );
}

// ═══════════ অ্যাসেট গ্যালারি ═══════════
type Tile = { name: string; w: number; h: number; ground?: number; node: (f: number) => React.ReactNode; note?: string };
const SHOPS: ShopKind[] = ["mudi", "pharmacy", "salon", "sweets", "electric", "cloth", "shoe", "tea", "tailor", "grocery", "mobile"];

export function Gallery() {
  const [env, setEnv] = useState<Partial<Env>>({ tod: "noon" });
  const [play, setPlay] = useState(true);
  const f = useTick(play);
  const full: Env = { ...DEFAULT_ENV, ...env };
  const groups: { title: string; tiles: Tile[] }[] = [
    {
      title: "🛺 যানবাহন",
      tiles: [
        { name: "প্যাডেল রিকশা (বাঁশের গোল হুড, ঝালর, পেইন্টিং-প্যানেল, পিতলের ফুলদানি)", w: 620, h: 440, node: (t) => <Rickshaw x={300} y={400} f={t} s={1.2} /> },
        { name: "রিকশা (হুড নামানো, লাল)", w: 620, h: 440, node: (t) => <Rickshaw x={300} y={400} f={t} s={1.2} hood="#2f7a9a" art={2} hoodUp={false} moving={false} /> },
        { name: "ব্যাটারি/প্যাডেল ভ্যানগাড়ি – সবজি", w: 700, h: 440, node: (t) => <VanGari x={380} y={400} f={t} load="veg" /> },
        { name: "ভ্যানগাড়ি – ধানের বস্তা", w: 700, h: 440, node: (t) => <VanGari x={380} y={400} f={t} load="rice" dir={-1} /> },
        { name: "সিএনজি অটোরিকশা (মেটাল খাঁচা)", w: 620, h: 440, node: (t) => <CNG x={320} y={400} f={t} s={1.15} /> },
        { name: "লোকাল বাস (ট্রাক-আর্ট, ছাদে মাল) – মানুষের চেয়ে অনেক বড়", w: 1400, h: 700, ground: 660, node: (t) => <Bus x={720} y={660} f={t} s={1.0} /> },
        { name: "ট্রাক", w: 1000, h: 520, ground: 480, node: (t) => <Truck x={520} y={480} f={t} s={0.95} /> },
        { name: "ছইওয়ালা নৌকা", w: 900, h: 420, ground: 380, node: (t) => <Nouka x={500} y={380} f={t} s={1.05} /> },
        { name: "সাইকেল", w: 460, h: 300, ground: 270, node: (t) => <Bicycle x={240} y={270} f={t} s={1.3} /> },
      ],
    },
    {
      title: "🏠 ঘরবাড়ি ও দালান",
      tiles: [
        { name: "মাটির ঘর – টিনের চৌচালা, দাওয়া, ভিটা", w: 1000, h: 700, ground: 640, node: (t) => <Ghar x={120} y={640} w={760} f={t} walls="mud" seed={2} scribble peel /> },
        { name: "টিনের ঘর (টিনের বেড়া)", w: 1000, h: 700, ground: 640, node: (t) => <Ghar x={120} y={640} w={760} f={t} walls="tin" seed={4} wallColor="#9fb4a8" /> },
        { name: "বাঁশ-পাটকাঠির ঘর (কাঁচা), খড়ের চাল", w: 1000, h: 700, ground: 640, node: (t) => <Ghar x={120} y={640} w={760} f={t} walls="bamboo" roof="thatch" seed={6} /> },
        { name: "রান্নাঘর – মাটির চুলা, হাঁড়ি, জ্বালানি কাঠ", w: 760, h: 560, ground: 520, node: (t) => <KitchenHut x={100} y={520} w={540} f={t} /> },
        { name: "পাকা বিল্ডিং – ছাদের রড, ট্যাংক, এসি, ডিশ", w: 760, h: 900, ground: 860, node: (t) => <Pucca x={100} y={860} w={520} floors={3} f={t} seed={5} /> },
        { name: "মসজিদ (মাইক, গম্বুজ, মিনার)", w: 1100, h: 860, ground: 800, node: (t) => <Mosque x={550} y={800} f={t} s={0.95} /> },
        { name: "প্রাথমিক বিদ্যালয়", w: 1100, h: 560, ground: 520, node: (t) => <School x={60} y={520} w={860} f={t} /> },
        { name: "নলকূপ", w: 360, h: 300, ground: 270, node: (t) => <Tubewell x={160} y={270} f={t} s={1.2} /> },
      ],
    },
    {
      title: "🏪 হাটবাজারের দোকান",
      tiles: SHOPS.map((k, i) => ({ name: `দোকান: ${k}`, w: 360, h: 500, ground: 480, node: (t: number) => <Shop x={30} y={480} w={300} h={420} kind={k} f={t} seed={i + 1} /> })),
    },
    {
      title: "🌳 গাছপালা",
      tiles: [
        { name: "আম গাছ", w: 700, h: 640, ground: 620, node: (t) => <MangoTree x={350} y={620} f={t} /> },
        { name: "কাঁঠাল গাছ (কাণ্ডে ফল)", w: 600, h: 640, ground: 620, node: (t) => <JackfruitTree x={300} y={620} f={t} /> },
        { name: "জাম গাছ", w: 600, h: 640, ground: 620, node: (t) => <JamunTree x={300} y={620} f={t} /> },
        { name: "নিম গাছ", w: 640, h: 640, ground: 620, node: (t) => <NeemTree x={320} y={620} f={t} /> },
        { name: "কৃষ্ণচূড়া (গ্রীষ্মে ফোটে)", w: 700, h: 640, ground: 620, node: (t) => <Krishnachura x={350} y={620} f={t} /> },
        { name: "তাল গাছ", w: 360, h: 860, ground: 840, node: (t) => <TalPalm x={140} y={840} f={t} h={720} /> },
        { name: "খেজুর গাছ (শীতে রসের হাঁড়ি)", w: 400, h: 620, ground: 600, node: (t) => <DatePalm x={180} y={600} f={t} h={380} /> },
        { name: "নারকেল গাছ", w: 460, h: 820, ground: 800, node: (t) => <CoconutPalm x={230} y={800} f={t} h={640} /> },
        { name: "সুপারি গাছ", w: 300, h: 660, ground: 640, node: (t) => <BetelPalm x={150} y={640} f={t} /> },
        { name: "কলাগাছ (কাঁদি)", w: 480, h: 420, ground: 400, node: (t) => <BananaClump x={240} y={400} f={t} bunch /> },
        { name: "বাঁশঝাড়", w: 520, h: 780, ground: 760, node: (t) => <BambooClump x={260} y={760} f={t} /> },
        { name: "লাউ মাচা", w: 420, h: 280, ground: 260, node: (t) => <LauMancha x={80} y={260} w={260} f={t} /> },
        { name: "খড়ের গাদা", w: 320, h: 280, ground: 260, node: () => <HayStack x={160} y={260} /> },
        { name: "কচুরিপানা (ফুলসহ) ও শাপলা", w: 560, h: 150, ground: 100, node: (t) => <g><WaterHyacinth x={40} y={90} w={240} f={t} /><Shapla x={300} y={90} w={230} f={t} /></g> },
      ],
    },
    {
      title: "🐄 প্রাণী ও পাখি",
      tiles: [
        { name: "গরু (ঘাস খাচ্ছে)", w: 520, h: 340, ground: 320, node: (t) => <Cow x={260} y={320} f={t} s={1.1} /> },
        { name: "গরু (সাদা-কালো)", w: 520, h: 340, ground: 320, node: (t) => <Cow x={260} y={320} f={t} s={1.1} coat="spot" walk dir={-1} /> },
        { name: "কুকুর", w: 360, h: 220, ground: 200, node: (t) => <Dog x={180} y={200} f={t} s={1.4} /> },
        { name: "ছাগল ও মুরগি", w: 440, h: 260, ground: 230, node: (t) => <g><Goat x={130} y={230} f={t} /><Hen x={340} y={230} f={t} s={1.2} /></g> },
        { name: "হাঁস", w: 300, h: 150, ground: 120, node: (t) => <g><Duck x={90} y={110} f={t} s={1.5} /><Duck x={200} y={118} f={t} s={1.3} dir={-1} ph={2} /></g> },
        { name: "মাছরাঙা", w: 240, h: 220, ground: 200, node: (t) => <Kingfisher x={110} y={170} f={t} s={2.2} /> },
        { name: "দোয়েল", w: 260, h: 220, ground: 200, node: (t) => <Doyel x={120} y={180} f={t} s={2} /> },
        { name: "বক", w: 260, h: 320, ground: 300, node: (t) => <Egret x={100} y={300} f={t} s={1.5} /> },
      ],
    },
    {
      title: "🪔 ঘরের ভেতরের ও বাজারের ছোট জিনিস",
      tiles: [
        { name: "হারিকেন", w: 260, h: 240, ground: 200, node: (t) => <Hurricane x={130} y={200} f={t} s={1.8} /> },
        { name: "মশারিওয়ালা খাট", w: 620, h: 560, ground: 480, node: (t) => <CotNet x={70} y={480} w={480} f={t} /> },
        { name: "আলমিরা ও কলস", w: 360, h: 440, ground: 420, node: () => <g><Almirah x={20} y={420} w={180} h={380} /><ClayPot x={280} y={420} s={1.3} /></g> },
        { name: "মাছের ডালা (ইলিশ/রুই/পুঁটি/কই)", w: 760, h: 180, ground: 150, node: (t) => <g>{(["ilish", "rui", "small", "koi"] as const).map((k, i) => <FishTray key={k} x={10 + i * 185} y={150} w={170} kind={k} f={t} seed={i + 2} />)}</g> },
        { name: "সবজির ঢিবি", w: 900, h: 140, ground: 110, node: () => <g>{(["tomato", "potato", "chili", "eggplant", "greens", "pumpkin", "onion", "cauli"] as const).map((k, i) => <VegHeap key={k} x={70 + i * 110} y={110} w={90} kind={k} seed={i} />)}</g> },
        { name: "ভোটের পোস্টার, সিনেমা, কোচিং, মেলা", w: 760, h: 240, ground: 200, node: () => <g>{(["vote", "cinema", "coaching", "mela", "torn"] as const).map((k, i) => <Poster key={k} x={20 + i * 145} y={20} w={120} h={170} kind={k} seed={i + 1} />)}</g> },
        { name: "বিদ্যুতের খুঁটি (ট্রান্সফর্মার, পোস্টার)", w: 360, h: 760, ground: 740, node: () => <PowerPole x={180} y={740} h={700} transformer poster /> },
        { name: "ভেসাল জাল (মাচা + বাঁশের ত্রিভুজ ফ্রেম)", w: 520, h: 420, ground: 380, node: (t) => <VesalNet x={150} y={380} f={t} s={1.1} /> },
      ],
    },
  ];
  return (
    <section className="space-y-4">
      <div className="card p-4 space-y-3">
        <h2 className="text-2xl font-bold">🧰 নতুন অ্যাসেট-ভান্ডার — আলো বদলালে সবকিছুর ছায়া-টোনও বদলায়</h2>
        <div className="flex flex-wrap gap-4 items-center">
          <EnvPick env={env} set={setEnv} />
          <button className="btn !py-1" onClick={() => setPlay(!play)}>{play ? "⏸ অ্যানিমেশন থামাও" : "▶ চালাও"}</button>
        </div>
      </div>
      {groups.map((g) => (
        <div key={g.title} className="card p-4 space-y-3">
          <h3 className="text-xl font-bold">{g.title}</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {g.tiles.map((t) => (
              <figure key={t.name} className="space-y-1">
                <svg viewBox={`0 0 ${t.w} ${t.h}`} className="w-full border-[3px] border-ink rounded-xl" style={{ background: "#fff" }}>
                  <LightProvider env={full} f={f}>
                    <Patterns />
                    <FxDefs />
                    <Sky x0={0} w={t.w} h={t.h} clouds={1} horizon={t.h} />
                    <rect x={0} y={t.ground ?? t.h - 20} width={t.w} height={t.h} fill={full.season === "winter" ? "#a8b070" : "#7cb04e"} opacity={0.95} />
                    <rect x={0} y={t.ground ?? t.h - 20} width={t.w} height={10} fill="#000" opacity={0.1} />
                    {t.node(f)}
                  </LightProvider>
                </svg>
                <figcaption className="text-sm font-semibold leading-snug">{t.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
