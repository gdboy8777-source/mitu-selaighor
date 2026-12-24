import React, { useMemo, useState } from "react";
import { Player } from "@remotion/player";
import { compile as compileNew } from "./engine/timeline";
import { compile as compileOld } from "./legacy14/engine/timeline";
import { EpisodeView as ViewNew, EpisodeProps } from "./engine/Episode";
import { EpisodeView as ViewOld } from "./legacy14/engine/Episode";
import { labKey as labNew } from "./engine/motion/lab";
import { labKey as labOld } from "./legacy14/engine/motion/lab";
import { CONTEXT_TABLE, DUTCH, ZOOM, FRAMING } from "./engine/cinema/rules";
import showreel from "./assets/v15/showreel.mp4";
import audit from "./assets/v15/audit.json";

const stills = import.meta.glob("./assets/v15/*.jpg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const img = (n: string) => stills[`./assets/v15/${n}.jpg`];

const props = (tl: any, extra: object = {}) => ({ tl, handheld: 0, bubbles: true, boil: false, grain: false, debug: false, env: {}, upgrade: true, rain: 0, thunder: false, subs: true, mascot: false, yearCards: true, cinema: true, ...extra } as unknown as EpisodeProps);

const CLIP_DEMOS: { id: string; who: string; bn: string; still: string }[] = [
  { id: "fishing_cast_reel", who: "teenBoy", bn: "🎣 ছিপে মাছ ধরা", still: "cmp_fishing_cast_reel" },
  { id: "cast_net_jal", who: "teenBoy", bn: "🕸️ জাল ছোড়া", still: "cmp_cast_net_jal" },
  { id: "swim_freestyle", who: "teenBoy", bn: "🏊 সাঁতার (নদীর জলে)", still: "cmp_swim_freestyle" },
  { id: "row_boat", who: "farmer", bn: "🛶 দাঁড় টানা", still: "cmp_row_boat" },
  { id: "stir_pot", who: "sareeLady", bn: "🍲 রান্না — খুন্তি হাঁড়ির ভেতরে", still: "cmp_stir_pot" },
  { id: "wash_clothes", who: "sareeLady", bn: "👕 কাপড় কাচা", still: "cmp_wash_clothes" },
];
const REEL_STILLS: [string, string][] = [
  ["reel_pump", "🚰 নলকূপ: হাতল হাতের সাথে নড়ে, পানি কেবল চাপলেই বালতিতে"], ["reel_pour", "🪣 গোসল: বালতি নলের নিচে; মগ ডোবে → মাথায় ঢালা"],
  ["reel_slap", "👋 থাপ্পড়: হিট-স্টপ, মাথা ঝটকায়, গালে ছাপ + ফোঁটা"], ["reel_pano", "🏘️ প্যানোরামিক পরিবেশ (১৯২০ → ৩৭২০px)"], ["reel_portrait", "📱 ৯:১৬ পোর্ট্রেট: বক্তা-অনুসারী কম্পোজিশন"],
];

const Box: React.FC<{ t: string; children: React.ReactNode; sub?: string }> = ({ t, children, sub }) => (
  <section className="card p-5 space-y-3"><div><h2 className="text-2xl font-bold">{t}</h2>{sub && <p className="text-sm opacity-70">{sub}</p>}</div>{children}</section>
);
const Bar: React.FC<{ label: string; a: number; b: number; unit?: string }> = ({ label, a, b, unit = "" }) => {
  const m = Math.max(a, b, 1);
  return (
    <div className="space-y-1">
      <div className="font-semibold">{label}</div>
      <div className="flex items-center gap-2"><span className="w-16 text-sm" style={{ color: "#c0392b" }}>আগে</span><div className="h-5 rounded" style={{ width: `${(a / m) * 100}%`, minWidth: 4, background: "#d9503f" }} /><span className="font-bold">{a}{unit}</span></div>
      <div className="flex items-center gap-2"><span className="w-16 text-sm" style={{ color: "#2e8b57" }}>এখন</span><div className="h-5 rounded" style={{ width: `${(b / m) * 100}%`, minWidth: 4, background: "#3fa86a" }} /><span className="font-bold">{b}{unit}</span></div>
    </div>
  );
};

const LiveCompare: React.FC = () => {
  const [i, setI] = useState(0);
  const d = CLIP_DEMOS[i];
  const { tOld, tNew } = useMemo(() => ({ tOld: compileOld(labOld(d.id, d.who), 3), tNew: compileNew(labNew(d.id, d.who), 3) }), [d.id, d.who]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{CLIP_DEMOS.map((c, k) => <button key={c.id} className={"btn !py-1 text-sm " + (k === i ? "" : "btn-ghost")} onClick={() => setI(k)}>{c.bn}</button>)}</div>
      <div className="grid lg:grid-cols-2 gap-3">
        <div><div className="pill mb-1" style={{ background: "#f1b0a4" }}>আগে · মূল v14 ইঞ্জিন (লাইভ)</div>
          <div className="border-[3px] border-ink rounded-2xl overflow-hidden bg-black"><Player key={"o" + d.id} component={ViewOld as React.ComponentType<any>} inputProps={props(tOld, { cinema: false }) as any} durationInFrames={Math.max(30, tOld.duration)} fps={30} compositionWidth={1920} compositionHeight={1080} style={{ width: "100%" }} controls loop autoPlay /></div></div>
        <div><div className="pill mb-1" style={{ background: "#a8e0bc" }}>এখন · v15 আপগ্রেডেড ইঞ্জিন (লাইভ)</div>
          <div className="border-[3px] border-ink rounded-2xl overflow-hidden bg-black"><Player key={"n" + d.id} component={ViewNew as React.ComponentType<any>} inputProps={props(tNew) as any} durationInFrames={Math.max(30, tNew.duration)} fps={30} compositionWidth={1920} compositionHeight={1080} style={{ width: "100%" }} controls loop autoPlay /></div></div>
      </div>
    </div>
  );
};

const Formats: React.FC = () => {
  const tl = useMemo(() => compileNew("tea-stall", 3), []);
  return (
    <div className="grid lg:grid-cols-[2fr_1fr] gap-4 items-start">
      <div><div className="pill mb-1">1920×1080 · YouTube লং-ফর্ম</div>
        <div className="border-[3px] border-ink rounded-2xl overflow-hidden bg-black"><Player component={ViewNew as React.ComponentType<any>} inputProps={props(tl, { format: "landscape" }) as any} durationInFrames={tl.duration} fps={30} compositionWidth={1920} compositionHeight={1080} style={{ width: "100%" }} controls loop /></div></div>
      <div><div className="pill mb-1">1080×1920 · Shorts / Reels / TikTok</div>
        <div className="border-[3px] border-ink rounded-2xl overflow-hidden bg-black mx-auto" style={{ maxWidth: 360 }}><Player component={ViewNew as React.ComponentType<any>} inputProps={props(tl, { format: "portrait" }) as any} durationInFrames={tl.duration} fps={30} compositionWidth={1080} compositionHeight={1920} style={{ width: "100%" }} controls loop /></div></div>
    </div>
  );
};

export default function Showcase15() {
  const B = (audit as any).before, A = (audit as any).after;
  return (
    <div className="space-y-5">
      <section className="card p-6 space-y-2" style={{ background: "linear-gradient(135deg,#fff3d6,#dff3ea)" }}>
        <h1 className="text-3xl font-bold">🎬 v15 — ফিজিক্যাল ডিরেক্টর · ভিজ্যুয়াল আপগ্রেড শোকেস</h1>
        <p>নিচের সবকিছু <b>আসল</b> মূল (v14) ইঞ্জিন ও আপগ্রেডেড (v15) ইঞ্জিন থেকে সরাসরি রেন্ডার করা — কোনো মকআপ নয়। ৫০০+ ক্লিপ, সব চরিত্র/দৃশ্য/অ্যাসেট অক্ষত; মূল ব্যাকআপ <code>backup/ORIGINAL_v14_BACKUP.zip</code> + জীবন্ত কপি <code>src/legacy14/</code>।</p>
        <div className="flex flex-wrap gap-2 text-sm"><span className="pill">১৩ ফিজিক্যাল রিগ</span><span className="pill">ডাচ {B.dutchShots}→{A.dutchShots}</span><span className="pill">জুম-পাম্পিং {B.zoomPumps}→{A.zoomPumps}</span><span className="pill">মাথা-কাটা {B.headCropped}→{A.headCropped}</span><span className="pill">পরিবেশ ১৯২০→৩৭২০px</span><span className="pill">১৬:৯ + ৯:১৬</span></div>
      </section>

      <Box t="১) 🎞️ আগে/পরে শো-রিল (আসল ভিডিও)" sub="বাঁয়ে মূল v14, ডানে v15 — একই ক্লিপ, একই অভিনেতা, প্রতিটি ফ্রেম ইঞ্জিন থেকে রেন্ডার।">
        <video src={showreel} controls loop muted playsInline className="w-full rounded-2xl border-[3px] border-ink bg-black" />
      </Box>

      <Box t="২) 🆚 লাইভ আগে ↔ এখন (দুই ইঞ্জিন পাশাপাশি চলছে)" sub="ক্লিপ বদলাও — বাঁ প্লেয়ারে মূল প্রজেক্টের আচরণ, ডানে আপগ্রেড।"><LiveCompare /></Box>

      <Box t="৩) 🖼️ আগে/পরে স্টিল — ফিজিক্যাল ইন্টারঅ্যাকশন" sub="প্রতিটি ছবিতে ওপরের সারি = আগে, নিচের সারি = এখন (একই ক্লিপ-অগ্রগতি)।">
        <div className="grid xl:grid-cols-2 gap-4">
          {CLIP_DEMOS.map((c) => img(c.still) && <figure key={c.id} className="space-y-1"><figcaption className="font-bold">{c.bn}</figcaption><img src={img(c.still)} className="w-full rounded-xl border-[3px] border-ink" /></figure>)}
        </div>
        <div className="grid xl:grid-cols-2 gap-4 pt-2">
          {REEL_STILLS.map(([k, t]) => img(k) && <figure key={k} className="space-y-1"><figcaption className="font-bold">{t}</figcaption><img src={img(k)} className="w-full rounded-xl border-[3px] border-ink" /></figure>)}
        </div>
      </Box>

      <Box t="৪) 📐 ১৬:৯ ও ৯:১৬ — আলাদা কম্পোজিশন (লাইভ)" sub="পোর্ট্রেটে ক্যামেরা বক্তা/অভিনেতাকে অনুসরণ করে, মাথা ফ্রেমিং-গার্ডে নিরাপদ; সাবটাইটেল প্ল্যাটফর্ম-UI-এর ওপরে।"><Formats /></Box>

      <Box t="৫) 📊 ক্যামেরা-অডিট (২০টি গল্প, ৩২,৩২৯ ফ্রেম — মূল বনাম আপগ্রেড)" sub="npx tsx scripts/v15audit.ts — দুই ইঞ্জিনের আসল শট-প্ল্যান চালিয়ে গোনা।">
        <div className="grid md:grid-cols-2 gap-4">
          <Bar label="ডাচ অ্যাঙ্গেল শট (অকারণ ব্যবহার কমেছে)" a={B.dutchShots} b={A.dutchShots} />
          <Bar label="ডাচ-এ কাটানো মোট ফ্রেম" a={B.dutchFrames} b={A.dutchFrames} />
          <Bar label="জুম-ইন/আউট পাম্পিং (২.২ সেকেন্ডের মধ্যে আরেক শট)" a={B.zoomPumps} b={A.zoomPumps} />
          <Bar label="১.৮ সেকেন্ডের চেয়ে ছোট শট" a={B.shortShots} b={A.shortShots} />
          <Bar label="মাথা/মুখ কাটা পড়া ফ্রেম (নমুনা)" a={B.headCropped} b={A.headCropped} />
          <Bar label="মোট শট (কম = কম বিরক্তিকর)" a={B.shots} b={A.shots} />
        </div>
      </Box>

      <Box t="৬) 🎥 ক্যামেরা-নিয়ম (কোডে বাধ্যতামূলক)" sub={`ডাচ: ≤${DUTCH.maxPerEpisode}/এপিসোড, ≤${DUTCH.maxFrames / 30}s, ${DUTCH.tiltDeg}°, ফাঁক ≥${DUTCH.minGapFrames / 30}s · ক্লোজ-আপ ধরে রাখা ≥${ZOOM.minShotFrames / 30}s, ফাঁক ≥${ZOOM.minGapFrames / 30}s · headroom ${FRAMING.headroomTop * 100}%`}>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left border-b-2 border-ink"><th className="p-2">প্রসঙ্গ</th><th className="p-2">ব্যবহার করো</th><th className="p-2">এড়াও</th></tr></thead>
          <tbody>{CONTEXT_TABLE.map((r) => <tr key={r.ctx} className="border-b"><td className="p-2 font-semibold">{r.ctx}</td><td className="p-2" style={{ color: "#2e8b57" }}>{r.use}</td><td className="p-2" style={{ color: "#c0392b" }}>{r.avoid}</td></tr>)}</tbody></table></div>
      </Box>

      <Box t="৭) 📚 ডকুমেন্টেশন (প্রজেক্টের docs/ ফোল্ডারে)">
        <ul className="list-disc pl-6 space-y-1">
          <li><code>docs/HOW_TO_USE.md</code> — AI Agent-এর জন্য ধাপে-ধাপে (ন্যারেশন → অ্যানিমেশন → ক্যামেরা → ফরম্যাট)</li>
          <li><code>docs/ANIMATION_PHYSICS_RULES.md</code> — ফিজিক্যাল ইন্টারঅ্যাকশন নিয়ম, নিষিদ্ধ তালিকা</li>
          <li><code>docs/CAMERA_RULES.md</code> — ডাচ/জুম/ফ্রেমিং/কাট-এর নিয়ম ও প্রসঙ্গ-টেবিল</li>
          <li><code>docs/SCALE_COLLISION_FORMAT_RULES.md</code> — স্কেল, কলিশন, প্যানোরামা, ল্যান্ডস্কেপ/পোর্ট্রেট</li>
          <li><code>docs/REFERENCES_AND_RESEARCH.md</code> · <code>docs/CHANGELOG_v15.md</code> · <code>src/AGENT_RULES.md §১১</code></li>
        </ul>
      </Box>
    </div>
  );
}
