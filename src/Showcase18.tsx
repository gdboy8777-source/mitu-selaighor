import React, { useMemo, useState } from "react";
import { Player } from "@remotion/player";
import "./engine/motion";
import "./engine/stories17";
import { compile } from "./engine/timeline";
import { EpisodeView, EpisodeProps } from "./engine/Episode";
import { CALM, FAUNA18 } from "./engine/cinema/rules";
import audit18 from "./assets/v18/audit.json";
import audit17 from "./assets/v17/audit.json";
import bCourt from "./assets/v18/before_courtyard.jpg";
import aCourt from "./assets/v18/after_courtyard.jpg";
import bGhat from "./assets/v18/before_ghat.jpg";
import aGhat from "./assets/v18/after_ghat.jpg";
import bPano from "./assets/v18/before_pano.jpg";
import aPano from "./assets/v18/after_pano.jpg";
import bBaz from "./assets/v18/before_bazaar.jpg";
import aBaz from "./assets/v18/after_bazaar.jpg";
import bTea from "./assets/v18/before_tea.jpg";
import aTea from "./assets/v18/after_tea.jpg";

const props = (tl: unknown) => ({ tl, handheld: 0, bubbles: true, boil: false, grain: false, debug: false, env: {}, upgrade: true, rain: 0, thunder: false, subs: true, mascot: false, yearCards: true, cinema: true } as unknown as EpisodeProps);
const STORIES: [string, string][] = [["courtyard", "🏡 উঠান"], ["ghat", "🛶 ঘাট"], ["d-courtyard-report", "👵 পারিবারিক ড্রামা"], ["bazaar", "🛒 হাট"], ["tea-stall", "🍵 চায়ের দোকান"], ["v17-village-morning", "🍲 গ্রামের সকাল"]];

// [শিরোনাম, দর্শক/পরিচালক/অ্যানিমেটর-ক্রিটিক, সমাধান, ফল]
const CRITIQUE: [string, string, string, string][] = [
  ["🎥 ক্যামেরা বড্ড কাছে (দর্শক)", "ডিফল্ট ফ্রেম গড়ে ১.৩৬× জুম (সর্বোচ্চ ২.০×); সিনেমা-কাট CU ৩.০×, ECU ৪.২× + ভিনিয়েট। ছবির ~২৬% সবসময় কাটা — পরিবেশ দেখা যায় না, পাশের মানুষ অর্ধেক কাটা পড়ে।", "CALM v18: solo ১.১৪, সর্বোচ্চ ১.৩, গ্রুপ ১.২৪, ইনসার্ট ১.৫, সিনেমা-কাট ≤ ২.১ (ECU ≤ ২.৫), ভিনিয়েট/DOF অর্ধেক।", "জুম-বদল ১.১১ → ০.৬২/মিনিট"],
  ["🧍 পাশের মানুষ কাটা পড়ে (পরিচালক)", "ফ্রেম কেবল বক্তা+শ্রোতাকে ধরত; পাশে বসা দাদি/বাইস্ট্যান্ডার কিনারায় অর্ধেক কাটা।", "BYSTANDER-IN-FRAME: ≤ ৫৬০px-এর ভেতরের সব দৃশ্যমান চরিত্রকে দুই পাশে ১৫০px ফাঁকসহ ফ্রেমে আনা; দরকারে জুম কমে।", "উঠান f900/f1200: সবাই পুরো ফ্রেমে"],
  ["💬 ওয়াইড করতে গিয়ে বাবল মুখ ঢাকল (অ্যানিমেটর)", "ওয়াইড জুমে ধীর-স্লিউ-লিমিটের জন্য ক্যামেরা বাবলের আগে গ্রুপ-ফ্রেমে পৌঁছাত না → critical ৪→৬।", "সংলাপ-শট ৯৬ ফ্রেম আগে থেকে ধীরে গড়ায় (`CALM.lineLeadFrames`) — গতি বাড়েনি, বরং আরও মসৃণ।", "critical আবার ৪ (বেসলাইন)"],
  ["🐄 গরু চরিত্রের গায়ে/ঘাসহীন বালুতে (দর্শক)", "গরু/ছাগলের জায়গা কোডে-বাঁধা x (ঘাটে ২০৬০) — চরিত্র ঠিক সেই প্রবেশপথ দিয়েই ঢোকে; বালুচরে চরছে।", "SETTLE-FAUNA: প্রাণী-প্রতি দৃশ্যের x-অক্ষে প্রার্থী-জায়গা, চরিত্রদের আসল চলাচল-পথ মাপা; বড় প্রাণী ≥ ৪৩০px দূরে, মঞ্চের কিনারায়; দুটি প্রাণী একে অপরের গায়ে নয়।", "গরু-চরিত্রের কাছে ৬.৫% → ০.৬%"],
  ["🐓 মোরগ/কুকুর পায়ের সামনে (দর্শক)", "ছোট প্রাণীর ঘর স্থির বসানো; চরিত্র যেখানে দাঁড়ায় সেখানেই।", "একই SETTLE-FAUNA, ছোট প্রাণীর জন্য ৩০০px পরিষ্কার-ব্যাসার্ধ।", "উঠান f1200: ছেলেটির পা পরিষ্কার"],
  ["🏞️ ঘাটের প্যানোরামা ফাঁকা (অ্যানিমেটর)", "`river` ডানায় সব উপাদান X(980…1700) দিয়ে বসত → x = ২৯০০–৩৬০০ / −১০৬০…−১৭০০, প্যানোরামা সীমা −৯০০…২৮২০-এর বাইরে। বেড়া, কাপড়ের দড়ি, মুরগি, ধোঁয়া সব অদৃশ্য — প্যানে \"ডিজাইন করা অংশ\" আর \"এক্সট্রা অংশ\"-এর তফাত চোখে পড়ত।", "দুই ডানা সীমার ভেতরে: বেড়া, কুঁড়ে-রান্নাঘর, গোয়াল, কাপড়ের দড়ি, কাশফুল, ঘাস, কলসি, হাঁস, মুরগি, ধোঁয়া, পথচারী।", "ঘাট-ডানা ফাঁকা → ঘন"],
  ["🛋️ হাঁটতে গিয়ে সোফায় ঢোকা (অ্যানিমেটর)", "A* পাথফাইন্ডার গন্তব্যের চারপাশের ৫০px \"মুক্ত\" ধরত — গন্তব্য সোফার পাশে হলে শেষ পা আসবাব কেটে ঢুকত।", "NO-FREE-HALO: গন্তব্য নিজে বৈধ হলে আসবাবের ছাড় নেই (মানুষের ছাড় আগের মতো)।", "flat (seed 3): আসবাবে-ঢোকা ফ্রেম ৫৭৪–৫৯৮ → ৫৭৪–৫৮৬; seed 8 অপরিবর্তিত (জানা বাকি); অন্য দৃশ্যে রিগ্রেশন ০"],
  ["🗣️ ক্রেতা বিক্রেতার মুখ ঢাকে (দর্শক)", "'কাছে দাঁড়াও' গন্তব্য কাউন্টার-বিক্রেতার ঠিক সামনে — ক্রেতার মাথা বিক্রেতার মুখ ঢাকে।", "FACE-CLEAR: ঠিক সামনে (<৬০px) হলে ৭৮px পাশে (৩/৪ কোণ) — হাত নাগালে থাকে (১২৮px-এ হাতবদল ভাঙছিল, তাই কমানো)।", "নতুন critical ০"],
];

const ROWS: [string, string][] = [["camPanPxPerSec", "ক্যামেরা-প্যান (px/সেকেন্ড)"], ["camSpeedP95PxPerSec", "ক্যামেরা-গতি p95 (px/সেকেন্ড)"], ["zoomChangePerMin", "জুম-পরিবর্তন / মিনিট"], ["reversalsPerMin", "ক্যামেরা দিক-বদল / মিনিট"], ["bigFaunaNearActorPct", "গরু/ছাগল চরিত্রের কাছে (%)"], ["popOut", "চরিত্র মাঝপথে অদৃশ্য"], ["popIn", "চরিত্র মাঝপথে উদয়"], ["speakerOutOfFrame", "বক্তা ফ্রেমের বাইরে"], ["issuesError", "কম্পাইল-এরর"], ["validateCritical", "validate critical"], ["validateMajor", "validate major"]];

const Pair: React.FC<{ b: string; a: string; tb: string; ta: string }> = ({ b, a, tb, ta }) => (
  <div className="grid gap-2 mb-4">
    <div><div className="pill mb-1" style={{ background: "#f3c9c0" }}>আগে (v17) — {tb}</div><img src={b} className="w-full rounded-xl border-[3px] border-ink" /></div>
    <div><div className="pill mb-1" style={{ background: "#c6e3c0" }}>এখন (v18) — {ta}</div><img src={a} className="w-full rounded-xl border-[3px] border-ink" /></div>
  </div>
);

export default function Showcase18() {
  const [key, setKey] = useState("courtyard");
  const tl = useMemo(() => compile(key, 3), [key]);
  const a = audit18 as Record<string, any>, b = audit17 as Record<string, any>;
  return (
    <div className="space-y-5 p-3">
      <div className="card p-4">
        <h2 className="text-2xl font-extrabold">🎬 v18 — দর্শকের চোখে অডিট: ফ্রেমিং-শান্তি · প্রাণী-জায়গা · প্যানোরামা-ফিক্স · নেভিগেশন</h2>
        <p className="text-sm opacity-80">কিছুই মোছা/কমানো হয়নি — সব আগের অ্যাসেট, ক্লিপ, দৃশ্য, অপশন ও ট্যাব অক্ষত। শুধু ঠিক ও উন্নত। আগের ইঞ্জিন-কপি: <code>src/legacy15/</code>। ডক: <code>docs/V18_PREVENTION_GUIDE.md</code>, <code>docs/CHANGELOG_v18.md</code>।</p>
        <p className="text-sm mt-1">CALM v18: solo {CALM.soloZoom} · max {CALM.maxZoom} · group {CALM.groupZoomMax} · cinema ≤ {CALM.cinemaZMax} · bystander {CALM.bystanderPx}px · fauna-clear {FAUNA18.bigClearPx}/{FAUNA18.smallClearPx}px</p>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">📊 আসল মেট্রিক্স (৫০টি গল্প-রান, ~৪৮ মিনিট ফুটেজ)</h3>
        <table className="w-full text-sm"><thead><tr className="text-left"><th>মাপ</th><th>v17</th><th>v18</th></tr></thead><tbody>
          {ROWS.map(([k, l]) => <tr key={k} className="border-t"><td className="py-1">{l}</td><td className="text-red-700 font-bold">{String(b[k] ?? "—")}</td><td className="text-green-700 font-bold">{String(a[k])}</td></tr>)}
        </tbody></table>
        <p className="text-xs mt-1">validate critical ৪ = সব পুরোনো <code>flat</code> ফ্ল্যাটের (আসবাব-ঘেঁষা হাতবদল ও পায়ের নাগাল) — জানা বাকি, ডক দেখো। নতুন critical/major = ০।</p>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">🎞️ লাইভ (v18 ইঞ্জিন)</h3>
        <div className="flex flex-wrap gap-2 mb-3">{STORIES.map(([k, l]) => <button key={k} className={"btn !py-1 text-sm " + (key === k ? "" : "btn-ghost")} onClick={() => setKey(k)}>{l}</button>)}</div>
        <div className="border-[3px] border-ink rounded-2xl overflow-hidden bg-black"><Player key={key} component={EpisodeView as React.ComponentType<any>} inputProps={props(tl) as any} durationInFrames={Math.max(30, tl.duration)} fps={30} compositionWidth={1920} compositionHeight={1080} controls style={{ width: "100%", aspectRatio: "16/9" }} /></div>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">🖼️ আগে ↔ এখন (আসল ইঞ্জিন, আসল ক্যামেরা, একই গল্প ও ফ্রেম)</h3>
        <Pair b={bCourt} a={aCourt} tb="উঠান: ক্যামেরা ঘনঘন ক্লোজ, দাদি কাটা, মোরগ ছেলের পায়ের সামনে" ta="উঠান: ওয়াইড-মিডিয়াম, সবাই ফ্রেমে, পা পরিষ্কার" />
        <Pair b={bGhat} a={aGhat} tb="ঘাট: গরু প্রবেশপথে চরিত্রের গায়ে" ta="ঘাট: গরু কিনারায়, চরিত্রের পথ ফাঁকা" />
        <Pair b={bPano} a={aPano} tb="প্যানোরামা (সব ডানাসহ): ঘাটের ডানা ফাঁকা" ta="প্যানোরামা: ঘাটের দুই ডানায় কুঁড়ে, বেড়া, গোয়াল, কাপড়ের দড়ি…" />
        <Pair b={bBaz} a={aBaz} tb="হাট: ক্রেতা বিক্রেতার সামনে" ta="হাট: ক্রেতা পাশে, বিক্রেতার মুখ খোলা" />
        <Pair b={bTea} a={aTea} tb="চা-দোকান" ta="চা-দোকান: ফ্রেমে কাউন্টার+বেঞ্চ+পরিবেশ" />
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">🔧 সমালোচনা (দর্শক · পরিচালক · অ্যানিমেটর) → সমাধান → ফল</h3>
        {CRITIQUE.map(([t, bad, fix, res]) => <div key={t} className="border-t py-2"><div className="font-bold">{t} <span className="pill !py-0 !px-2 ml-1" style={{ background: "#c6e3c0" }}>{res}</span></div><div className="text-sm"><span className="pill !py-0 !px-2 mr-1" style={{ background: "#f3c9c0" }}>সমস্যা</span>{bad}</div><div className="text-sm"><span className="pill !py-0 !px-2 mr-1" style={{ background: "#c6e3c0" }}>সমাধান</span>{fix}</div></div>)}
      </div>
    </div>
  );
}
