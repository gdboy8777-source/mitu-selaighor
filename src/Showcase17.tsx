import React, { useMemo, useState } from "react";
import { Player } from "@remotion/player";
import "./engine/motion";
import "./engine/stories17";
import { compile } from "./engine/timeline";
import { EpisodeView, EpisodeProps } from "./engine/Episode";
import { CALM } from "./engine/cinema/rules";
import { CLIP_SITE } from "./engine/motion/sites";
import audit from "./assets/v17/audit.json";
import v16 from "./assets/v16/audit.json";
import imgBefore from "./assets/v17/before_work_sites.jpg";
import imgAfter from "./assets/v17/after_work_sites.jpg";
import imgMorning from "./assets/v17/morning.jpg";
import imgCBefore from "./assets/v17/courtyard_before.jpg";
import imgCAfter from "./assets/v17/courtyard_after.jpg";

const props = (tl: unknown) => ({ tl, handheld: 0, bubbles: true, boil: false, grain: false, debug: false, env: {}, upgrade: true, rain: 0, thunder: false, subs: true, mascot: false, yearCards: true, cinema: true } as unknown as EpisodeProps);
const STORIES: [string, string][] = [["v17-village-morning", "🍲 গ্রামের সকাল (স্টেশন-ডেমো)"], ["courtyard", "🏡 উঠান"], ["d-courtyard-report", "👵 পারিবারিক ড্রামা"], ["ghat", "🛶 ঘাট"], ["bazaar", "🛒 হাট"], ["tea-stall", "🍵 চায়ের দোকান"]];

const CRITIQUE: [string, string, string, string][] = [
  ["🍲 শূন্যে রান্না (দর্শক+অ্যানিমেটর)", "মা হাঁড়ি হাতে ধরে বুকের সামনে শূন্যে নাড়ছে; কড়াই/তাওয়া/শিল/বোর্ড/গরু/গাছ কিছুই নেই — ৫০৩ ক্লিপের মাত্র ১২টির রিগ ছিল, আর সেগুলোও নিজে হাঁড়ি এঁকে হাতের সাথে বয়ে বেড়াত।", "WORK-SITES: ৬ ধরনের স্থির স্টেশন (চুলা ৩-মুখ, পাটাতন ৩-স্টেশন, গরু+বালতি, তুলসীমঞ্চ, ধানখেত, কাপড়ের দড়ি) ফ্রেম ০ থেকে; চরিত্র আগে হেঁটে পৌঁছায়; হাতের উচ্চতা মেপে (`_hand.ts`) তল বসানো; আগুন/ধোঁয়া/কুচি/ধারা/দুধ ক্লিপ-অগ্রগতি থেকে।", "১১/১১ ক্লিপ বস্তুসহ"],
  ["🎥 ক্যামেরা তবু ছুটত (পরিচালক)", "v16-তেও p95 গতি ২৯২px/s; হাঁটার পেছনে ঘনঘন অনুসরণ; জুম-পাম্প।", "zero-phase স্লিউ-লিমিটার (গতি ≤ ৭২ বিশ্ব-px/s, জুম ≤ ৫%/s) + দীর্ঘ-হাঁটা-সীমা ৭০০px — বক্তা ফ্রেমের বাইরে যায়নি।", "প্যান ৫৭→২৮ px/s"],
  ["🌳 সামনের গাছ মুখ ঢাকত (দর্শক)", "প্যারালাক্স-১.৪৫ ফোরগ্রাউন্ড গুঁড়ি ক্যামেরা সরলে চরিত্রের মুখের ওপর দিয়ে যেত।", "FRONT-EDGE-ONLY: সামনের লেয়ার কেবল দুই কিনারার ~১৮%; মাঝের ৬৪% ফেড-আউট (Episode CSS-mask + still-renderer SVG-mask)।", "মুখ-ঢাকা ০"],
  ["🐓 মোরগ/কুকুর পায়ের সামনে (দর্শক)", "দাঁড়ানো মানুষকে প্রাণী অর্ধেক দূরত্বে 'হুমকি' ধরত; মোরগ বসে থাকত দুজনের পায়ের সামনে।", "ব্যক্তিগত-দূরত্ব ×১.৩ (দাঁড়ানো)/×০.৯ (বসা) + ছোট-প্রাণী ফাঁকা-x সরণ (একজনকে এড়িয়ে আরেকজনের সামনে নয়)।", "বড় প্রাণী কাছে ৬.৫%"],
];

export default function Showcase17() {
  const [key, setKey] = useState("v17-village-morning");
  const tl = useMemo(() => compile(key, 3), [key]);
  const a = audit as Record<string, any>, b = (v16 as any).after as Record<string, any>;
  const rows: [string, string, string][] = [["camPanPxPerSec", "ক্যামেরা-প্যান (px/সেকেন্ড)", "↓"], ["camSpeedP95PxPerSec", "ক্যামেরার সর্বোচ্চ-গতি p95 (px/সেকেন্ড)", "↓"], ["zoomChangePerMin", "জুম-পরিবর্তন / মিনিট", "↓"], ["reversalsPerMin", "দিক-বদল / মিনিট", "↓"], ["whips", "হুইপ-প্যান", "০"], ["speakerOutOfFrame", "বক্তা ফ্রেমের বাইরে", "০"], ["popOut", "দৃশ্যমান জায়গায় মিলিয়ে যাওয়া", "০"], ["popIn", "শূন্য থেকে আসা", "০"], ["bigFaunaNearActorPct", "গরু/ছাগল চরিত্রের কাছে (% ফ্রেম)", "↓"]];
  const Img: React.FC<{ s: string; t: string }> = ({ s, t }) => (<div className="mb-3"><div className="pill mb-1">{t}</div><img src={s} className="w-full rounded-xl border-[3px] border-ink" /></div>);
  return (
    <div className="space-y-5 p-3">
      <div className="card p-4">
        <h2 className="text-2xl font-extrabold">🎬 v17 — লজিক্যাল পরিচালক: কাজের-স্টেশন · আরও শান্ত ক্যামেরা · ফাঁকা-মুখ</h2>
        <p className="text-sm opacity-80">সব আগের অ্যাসেট/অপশন/ক্লিপ অক্ষত (v16 ও আগের ইঞ্জিনের কপি: <code>src/legacy15/</code>)। অডিট-লুপে চালানো: আসল স্টিল দেখা → তিন-চোখে ক্রিটিক → ঠিক → আবার। গাইড: <code>docs/V17_PREVENTION_GUIDE.md</code> · <code>src/AGENT_RULES.md §১৩</code>।</p>
        <p className="text-sm mt-1">স্টেশন-ক্লিপ: {Object.keys(CLIP_SITE).join(" · ")} · CALM: pan ≤ {(CALM as any).maxPanPxPerFrame * 30}px/s, walk-track ≥ {CALM.walkTrackMinPx}px</p>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">📊 আসল মেট্রিক্স (৫০টি গল্প-রান, ~৪৮ মিনিট ফুটেজ)</h3>
        <table className="w-full text-sm"><thead><tr className="text-left"><th>মাপ</th><th>v16</th><th>v17</th><th>লক্ষ্য</th></tr></thead><tbody>
          {rows.map(([k, l, g]) => <tr key={k} className="border-t"><td className="py-1">{l}</td><td className="text-red-700 font-bold">{String(b[k] ?? "—")}</td><td className="text-green-700 font-bold">{String(a[k])}</td><td>{g}</td></tr>)}
        </tbody></table>
        <p className="text-xs mt-1">v16 কলামের p95 ছিল ২৯২ (v17 অডিটে মাপা বেসলাইন)। validate: critical {a.validateCritical} / major {a.validateMajor} (অপরিবর্তিত বেসলাইন; নতুন = ০)।</p>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">🎞️ লাইভ (v17)</h3>
        <div className="flex flex-wrap gap-2 mb-3">{STORIES.map(([k, l]) => <button key={k} className={"btn !py-1 text-sm " + (key === k ? "" : "btn-ghost")} onClick={() => setKey(k)}>{l}</button>)}</div>
        <div className="border-[3px] border-ink rounded-2xl overflow-hidden bg-black"><Player key={key} component={EpisodeView as React.ComponentType<any>} inputProps={props(tl) as any} durationInFrames={Math.max(30, tl.duration)} fps={30} compositionWidth={1920} compositionHeight={1080} style={{ width: "100%" }} controls /></div>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">🖼️ আগে ↔ এখন (একই ক্লিপ, একই ফ্রেম-পয়েন্ট)</h3>
        <Img s={imgBefore} t="আগে: স্টিরপট · রুটি · কড়াই · কোটা · বাটা · মাখা · দুধ-দোয়ানো · জল-দেওয়া — সবই শূন্যে / খেলার মাঠে" />
        <Img s={imgAfter} t="এখন: প্রতিটির স্থির স্টেশন (চুলা, পাটাতন, গরু+বালতি, তুলসীমঞ্চ, কাপড়ের দড়ি)" />
        <Img s={imgMorning} t="ডেমো-গল্প 'গ্রামের সকাল': ফ্রেম ০ থেকে স্টেশন আছে → চরিত্র হেঁটে আসে → কাজ → ক্যামেরা শান্ত" />
        <div className="grid md:grid-cols-2 gap-3"><Img s={imgCBefore} t="উঠান: মোরগ চরিত্রের সামনে-পায়ে" /><Img s={imgCAfter} t="উঠান: প্রাণী পাশে সরে, সামনে ঝাপসা গাছ নেই" /></div>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">🔧 সমালোচনা (দর্শক · পরিচালক · অ্যানিমেটর) → সমাধান → ফল</h3>
        {CRITIQUE.map(([t, bad, fix, res]) => <div key={t} className="border-t py-2"><div className="font-bold">{t} <span className="pill !py-0 !px-2 ml-1" style={{ background: "#c6e3c0" }}>{res}</span></div><div className="text-sm"><span className="text-red-700">আগে:</span> {bad}</div><div className="text-sm"><span className="text-green-700">এখন:</span> {fix}</div></div>)}
      </div>
    </div>
  );
}
