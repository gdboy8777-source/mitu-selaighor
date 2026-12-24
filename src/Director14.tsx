import React, { useMemo, useRef, useState } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { useCurrentFrame } from "remotion";
import { compile } from "./engine/timeline";
import { EpisodeView, EpisodeProps, W, H } from "./engine/Episode";
import { STORIES } from "./engine/stories";
import { CATS, CLIP_LIST, CLIPS } from "./engine/motion";
import { PERFORMERS, labKey, reelCaptions, reelKey } from "./engine/motion/lab";
import { BIBLE, BIBLE_LIVE, planOf, shotLabel } from "./engine/cinema";
import { TOOL_KINDS, FX_KINDS } from "./engine/motion/art";

type TL = ReturnType<typeof compile>;
const baseProps = (tl: TL, cinema: boolean, shotTag = false): EpisodeProps => ({ tl, handheld: 0, bubbles: true, boil: false, grain: true, debug: false, env: {}, upgrade: true, rain: 0, thunder: false, subs: true, mascot: false, yearCards: true, cinema, shotTag } as EpisodeProps);

const Reel: React.FC<{ tl: TL; cinema: boolean; shotTag: boolean }> = ({ tl, cinema, shotTag }) => {
  const f = useCurrentFrame();
  const caps = useMemo(() => reelCaptions(tl), [tl]);
  const c = caps.find((x) => f >= x.f0 - 4 && f <= x.f1 + 6);
  const d = c ? CLIPS[c.id] : null;
  const k = c ? Math.min(1, (f - c.f0 + 4) / 8, (c.f1 + 6 - f) / 8) : 0;
  return (
    <>
      <EpisodeView {...baseProps(tl, cinema, shotTag)} />
      {d && (
        <div style={{ position: "absolute", right: 36, top: 30, opacity: k, transform: `translateY(${(1 - k) * -16}px)`, background: "rgba(12,8,20,0.78)", color: "#fff", padding: "12px 22px", borderRadius: 16, border: "3px solid #ffd98a", maxWidth: 760, textAlign: "right" }}>
          <div style={{ font: "800 44px 'Hind Siliguri', sans-serif" }}>{CATS[d.cat]?.icon} {d.bn}</div>
          <div style={{ font: "600 26px sans-serif", color: "#ffd98a" }}>{d.en} · {CATS[d.cat]?.bn}</div>
        </div>
      )}
    </>
  );
};

const Stage: React.FC<{ tl: TL; cinema: boolean; shotTag?: boolean; reel?: boolean; autoPlay?: boolean }> = ({ tl, cinema, shotTag = false, reel = false, autoPlay = true }) => {
  const ref = useRef<PlayerRef>(null);
  const Comp = reel ? Reel : EpisodeView;
  const inputProps = reel ? { tl, cinema, shotTag } : baseProps(tl, cinema, shotTag);
  return (
    <div className="border-[3px] border-ink rounded-2xl overflow-hidden bg-black">
      <Player ref={ref} component={Comp as React.ComponentType<any>} inputProps={inputProps as any} durationInFrames={Math.max(30, tl.duration)} fps={30} compositionWidth={W} compositionHeight={H} style={{ width: "100%" }} controls loop autoPlay={autoPlay} clickToPlay />
    </div>
  );
};

// ───────────────────────── ১) শো-রিল ─────────────────────────
const REELS: Record<string, { name: string; scene: "pitch" | "ghat" | "yard"; ids: string[] }> = {
  a: { name: "🎬 শো-রিল ১ · মাঠ: স্ল্যাপস্টিক, নাচ, খেলা, আবেগ", scene: "pitch", ids: ["wake_stretch", "yawn", "sneeze", "double_take", "banana_slip", "anvil_squash", "dizzy_stars", "faint_backward", "backflip", "boing_spring", "d_bhangra", "d_robot", "d_ballet_pirouette", "d_floss", "cricket_bat_drive", "football_kick_shot", "kabaddi_chant_raid", "yoga_vrikshasana", "superhero_landing", "evil_laugh", "love_swoon", "grief_kneel_collapse", "shock_stagger_back", "g_proud_strut", "g_zombie", "g_tiptoe", "peekaboo", "hopscotch_ekka_dokka"] },
  b: { name: "🛶 শো-রিল ২ · ঘাট: মাছ ধরা, সাঁতার, বাওয়া, ঝাঁপ", scene: "ghat", ids: ["fishing_cast_reel", "cast_net_jal", "row_boat", "pole_boat_lagi", "swim_freestyle", "swim_breaststroke", "swim_butterfly", "tread_water", "dive_plunge", "wash_clothes", "wade_in_water", "pull_net_rope"] },
  c: { name: "🌾 শো-রিল ৩ · উঠান: গ্রামের কাজ, রান্না, উৎসব", scene: "yard", ids: ["dig_kodal", "plant_rice", "harvest_sickle", "thresh_paddy", "winnow_kula", "sweep_floor", "stir_pot", "grind_spice", "pump_water", "chop_wood_axe", "chop_veg", "pot_wheel", "azan_call", "puja_aarti_lamp", "dhunuchi_dance", "eid_hug", "play_ektara_baul", "play_flute_bashi", "beat_dhol", "pronam"] },
};
function ShowReel() {
  const [k, setK] = useState("a");
  const [who, setWho] = useState("teenBoy");
  const [cin, setCin] = useState(true);
  const r = REELS[k];
  const tl = useMemo(() => compile(reelKey(r.ids, who, r.scene, "reel" + k), 7), [k, who]);
  return (
    <section className="space-y-3">
      <div className="card p-4 space-y-2">
        <h2 className="text-2xl font-bold">🎞️ শো-রিল — নতুন অ্যানিমেশনগুলো একের-পর-এক (ডিরেক্টরের কাটসহ)</h2>
        <p className="text-sm opacity-80">এক অভিনেতা, একটানা {r.ids.length}টি নতুন ক্লিপ। ক্যামেরা প্রতিটির জন্য আলাদা শট বেছে নেয় — কাট, ক্লোজআপ, ডাচ, ট্র্যাকিং, অরবিট, ক্র্যাশ-জুম। ডানে-ওপরে ক্লিপের নাম; বাঁ-নিচে শটের নাম।</p>
        <div className="flex flex-wrap gap-2 items-center">
          {Object.entries(REELS).map(([id, v]) => <button key={id} className={"btn !py-1 text-sm " + (k === id ? "" : "btn-ghost")} onClick={() => setK(id)}>{v.name}</button>)}
          <select className="btn btn-ghost !py-1 text-sm" value={who} onChange={(e) => setWho(e.target.value)}>{PERFORMERS.map(([id, n]) => <option key={id} value={id}>অভিনেতা: {n}</option>)}</select>
          <label className="text-sm flex items-center gap-1"><input type="checkbox" checked={cin} onChange={(e) => setCin(e.target.checked)} /> সিনেমা-ডিরেক্টর লেয়ার</label>
        </div>
      </div>
      <Stage key={k + who + cin} tl={tl} cinema={cin} shotTag reel />
      <div className="card p-3 text-sm flex flex-wrap gap-2">{r.ids.map((id) => <span key={id} className="pill !py-0 !px-2">{CATS[CLIPS[id].cat].icon} {CLIPS[id].bn}</span>)}</div>
    </section>
  );
}

// ───────────────────────── ২) ক্লিপ-ল্যাব ─────────────────────────
function ClipLab() {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState("banana_slip");
  const [who, setWho] = useState("teenBoy");
  const [cin, setCin] = useState(true);
  const list = CLIP_LIST.filter((c) => (cat === "all" || c.cat === cat) && (!q || (c.bn + c.en + c.id).toLowerCase().includes(q.toLowerCase())));
  const tl = useMemo(() => compile(labKey(sel, who), 3), [sel, who]);
  const d = CLIPS[sel];
  return (
    <section className="space-y-3">
      <div className="card p-4 space-y-2">
        <h2 className="text-2xl font-bold">🧪 ক্লিপ-ল্যাব — {CLIP_LIST.length}টি নতুন অ্যানিমেশন, যেকোনোটা চালিয়ে দেখো</h2>
        <div className="flex flex-wrap gap-2 items-center">
          <button className={"btn !py-1 text-sm " + (cat === "all" ? "" : "btn-ghost")} onClick={() => setCat("all")}>সব ({CLIP_LIST.length})</button>
          {Object.entries(CATS).map(([id, c]) => <button key={id} className={"btn !py-1 text-sm " + (cat === id ? "" : "btn-ghost")} onClick={() => setCat(id)}>{c.icon} {c.bn} ({CLIP_LIST.filter((x) => x.cat === id).length})</button>)}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <input className="btn btn-ghost !py-1 text-sm" placeholder="🔎 খুঁজুন (বাংলা/English)" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="btn btn-ghost !py-1 text-sm" value={who} onChange={(e) => setWho(e.target.value)}>{PERFORMERS.map(([id, n]) => <option key={id} value={id}>অভিনেতা: {n}</option>)}</select>
          <label className="text-sm flex items-center gap-1"><input type="checkbox" checked={cin} onChange={(e) => setCin(e.target.checked)} /> সিনেমা-লেয়ার</label>
        </div>
      </div>
      <div className="grid lg:grid-cols-[1fr_420px] gap-3 items-start">
        <div className="space-y-2">
          <Stage key={sel + who + cin} tl={tl} cinema={cin} shotTag />
          <div className="card p-3 text-sm space-y-1">
            <div className="text-xl font-bold">{CATS[d.cat].icon} {d.bn} <span className="opacity-60 text-base">· {d.en}</span></div>
            <div>সময়: {(d.dur / 30).toFixed(1)}s · {d.walk ? "হাঁটার ওপর বসানো ভঙ্গি-স্তর (পা চলে হাঁটা-ইঞ্জিনে)" : "জায়গায় অভিনয়"} {d.tool && <>· জিনিস: <code>{d.tool.k}</code></>} {d.fx && <>· ইফেক্ট: {d.fx.map((x) => x.k).join(", ")}</>}</div>
            {d.ref && <div className="opacity-80">📚 রেফারেন্স-নোট: {d.ref}</div>}
            <div className="opacity-70">স্বয়ংক্রিয় নীতি: স্কোয়াশ-স্ট্রেচ · অ্যান্টিসিপেশন · ফলো-থ্রু/ওভারল্যাপ · আর্ক · সেকেন্ডারি · অতিরঞ্জন ×{d.ex ?? 1.12} · আয়তন-ধ্রুব</div>
          </div>
        </div>
        <div className="card p-2 max-h-[720px] overflow-auto grid grid-cols-2 gap-1">
          {list.map((c) => (
            <button key={c.id} onClick={() => setSel(c.id)} className={"text-left text-sm rounded-xl border-2 px-2 py-1 " + (sel === c.id ? "bg-[#ffd98a] border-ink" : "border-transparent hover:bg-black/5")}>
              <span className="mr-1">{CATS[c.cat].icon}</span>{c.bn}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ───────────────────────── ৩) আগে ↔ পরে (ক্যামেরা) ─────────────────────────
function BeforeAfter() {
  const [key, setKey] = useState(STORIES.find((s) => s.key === "tea-stall")?.key ?? STORIES[0].key);
  const [seed, setSeed] = useState(2);
  const tl = useMemo(() => compile(key, seed), [key, seed]);
  const plan = useMemo(() => planOf(tl), [tl]);
  return (
    <section className="space-y-3">
      <div className="card p-4 space-y-2">
        <h2 className="text-2xl font-bold">↔ একই গল্প, একই দৃশ্য — আগে (v13 ক্যামেরা) বনাম এখন (ডিরেক্টরের কাট)</h2>
        <p className="text-sm opacity-80">বাঁয়ে শুধু অটো-ক্যামেরা: ওয়াইড ↔ জুম ↔ প্যান। ডানে সিনেমা-লেয়ার: ওপেনিং ({plan.open}), {plan.shots.length}টি কাভারেজ-শট, {plan.inserts.length}টি ইনসার্ট, ক্লোজিং ({plan.close}) — ডান-নিচের কোণায় শটের নাম।</p>
        <div className="flex flex-wrap gap-2">
          <select className="btn btn-ghost !py-1 text-sm" value={key} onChange={(e) => setKey(e.target.value)}>{STORIES.map((s) => <option key={s.key} value={s.key}>{s.title}</option>)}</select>
          <select className="btn btn-ghost !py-1 text-sm" value={seed} onChange={(e) => setSeed(+e.target.value)}>{[1, 2, 3, 4, 5].map((s) => <option key={s} value={s}>সিড {s}</option>)}</select>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-3">
        <div><div className="pill mb-1" style={{ background: "#f3c9c0" }}>আগে · শুধু অটো-ক্যামেরা</div><Stage key={key + seed + "b"} tl={tl} cinema={false} autoPlay={false} /></div>
        <div><div className="pill mb-1" style={{ background: "#c6e3c0" }}>এখন · সিনেমা-ডিরেক্টর লেয়ার</div><Stage key={key + seed + "a"} tl={tl} cinema shotTag autoPlay={false} /></div>
      </div>
      <div className="card p-3 text-sm space-y-1">
        <b>এই গল্পের শট-লিস্ট:</b>
        <div className="flex flex-wrap gap-1">{plan.shots.map((s, i) => <span key={i} className="pill !py-0 !px-2">{(s.f0 / 30).toFixed(1)}s · {shotLabel(s.kind)}{s.trans === "whip" ? " ⤳" : ""}</span>)}{plan.inserts.map((s, i) => <span key={"i" + i} className="pill !py-0 !px-2" style={{ background: "#e3c27a" }}>{(s.f0 / 30).toFixed(1)}s · 📓 খাতার ইনসার্ট</span>)}</div>
      </div>
    </section>
  );
}

// ───────────────────────── ৪) শট-বাইবেল ─────────────────────────
const FAM: Record<string, string> = { size: "শটের মাপ", angle: "অ্যাঙ্গেল", move: "ক্যামেরা-মুভ", lens: "লেন্স-ট্রিক", transition: "ট্রানজিশন", time: "সময়", light: "আলো/রং", compose: "কম্পোজিশন" };
function Bible() {
  const [f, setF] = useState("all");
  const list = BIBLE.filter((b) => f === "all" || b.family === f);
  return (
    <section className="card p-4 space-y-3">
      <h2 className="text-2xl font-bold">📖 শট-বাইবেল — {BIBLE.length}টি শট/টেকনিক ({BIBLE_LIVE}টি ইঞ্জিনে লাইভ)</h2>
      <p className="text-sm opacity-80">প্রতিটি শটের পেছনে একজন নির্দিষ্ট পরিচালক/সিনেমার ঐতিহ্য আছে। ✅ = ইঞ্জিন নিজে ব্যবহার করে · 📝 = নিয়মে নথিভুক্ত, এখনো স্বয়ংক্রিয় নয় (সৎভাবে)।</p>
      <div className="flex flex-wrap gap-2">
        <button className={"btn !py-1 text-sm " + (f === "all" ? "" : "btn-ghost")} onClick={() => setF("all")}>সব</button>
        {Object.entries(FAM).map(([k, v]) => <button key={k} className={"btn !py-1 text-sm " + (f === k ? "" : "btn-ghost")} onClick={() => setF(k)}>{v}</button>)}
      </div>
      <div className="grid md:grid-cols-2 gap-2">
        {list.map((b) => (
          <div key={b.id} className="border-[3px] border-ink rounded-2xl p-3 bg-paper space-y-1">
            <div className="font-bold text-lg">{b.live ? "✅" : "📝"} {b.bn} <span className="pill !py-0 !px-2 text-xs ml-1">{FAM[b.family]}</span></div>
            <div className="text-sm">🎬 <b>ঐতিহ্য:</b> {b.ref}</div>
            <div className="text-sm">🎯 <b>কখন:</b> {b.use}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ───────────────────────── ৫) ১২ নীতি ─────────────────────────
const P12: [string, string, string, string][] = [
  ["১. স্কোয়াশ ও স্ট্রেচ", "Squash & Stretch", "motion/kit.ts → clipPose: শূন্যে ওঠার গতিতে লম্বা (sy↑), নামার মুহূর্তে চ্যাপ্টা, বসার চাপে সামান্য চ্যাপ্টা — আয়তন সবসময় ধ্রুব (sx = 1/√sy)", "boing_spring, backflip, anvil_squash"],
  ["২. অ্যান্টিসিপেশন", "Anticipation", "প্রতিটি ক্লিপের প্রথম ১৩%: উল্টো-টান + শ্বাস; কি-ফ্রেমে নিজস্ব উইন্ড-আপ (লাফের আগে ঝুঁকি, ঘুষির আগে পিছিয়ে যাওয়া, হাঁচির আগে মাথা পেছনে)", "sneeze, take_off_windup, superhero_landing"],
  ["৩. স্টেজিং", "Staging", "cinema/index.tsx → planOf: আবেগ/অ্যাকশন অনুযায়ী শট; সংলাপে বক্তা সবসময় ফ্রেমে-ওপরে বাবলের জায়গাসহ", "যেকোনো গল্পে আগে/পরে ট্যাব"],
  ["৪. স্ট্রেইট-অ্যাহেড বনাম পোজ-টু-পোজ", "Straight-ahead / Pose-to-pose", "kit.ts: `kf` = কি-পোজ, `cy` = চক্র (সাথে সূক্ষ্ম অনিয়মিত দোল), `hold`, `pp`, `rep`", "yoga_* (পোজ), d_* (চক্র)"],
  ["৫. ফলো-থ্রু ও ওভারল্যাপিং", "Follow-through & Overlap", "মাথা শরীরের লিন-বদলের পেছনে টানে (headDrag); হাত গতির দিকে ছাড়িয়ে ফেরে (overshoot ×0.32); পুরোনো v13 থামার-পর-এগোনোও আছে", "fist_bump, wave_hello"],
  ["৬. স্লো-ইন ও স্লো-আউট", "Slow in / out", "সব কি-ফ্রেম io/out/back ইজিং; ক্লিপের ঢোকা-বেরোনো smoothstep এনভেলপ; ক্যামেরা ক্রেন/পুশ ইজড", "hold() ভঙ্গিগুলো"],
  ["৭. আর্ক", "Arcs", "হাত পাশে ছুটলে মাঝপথে ওপরে বাঁক নেয় (arc ≤ ১৬px); ডিগবাজি/ঘূর্ণি গোলাকার পথে; ক্যামেরা-অরবিট আর্ক", "d_baul, cartwheel, orbit-শট"],
  ["৮. সেকেন্ডারি অ্যাকশন", "Secondary action", "ইফেক্ট (ঘাম, ধোঁয়া, ভাপ, তারা, ধুলো, হৃদয়) + মাথার সূক্ষ্ম দোল + টুলের নিজস্ব নড়াচড়া (ঘণ্টা, ধুনুচির ধোঁয়া, ঘুড়ি)", "২৯টি ইফেক্ট, ৮০+ টুল"],
  ["৯. টাইমিং", "Timing", "ঘটনা-ভেদে ফ্রেম-সংখ্যা: হাঁচি ৬৬, স্লিপ ৯৬ (স্লো-মো ডিপ সহ), হাততালি ৭-ফ্রেম চক্র; স্পিড-র‍্যাম্প (আঘাতে দুনিয়া পিছিয়ে ধরে ফেলে)", "banana_slip, ঘুষি + ক্র্যাশ-জুম"],
  ["১০. অতিরঞ্জন", "Exaggeration", "ক্লিপ-ভেদে ex ফ্যাক্টর (স্ল্যাপস্টিক ×১.৩, সাধারণ ×১.১২); হাত-পা-ঝোঁক বাড়ে, মুখের ভাব ক্লিপের `emo` দিয়ে ঠেলে দেওয়া হয়", "double_take, jaw_drop_shock"],
  ["১১. সলিড ড্রয়িং", "Solid drawing", "volume-preserving squash; ভাঙা-কোণ নেই (রাবার-হোস অঙ্গ v6 থেকে); পা-IK মাটি-সচেতন; ছায়া শরীরের সাথে", "সব ক্লিপ"],
  ["১২. আপিল", "Appeal", "পিউপিল-মাপ, ভুরু, মাইক্রো-এক্সপ্রেশন (v13) + ক্লিপ-ভিত্তিক মুখ (`emo`) + ক্লোজআপে DOF/ভিনিয়েট", "ECU-শট, love_swoon"],
];
function Principles() {
  return (
    <section className="card p-4 space-y-3">
      <h2 className="text-2xl font-bold">🌀 অ্যানিমেশনের ১২ মূলনীতি — কোথায়, কীভাবে বসানো আছে</h2>
      <p className="text-sm opacity-80">নীতিগুলো আর "মাঝেমধ্যে" নয় — <b>প্রতিটি নতুন ক্লিপে স্বয়ংক্রিয়ভাবে</b> (clipPose) প্রয়োগ হয়; লেখককে শুধু পোজ আর সময় দিতে হয়।</p>
      <div className="grid gap-2">{P12.map(([bn, en, how, demo]) => (
        <div key={en} className="border-[3px] border-ink rounded-2xl p-3 bg-paper grid md:grid-cols-[220px_1fr_240px] gap-2 text-sm">
          <div className="font-bold text-lg">{bn}<div className="text-xs opacity-60 font-normal">{en}</div></div><div>{how}</div><div className="opacity-80">▶ দেখো: {demo}</div>
        </div>))}</div>
    </section>
  );
}

// ───────────────────────── ৬) ক্রিটিক ও চেঞ্জলগ ─────────────────────────
const CRIT: [string, string, string, string][] = [
  ["🎥 ক্যামেরা", "প্রায় প্রতিটি শটই 'দূরে দাঁড়ানো চরিত্র + ধীর জুম/প্যান'। কাট নেই — শুধু গ্লাইড। সংলাপ এলে জুম-ইন, শেষ হলে জুম-আউট: ক্লান্তিকর।", "আসল কাট (হার্ড/হুইপ), ওভার-দ্য-শোল্ডার শট/রিভার্স-শট, ECU, POV, ডাচ, ভার্টিগো, ক্র্যাশ-জুম, লো-ট্র্যাকিং, অরবিট, ক্রেন। প্রতি গল্পে গড়ে ~৭.৭টি কাভারেজ-শট; পরপর একই শট ০।", "cinema/index.tsx"],
  ["🎬 ওপেনিং/ক্লোজিং", "সব গল্প একই ফেড-ইনে শুরু, ফেড-আউটে শেষ।", "চোখ-খোলা (ঝাপসা→স্পষ্ট, দুবার পলক), আইরিস-ইন/আউট, ব্লিংক, ফোকাস-পুল, ক্রেন-ডাউন; ঘুম/শোবার ঘর হলে নিজে থেকে 'চোখ-খোলা'।", "cinema → open/close"],
  ["📓 লেখা/খাওয়া", "চরিত্র লিখছে — দূর থেকে একই ওয়াইড; কী লিখছে দেখা যায় না।", "লেখার সময় পূর্ণ-পর্দা খাতার ইনসার্ট: কলম নড়ে, লেখা সত্যিই ফোটে। খাওয়া/পানে হাত-ইনসার্ট + DOF।", "NotebookInsert"],
  ["🧍 অ্যাকশন-ভান্ডার", "মাত্র ১৮টি বডি-অ্যাকশন (লাফ, থাপ্পড়, সালাম…)। বাকি সব 'দাঁড়িয়ে কথা'।", `${CLIP_LIST.length}টি নতুন ক্লিপ — দৈনন্দিন, সূক্ষ্ম আচরণ, ইশারা, স্ল্যাপস্টিক, আবেগ, গ্রামের কাজ, ধর্ম-উৎসব, জল/গাছ/যান, পেশা, গান-বাজনা, খেলা, ব্যায়াম, যোগ, ${CLIP_LIST.filter((c) => c.cat === "dance").length}টি নাচ, ${CLIP_LIST.filter((c) => c.cat === "gait").length}টি হাঁটার ধরন, পরিবার/শিশু।`, "motion/c_*.ts"],
  ["🛠️ হাওয়ায় অ্যাকশন", "কোদাল, ছিপ, ঝাড়ু, ফোন — কিছুই হাতে নেই; হাত হাওয়ায় নড়ে।", `${TOOL_KINDS.length}টি আঁকা জিনিস হাতে/মাথায়/মাটিতে (কোদাল, ছিপ, কাস্তে, বাঁক, তবলা, ঘুড়ি, শঙ্খ…) + ${FX_KINDS.length}টি ইফেক্ট (ঘাম, তারা, ধুলো, ভাপ, হৃদয়…)।`, "motion/art.tsx"],
  ["🌀 ১২ নীতি", "v13-তে কিছু নীতি ছিল (শ্বাস, পোজ, স্প্রিং) — কিন্তু অ্যাকশনগুলোয় নয়।", "ক্লিপ-ইঞ্জিনে স্বয়ংক্রিয়: স্কোয়াশ-স্ট্রেচ, অ্যান্টিসিপেশন, ফলো-থ্রু, আর্ক, সেকেন্ডারি, অতিরঞ্জন, আয়তন-ধ্রুব।", "motion/kit.ts"],
  ["⏱️ আঘাতের টাইমিং", "ঘুষি/থাপ্পড় একই গতিতে — ওজন নেই।", "স্পিড-র‍্যাম্প: আঘাতে দুনিয়া একটু পিছিয়ে পড়ে, তারপর ধরে ফেলে + ক্র্যাশ-জুম + ঝাঁকুনি।", "cinemaAt → dip"],
  ["🎨 আবেগ-রং", "দুঃখে, রাগে, আনন্দে — একই রঙ।", "ইমোশন-গ্রেড: দুঃখ = ঠান্ডা-ফ্যাকাশে, রাগ = লালচে-কড়া, আনন্দ = উষ্ণ; ক্লোজআপে ভিনিয়েট/DOF।", "cinemaAt → grade"],
  ["🧱 মুখ-ঢাকা/বাবল", "ক্লোজআপে বাবল-বক্তা ফ্রেমের বাইরে চলে যাওয়ার ঝুঁকি।", "সংলাপ চলাকালে জুম ≤ ২.৪ ও বক্তার মাথা-ওপরে-জায়গা বাধ্যতামূলক; লেটারবক্স বন্ধ। QA: ১৮১টি সংলাপ-মুহূর্তে বক্তা ফ্রেমের বাইরে = ০ (প্রথম চেষ্টায় ৪৮টি ছিল — ধরা পড়ে ঠিক করা হয়েছে)।", "scripts/v14check.ts"],
  ["⚠️ সৎ সীমাবদ্ধতা", "—", "এটি 2D কাট-আউট রিগ: আঙুল নেই, পাশ-ভিউ পা; ডুয়েল-অভিনেতার স্পর্শ (কাঁধে শিশু, হাত-ধরা শিশু) এখন টুল-আঁকা সঙ্গী দিয়ে; সাঁতার/ডুব জলের ওভারলে-ট্রিক। রেফারেন্স: আমি ওয়েব থেকে লেখা-তথ্য ও নিজের জানা ভঙ্গি ব্যবহার করেছি — হাজার হাজার ছবি/ভিডিও 'দেখে' স্টাডি করতে পারিনি। ক্লিপের ভঙ্গি পছন্দ না হলে `motion/c_*.ts`-এ পোজ বদলানো সহজ।", "—"],
];
function Critique() {
  return (
    <section className="space-y-3">
      <div className="card p-4"><h2 className="text-2xl font-bold">🧐 সিনিয়র ডিরেক্টর/অ্যানিমেটর/ক্রিটিকের নোট — আগে ও এখন</h2></div>
      <div className="grid gap-3">{CRIT.map(([t, a, b, w]) => (
        <div key={t} className="border-[3px] border-ink rounded-2xl p-3 bg-paper space-y-1 text-sm">
          <div className="flex items-center gap-2"><h3 className="font-bold text-lg">{t}</h3><code className="text-xs opacity-60 ml-auto">{w}</code></div>
          <p><span className="pill !py-0 !px-2 mr-1" style={{ background: "#f3c9c0" }}>আগে</span>{a}</p>
          <p><span className="pill !py-0 !px-2 mr-1" style={{ background: "#c6e3c0" }}>এখন</span>{b}</p>
        </div>))}</div>
    </section>
  );
}

const TABS = [["reel", "🎞️ শো-রিল"], ["lab", "🧪 ক্লিপ-ল্যাব"], ["ba", "↔ আগে/পরে ক্যামেরা"], ["bible", "📖 শট-বাইবেল"], ["p12", "🌀 ১২ নীতি"], ["crit", "🧐 ক্রিটিক"]] as const;
export default function Director14() {
  const [t, setT] = useState<(typeof TABS)[number][0]>("reel");
  return (
    <div className="space-y-3">
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <div className="text-2xl font-bold">🎬 v14 · পরিচালকের কাট</div>
        <div className="flex gap-2 flex-wrap text-sm">
          <span className="pill" style={{ background: "#ffd98a" }}>{CLIP_LIST.length}+ নতুন অ্যানিমেশন</span><span className="pill" style={{ background: "#c6e3c0" }}>{BIBLE_LIVE} লাইভ শট-টেকনিক</span><span className="pill" style={{ background: "#c9d8f0" }}>{TOOL_KINDS.length} জিনিস · {FX_KINDS.length} ইফেক্ট</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">{TABS.map(([k, l]) => <button key={k} className={"btn !py-1 text-sm " + (t === k ? "" : "btn-ghost")} onClick={() => setT(k)}>{l}</button>)}</div>
      {t === "reel" && <ShowReel />}
      {t === "lab" && <ClipLab />}
      {t === "ba" && <BeforeAfter />}
      {t === "bible" && <Bible />}
      {t === "p12" && <Principles />}
      {t === "crit" && <Critique />}
    </div>
  );
}
