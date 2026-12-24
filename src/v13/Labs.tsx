import React, { useEffect, useMemo, useRef, useState } from "react";
import { actorFrame as actorNew, compile as compileNew } from "../engine/compile";
import { CharacterView as CVNew } from "../engine/CharacterView";
import { FACES as FACES_NEW } from "../engine/skeleton";
import { ENGINE as ENG_NEW } from "../engine/fx";
import { STORY_BY_KEY as SB_NEW } from "../engine/stories";
import { actorFrame as actorOld, compile as compileOld } from "../legacy12/engine/compile";
import { CharacterView as CVOld } from "../legacy12/engine/CharacterView";
import { FACES as FACES_OLD } from "../legacy12/engine/skeleton";
import { ENGINE as ENG_OLD } from "../legacy12/engine/fx";
import { STORY_BY_KEY as SB_OLD } from "../legacy12/engine/stories";
import type { Emotion, Story } from "../engine/types";

export const Tag: React.FC<{ kind: "before" | "after" | "info"; children: React.ReactNode }> = ({ kind, children }) => (
  <span className="pill !py-0 !px-2 text-sm" style={{ background: kind === "before" ? "#f3c9c0" : kind === "after" ? "#c6e3c0" : "#f3e2a8" }}>{children}</span>
);

// ─────────────────────────── ৩) আবেগ-পোজ স্ট্রিপ ───────────────────────────
const EMOS: Emotion[] = ["sad", "crying", "angry", "fear", "surprised", "joy", "embarrassed", "suspicious", "proud", "tired"];
const EMO_BN: Record<string, string> = { sad: "দুঃখ", crying: "কান্না", angry: "রাগ", fear: "ভয়", surprised: "বিস্ময়", joy: "আনন্দ", embarrassed: "লজ্জা", suspicious: "সন্দেহ", proud: "গর্ব", tired: "ক্লান্তি" };

function labStory(): Story {
  return {
    key: "emotion-lab", title: "ল্যাব", en: "lab", scene: "tea-stall", logline: "",
    roles: [{ id: "a", pool: ["farmer"], spot: "street" }],
    beats: EMOS.flatMap((e) => [{ t: "emote" as const, who: "a", emo: e }, { t: "wait" as const, frames: 70 }]),
  };
}

const ShowFig: React.FC<{ svg: React.ReactNode; label: string; tag: "before" | "after" }> = ({ svg, label, tag }) => (
  <div className="text-center">
    <svg viewBox="-190 -600 380 640" className="w-full h-52">{svg}</svg>
    <div className="text-xs font-bold">{label} <Tag kind={tag}>{tag === "before" ? "v12" : "v13"}</Tag></div>
  </div>
);

export function EmotionStrip() {
  const data = useMemo(() => {
    const lab = labStory();
    SB_NEW["emotion-lab"] = lab;
    SB_OLD["emotion-lab"] = lab as never;
    ENG_NEW.upgrade = true; ENG_OLD.upgrade = true;
    const tn = compileNew("emotion-lab", 5);
    const to = compileOld("emotion-lab", 5);
    return EMOS.map((e) => {
      const kn = tn.by["a"].emos.filter((k) => k.emo === e).pop()!;
      const ko = to.by["a"].emos.filter((k) => k.emo === e).pop()!;
      const an = actorNew(tn, "a", kn.f + 38);
      const ao = actorOld(to, "a", ko.f + 38);
      return { e, an, ao };
    });
  }, []);
  return (
    <section className="card p-5 space-y-3">
      <h2 className="text-2xl font-bold">🎭 আবেগের শরীরী অভিনয় — একই চরিত্র, একই মুহূর্ত (আবেগ শুরুর ~১.২ সেকেন্ড পর)</h2>
      <p className="text-sm opacity-80">উপরের সারি = v12 (প্রায় একই সোজা দাঁড়ানো, শুধু মুখ বদলায়)। নিচের সারি = v13 (দুঃখে কুঁজো ও মাথা নিচু, রাগে সামনে, ভয়ে গুটিয়ে, গর্বে বুক-চিতানো, কান্নায় চোখে জল)।</p>
      <div className="grid grid-cols-5 gap-2">
        {data.map(({ e, ao }) => <ShowFig key={"o" + e} tag="before" label={EMO_BN[e]} svg={<CVOld a={{ ...(ao as never as object), x: 0, y: 0, s: (ao as { spec: { scale: number } }).spec.scale, visible: true } as never} f={0} />} />)}
      </div>
      <div className="grid grid-cols-5 gap-2 border-t-[3px] border-ink pt-2">
        {data.map(({ e, an }) => <ShowFig key={"n" + e} tag="after" label={EMO_BN[e]} svg={<CVNew a={{ ...an, x: 0, y: 0, s: an.spec.scale, visible: true }} f={0} />} />)}
      </div>
    </section>
  );
}

// ─────────────────────────── ৪) চোখ-ল্যাব ───────────────────────────
export function EyeLab() {
  const [emo, setEmo] = useState<Emotion>("neutral");
  const [t, setT] = useState(0);
  const [ptr, setPtr] = useState<{ x: number; y: number } | null>(null);
  const refO = useRef<HTMLDivElement | null>(null);
  const refN = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const loop = (ts: number) => { setT(ts / 1000); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const base = useMemo(() => {
    const lab = labStory();
    SB_NEW["emotion-lab"] = lab; SB_OLD["emotion-lab"] = lab as never;
    ENG_NEW.upgrade = true; ENG_OLD.upgrade = true;
    const tn = compileNew("emotion-lab", 5), to = compileOld("emotion-lab", 5);
    return { an: actorNew(tn, "a", 30), ao: actorOld(to, "a", 30) };
  }, []);
  const orbit = { x: Math.cos(t * 0.9) * 260, y: Math.sin(t * 1.3) * 90 - 20 };
  const vec = (el: HTMLDivElement | null, old: boolean) => {
    // দুই চোখের কেন্দ্র থেকে লক্ষ্যের দিক (পর্দা-px)
    let dx = orbit.x, dy = orbit.y;
    if (ptr && el) {
      const r = el.getBoundingClientRect();
      dx = ptr.x - (r.left + r.width / 2);
      dy = ptr.y - (r.top + r.height * 0.3);
    }
    if (old) return { x: dx / (Math.abs(dx) + 240), y: dy / (Math.abs(dy) + 240) }; // v12: সংকুচিত
    const d = Math.hypot(dx, dy) || 1;
    const m = Math.pow(Math.min(1, d / 150), 0.55);
    return { x: Math.max(-1, Math.min(1, (dx / d) * m * 1.25 - (dx / (Math.abs(dx) + 240)) * 0.45)), y: (dy / d) * m * 0.9 };
  };
  const eo = vec(refO.current, true), en = vec(refN.current, false);
  const hOf = (v: { x: number }) => Math.max(-1, Math.min(1, v.x * 0.9));
  const FN = FACES_NEW[emo], FO = FACES_OLD[emo];
  const sob = emo === "crying" ? 0.8 : 0;
  const pupil = emo === "surprised" || emo === "fear" || emo === "love" || emo === "excited" || emo === "joy" || emo === "crying" ? 1.2 : emo === "angry" || emo === "suspicious" ? 0.8 : 1;
  const aOld = { ...(base.ao as object), x: 0, y: 0, s: base.ao.spec.scale, visible: true, eye: eo, fc: FO, turn: hOf(eo), emo, tilt: 0, nodY: 0 };
  const aNew = { ...base.an, x: 0, y: 0, s: base.an.spec.scale, visible: true, eye: en, fc: FN, turn: hOf(en), emo, tilt: 0, nodY: 0, sob, gaze: { dist: 400, pupil, contact: true, look: en }, sq: { sx: 1, sy: 1 } };
  const emos: Emotion[] = ["neutral", "happy", "sad", "crying", "angry", "fear", "surprised", "suspicious", "love", "proud", "worried"];
  const hv = "-135 -545 270 270";
  return (
    <section className="card p-5 space-y-3" onPointerMove={(e) => setPtr({ x: e.clientX, y: e.clientY })} onPointerLeave={() => setPtr(null)}>
      <h2 className="text-2xl font-bold">👁️ চোখ-ল্যাব — আই-কন্ট্যাক্ট ও চোখের অভিনয়</h2>
      <p className="text-sm opacity-80">মাউস এই কার্ডের ওপর নাড়ান — দুই চরিত্রই আপনার দিকে তাকাবে (মাউস না থাকলে একটি বিন্দু ঘুরছে)। বাঁয়ে v12: মণি সংকুচিত, পাতা সোজা, ভুরুর সাথে কোনো যোগ নেই। ডানে v13: মণি আসল কোণে, পাতা ভুরুর ঢালে, পিউপিল আবেগে বদলায়, কান্নায় জল।</p>
      <div className="flex flex-wrap gap-2">
        {emos.map((e) => <button key={e} className={"btn !py-0 !px-3 text-sm " + (e === emo ? "" : "btn-ghost")} onClick={() => setEmo(e)}>{EMO_BN[e] ?? ({ neutral: "স্বাভাবিক", happy: "খুশি", love: "ভালোবাসা", worried: "উদ্বিগ্ন" } as Record<string, string>)[e]}</button>)}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div ref={refO} className="border-[3px] border-ink rounded-2xl bg-paper p-2">
          <div className="text-center"><Tag kind="before">আগে · v12</Tag></div>
          <svg viewBox={hv} className="w-full h-72"><CVOld a={aOld as never} f={Math.floor(t * 30)} /></svg>
        </div>
        <div ref={refN} className="border-[3px] border-ink rounded-2xl bg-paper p-2">
          <div className="text-center"><Tag kind="after">এখন · v13</Tag></div>
          <svg viewBox={hv} className="w-full h-72"><CVNew a={aNew as never} f={Math.floor(t * 30)} /></svg>
        </div>
      </div>
    </section>
  );
}

