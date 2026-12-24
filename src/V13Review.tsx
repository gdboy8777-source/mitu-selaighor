import React, { useEffect, useMemo, useRef, useState } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { compile as compileNew, actorFrame as actorNew } from "./engine/compile";
import { cameraAt as camNew } from "./engine/camera";
import { EpisodeView as EpisodeNew, W, H } from "./engine/Episode";
import { ENGINE as ENG_NEW } from "./engine/fx";
import { compile as compileOld, actorFrame as actorOld } from "./legacy12/engine/compile";
import { cameraAt as camOld } from "./legacy12/engine/camera";
import { EpisodeView as EpisodeOld } from "./legacy12/engine/Episode";
import { ENGINE as ENG_OLD } from "./legacy12/engine/fx";
import { EmotionStrip, EyeLab } from "./v13/Labs";
import { FINDINGS, PRINCIPLES, RUBRIC } from "./v13/content";
import keyframes from "./assets/v13/directors-cut-keyframes.jpg";

import { Tag } from "./v13/Labs";

const SEV = { critical: ["#d9503f", "ক্রিটিকাল"], major: ["#c9941f", "মেজর"], minor: ["#6b7f8c", "মাইনর"] } as const;
const KIND: Record<string, string> = { direction: "🎬 ডিরেকশন-ভুল", animation: "🦴 অ্যানিমেশন-ভুল", eyes: "👁️ চোখ", camera: "🎥 ক্যামেরা" };

// ─────────────────────────── ১) ক্রিটিক ───────────────────────────
function Critique() {
  const [f, setF] = useState<string>("all");
  const list = FINDINGS.filter((x) => f === "all" || x.kind === f);
  const count = (k: string) => FINDINGS.filter((x) => x.kind === k).length;
  return (
    <section className="card p-5 space-y-3">
      <h2 className="text-2xl font-bold">🧐 সিনিয়র অ্যানিমেটর ও পরিচালকের ক্রিটিক — {FINDINGS.length}টি সমস্যা খুঁজে পেয়েছি</h2>
      <p className="text-sm opacity-80">কোড, টাইমলাইন ও রেন্ডার-করা ফ্রেম পড়ে পাওয়া। <b>ডিরেকশন-ভুল</b> = গল্প কীভাবে বলা হচ্ছে (কে কখন কী করছে)। <b>অ্যানিমেশন-ভুল</b> = নড়াচড়ার মান। ডানদিকে প্রতিটির সমাধান।</p>
      <div className="flex flex-wrap gap-2">
        <button className={"btn !py-1 text-sm " + (f === "all" ? "" : "btn-ghost")} onClick={() => setF("all")}>সব ({FINDINGS.length})</button>
        {Object.keys(KIND).map((k) => <button key={k} className={"btn !py-1 text-sm " + (f === k ? "" : "btn-ghost")} onClick={() => setF(k)}>{KIND[k]} ({count(k)})</button>)}
      </div>
      <div className="grid gap-3">
        {list.map((x) => (
          <div key={x.title} className="border-[3px] border-ink rounded-2xl p-3 bg-paper space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill !py-0 !px-2 text-sm text-white" style={{ background: SEV[x.sev][0] }}>{SEV[x.sev][1]}</span>
              <span className="pill !py-0 !px-2 text-sm">{KIND[x.kind]}</span>
              <h3 className="font-bold text-lg">{x.title}</h3>
              <code className="text-xs opacity-60 ml-auto">{x.where}</code>
            </div>
            <div className="grid md:grid-cols-2 gap-3 text-sm">
              <p><Tag kind="before">আগে (v12)</Tag> {x.before}</p>
              <p><Tag kind="after">এখন (v13)</Tag> {x.after}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ─────────────────────────── ২) লাইভ আগে ↔ পরে ───────────────────────────
const PAIRS = [
  { label: "চায়ের দোকান — একই গল্প", old: "tea-stall", neu: "tea-stall" },
  { label: "বাজার — একই গল্প", old: "bazaar", neu: "bazaar" },
  { label: "🎬 চায়ের দোকানের বিদায় (পরিচালকের কাট)", old: "tea-stall", neu: "d-tea-farewell" },
  { label: "🎬 রিপোর্ট কার্ড (পরিচালকের কাট)", old: "courtyard", neu: "d-courtyard-report" },
  { label: "🎬 ঘাটের ছাতা (পরিচালকের কাট)", old: "ghat", neu: "d-ghat-umbrella" },
];

function props(tl: unknown) {
  return { tl, handheld: 0, bubbles: true, boil: false, grain: true, debug: false, env: {}, upgrade: true, rain: 0 as const, thunder: false, subs: true, mascot: false, yearCards: true };
}

interface Metrics { frozen: number; range: number; camHold: number; camZoom: number; camPath: number; emoPct: number; exits: number; manip: number; walkPct: number; dur: number }

function metricsOf(tl: any, af: (tl: any, id: string, f: number) => any, cam: (tl: any, f: number) => any): Metrics {
  const ids: string[] = tl.cast.map((c: any) => c.id);
  const S = 6;
  let n = 0, frozen = 0, emo = 0, walk = 0;
  const ranges: number[] = [];
  for (let f = 40; f < tl.duration - S; f += S) {
    for (const id of ids) {
      const ini = tl.init[id];
      if (f < ini.appear + 8 || f >= (ini.vanish ?? 1e9) - 4) continue;
      const a = af(tl, id, f), b = af(tl, id, f - S);
      const arm = ["L", "R"].reduce((s, h) => s + Math.abs(a.arms[h].x - b.arms[h].x) + Math.abs(a.arms[h].y - b.arms[h].y), 0) * 0.25;
      const d = Math.abs(a.lean - b.lean) + Math.abs(a.nodY - b.nodY) + Math.abs(a.tilt - b.tilt) + Math.abs(a.P - b.P) + arm + Math.abs(a.shakeX - b.shakeX);
      n++;
      if (a.moving) walk++;
      else if (d < 2.2) frozen++;
      if (a.emo !== "neutral") emo++;
      ranges.push(Math.abs(a.lean) + Math.abs(a.nodY) + Math.abs(a.tilt) * 0.5);
    }
  }
  ranges.sort((x, y) => x - y);
  let hold = 0, m = 0, path = 0, zmin = 9, zmax = 0;
  for (let f = S; f < tl.duration; f += S) {
    const c0 = cam(tl, f - S), c1 = cam(tl, f);
    const mv = Math.abs(c1.cx - c0.cx) + Math.abs(c1.cy - c0.cy) + Math.abs(c1.z - c0.z) * 400;
    if (mv < 1.2) hold++;
    path += Math.abs(c1.cx - c0.cx);
    zmin = Math.min(zmin, c1.z); zmax = Math.max(zmax, c1.z);
    m++;
  }
  const acts = tl.extras.acts as { kind: string }[];
  const manip = acts.filter((x) => ["pickup", "hug", "carry", "shoulder"].includes(x.kind)).length + tl.surface.filter((s: any) => s.fallFrom).length + tl.exch.length;
  return {
    frozen: n ? (frozen / n) * 100 : 0,
    range: ranges.length ? ranges[Math.floor(ranges.length * 0.9)] : 0,
    camHold: m ? (hold / m) * 100 : 0,
    camZoom: zmax - zmin,
    camPath: path,
    emoPct: n ? (emo / n) * 100 : 0,
    exits: Object.values(tl.init).filter((i: any) => (i.vanish ?? 1e9) < 1e8).length,
    manip,
    walkPct: n ? (walk / n) * 100 : 0,
    dur: tl.duration / 30,
  };
}

const Bar: React.FC<{ label: string; a: number; b: number; unit?: string; better: "low" | "high"; note?: string }> = ({ label, a, b, unit = "", better, note }) => {
  const mx = Math.max(a, b, 0.0001);
  const good = better === "high" ? b >= a : b <= a;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm"><b>{label}</b><span className="opacity-60">{note}</span></div>
      <div className="flex items-center gap-2 text-xs"><span className="w-12">v12</span><div className="h-4 rounded-full border-2 border-ink" style={{ width: `${(a / mx) * 70 + 1}%`, background: "#f3c9c0" }} /><span>{a.toFixed(a < 10 ? 1 : 0)}{unit}</span></div>
      <div className="flex items-center gap-2 text-xs"><span className="w-12">v13</span><div className="h-4 rounded-full border-2 border-ink" style={{ width: `${(b / mx) * 70 + 1}%`, background: good ? "#c6e3c0" : "#f3e2a8" }} /><span>{b.toFixed(b < 10 ? 1 : 0)}{unit}</span></div>
    </div>
  );
};

function LiveCompare() {
  const [pi, setPi] = useState(0);
  const [seed, setSeed] = useState(7);
  const pair = PAIRS[pi];
  const refA = useRef<PlayerRef | null>(null);
  const refB = useRef<PlayerRef | null>(null);
  const tlOld = useMemo(() => { ENG_OLD.upgrade = true; return compileOld(pair.old, seed); }, [pair.old, seed]);
  const tlNew = useMemo(() => { ENG_NEW.upgrade = true; return compileNew(pair.neu, seed); }, [pair.neu, seed]);
  const [mo, setMo] = useState<{ a: Metrics; b: Metrics } | null>(null);
  useEffect(() => {
    setMo(null);
    const t = setTimeout(() => setMo({ a: metricsOf(tlOld, actorOld as never, camOld as never), b: metricsOf(tlNew, actorNew as never, camNew as never) }), 60);
    return () => clearTimeout(t);
  }, [tlOld, tlNew]);

  const moments = useMemo(() => {
    const out: [string, number][] = [];
    const ex = Object.entries(tlNew.init).filter(([, i]) => i.vanish < 1e8);
    for (const [id, i] of ex) out.push(["🚶 প্রস্থান", Math.max(0, i.vanish - 200)]);
    const pk = tlNew.extras.acts.find((a) => a.kind === "pickup");
    if (pk) out.push(["🤲 মাটি থেকে তোলা", pk.f0 - 20]);
    const hug = tlNew.extras.acts.find((a) => a.kind === "hug");
    if (hug) out.push(["🤗 আলিঙ্গন", hug.f0 - 20]);
    for (const id of Object.keys(tlNew.by)) {
      const k = tlNew.by[id].emos.find((e) => e.emo === "sad" || e.emo === "crying");
      if (k && !out.some((o) => o[0].startsWith("😢"))) out.push(["😢 দুঃখের মুহূর্ত", Math.max(0, k.f - 24)]);
    }
    return out;
  }, [tlNew]);

  const both = (fn: (p: PlayerRef) => void) => { [refA.current, refB.current].forEach((p) => p && fn(p)); };
  return (
    <section className="card p-5 space-y-3">
      <h2 className="text-2xl font-bold">🎞️ লাইভ আগে ↔ এখন (দুটো ইঞ্জিন পাশাপাশি চলছে)</h2>
      <p className="text-sm opacity-80">বাঁয়ে = আপনার আসল v12 ইঞ্জিন (অক্ষত কপি), ডানে = v13। একই সিড, একই দৃশ্য। কেন্দ্রে 'দুটো একসাথে' চেপে দেখুন; ডানের চিপগুলো সরাসরি সেই মুহূর্তে নিয়ে যায়।</p>
      <div className="flex flex-wrap gap-2 items-center">
        {PAIRS.map((p, i) => <button key={p.label} className={"btn !py-1 text-sm " + (i === pi ? "" : "btn-ghost")} onClick={() => setPi(i)}>{p.label}</button>)}
        <span className="ml-2 text-sm">সিড</span>
        {[7, 3, 11].map((s) => <button key={s} className={"btn !py-0 !px-3 text-sm " + (s === seed ? "" : "btn-ghost")} onClick={() => setSeed(s)}>{s}</button>)}
      </div>
      <div className="grid lg:grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2"><Tag kind="before">আগে · v12</Tag><span className="text-sm opacity-70">{tlOld.story.title} · {(tlOld.duration / 30).toFixed(0)}s</span></div>
          <div className="border-[3px] border-ink rounded-2xl overflow-hidden">
            <Player key={"o" + pair.old + seed} ref={refA} component={EpisodeOld as never} inputProps={props(tlOld) as never} durationInFrames={tlOld.duration} compositionWidth={W} compositionHeight={H} fps={30} controls style={{ width: "100%", aspectRatio: "16/9" }} />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2"><Tag kind="after">এখন · v13</Tag><span className="text-sm opacity-70">{tlNew.story.title} · {(tlNew.duration / 30).toFixed(0)}s</span></div>
          <div className="border-[3px] border-ink rounded-2xl overflow-hidden">
            <Player key={"n" + pair.neu + seed} ref={refB} component={EpisodeNew as never} inputProps={props(tlNew) as never} durationInFrames={tlNew.duration} compositionWidth={W} compositionHeight={H} fps={30} controls style={{ width: "100%", aspectRatio: "16/9" }} />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        <button className="btn" onClick={() => both((p) => { p.seekTo(0); p.play(); })}>▶ দুটো একসাথে</button>
        <button className="btn btn-ghost" onClick={() => both((p) => p.pause())}>⏸ থামাও</button>
        <span className="text-sm opacity-70 mx-2">ডানে লাফ দাও:</span>
        {moments.map(([l, f]) => <button key={l + f} className="btn btn-ghost !py-1 text-sm" onClick={() => { refB.current?.seekTo(f); refB.current?.play(); }}>{l}</button>)}
      </div>
      <div className="border-t-[3px] border-ink pt-3">
        <h3 className="font-bold text-lg mb-2">📊 মাপা-সংখ্যা (এই গল্প, এই সিড — সরাসরি টাইমলাইন থেকে হিসাব)</h3>
        {!mo ? <p className="text-sm opacity-60">হিসাব চলছে…</p> : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            <Bar label="দাঁড়িয়ে জমে-থাকা সময় (frozen)" a={mo.a.frozen} b={mo.b.frozen} unit="%" better="low" note="কম = বেশি জীবন্ত" />
            <Bar label="শরীরী অভিব্যক্তির পরিসর" a={mo.a.range} b={mo.b.range} better="high" note="ঝোঁক+মাথা-নত (৯০ পার্সেন্টাইল px)" />
            <Bar label="আবেগ-ভরা সময়" a={mo.a.emoPct} b={mo.b.emoPct} unit="%" better="high" note="neutral নয় এমন ফ্রেম" />
            <Bar label="ক্যামেরা স্থির-ধরা সময়" a={mo.a.camHold} b={mo.b.camHold} unit="%" better="low" note="কম = উদ্দেশ্যমূলক মুভ বেশি" />
            <Bar label="ক্যামেরার জুম-পরিসর" a={mo.a.camZoom} b={mo.b.camZoom} better="high" note="max z − min z" />
            <Bar label="ক্যামেরা-ট্র্যাকিং দূরত্ব" a={mo.a.camPath} b={mo.b.camPath} unit="px" better="high" />
            <Bar label="সত্যিকারের প্রস্থান" a={mo.a.exits} b={mo.b.exits} better="high" note="পর্দা ছেড়ে যাওয়া চরিত্র" />
            <Bar label="ধরা/তোলা/দেওয়া/আলিঙ্গন" a={mo.a.manip} b={mo.b.manip} better="high" note="অবজেক্ট-ইন্টার‍্যাকশন সংখ্যা" />
            <Bar label="হাঁটাচলার অংশ" a={mo.a.walkPct} b={mo.b.walkPct} unit="%" better="high" />
          </div>
        )}
      </div>
    </section>
  );
}

// ─────────────────────────── ৫) নীতি-স্কোর, রুব্রিক ───────────────────────────
function Scores() {
  return (
    <section className="grid lg:grid-cols-2 gap-4">
      <div className="card p-5 space-y-2">
        <h2 className="text-2xl font-bold">🧩 অ্যানিমেশনের ১২ নীতি — আগে ↔ এখন (/১০)</h2>
        {PRINCIPLES.map((p) => (
          <div key={p.n} className="text-sm">
            <div className="flex justify-between"><b>{p.n}. {p.name} <span className="opacity-50 font-normal">{p.en}</span></b><span>{p.v12} → <b>{p.v13}</b></span></div>
            <div className="relative h-3 rounded-full border-2 border-ink bg-paper overflow-hidden">
              <div className="absolute inset-y-0 left-0" style={{ width: p.v13 * 10 + "%", background: "#7fbf7a" }} />
              <div className="absolute inset-y-0 left-0" style={{ width: p.v12 * 10 + "%", background: "#e8a59a" }} />
            </div>
            <div className="text-xs opacity-70">{p.how}</div>
          </div>
        ))}
        <p className="text-xs opacity-60">লাল = v12, সবুজ = v13। আমার নিজের মূল্যায়ন — ফ্রেম ও টাইমলাইন দেখে, কোনো বাইরের টুল-স্কোর নয়।</p>
      </div>
      <div className="card p-5 space-y-3">
        <h2 className="text-2xl font-bold">🏭 প্রোডাকশন-কোয়ালিটি তুলনা (সৎ রায়)</h2>
        {RUBRIC.map((r) => (
          <div key={r.name} className="text-sm">
            <div className="flex justify-between"><b>{r.name}</b><span>{r.v12} → <b>{r.v13}</b> / লক্ষ্য {r.target}</span></div>
            <div className="relative h-3 rounded-full border-2 border-ink bg-paper overflow-hidden">
              <div className="absolute inset-y-0 left-0" style={{ width: r.target * 10 + "%", background: "#efe3c2" }} />
              <div className="absolute inset-y-0 left-0" style={{ width: r.v13 * 10 + "%", background: "#7fbf7a" }} />
              <div className="absolute inset-y-0 left-0" style={{ width: r.v12 * 10 + "%", background: "#e8a59a" }} />
            </div>
            <div className="text-xs opacity-70">{r.note}</div>
          </div>
        ))}
        <div className="border-[3px] border-ink rounded-2xl p-3 bg-paper text-sm space-y-1">
          <b>রায়:</b> v12 ছিল 'চলমান অ্যানিম্যাটিক' (দাঁড়ানো ছবির সংলাপ-রিডিং)। v13 এখন <b>ওয়েব-সিরিজ/ইউটিউব-২D স্তরের অভিনয়</b> — আবেগ, দৃষ্টি, প্রস্থান, ক্যামেরা-ভাষা আছে। <b>টিভি/OTT প্রোডাকশন-মান (৯+)</b> পেতে বাকি: আঙুলসহ হাত, লিপ-সিঙ্ক ফোনিম-টাইমিং (অডিও-ভিত্তিক), একাধিক হাঁটার ধরন, ফেস-টার্ন ৩D-ইলিউশন, কাপড়ের সিম, কাট-অন-অ্যাকশন এডিট। এগুলো আমি বানিয়েছি বলে দাবি করছি না।
        </div>
      </div>
    </section>
  );
}

function Added() {
  const items = [
    "নতুন অ্যাকশন: exit (সত্যিকারের প্রস্থান + হাত-নাড়া + ফিরে-তাকানো), pickup (মাটি থেকে তোলা — প্রস্তুতি, ঝোঁকা, ধরা, সোজা হওয়া), beat (আবেগ + প্রতিক্রিয়া + ধরে-রাখা)।",
    "src/engine/principles.ts — ১২ নীতির পূর্ণ স্তর (খাঁটি ফাংশন, রেন্ডার ও ভ্যালিডেশনে একই ফল)।",
    "আবেগ-ধারাবাহিকতা, স্প্রিং-ট্রানজিশন, ৩৫+ আবেগের শরীরী কি-পোজ।",
    "চোখ: আসল-কোণে মণি, ভার্জেন্স, আবেগী দৃষ্টি, তির্যক পাতা, পিউপিল, ক্যাচলাইট, চোখের জল।",
    "ক্যামেরা: পুশ-ইন/পুল-আউট/ট্রাক, রিঅ্যাকশন শট, লিড-রুম ট্র্যাকিং, anticipation+overshoot।",
    "৩টি নতুন লম্বা গল্প + আগের tea-stall/bazaar গল্পে বিদায়-প্রস্থান যোগ (আগের সবকিছু অক্ষত)।",
    "আগের ৯০+ ফাইলের ইঞ্জিন, সব দৃশ্য, প্রাণী, প্রপ, ট্যাব ও স্টুডিও — কিছুই মুছিনি। স্টাইল (ইঙ্ক-আউটলাইন, রং, আলো) অপরিবর্তিত।",
    "validate(): নতুন তিনটি গল্প তিন সিডেই critical = 0 (নিচের ট্যাব 'স্টুডিও'-তে নিজে যাচাই করুন)।",
  ];
  return (
    <section className="card p-5 space-y-2">
      <h2 className="text-2xl font-bold">✨ কী কী যোগ/আপগ্রেড করলাম</h2>
      <ul className="list-disc pl-6 space-y-1 text-sm">{items.map((x) => <li key={x}>{x}</li>)}</ul>
      <h3 className="font-bold pt-2">🖼️ পরিচালকের কাট — কি-ফ্রেম (বিদায়-গল্পে কান্না, তোলা, প্রস্থান · রিপোর্ট-কার্ডে কান্না, আলিঙ্গন, সংকল্প)</h3>
      <img src={keyframes} alt="directors cut keyframes" className="w-full rounded-2xl border-[3px] border-ink" />
    </section>
  );
}

export default function V13Review() {
  return (
    <div className="space-y-4">
      <section className="card p-5 space-y-2" style={{ background: "#fff4d6" }}>
        <h1 className="text-3xl font-bold">🎬 v13 — অ্যানিমেশন-ডিরেক্টরের রিভিউ ও আপগ্রেড</h1>
        <p className="text-sm">আমি সিনিয়র অ্যানিমেটর, ক্রিটিক ও পরিচালক হিসেবে পুরো প্রজেক্ট পড়েছি; {FINDINGS.length}টি সমস্যা পেয়েছি (ডিরেকশন, অ্যানিমেশন, চোখ, ক্যামেরা) এবং সবগুলোর সমাধান করেছি। নিচে সবকিছু ভিজ্যুয়ালি: ক্রিটিক → লাইভ আগে/পরে → আবেগের পোজ → চোখ-ল্যাব → নীতি-স্কোর।</p>
        <div className="flex flex-wrap gap-2 text-sm">
          <a className="btn !py-1" href="#critique">ক্রিটিক</a><a className="btn !py-1" href="#live">লাইভ আগে↔এখন</a><a className="btn !py-1" href="#emo">আবেগ-পোজ</a><a className="btn !py-1" href="#eyes">চোখ-ল্যাব</a><a className="btn !py-1" href="#score">স্কোর</a>
        </div>
      </section>
      <div id="live"><LiveCompare /></div>
      <div id="emo"><EmotionStrip /></div>
      <div id="eyes"><EyeLab /></div>
      <div id="critique"><Critique /></div>
      <div id="score"><Scores /></div>
      <Added />
    </div>
  );
}
