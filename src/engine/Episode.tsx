import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { noise2D } from "@remotion/noise";
import type { Pt } from "./types";
import type { Timeline } from "./timeline";
import { bubbleWindow, frameOf, FrameData } from "./perform";
import { cameraAt } from "./camera";
import { CharacterView, PropArt } from "./CharacterView";
import { depthScale } from "./skeleton";
import { FONT } from "./fonts";
import { BUBBLE_FONT_PX, NAME_PX, PlacedBubble, layoutBubbles, textInset } from "./bubbles";
import { FPS, H, W } from "./consts";
import { MascotLayer } from "./Mascot";
import { DEFAULT_ENV, Env, LightProvider, makeLight, mix } from "./bd/light";
import { RainSheet } from "./bd/fx";
import { ENGINE, ActorFxCtx } from "./fx";
import { frand } from "./math";
import { handWorldOf } from "./perform";
import { critterItems, critterSim } from "./critters";
import { MirrorReflection } from "./mirror";
import { ImpactLayer, impactShake } from "./impact";
import { YEAR_RECT, YearCard, yearEvents } from "./yearCard";
import { PlateArt } from "./scenes/meals";
import { clipItems } from "./motion/art";
import { updateDynamics } from "./motion/dynUpdate";
import { guardFrame } from "./cinema/guard";
import { portraitCam, PORTRAIT } from "./portrait";
import { hitStopOffset } from "./impact";
import { CALM } from "./cinema/rules";
import { CinemaOverlay, cinemaAt } from "./cinema";
import { plateKey, plateLevel } from "./extras";
import { VIEW } from "./bubbles";
import { avoidBigFauna } from "./fauna-avoid";

export { FPS, H, W };

export type EpisodeProps = {
  /** v15: "landscape" 1920×1080 (YouTube) | "portrait" 1080×1920 (Shorts/Reels/TikTok) — আলাদা ক্যামেরা-কম্পোজিশন */
  format?: "landscape" | "portrait";
  /** v14: সিনেমা-ডিরেক্টর লেয়ার (কাট/ECU/POV/আইরিস/চোখ-খোলা…) — ডিফল্ট চালু; false = v13-র মতো শুধু অটো-ক্যামেরা */
  cinema?: boolean;
  /** v14: কোন শট চলছে তার ট্যাগ দেখাও */
  shotTag?: boolean;
  tl: Timeline;
  handheld: number;
  bubbles: boolean;
  boil: boolean;
  grain: boolean;
  debug: boolean;
  /** সময়/আবহাওয়া/মৌসুম – না দিলে দৃশ্যের নিজস্ব সময় */
  env?: Partial<Env>;
  /** false = পুরোনো (v3) আচরণ – শুধু আগে/পরে তুলনার জন্য */
  upgrade?: boolean;
  /** বৃষ্টির মাত্রা: 0 = দৃশ্যের নিজস্ব (বৃষ্টি থাকলে ১x), 1 = ১x হালকা, 2 = ২x মাঝারি, 3 = ৩x মুষলধারা */
  rain?: 0 | 1 | 2 | 3;
  /** বজ্র-বিদ্যুৎ (শুধু বৃষ্টিতে) */
  thunder?: boolean;
  /** নেটফ্লিক্স-মানের সাবটাইটেল */
  subs?: boolean;
  /** v9: চ্যানেল-মাসকট (নিচের কোণে ৩–৪ সেকেন্ডের হঠাৎ অভিনয়) */
  mascot?: boolean;
  /** v10: সাল-মোশন-গ্রাফিক্স (সংলাপ/ধারাভাষ্যে সাল এলে) – ডিফল্ট চালু */
  yearCards?: boolean;
  /** শুধু "আগে" তুলনার জন্য: true হলে পুরোনো ভুল আচরণ (বাবল থাকতেও নিচে সাবটাইটেল) – প্রোডাকশনে কখনো true নয় */
  legacySubsOverBubbles?: boolean;
};

// ───────── সাবটাইটেল: ৩৪ অক্ষর/লাইন, সর্বোচ্চ ২ লাইন, সুষম ভাঙা, বাক্য-ভিত্তিক সময় ─────────
const SUB_MAX = 34;
const clen = (t: string) => [...t].length;
function wrap2(text: string): string[] {
  const words = text.trim().split(/\s+/);
  const total = clen(text);
  if (total <= SUB_MAX || words.length < 2) return [text.trim()];
  let best = 1;
  let bd = 1e9;
  let acc = 0;
  for (let i = 0; i < words.length - 1; i++) {
    acc += clen(words[i]) + 1;
    const d = Math.abs(acc - total / 2);
    if (d < bd) { bd = d; best = i + 1; }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}
function chunkText(text: string): string[] {
  const sents = text.match(/[^।?!…]+[।?!…]*/g) ?? [text];
  const out: string[] = [];
  let cur = "";
  const push = (t: string) => { if (t) out.push(t); };
  for (const s0 of sents) {
    const t = s0.trim();
    if (!t) continue;
    if (clen(t) > SUB_MAX * 2) {
      push(cur); cur = "";
      let acc = "";
      for (const w of t.split(/\s+/)) { if (clen(acc + " " + w) > SUB_MAX * 2) { push(acc); acc = w; } else acc = acc ? acc + " " + w : w; }
      push(acc);
    } else if (clen(cur ? cur + " " + t : t) <= SUB_MAX * 2) cur = cur ? cur + " " + t : t;
    else { push(cur); cur = t; }
  }
  push(cur);
  return out.length ? out : [text];
}
interface SubEv { who?: string; text: string[]; f0: number; f1: number; narr: boolean; lineId?: number }
function buildSubs(tl: Timeline): SubEv[] {
  const evs: SubEv[] = [];
  const add = (who: string | undefined, text: string, a: number, b: number, narr: boolean, lineId?: number) => {
    const ch = chunkText(text);
    const tot = ch.reduce((n, c) => n + clen(c), 0) || 1;
    let t = a;
    ch.forEach((c, i) => {
      const d = Math.max(22, Math.round(((b - a) * clen(c)) / tot));
      evs.push({ who, text: wrap2(c), f0: t, f1: i === ch.length - 1 ? Math.max(b, t + 24) : t + d, narr, lineId });
      t += d;
    });
  };
  for (const l of tl.lines) add(l.who, l.text, l.start - 2, l.end + 14, false, l.id);
  for (const n of tl.narr) add(undefined, n.text, n.f0, n.f1, true);
  return evs.sort((x, y) => x.f0 - y.f0);
}
const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1, 7), 16), pb = parseInt(b.slice(1, 7), 16);
  const c = (sh: number) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
  return "#" + [16, 8, 0].map((sh) => c(sh).toString(16).padStart(2, "0")).join("");
};
const Subtitles: React.FC<{ tl: Timeline; f: number; evs: SubEv[]; hide?: Set<number> }> = ({ tl, f, evs, hide }) => {
  const act = evs.filter((e) => f >= e.f0 && f <= e.f1 && !(e.lineId !== undefined && hide?.has(e.lineId)));
  if (!act.length) return null;
  const shadow = "0 0 3px #000, 0 2px 7px rgba(0,0,0,0.95), 2px 2px 0 #000, -2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000";
  const op = Math.min(1, (f - act[0].f0) / 4 + 0.15, (act[0].f1 - f) / 4 + 0.15);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 250, background: "linear-gradient(to top, rgba(0,0,0,0.42), rgba(0,0,0,0))", opacity: op, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 200, right: 200, bottom: 58, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: op, fontFamily: FONT, pointerEvents: "none" }}>
        {act.slice(0, 2).map((e, k) => {
          const cm = e.who ? tl.cast.find((c) => c.id === e.who) : undefined;
          const ink = cm ? mixHex(cm.spec.color, "#ffffff", 0.6) : "#ffe9b8";
          return (
            <div key={k} style={{ textAlign: "center", color: e.narr ? "#ffe9b8" : "#fff", fontStyle: e.narr ? "italic" : "normal", fontSize: 47, fontWeight: 600, lineHeight: 1.28, textShadow: shadow, letterSpacing: 0.2 }}>
              {cm && <div style={{ fontSize: 27, fontWeight: 700, color: ink, lineHeight: 1.1, marginBottom: 2, textShadow: shadow }}>● {cm.spec.name}</div>}
              {act.length > 1 && !e.narr && <span style={{ color: ink }}>– </span>}
              {e.text.map((ln, i) => <div key={i}>{ln}</div>)}
            </div>
          );
        })}
      </div>
    </>
  );
};


// ───────── v8 সাবটাইটেল: সবসময় এক লাইন, ভয়েসের সাথে শব্দে-শব্দে রং বদলায় (কারাওকে-সিঙ্ক) ─────────
const SUB1 = 44;
interface Sub1 { who?: string; name?: string; words: string[]; f0: number; f1: number; narr: boolean; lineId?: number }
function splitClauses(text: string): string[] {
  const parts = text.match(/[^।?!…,;—–]+[।?!…,;—–]*/g) ?? [text];
  const out: string[] = [];
  let cur = "";
  for (const p0 of parts) {
    const p = p0.trim();
    if (!p) continue;
    if (clen(p) > SUB1) {
      if (cur) { out.push(cur); cur = ""; }
      const w = p.split(/\s+/);
      let acc = "";
      for (const x of w) { if (acc && clen(acc + " " + x) > SUB1) { out.push(acc); acc = x; } else acc = acc ? acc + " " + x : x; }
      if (acc) out.push(acc);
    } else if (cur && clen(cur + " " + p) > SUB1) { out.push(cur); cur = p; }
    else cur = cur ? cur + " " + p : p;
  }
  if (cur) out.push(cur);
  return out.length ? out : [text];
}
function buildSubs1(tl: Timeline): Sub1[] {
  const evs: Sub1[] = [];
  const add = (who: string | undefined, text: string, a: number, b: number, narr: boolean, lineId?: number) => {
    const ch = splitClauses(text);
    const tot = ch.reduce((n, c) => n + clen(c), 0) || 1;
    let t = a;
    ch.forEach((c, i) => {
      const d = Math.max(20, Math.round(((b - a) * clen(c)) / tot));
      evs.push({ who, name: who ? tl.names[who] : undefined, words: c.split(/\s+/), f0: t, f1: i === ch.length - 1 ? Math.max(b, t + 22) : t + d, narr, lineId });
      t += d;
    });
  };
  for (const l of tl.lines) add(l.who, l.text, l.start - 2, l.end + 10, false, l.id);
  for (const n of tl.narr) add(undefined, n.text, n.f0, n.f1, true);
  return evs.sort((x, y) => x.f0 - y.f0);
}
const SubtitleOneLine: React.FC<{ tl: Timeline; f: number; evs: Sub1[]; hide?: Set<number> }> = ({ tl, f, evs, hide }) => {
  const act = evs.filter((e) => f >= e.f0 && f <= e.f1 && !(e.lineId !== undefined && hide?.has(e.lineId)));
  if (!act.length) return null;
  const e = act[act.length - 1];
  const cm = e.who ? tl.cast.find((c) => c.id === e.who) : undefined;
  const ink = cm ? mixHex(cm.spec.color, "#ffffff", 0.55) : "#ffe9b8";
  const shadow = "0 0 3px #000, 0 2px 7px rgba(0,0,0,0.95), 2px 2px 0 #000, -2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000";
  const op = Math.min(1, (f - e.f0) / 4 + 0.2, (e.f1 - f) / 4 + 0.2);
  const prog = Math.max(0, Math.min(1, (f - e.f0) / Math.max(1, (e.f1 - e.f0) * 0.82)));
  const lit = prog * e.words.length;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170, background: "linear-gradient(to top, rgba(0,0,0,0.5), rgba(0,0,0,0))", opacity: op, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 90, right: 90, bottom: 52, display: "flex", justifyContent: "center", opacity: op, fontFamily: FONT, pointerEvents: "none" }}>
        <div style={{ whiteSpace: "nowrap", fontSize: 46, fontWeight: 600, lineHeight: 1.25, textShadow: shadow, fontStyle: e.narr ? "italic" : "normal" }}>
          {cm && <span style={{ color: ink, fontWeight: 700, fontSize: 34, marginRight: 14 }}>● {cm.spec.name}</span>}
          {e.words.map((w, i) => {
            const k = Math.max(0, Math.min(1, lit - i));
            return <span key={i} style={{ color: k > 0.5 ? (e.narr ? "#ffe9b8" : "#ffffff") : "rgba(255,255,255,0.5)" }}>{w}{i < e.words.length - 1 ? " " : ""}</span>;
          })}
        </div>
      </div>
    </>
  );
};

// ───────── বৃষ্টি-মাত্রা ও বজ্র ─────────
const RAIN_LV = {
  1: { bk: 110, fr: 34, o: 0.3, sl: 0.18, sp: 26, dark: 0.04 },
  2: { bk: 260, fr: 90, o: 0.4, sl: 0.26, sp: 32, dark: 0.1 },
  3: { bk: 520, fr: 190, o: 0.52, sl: 0.42, sp: 40, dark: 0.18 },
} as const;
function lightningAt(f: number, lvl: number, seed: number) {
  const per = lvl >= 3 ? 150 : lvl === 2 ? 230 : 340;
  const k = Math.floor((f + 40) / per);
  const t0 = k * per - 40 + Math.floor(frand("lt" + seed, k) * per * 0.6) + 30;
  const d = f - t0;
  if (d < 0 || d > 22) return { v: 0, k };
  const v = Math.exp(-d / 5.5) * (0.65 + 0.35 * Math.pow(Math.sin(d * 1.6), 2));
  return { v, k };
}
const Bolt: React.FC<{ k: number; seed: number; o: number }> = ({ k, seed, o }) => {
  let x = 300 + frand("bx" + seed, k) * 1300;
  let y = -20;
  const pts = [`${x},${y}`];
  for (let i = 0; i < 9; i++) { x += (frand("bj" + seed + k, i) - 0.5) * 120; y += 60 + frand("bh" + seed + k, i) * 40; pts.push(`${x},${y}`); }
  return (
    <g opacity={o} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <polyline points={pts.join(" ")} stroke="#cfe0ff" strokeWidth={16} opacity={0.35} />
      <polyline points={pts.join(" ")} stroke="#ffffff" strokeWidth={5} />
    </g>
  );
};

function handheldAt(tl: Timeline, f: number, i: number) {
  const t = f / 30;
  const dx = (noise2D("hx", t * 0.55, 0) * 11 + noise2D("hx2", t * 1.9, 5) * 4.5) * i;
  const dy = (noise2D("hy", t * 0.6, 1) * 9 + noise2D("hy2", t * 2.3, 7) * 3.5) * i;
  const rot = (noise2D("hr", t * 0.45, 2) * 0.55 + noise2D("hr2", t * 1.7, 9) * 0.18) * i;
  const zoom = 1 + (noise2D("hz", t * 0.35, 3) * 0.006 + Math.sin(t * 1.3) * 0.0025) * i;
  let kx = 0;
  let ky = 0;
  let kr = 0;
  for (const e of tl.events) {
    if (e.name !== "thunder" && e.name !== "door-open" && e.name !== "blackout") continue;
    const hit = f - e.f;
    if (hit >= 0 && hit < 26) {
      const d = Math.exp(-hit / 6) * Math.sin(hit * 1.7) * i;
      kx += d * 14;
      ky += d * 9;
      kr += d * 0.7;
    }
  }
  return { dx: dx + kx, dy: dy + ky, rot: rot + kr, zoom };
}

const BubbleSvg: React.FC<{ b: PlacedBubble; tl: Timeline; f: number }> = ({ b, tl, f }) => {
  const line = tl.lines[b.lineId];
  const { appear, vanish } = bubbleWindow(tl, line);
  const color = tl.cast.find((c) => c.id === b.who)!.spec.color;
  const paper = mixHex("#fffaf0", color, 0.1);
  const pop = spring({ frame: f - appear, fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });
  const out = interpolate(f, [line.end + 2, vanish], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const scale = (0.45 + pop * 0.55) * (0.92 + out * 0.08);
  const words = b.lines.join(" ").split(" ");
  const prog = interpolate(f, [line.start, line.start + (line.end - line.start) * 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shown = Math.ceil(prog * words.length);
  let wi = 0;
  const { tail } = b;
  const tailPath =
    tail.side === "bottom"
      ? `M ${tail.bx - 26},${b.y + b.h - 2} L ${tail.tx},${tail.ty} L ${tail.bx + 26},${b.y + b.h - 2} Z`
      : tail.side === "right"
        ? `M ${b.x + b.w - 2},${tail.by - 22} L ${tail.tx},${tail.ty} L ${b.x + b.w - 2},${tail.by + 22} Z`
        : `M ${b.x + 2},${tail.by - 22} L ${tail.tx},${tail.ty} L ${b.x + 2},${tail.by + 22} Z`;
  return (
    <g opacity={out} transform={`translate(${tail.tx} ${tail.ty}) scale(${scale}) translate(${-tail.tx} ${-tail.ty})`}>
      <rect x={b.x + 6} y={b.y + 7} width={b.w} height={b.h} rx={30} fill={mixHex(color, "#1a1220", 0.55)} opacity={0.9} />
      <path d={tailPath} fill={paper} stroke={color} strokeWidth={5} strokeLinejoin="round" />
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={30} fill={paper} stroke={color} strokeWidth={5} />
      <rect x={b.x + 14} y={b.y + 10} width={b.w - 28} height={5} rx={2.5} fill={color} opacity={0.55} />
      {tail.side === "bottom" && <rect x={tail.bx - 22} y={b.y + b.h - 6} width={44} height={9} fill={paper} />}
      <text x={b.x + textInset.x} y={b.y + textInset.y - 8} fontFamily={FONT} fontWeight={700} fontSize={NAME_PX} fill={color}>
        {tl.names[b.who]}
      </text>
      {b.lines.map((ln, li) => {
        const ws = ln.split(" ");
        return (
          <text key={li} x={b.x + textInset.x} y={b.y + textInset.y + (li + 1) * textInset.lineH - 14} fontFamily={FONT} fontWeight={600} fontSize={BUBBLE_FONT_PX} fill="#2b1d33" xmlSpace="preserve">
            {ws.map((w, k) => {
              const vis = wi++ < shown;
              return (
                <tspan key={k} opacity={vis ? 1 : 0}>
                  {w}
                  {k < ws.length - 1 ? " " : ""}
                </tspan>
              );
            })}
          </text>
        );
      })}
    </g>
  );
};


// ───────── v15 পোর্ট্রেট সাবটাইটেল: ১০৮০ প্রস্থে ২ লাইন, প্ল্যাটফর্ম-UI এর ওপরে (নিচের ~২২% খালি) ─────────
const SubtitleWrap: React.FC<{ tl: Timeline; f: number; evs: Sub1[]; hide?: Set<number> }> = ({ tl, f, evs, hide }) => {
  const act = evs.filter((e) => f >= e.f0 && f <= e.f1 && !(e.lineId !== undefined && hide?.has(e.lineId)));
  if (!act.length) return null;
  const e = act[act.length - 1];
  const cm = e.who ? tl.cast.find((c) => c.id === e.who) : undefined;
  const ink = cm ? mixHex(cm.spec.color, "#ffffff", 0.55) : "#ffe9b8";
  const shadow = "0 0 3px #000, 0 2px 7px rgba(0,0,0,0.95), 2px 2px 0 #000, -2px 2px 0 #000, 2px -2px 0 #000, -2px -2px 0 #000";
  const op = Math.min(1, (f - e.f0) / 4 + 0.2, (e.f1 - f) / 4 + 0.2);
  const lit = Math.max(0, Math.min(1, (f - e.f0) / Math.max(1, (e.f1 - e.f0) * 0.82))) * e.words.length;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 430, display: "flex", flexDirection: "column", alignItems: "center", opacity: op, fontFamily: FONT, pointerEvents: "none" }}>
      {cm && <div style={{ color: ink, fontWeight: 700, fontSize: 38, textShadow: shadow, marginBottom: 4 }}>● {cm.spec.name}</div>}
      <div style={{ textAlign: "center", fontSize: 56, fontWeight: 600, lineHeight: 1.22, textShadow: shadow, fontStyle: e.narr ? "italic" : "normal", background: "rgba(0,0,0,0.28)", borderRadius: 22, padding: "10px 22px" }}>
        {e.words.map((w, i) => <span key={i} style={{ color: Math.max(0, Math.min(1, lit - i)) > 0.5 ? (e.narr ? "#ffe9b8" : "#fff") : "rgba(255,255,255,0.55)" }}>{w}{i < e.words.length - 1 ? " " : ""}</span>)}
      </div>
    </div>
  );
};

/** one rendered frame – a pure function of (timeline, frame), so renderer, QA and still-frame inspection all agree */
export const EpisodeFrame: React.FC<EpisodeProps & { f: number }> = ({ tl, f, handheld, bubbles, boil, grain, debug, env: envIn, upgrade = true, rain = 0, thunder = false, subs = true, mascot = true, yearCards = true, legacySubsOverBubbles = false, cinema = true, shotTag = false, format = "landscape" }) => {
  const scene = tl.scene;
  ENGINE.upgrade = upgrade;
  const modern = !!scene.Glow;
  const env: Env = { ...DEFAULT_ENV, ...(scene.defaultEnv ?? {}), ...(envIn ?? {}), ...(rain > 0 ? { weather: "rain" as const } : {}) };
  const rl = env.weather === "rain" && !scene.interior ? (rain || 1) : 0;
  const lt = thunder && rl > 0 ? lightningAt(f, rl, tl.seed) : { v: 0, k: 0 };
  const subEvs = React.useMemo(() => buildSubs(tl), [tl]);
  const subEvs1 = React.useMemo(() => buildSubs1(tl), [tl]);
  if (ENGINE.v8) critterSim(tl); // পশু-পাখির পথ + মানুষের "হুশ!" ভঙ্গি ফ্রেম গণনার আগেই তৈরি
  const LG = makeLight(env, f, "ep", !!scene.interior);
  const fxVal = { upgrade, dir: LG.dir, len: LG.len, shadowA: scene.interior ? 0.12 : LG.shadowA, amb: LG.amb, sun: LG.sun, night: LG.night, interior: !!scene.interior, rain: env.weather === "rain" && !scene.interior };
  const lit = (children: React.ReactNode) => (modern ? <LightProvider env={env} f={f} interior={!!scene.interior}>{children}</LightProvider> : <>{children}</>);
  const portrait = format === "portrait";
  const VW = portrait ? PORTRAIT.w : W, VH = portrait ? PORTRAIT.h : H;
  VIEW.w = VW; VIEW.h = VH;
  const cin = cinema ? cinemaAt(tl, f) : null;
  const fw = Math.max(0, f - Math.max(cin && cin.dip > 0 ? Math.round(cin.dip) : 0, hitStopOffset(tl, f))); // স্পিড-র‍্যাম্প: দুনিয়া একটু পিছিয়ে পড়ে, তারপর ধরে ফেলে
  updateDynamics(tl, fw); // v15: নলকূপ-হাতল/পানি/বালতি চরিত্রের কাজ থেকে চলে
  const fd: FrameData = frameOf(tl, fw);
  fd.ctx = { ...fd.ctx, env };
  const cam0 = cameraAt(tl, f);
  const cam1 = cin && cin.cam && cin.w > 0 ? { ...cam0, cx: cam0.cx + (cin.cam.cx - cam0.cx) * cin.w, cy: cam0.cy + (cin.cam.cy - cam0.cy) * cin.w, z: cam0.z + (cin.cam.z - cam0.z) * cin.w } : cam0;
  // v15: ফ্রেমিং-গার্ড (মাথা/মুখ কাটা পড়বে না) + পোর্ট্রেট কম্পোজিশন
  const pc = portrait ? portraitCam(tl, f, cam1, VW, VH, cin?.shot?.who, cin?.shot?.tgt) : null;
  const guardIds = pc ? pc.ids.slice(0, 2) : cin?.shot ? [cin.shot.who, ...(cin.shot.tgt ? [cin.shot.tgt] : [])] : tl.cast.map((c) => c.id);
  const cam = guardFrame(tl, f, pc ? pc.cam : cam1, guardIds, VW, VH, tl.scene.bounds);
  const hd0 = handheldAt(tl, f, CALM.on ? Math.min(handheld, CALM.handheldMax) : handheld); // v16: হ্যান্ডহেল্ড বন্ধ (শান্ত ক্যামেরা)
  const ish0 = impactShake(tl, f);
  const ish = CALM.on ? { ...ish0, dx: ish0.dx * CALM.impactShakeScale, dy: ish0.dy * CALM.impactShakeScale } : ish0; // v10: আঘাতে ক্যামেরা ঝাঁকুনি + ঝলক
  const hd = { ...hd0, dx: hd0.dx + ish.dx + (cin ? cin.shake.x : 0), dy: hd0.dy + ish.dy + (cin ? cin.shake.y : 0), rot: hd0.rot + (cin ? cin.rot : 0) };
  const yearEvs = React.useMemo(() => yearEvents(tl), [tl]);
  const yearNow = yearCards ? yearEvs.find((e) => f >= e.f0 && f <= e.f1) : undefined;
  const z = cam.z * hd.zoom;

  const layerTransform = (depth: number) => {
    const zd = 1 + (z - 1) * depth;
    const cxd = W / 2 + (cam.cx - W / 2) * depth;
    const cyd = H / 2 + (cam.cy - H / 2) * depth;
    return `translate(${VW / 2 + hd.dx}px, ${VH / 2 + hd.dy}px) rotate(${hd.rot}deg) scale(${zd}) translate(${-cxd}px, ${-cyd}px)`;
  };
  const project = (pt: Pt): Pt => {
    const r = (hd.rot * Math.PI) / 180;
    const x = (pt.x - cam.cx) * z;
    const y = (pt.y - cam.cy) * z;
    return { x: VW / 2 + hd.dx + x * Math.cos(r) - y * Math.sin(r), y: VH / 2 + hd.dy + x * Math.sin(r) + y * Math.cos(r) };
  };

  const boilId = `boil-${Math.floor(f / 3) % 3}`;
  const fade = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" }) * interpolate(f, [tl.duration - 16, tl.duration - 1], [1, 0], { extrapolateLeft: "clamp" });

  // props resting on tables / the floor, sorted into the depth list (a cup on a counter stays in front of the counter)
  const surfaceItems = fd.props.map((p) => {
    const inRect = scene.blocked.find((r) => p.at.x >= r.x && p.at.x <= r.x + r.w && p.at.y >= r.y - 30 && p.at.y <= r.y + r.h);
    const sy = inRect ? inRect.y + inRect.h + 0.5 : p.at.y + 0.5;
    const sc = depthScale(scene, p.at.y);
    const pos = p.from && p.fall < 1 ? { x: p.from.x + (p.at.x - p.from.x) * p.fall, y: p.from.y + (p.at.y - p.from.y) * p.fall * p.fall } : p.at;
    return {
      key: "prop-" + p.pid,
      y: sy,
      node: (
        <g transform={`translate(${pos.x},${pos.y}) scale(${sc})`}>
          <PropArt kind={p.kind} f={f} floorDy={20} />
        </g>
      ),
    };
  });

  const critterStrip = (ENGINE.v8 && critterSim(tl)?.strip) || new Set<string>();
  // ── v6: প্রতিটি সিনে একই কাক-পাখি নয় – সিড ও দৃশ্য অনুযায়ী কিছু থাকে, কিছু থাকে না; আকাশের পাখির পথ সরে
  const sceneLayers = avoidBigFauna(tl, fw, scene.layers(fd.ctx))
    .filter((l) => !/^(crow2?|doyel|sky-birds|birds?|flock)$/.test(l.key) || frand(`fa${tl.seed}${scene.id}`, l.key.length * 7 + l.key.charCodeAt(0)) > 0.42)
    .filter((l) => !(ENGINE.v8 && critterStrip.has(l.key)))
    .map((l) => (l.key === "sky-birds" ? { ...l, node: <g transform={`translate(${(frand("sb" + tl.seed, 1) - 0.5) * 500},${(frand("sb" + tl.seed, 2) - 0.5) * 80})`}>{l.node}</g> } : l));

  // ── v6: ভাতের থালা (খাবার ক্রমে কমে) + হাত থালার ওপরে দেখা যায়
  const mealKeys = new Map<string, { at: Pt; dish: import("./extras").Dish }>();
  for (const m of tl.extras.meals) mealKeys.set(plateKey(m.at), { at: m.at, dish: m.dish });
  const tableLayer = sceneLayers.find((l) => /table/.test(l.key));
  const plateSortY = (at: Pt) => (tableLayer && scene.blocked.some((r) => at.x >= r.x && at.x <= r.x + r.w && at.y >= r.y - 20 && at.y <= r.y + r.h) ? tableLayer.y + 0.5 : at.y + 44);
  const mealItems = [...mealKeys.entries()].map(([k, v]) => {
    const lvl = plateLevel(tl.extras, k, f).left;
    return { key: "plate-" + k, y: plateSortY(v.at), node: <g transform={`translate(${v.at.x},${v.at.y}) scale(${depthScale(scene, v.at.y) * 1.05})`}><PlateArt level={lvl} dish={v.dish} f={f} /></g> };
  });
  const handItems = fd.actors.filter((a) => a.visible && a.bite === null && tl.by[a.id].uses.some((u) => u.kind === "meal" && f >= u.f0 && f <= u.f1 && u.at)).map((a) => {
    const u = tl.by[a.id].uses.find((q) => q.kind === "meal" && f >= q.f0 && f <= q.f1)!;
    return { a, u };
  }).concat(fd.actors.filter((a) => a.visible && a.bite !== null && tl.by[a.id].uses.some((u) => u.kind === "meal" && f >= u.f0 && f <= u.f1)).map((a) => ({ a, u: tl.by[a.id].uses.find((q) => q.kind === "meal" && f >= q.f0 && f <= q.f1)! }))).map(({ a, u }) => {
    const hw = handWorldOf(a, u.hand);
    return {
      key: "mealhand-" + a.id,
      y: plateSortY(u.at!) + 0.2,
      node: (
        <g transform={`translate(${hw.x},${hw.y}) scale(${a.s})`}>
          <circle r={13.5} fill={a.spec.skin} stroke="#2b1d33" strokeWidth={4} />
          {[-6, 0, 6].map((dx) => <ellipse key={dx} cx={dx + a.face * 7} cy={9} rx={3.2} ry={6} fill={a.spec.skin} stroke="#2b1d33" strokeWidth={2.2} />)}
          {a.bite && <ellipse cx={0} cy={9} rx={12 * a.bite.size} ry={7.5 * a.bite.size} fill="#fffdf0" stroke="#cdc6aa" strokeWidth={2} />}
        </g>
      ),
    };
  });

  const items: { key: string; y: number; node: React.ReactNode }[] = [
    ...sceneLayers.map((l) => ({ key: l.key, y: l.y, node: l.node })),
    ...mealItems,
    ...handItems,
    ...surfaceItems,
    ...critterItems(tl, f),
    ...clipItems(fd.actors, fw, tl), // v14: ক্লিপের টুল + ইফেক্ট
    { key: "impact-fx", y: 99999, node: <ImpactLayer tl={tl} f={f} /> },
    ...(ENGINE.v8 ? (scene.mirrors ?? []).map((m, mi) => ({ key: "mirror-" + mi, y: m.layerY + 0.3, node: <MirrorReflection m={m} mi={mi} fd={fd} tl={tl} f={f} /> })) : []),
    ...fd.actors
      .filter((a) => a.visible)
      .map((a) => ({
        key: "actor-" + a.id,
        y: a.y + (upgrade ? a.sit * 34 : 0), // বসা মানুষ সিটের (পিঁড়ি/টুল/বেঞ্চ) ওপরে আঁকা হয় – সিট নিচে
        node: (
          <g filter={boil ? `url(#${boilId})` : undefined}>
            <CharacterView a={a} f={f} />
          </g>
        ),
      })),
  ].sort((p, q) => p.y - q.y);

  const Back = scene.Back;
  const Far = scene.Far;
  const Glow = scene.Glow;
  const Front = scene.Front;
  const Overlay = scene.Overlay;
  const svgBase: React.CSSProperties = { position: "absolute", left: 0, top: 0, overflow: "visible" };
  const layout = bubbles ? layoutBubbles(tl, fd, project, z, 30, yearNow ? [{ ...YEAR_RECT }] : []) : null;
  // v10 নিয়ম (NO-DOUBLE-TEXT): যে লাইনের স্পিচ-বাবল দেখা যাচ্ছে (বা বসার কথা), তার নিচের সাবটাইটেল একদমই নয় – একই কথা দু-বার নয়।
  // বাবল বসাতে ব্যর্থ হলে (layout.failed) শুধু তখনই সাবটাইটেল ভরসা।
  const hideSubs: Set<number> | undefined = layout && !legacySubsOverBubbles ? new Set(tl.lines.filter((l) => !layout.failed.some((x) => x.lineId === l.id)).map((l) => l.id)) : undefined;

  return (
    <AbsoluteFill style={{ background: "#120d1c", overflow: "hidden", fontFamily: FONT }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          {[0, 1, 2].map((s) => (
            <filter key={s} id={`boil-${s}`} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018 0.022" numOctaves={2} seed={s * 7 + 3} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={3.6} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
          <filter id="grain-f" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 9} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
      </svg>

      <AbsoluteFill style={{ opacity: fade }}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 50%", transform: cin && (cin.rx || cin.ry) ? `perspective(1700px) rotateX(${cin.rx}deg) rotateY(${cin.ry}deg) scale(1.06)` : undefined, filter: cin && (cin.blur > 0.2 || cin.sat !== 1 || cin.con !== 1 || cin.hue) ? `blur(${cin.blur}px) saturate(${cin.sat}) contrast(${cin.con}) hue-rotate(${cin.hue}deg)` : undefined }}>
        {Far && (
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(cin && cin.farDepth ? cin.farDepth : 0.55), filter: cin && cin.dof > 0.05 ? `blur(${cin.dof * 4}px)` : undefined }}>
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgBase}>
              {lit(<><Far ctx={fd.ctx} /></>)}
            </svg>
          </div>
        )}
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1) }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgBase}>
            <ActorFxCtx.Provider value={fxVal}>
            {lit(<>
            <Back ctx={fd.ctx} />
            {items.map((it) => (
              <g key={it.key}>{it.node}</g>
            ))}
            {Overlay && <Overlay ctx={fd.ctx} />}
            </>)}
            </ActorFxCtx.Provider>
            {debug && (
              <g>
                {scene.spots.map((s) => (
                  <g key={s.id}>
                    <circle cx={s.x} cy={s.y} r={10} fill={s.kind === "sit" ? "#e3a83b" : "#2f7f7a"} stroke="#fff" strokeWidth={3} />
                    <text x={s.x + 14} y={s.y + 6} fontSize={22} fill="#fff" stroke="#000" strokeWidth={0.8}>
                      {s.id}
                    </text>
                  </g>
                ))}
                {scene.blocked.map((r, i) => (
                  <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="rgba(217,80,63,0.15)" stroke="#d9503f" strokeWidth={3} strokeDasharray="10 8" />
                ))}
                {(scene.movers ?? []).map((m) => {
                  const p = m.at(f);
                  return <rect key={m.id} x={p.x - m.w / 2} y={p.y - m.d / 2} width={m.w} height={m.d} fill="rgba(227,168,59,0.25)" stroke="#e3a83b" strokeWidth={3} />;
                })}
                {fd.actors
                  .filter((a) => a.visible)
                  .map((a) => (
                    <g key={a.id}>
                      <ellipse cx={a.x} cy={a.y} rx={44 * a.s * a.d.w} ry={16 * a.s} fill="rgba(47,127,122,0.4)" stroke="#2f7f7a" strokeWidth={3} />
                      {(["L", "R"] as const).map((S) => (
                        <circle key={S} cx={a.feet[S].wx} cy={a.feet[S].wy} r={6} fill={a.feet[S].planted ? "#4f8a4a" : "#d9503f"} stroke="#fff" strokeWidth={2} />
                      ))}
                    </g>
                  ))}
              </g>
            )}
          </svg>
        </div>

        {Front && (
          // v17 · FRONT-EDGE-ONLY: সামনের (প্যারালাক্স ১.৪৫) গাছ/ঝোপ কেবল পর্দার দুই কিনারায় — মাঝের ৬৪% এ ফেড-আউট, তাই কখনো চরিত্রের মুখ/শরীর ঢাকে না
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, pointerEvents: "none", WebkitMaskImage: "linear-gradient(to right,#000 0,#000 9%,transparent 18%,transparent 82%,#000 91%,#000 100%)", maskImage: "linear-gradient(to right,#000 0,#000 9%,transparent 18%,transparent 82%,#000 91%,#000 100%)" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1.45), pointerEvents: "none" }}>
              <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgBase}>
                {lit(<><Front ctx={fd.ctx} /></>)}
              </svg>
            </div>
          </div>
        )}

        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 45% 45%, ${scene.grade.warm} 0%, rgba(0,0,0,0) 55%, rgba(43,24,52,${scene.grade.dark}) 100%)`, mixBlendMode: "multiply" }} />
        {modern && (
          <>
            {/* সময় অনুযায়ী রঙের গ্রেডিং (সকাল/বিকেল/গোধূলি/রাত) – ঘোলা নয়, পরিষ্কার */}
            <AbsoluteFill style={{ background: LG.grade, opacity: LG.gradeA * (scene.interior ? 0.32 : 1), mixBlendMode: "multiply", pointerEvents: "none" }} />
            {LG.env.weather === "fog" && <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix("#f2f6f6", LG.sky[1], 0.2)}cc 0%, ${mix("#f2f6f6", LG.sky[2], 0.2)}88 100%)`, pointerEvents: "none" }} />}
            {/* আলো/আগুনের আভা (grading-এর পরে, তাই অন্ধকারেও ঝলমল করে) */}
            {Glow && (
              <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: layerTransform(1), pointerEvents: "none" }}>
                <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgBase}>
                  {lit(<><Glow ctx={fd.ctx} /></>)}
                </svg>
              </div>
            )}
            {/* বৃষ্টি: মাত্রা ১x/২x/৩x – সামনের স্তরে মোটা, পেছনে সরু ফোঁটা */}
            {rl > 0 && (
              <>
                <AbsoluteFill style={{ background: "#1c2636", opacity: RAIN_LV[rl as 1 | 2 | 3].dark, pointerEvents: "none" }} />
                <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, pointerEvents: "none" }}>
                  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgBase}>
                    {lit(<>
                      <RainSheet f={f} n={RAIN_LV[rl as 1 | 2 | 3].bk} o={RAIN_LV[rl as 1 | 2 | 3].o} len={60} seed="bk" speed={RAIN_LV[rl as 1 | 2 | 3].sp} slant={RAIN_LV[rl as 1 | 2 | 3].sl * 0.8} />
                      <RainSheet f={f} n={RAIN_LV[rl as 1 | 2 | 3].fr} o={RAIN_LV[rl as 1 | 2 | 3].o + 0.15} len={120} seed="fr" speed={RAIN_LV[rl as 1 | 2 | 3].sp + 14} slant={RAIN_LV[rl as 1 | 2 | 3].sl} />
                    </>)}
                    {lt.v > 0.35 && <Bolt k={lt.k} seed={tl.seed} o={Math.min(1, lt.v * 1.3)} />}
                  </svg>
                </div>
              </>
            )}
            {(lt.v > 0.01 || fd.ctx.flash > 0.01) && <AbsoluteFill style={{ background: "#dfe9ff", opacity: Math.min(0.75, Math.max(lt.v * 0.62, fd.ctx.flash * 0.5)), mixBlendMode: "screen", pointerEvents: "none" }} />}
          </>
        )}
        {grain && (
          <svg width={VW} height={VH} style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "multiply" }}>
            <rect width={VW} height={VH} filter="url(#grain-f)" />
          </svg>
        )}

        </div>
        {cin && <CinemaOverlay o={cin} W={VW} H={VH} f={f} showTag={shotTag} />}
        {layout && (
          <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ position: "absolute", left: 0, top: 0 }}>
            {layout.placed.map((b) => (
              <BubbleSvg key={b.lineId} b={b} tl={tl} f={f} />
            ))}
          </svg>
        )}

        {(() => {
          const band = (n: React.ReactNode, y: number) => (portrait ? <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(0px,${y}px) scale(${VW / W})`, pointerEvents: "none" }}>{n}</div> : n);
          return (<>
            {mascot && band(<MascotLayer seed={tl.seed} f={f} duration={tl.duration} />, 150)}
            {yearNow && band(<YearCard ev={yearNow} f={f} />, 150)}
          </>);
        })()}
        {ish.flash > 0.01 && <AbsoluteFill style={{ background: "#fffbe8", opacity: ish.flash, pointerEvents: "none" }} />}
        {subs && portrait && <SubtitleWrap tl={tl} f={f} evs={subEvs1} hide={hideSubs} />}
        {subs && !portrait && (ENGINE.v8 ? <SubtitleOneLine tl={tl} f={f} evs={subEvs1} hide={hideSubs} /> : <Subtitles tl={tl} f={f} evs={subEvs} hide={hideSubs} />)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EpisodeView: React.FC<EpisodeProps> = (props) => {
  const f = useCurrentFrame();
  return (
    <>
      <EpisodeFrame {...props} f={f} />
      {props.tl.audio?.src && <Audio src={props.tl.audio.src} />}
    </>
  );
};
