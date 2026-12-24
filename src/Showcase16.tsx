import React, { useMemo, useState } from "react";
import { Player } from "@remotion/player";
import { compile as compileNew } from "./engine/timeline";
import { compile as compileOld } from "./legacy15/timeline";
import { EpisodeView as ViewNew, EpisodeProps } from "./engine/Episode";
import { EpisodeView as ViewOld } from "./legacy15/Episode";
import { CALM, ZOOM } from "./engine/cinema/rules";
import audit from "./assets/v16/audit.json";
import cCourt from "./assets/v16/cmp_courtyard_wide.jpg";
import cPan from "./assets/v16/cmp_courtyard_panR.jpg";
import cGhat from "./assets/v16/cmp_ghat_wide.jpg";
import cBazaar from "./assets/v16/cmp_bazaar_wide.jpg";
import wingR from "./assets/v16/wing_right_court.jpg";
import wingL from "./assets/v16/wing_left_court.jpg";

const props = (tl: unknown, extra: object = {}) => ({ tl, handheld: 0, bubbles: true, boil: false, grain: false, debug: false, env: {}, upgrade: true, rain: 0, thunder: false, subs: true, mascot: false, yearCards: true, cinema: true, ...extra } as unknown as EpisodeProps);

const STORIES: [string, string][] = [["courtyard", "🏡 উঠান"], ["ghat", "🛶 নদীর ঘাট"], ["bazaar", "🛒 হাটবাজার"], ["tea-stall", "🍵 চায়ের দোকান"], ["d-courtyard-report", "👵 পারিবারিক ড্রামা"], ["d-ghat-umbrella", "☂️ ঘাটের ছাতা"]];

const FIXES: [string, string, string][] = [
  ["🎥 ক্যামেরা বারবার নড়ত", "হুইপ-প্যান ৬২টি, ঝাঁকুনি ~৭.৭px, প্রতি মিনিটে ১০+ দিক-বদল, জুম-পাম্পিং, ৩৭২০px-এর ওপেনিং-প্যান ৩.৭ সেকেন্ডে (ঝটকা)।", "CALM-CAMERA: হুইপ ০, ঝাঁকুনি ~০, টিল্ট ০, লেটারবক্স-ঝলক ০; সংলাপে ক্যামেরা স্থির; গসিয়ান-মসৃণ পথ + ডেড-জোন; ওপেনিং-প্যান ≤৭৮০px; শটের মাঝে ওয়াইডে ফিরে আবার জুম নয়; শট ২৭৪ → ১৯৪ (গড়ে ১৫ সেকেন্ডে ১টি)।"],
  ["🚶 প্যানে চরিত্র থেমে দাঁড়ায়/উদয় হয়", "প্রবেশ-প্রস্থানের পথ x=−১২০/২০৪০ — প্যানোরামা (−৯০০…২৮২০) প্রশস্ত হওয়ায় দর্শক চরিত্রকে ফাঁকা মাঠে মিলিয়ে যেতে/শূন্য থেকে আসতে দেখত (প্লেইন-সাইটে ১২ প্রস্থান + ২২ প্রবেশ)।", "PAN-CONTINUITY: প্রস্থানে গল্পের সময় একই থাকে, কিন্তু চরিত্র পাড়ার পথ ধরে হাঁটতেই থাকে ও দূর প্রান্তে গিয়ে অদৃশ্য হয়; প্রবেশে চরিত্র আগে থেকেই দূর প্রান্ত থেকে হেঁটে আসে। প্লেইন-সাইটে পপ = ০।"],
  ["🌫️ ফাঁকা হাওয়ায় সাঁতার/কাপড় কাচা/ছিপ", "অ্যাক্টটি যেকোনো স্পটে/দৃশ্যে চালানো যেত।", "PLACE-GUARD (`motion/placeRules.ts`): সাঁতার=জলে, দাঁড়=নৌকায়, ছিপ/জাল/কাপড়=ঘাটের জলের ধারে, নলকূপ=কলপাড়ে। দৃশ্য মিললে আগে স্পটে হেঁটে যায়; না মিললে হাওয়ায় না করে বাদ + সতর্কতা।"],
  ["🐄 গরু-ছাগল মুখ ঢাকে, র‍্যান্ডম লাফায়", "বড় প্রাণী উঠান/রাস্তার মাঝে (৫০% ফ্রেমে চরিত্রের ৩৩০px-এর মধ্যে, সামনে); বাছুর ২৬px লাফাত; ছাগলছানা ২২px; মানুষ এলে গরু ছুটত।", "LIVESTOCK-RULE: গরু/ছাগল খুঁটিতে বাঁধা, ঘাসের ওপর, গোয়াল/গাছের পাশে দৃশ্যের কিনারায় (ক্রিয়া-অঞ্চলের বাইরে); পালায় না, ঘোরে না; লাফ ≤৫px/≤৪px; চরিত্রের কাছে থাকার হার ৪৯.৮% → ৬.৫%।"],
  ["🏘️ প্যানের দু'পাশ অনুন্নত", "বিরল গাছ-ঘর, ফাঁকা মাটি।", "PANORAMA-LIFE: বাঁশের বেড়া, কাপড় শুকানোর দড়ি, গোয়াল+খড়, রান্নাঘর+ধোঁয়া, লাউ-মাচা, ঘুঁটে, কলসি, হাঁস-মুরগি, বিদ্যুতের খুঁটি-তার, দূরের পথচারী (থামে না)।"],
  ["🗣️ বক্তা ফ্রেমের বাইরে (রিগ্রেশন-প্রতিরোধ)", "—", "শান্ত ক্যামেরায় বক্তা ফ্রেমের বাইরে যেতে পারত; এখন SPEAKER-IN-FRAME সংশোধন: সংলাপ-জানালায় প্রতিদ্বন্দ্বী কি-ফ্রেম সরে যায়। validate(): নতুন major = ০।"],
];

export default function Showcase16() {
  const [key, setKey] = useState("courtyard");
  const tOld = useMemo(() => compileOld(key, 3), [key]);
  const tNew = useMemo(() => compileNew(key, 3), [key]);
  const a = audit as { before: Record<string, number | string>; after: Record<string, number | string> };
  const rows: [string, string][] = [["camPanPxPerSec", "ক্যামেরা-প্যান (px/সেকেন্ড)"], ["zoomChangePerMin", "জুম-পরিবর্তন / মিনিট"], ["reversalsPerMin", "ক্যামেরার দিক-বদল / মিনিট"], ["shakePxRms", "ঝাঁকুনি (px RMS)"], ["whips", "হুইপ-প্যান (মোট)"], ["cinemaShots", "সিনেমা-শট (মোট)"], ["popOutInPlainSight", "দৃশ্যমান জায়গায় মিলিয়ে যাওয়া চরিত্র"], ["popInInPlainSight", "দৃশ্যমান জায়গায় শূন্য থেকে আসা চরিত্র"], ["bigFaunaFramesNearActorPct", "গরু/ছাগল চরিত্রের সামনে-কাছে (% ফ্রেম)"]];
  const Img: React.FC<{ s: string; t: string }> = ({ s, t }) => (<div className="mb-3"><div className="pill mb-1">{t}</div><img src={s} className="w-full rounded-xl border-[3px] border-ink" /></div>);
  return (
    <div className="space-y-5 p-3">
      <div className="card p-4">
        <h2 className="text-2xl font-extrabold">🌿 v16 — শান্ত ক্যামেরা · লজিক্যাল পরিবেশ · বাঁধা গবাদিপশু</h2>
        <p className="text-sm opacity-80">সব আগের অ্যাসেট/অপশন অক্ষত (আগের ইঞ্জিনের জীবন্ত কপি: <code>src/legacy15/</code>)। শুধু ঠিক ও উন্নত করা হয়েছে। নিয়ম-গাইড: <code>docs/V16_PREVENTION_GUIDE.md</code> + <code>src/AGENT_RULES.md §১২</code>। অডিট: <code>npx tsx scripts/v16audit.ts</code>।</p>
        <p className="text-sm mt-1">CALM: sigma={CALM.smoothSigma} · ডেড-জোন={CALM.holdPx}px · সংলাপ-পুশ ≤{CALM.maxLinePush * 100}% · শটের মাঝে ন্যূনতম ফাঁক {ZOOM.minGapFrames / 30}s</p>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">📊 আসল মেট্রিক্স (৫০টি গল্প-রান, ~৪৮ মিনিট ফুটেজ: আগে vs এখন)</h3>
        <table className="w-full text-sm"><thead><tr className="text-left"><th>মাপ</th><th>আগে (v15)</th><th>এখন (v16)</th></tr></thead><tbody>
          {rows.map(([k, l]) => <tr key={k} className="border-t"><td className="py-1">{l}</td><td className="text-red-700 font-bold">{String(a.before[k])}</td><td className="text-green-700 font-bold">{String(a.after[k])}</td></tr>)}
        </tbody></table>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">🎞️ লাইভ আগে ↔ এখন (একই গল্প, একই সিড)</h3>
        <div className="flex flex-wrap gap-2 mb-3">{STORIES.map(([k, l]) => <button key={k} className={"btn !py-1 text-sm " + (key === k ? "" : "btn-ghost")} onClick={() => setKey(k)}>{l}</button>)}</div>
        <div className="grid md:grid-cols-2 gap-3">
          <div><div className="pill mb-1" style={{ background: "#f0b0b0" }}>আগে · v15</div><div className="border-[3px] border-ink rounded-2xl overflow-hidden bg-black"><Player key={"o" + key} component={ViewOld as React.ComponentType<any>} inputProps={props(tOld) as any} durationInFrames={Math.max(30, tOld.duration)} fps={30} compositionWidth={1920} compositionHeight={1080} style={{ width: "100%" }} controls /></div></div>
          <div><div className="pill mb-1" style={{ background: "#a8e0bc" }}>এখন · v16 (শান্ত)</div><div className="border-[3px] border-ink rounded-2xl overflow-hidden bg-black"><Player key={"n" + key} component={ViewNew as React.ComponentType<any>} inputProps={props(tNew) as any} durationInFrames={Math.max(30, tNew.duration)} fps={30} compositionWidth={1920} compositionHeight={1080} style={{ width: "100%" }} controls /></div></div>
        </div>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">🖼️ আগে/পরে স্টিল (একই ফ্রেম)</h3>
        <Img s={cCourt} t="উঠান — গরু আর মাঝ-উঠানে নয়" />
        <Img s={cPan} t="উঠান — ডান-পাশের প্যান: বাঁধা গরু+বাছুর, গোয়াল, বেড়া, কাপড়ের দড়ি" />
        <Img s={cGhat} t="ঘাট — গরু ক্রিয়া-অঞ্চলের বাইরে" />
        <Img s={cBazaar} t="হাট" />
        <div className="grid md:grid-cols-2 gap-3"><Img s={wingR} t="নতুন ডান-ডানা (প্যানোরামা)" /><Img s={wingL} t="নতুন বাম-ডানা (প্যানোরামা)" /></div>
      </div>
      <div className="card p-4">
        <h3 className="font-bold mb-2">🔧 সমালোচনা (দর্শক · পরিচালক · অ্যানিমেটর) → সমাধান</h3>
        {FIXES.map(([t, b, n]) => <div key={t} className="border-t py-2"><div className="font-bold">{t}</div><div className="text-sm"><span className="text-red-700">আগে:</span> {b}</div><div className="text-sm"><span className="text-green-700">এখন:</span> {n}</div></div>)}
      </div>
    </div>
  );
}
