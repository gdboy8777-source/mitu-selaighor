import React, { useContext } from "react";
import { ActorFxCtx } from "./fx";
import type { Hand, Pt, PropKind } from "./types";
import type { ActorFrame } from "./perform";
import { MOUTH_REST_POS, PROP_INFO, SHIN, THIGH, TORSO } from "./skeleton";
import { lerp, lerpPt, shade } from "./math";
import { faceShiftX, headXY, shoulderAt, solveArms, solveLegs } from "./rig";
import { INK } from "./furniture";
import { HairBack, HairFront } from "./hair";
import { ClothOverlay, type ClothKind } from "./cloth";

export { HairBack };
/** v10: ব্যাক-ভিউয়ে নেপ/কান দেখানো হবে যে চুল-স্টাইলে (ছোট চুল) */
const BACK_SHORT = new Set<string>(["short", "crop", "thin", "tupi", "curly", "gamchha-head"]);



const SW = 5;
const headDims = (spec: import("./types").CharSpec, up: boolean) => {
  const fs = up ? spec.face : undefined;
  return { rx: 100 * (fs?.w ?? 1), ry: 106 * (fs?.h ?? 1), n: 2 + (fs?.jaw ?? 0) * 0.55 };
};
const SKIRT_OUTFITS = new Set(["lungi-genji", "lungi-shirt", "saree", "frock"]);
const LONG_TOP = new Set(["panjabi", "salwar", "uniform-girl", "kurti-jeans"]);

// ───────────────────────── face ─────────────────────────
const Eye: React.FC<{ id: string; side: -1 | 1; skin: string; lid: number; px: number; py: number; glasses: boolean; lashes: boolean; cheek: number; gap?: number; es?: number; tilt?: number; pupil?: number; slant?: number; sob?: number; f?: number }> = ({ id, side, skin, lid, px, py, glasses, lashes, cheek, gap = 40, es = 1, tilt = 0, pupil = 1, slant = 0, sob = 0, f = 0 }) => {
  const rx = 19;
  const ry = 22;
  // v13 EYE ACTING: ওপরে তাকালে পাতা ওঠে, নিচে তাকালে নামে; ভুরুর ঢাল অনুযায়ী পাতা তির্যক (দুঃখে ভেতর-কোণ ওপরে, রাগে নিচে)
  const follow = Math.max(-0.12, Math.min(0.2, py / 9 * 0.12));
  const L = Math.max(-0.2, Math.min(1, lid + follow * (lid < 0.8 ? 1 : 0)));
  const lidY = -ry + 2 * ry * L;
  const inner = -side; // নাকের দিকের কোণ
  const dy = slant * 8 * Math.min(1, 0.4 + L * 1.6);
  const yIn = lidY - dy;
  const yOut = lidY + dy;
  const clip = `eye-${id}-${side}`;
  const pr = 11.5 * pupil;
  const wet = sob > 0.05 || pupil > 1.15;
  return (
    <g transform={`translate(${side * gap},-2) rotate(${side * -tilt}) scale(${es})`}>
      <clipPath id={clip}>
        <ellipse rx={rx} ry={ry} />
      </clipPath>
      <ellipse rx={rx} ry={ry} fill="#fffdf6" />
      <g clipPath={`url(#${clip})`}>
        <circle cx={px} cy={py} r={pr} fill={INK} />
        {/* ক্যাচলাইট চোখের মণির সাথে সরে; ভেজা চোখে দ্বিতীয় ঝিলিক */}
        <circle cx={px + 3.5 * pupil} cy={py - 4.5 * pupil} r={3.6 * (wet ? 1.2 : 1)} fill="#fff" />
        {wet && <circle cx={px - 4.2} cy={py + 4.6} r={1.8} fill="#fff" opacity={0.85} />}
        {L > 0.01 && <path d={`M ${-rx - 3},${-ry - 3} L ${rx + 3},${-ry - 3} L ${rx + 3},${inner > 0 ? yIn : yOut} L ${-rx - 3},${inner > 0 ? yOut : yIn} Z`} fill={skin} />}
        {cheek > 0.05 && <ellipse cx={0} cy={ry + 3 - cheek * 11} rx={rx + 6} ry={cheek * 11 + 0.01} fill={skin} />}
        {sob > 0.05 && <ellipse cx={0} cy={ry - 1.5 - sob * 2} rx={rx} ry={3 + sob * 2} fill="#bfe3f2" opacity={0.7} />}
      </g>
      <ellipse rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={4} />
      {L > 0.04 && <path d={`M ${-rx},${inner > 0 ? yOut : yIn} Q 0,${lidY + 3} ${rx},${inner > 0 ? yIn : yOut}`} stroke={INK} strokeWidth={4} fill="none" />}
      {sob > 0.3 && <path d={`M ${side * 10},${ry} q 2,${10 + ((f * 1.4) % 26)} 0,${12 + ((f * 1.4) % 26)}`} stroke="#8fd0ea" strokeWidth={4.5} strokeLinecap="round" fill="none" opacity={0.9} />}
      {lashes && <path d={`M ${side * 16},-15 l ${side * 10},-8 M ${side * 19},-8 l ${side * 10},-3`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />}
      {glasses && <circle r={29} fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth={3.5} />}
    </g>
  );
};

/** continuous mouth: smile/frown curve + skew + width + round opening; visemes while speaking; jaw chew */
const Mouth: React.FC<{ a: ActorFrame; f: number }> = ({ a, f }) => {
  const dark = "#5a2330";
  const line = { stroke: INK, strokeWidth: 4.5, fill: "none", strokeLinecap: "round" as const };
  const { fc, mouth, laugh, chew } = a;
  const jaw = chew * 5 + a.swallow * 2;
  if (laugh && !mouth.speaking) {
    const o = 12 + Math.abs(Math.sin(f * 0.9)) * 10;
    const cav = `M -28,-4 Q 0,${o + 14} 28,-4 Q 0,-10 -28,-4 Z`;
    const bottom = o / 2 + 5; // lowest point of the cavity at x=0
    const cid = `lm-${a.id}`;
    return (
      <g>
        <clipPath id={cid}>
          <path d={cav} />
        </clipPath>
        <path d={cav} fill={dark} />
        <g clipPath={`url(#${cid})`}>
          <ellipse cy={bottom - 1} rx={15} ry={Math.max(4, bottom * 0.55)} fill="#e0707f" />
          <path d={`M -9,${bottom - 4} Q 0,${bottom - 8} 9,${bottom - 4}`} stroke="#b84a5c" strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>
        <path d="M -21,-3 Q 0,-8 21,-3 L 19,4 Q 0,0 -19,4 Z" fill="#fffdf6" />
        <path d={cav} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  }
  if (!mouth.speaking) {
    const w = 22 * fc.mouthW;
    if (a.emo === "yawn") {
      // হাই: ধীরে হা হয়, চূড়ায় থেমে, আবার বন্ধ (চক্রাকার)
      const u = (f % 96) / 96;
      const k = Math.sin(Math.min(1, u * 1.6) * Math.PI);
      return <ellipse cy={6 + k * 4} rx={9 + k * 9} ry={4 + k * 22} fill={dark} stroke={INK} strokeWidth={4} />;
    }
    if (fc.tongue > 0.1) {
      const wig = Math.sin(f * 0.5) * 4;
      const cid = `tg-${a.id}`;
      const cav = "M -22,0 Q 0,26 22,0 Q 0,-5 -22,0 Z";
      return (
        <g>
          <clipPath id={cid}><path d={cav} /></clipPath>
          <path d={cav} fill={dark} />
          <g clipPath={`url(#${cid})`}><ellipse cx={wig * 0.6} cy={15} rx={11} ry={13} fill="#e8788a" /></g>
          <path d={`M ${wig * 0.6},9 V 21`} stroke="#b84a5c" strokeWidth={2} />
          <path d={cav} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      );
    }
    if (fc.o > 0.5) return <ellipse cy={jaw} rx={10 + fc.o * 1} ry={13 * fc.o} fill={dark} stroke={INK} strokeWidth={4} />;
    const sk = fc.skew * 7;
    const cy = fc.smile * 22 + jaw;
    const ey = -fc.smile * 4;
    return (
      <g>
        {fc.o > 0.08 && <ellipse cy={4 + jaw} rx={8} ry={fc.o * 12} fill={dark} stroke={INK} strokeWidth={3.5} />}
        <path d={`M ${-w},${ey - sk + jaw} Q 0,${cy} ${w},${ey + sk + jaw}`} {...line} />
        {chew > 0.2 && <path d={`M ${-w * 0.6},${jaw + 2} Q 0,${jaw + 7} ${w * 0.6},${jaw + 2}`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.5} />}
      </g>
    );
  }
  const open = 0.85 + fc.o * 0.3;
  switch (mouth.shape) {
    case "A": {
      const cid = `am-${a.id}`;
      return (
        <g transform={`scale(1,${open})`}>
          <clipPath id={cid}>
            <ellipse rx={17} ry={15} />
          </clipPath>
          <ellipse rx={17} ry={15} fill={dark} />
          <g clipPath={`url(#${cid})`}>
            <ellipse cy={10} rx={11} ry={6} fill="#e0707f" />
          </g>
          <ellipse rx={17} ry={15} fill="none" stroke={INK} strokeWidth={4} />
        </g>
      );
    }
    case "O":
      return <ellipse rx={10} ry={12 * open} fill={dark} stroke={INK} strokeWidth={4} />;
    case "E":
      return <path d="M -22,0 Q 0,14 22,0 Q 0,-4 -22,0 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
    case "teeth":
      return (
        <g>
          <path d="M -21,-2 Q 0,18 21,-2 Q 0,-6 -21,-2 Z" fill={dark} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -15,-1 Q 0,-4 15,-1 L 13,4 Q 0,2 -13,4 Z" fill="#fffdf6" />
        </g>
      );
    default:
      return <path d={`M -13,2 Q 0,${8 + fc.smile * 8} 13,2`} {...line} />;
  }
};

const superPath = (rx: number, ry: number, n: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    pts.push(`${(Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * rx).toFixed(1)},${(Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * ry).toFixed(1)}`);
  }
  return "M " + pts.join(" L ") + " Z";
};

export const Head: React.FC<{ a: ActorFrame; f: number }> = ({ a, f }) => {
  const { spec } = a;
  const fxc = useContext(ActorFxCtx);
  const fs = fxc.upgrade ? spec.face : undefined;
  const rx = 100 * (fs?.w ?? 1);
  const ry = 106 * (fs?.h ?? 1);
  const HP = superPath(rx, ry, 2 + (fs?.jaw ?? 0) * 0.55);
  const gap = 40 * (fs?.eyeGap ?? 1);
  const es = fs?.eyeSize ?? 1;
  const tilt = fs?.eyeTilt ?? 0;
  const browK = fs?.brow ?? 1;
  const earK = fs?.ear ?? 1;
  const nose = fs?.nose ?? 0;
  const mW = fs?.mouthW ?? 1;
  const fx = faceShiftX(a.turn, spec);
  const fy = a.eye.y * 8;
  const conv = Math.max(0, Math.min(1, 1 - a.gaze.dist / 700)) * 2.2; // কাছের জিনিসে দুই চোখের মণি ভেতরে আসে (vergence)
  const px = a.eye.x * 8.4;
  const py = a.eye.y * 8.6;
  const slant = Math.max(-1, Math.min(1, (a.fc.browLa + a.fc.browRa) / 34));
  const lidL = a.fc.lidL + a.blink * (1 - a.fc.lidL);
  const lidR = a.fc.lidR + a.blink * (1 - a.fc.lidR);
  const brow = spec.hair === "hijab" || spec.hair === "ghomta" ? "#2b1d33" : spec.hairColor;
  const lashes = spec.gender === "f" && spec.age !== "child";
  const covered = spec.hair === "hijab" || spec.hair === "ghomta";
  const hasBeard = spec.beard !== "none";
  const clipId = `head-${a.id}`;
  const tx = a.turn * 4;
  if (a.view === "back") {
    // ── ব্যাক-ভিউ: মুখ নেই; পুরো মাথা চুল/কাপড়ে ঢাকা, দুই পাশে কান
    const hc = spec.hairColor;
    const NK = Math.min(0.46, 20 / (a.d.head * rx)); // ঘাড়ের অর্ধ-প্রস্থ ≈ সামনের ঘাড় (18px) — মাথার স্কেল থেকে হিসাব
    const hn = 2 + (fs?.jaw ?? 0) * 0.55;
    const cloth = spec.hair === "ghomta" ? spec.bottom : spec.hairColor;
    return (
      <g>
        {!covered && (
          <g>
            <ellipse cx={-rx + 4} cy={8} rx={16 * earK} ry={20 * earK} fill={spec.skin} stroke={INK} strokeWidth={SW} />
            <ellipse cx={rx - 4} cy={8} rx={16 * earK} ry={20 * earK} fill={spec.skin} stroke={INK} strokeWidth={SW} />
          </g>
        )}
        <path d={HP} fill={spec.skin} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {covered ? (
          <g>
            <path d={superPath(rx + 22, ry + 24, 2.2)} fill={cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M -90,-40 Q 0,-96 90,-40 M -70,20 Q 0,-30 70,20 M 0,-100 V 110 M -50,-80 q -10,90 -18,170 M 50,-80 q 10,90 18,170`} stroke={shade(cloth.startsWith("#") ? cloth : "#888888", -36)} strokeWidth={2.6} fill="none" opacity={0.5} />
          </g>
        ) : spec.hair === "bald" ? (
          <g>
            <path d={HP} fill={shade(spec.skin, -18)} opacity={0.35} />
            <path d="M -104,-10 q -10,-26 6,-42 q 8,18 4,44 Z M 104,-10 q 10,-26 -6,-42 q -8,18 -4,44 Z" fill={hc} stroke={INK} strokeWidth={3.5} />
            <ellipse cx={-rx * 0.3} cy={-ry * 0.7} rx={rx * 0.26} ry={ry * 0.1} fill="#fff" opacity={0.25} transform="rotate(-18)" />
          </g>
        ) : (
          <g>
            {BACK_SHORT.has(spec.hair) && (
              <g>
                {/* v12 NECK-UNDER-HAIR: ঘাড়ের ওপর নেমে আসা চুলের ছোট ডগা — মূল চুলের নিচে আঁকা, তাই চুল ঘাড়ের ওপরের লেয়ার */}
                <path d={`M ${-rx * NK * 1.25},${ry * 0.62} L ${-rx * NK * 0.95},${ry + 19} Q 0,${ry + 27} ${rx * NK * 0.95},${ry + 19} L ${rx * NK * 1.25},${ry * 0.62} Z`} fill={hc} stroke={INK} strokeWidth={SW * 0.9} strokeLinejoin="round" />
                <path d={`M ${-rx * NK * 0.5},${ry + 6} v 18 M 0,${ry + 8} v 22 M ${rx * NK * 0.5},${ry + 6} v 18`} stroke={shade(hc, 40)} strokeWidth={2.2} strokeOpacity={0.4} strokeLinecap="round" />
              </g>
            )}
            <clipPath id={`bh-${a.id}`}><path d={superPath(rx + 8, ry + 9, hn)} /></clipPath>
            <path d={superPath(rx + 8, ry + 9, hn)} fill={spec.hair === "tupi" || spec.hair === "thin" ? hc : hc} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <g clipPath={`url(#bh-${a.id})`}>
              <ellipse cx={-rx * 0.25} cy={-ry * 0.6} rx={rx * 0.5} ry={ry * 0.16} fill={shade(hc, 46)} opacity={0.35} transform="rotate(-12)" />
              {Array.from({ length: 11 }).map((_, i) => {
                const k = (i / 10) * 2 - 1;
                return <path key={i} d={`M ${k * rx * 0.1},${-ry * 1.1} Q ${k * rx * 0.7},${-ry * 0.2} ${k * rx * 1.04},${ry * 0.55}`} stroke={shade(hc, -34)} strokeWidth={2.2} strokeOpacity={0.45} fill="none" strokeLinecap="round" />;
              })}
              <path d={`M -14,${-ry * 0.95} Q 0,${-ry * 0.7} 14,${-ry * 0.95}`} stroke={shade(hc, -50)} strokeWidth={3} fill="none" opacity={0.6} />
            </g>
            {/* v10 ব্যাক-ভিউ ফিক্স: ছোট চুলে ঘাড়ের নেপ (চামড়া) + হেয়ারলাইন + চুলের ওপরে দৃশ্যমান কান — আগে মাথা ছিল নিরেট কালো চাকতি */}
            {BACK_SHORT.has(spec.hair) && (
              <g>
                {/* v12: ঘাড় আর চুলের ওপরে নয় — চামড়ার নেপ-ব্লক সরানো হয়েছে; ঘাড় (শরীরের নেক) চুলের নিচে, চুলের ডগা ঘাড়ের ওপর নামে (নিচে 'nape tuft') */}
                {[-1, 1].map((sx) => (
                  <g key={sx}>
                    <ellipse cx={sx * (rx + 3)} cy={14} rx={13 * earK} ry={19 * earK} fill={spec.skin} stroke={INK} strokeWidth={SW} />
                    <path d={`M ${sx * (rx + 1)},4 q ${sx * 7},9 0,20`} stroke={shade(spec.skin, -38)} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.7} />
                  </g>
                ))}
              </g>
            )}
            {spec.hair === "tupi" && <path d={`M ${-rx - 4},-30 C ${-rx - 8},-96 -60,-118 0,-118 C 60,-118 ${rx + 8},-96 ${rx + 4},-30 C 70,-60 -70,-60 ${-rx - 4},-30 Z`} fill="#f6f1e4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />}
            {spec.hair === "gamchha-head" && <path d={`M ${-rx - 6},-68 Q 0,-104 ${rx + 6},-68 L ${rx + 4},-30 Q 0,-62 ${-rx - 4},-30 Z`} fill={spec.accent} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
          </g>
        )}
      </g>
    );
  }
  // নাকের ডগা (L-এর পা) সবসময় যেদিকে মুখ ফেরানো সেদিকে; নাক ছোট ও পরিপাটি
  const sd = a.turn > 0.15 ? 1 : a.turn < -0.15 ? -1 : a.face;
  const nk = { stroke: INK, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const noseArt =
    nose === 0 ? <path d={`M ${tx - sd * 1},8 Q ${tx - sd * 3},22 ${tx - sd * 1},26 Q ${tx + sd * 3},30 ${tx + sd * 10},27`} strokeWidth={3.6} {...nk} />
    : nose === 1 ? <g><path d={`M ${tx - sd * 1},10 Q ${tx - sd * 2},24 ${tx + sd * 1},27`} strokeWidth={3.2} {...nk} /><ellipse cx={tx + sd * 5} cy={29} rx={9} ry={6} fill={shade(spec.skin, -12)} stroke={INK} strokeWidth={3.2} /><circle cx={tx + sd * 7} cy={30} r={1.6} fill={INK} /></g>
    : nose === 2 ? <path d={`M ${tx - sd * 2},4 Q ${tx - sd * 4},22 ${tx - sd * 1},28 Q ${tx + sd * 6},35 ${tx + sd * 11},29 Q ${tx + sd * 4},28 ${tx - sd * 1},28`} strokeWidth={3.6} {...nk} />
    : <g><path d={`M ${tx - sd * 1},16 Q ${tx - sd * 2},25 ${tx + sd * 3},27`} strokeWidth={3.2} {...nk} /><circle cx={tx + sd * 6} cy={28} r={5.4} fill={shade(spec.skin, -16)} stroke={INK} strokeWidth={2.6} /></g>;
  return (
    <g>
      {!covered && (
        <g>
          <ellipse cx={-rx + 4} cy={8} rx={16 * earK} ry={20 * earK} fill={spec.skin} stroke={INK} strokeWidth={SW} />
          <ellipse cx={rx - 4} cy={8} rx={16 * earK} ry={20 * earK} fill={spec.skin} stroke={INK} strokeWidth={SW} />
        </g>
      )}
      <clipPath id={clipId}>
        <path d={HP} />
      </clipPath>
      <path d={HP} fill={spec.skin} />
      <g clipPath={`url(#${clipId})`}>
        <path d={HP} fill={shade(spec.skin, -34)} opacity={0.5} />
        <path d={HP} fill={spec.skin} transform={`translate(${15 * -fxc.dir * 0 + 15},-8)`} />
      </g>
      <path d={HP} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {(spec.beard === "beard" || spec.beard === "stubble") && (
        <g>
          <clipPath id={`bd-${a.id}`}>
            {spec.beard === "beard" ? <ellipse cx={0} cy={16} rx={101} ry={122} /> : <ellipse rx={rx - 2} ry={ry - 2} />}
          </clipPath>
          <g clipPath={`url(#bd-${a.id})`}>
            {spec.beard === "beard" ? (
              <>
                {/* beard mass: sideburns from the ears, hugging the jaw, tapering up to the lip */}
                <path d={`M -130,22 L -99,30 C -97,62 -68,78 ${-34 + fx * 0.3},74 Q ${fx * 0.4},64 ${34 + fx * 0.3},74 C 68,78 97,62 99,30 L 130,22 L 130,170 L -130,170 Z`} fill={spec.beardColor} />
                <path d="M -70,92 q 8,18 20,26 M 70,92 q -8,18 -20,26 M -20,112 q 4,10 0,18 M 22,112 q -4,10 0,18" stroke={INK} strokeOpacity={0.28} strokeWidth={3} fill="none" strokeLinecap="round" />
              </>
            ) : (
              <path d={`M -130,30 C -96,56 -70,78 ${fx * 0.4},80 C 70,78 96,56 130,30 L 130,170 L -130,170 Z`} fill={INK} opacity={0.18} />
            )}
          </g>
          {spec.beard === "beard" && (
            <g>
              <g clipPath={`url(#bd-${a.id})`}>
                <path d={`M -99,30 C -97,62 -68,78 ${-34 + fx * 0.3},74 Q ${fx * 0.4},64 ${34 + fx * 0.3},74 C 68,78 97,62 99,30`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinejoin="round" />
              </g>
              <clipPath id={`bdl-${a.id}`}>
                <rect x={-140} y={26} width={280} height={160} />
              </clipPath>
              <g clipPath={`url(#bdl-${a.id})`}>
                <ellipse cx={0} cy={16} rx={101} ry={122} fill="none" stroke={INK} strokeWidth={SW} />
              </g>
            </g>
          )}
        </g>
      )}
      <g clipPath={`url(#${clipId})`}>
        <g transform={`translate(${fx},${fy})`}>
          <circle cx={-62} cy={38} r={19} fill="#e8788a" opacity={a.fc.blush} />
          <circle cx={62} cy={38} r={19} fill="#e8788a" opacity={a.fc.blush} />
        </g>
      </g>
      <g transform={`translate(${fx},${fy})`}>
        {spec.wrinkles && (
          <g stroke={INK} strokeWidth={2.5} opacity={0.5} fill="none" strokeLinecap="round">
            <path d="M -48,-72 Q 0,-82 48,-72" />
            <path d="M -66,-8 l -14,-6 M -66,2 l -16,2" />
            <path d="M 66,-8 l 14,-6 M 66,2 l 16,2" />
            <path d="M -34,60 q -6,12 0,24 M 34,60 q 6,12 0,24" />
          </g>
        )}
        <Eye id={a.id} side={-1} skin={spec.skin} lid={lidL} px={px + 0.8 + conv} py={py} glasses={spec.glasses} lashes={lashes} cheek={a.fc.cheek} gap={gap} es={es} tilt={tilt} pupil={a.gaze.pupil} slant={slant} sob={a.sob} f={f} />
        <Eye id={a.id} side={1} skin={spec.skin} lid={lidR} px={px - 0.8 - conv} py={py} glasses={spec.glasses} lashes={lashes} cheek={a.fc.cheek} gap={gap} es={es} tilt={tilt} pupil={a.gaze.pupil} slant={slant} sob={a.sob} f={f} />
        {spec.glasses && <path d="M -11,-4 Q 0,-12 11,-4" stroke={INK} strokeWidth={3.5} fill="none" />}
        {spec.quirk === "blind" && (
          <g>
            {[-1, 1].map((q) => <ellipse key={q} cx={q * gap} cy={-2} rx={28 * es} ry={23 * es} fill="#17141c" stroke={INK} strokeWidth={3.5} />)}
            {[-1, 1].map((q) => <path key={"g" + q} d={`M ${q * gap - 14},-12 q 10,-6 20,0`} stroke="#fff" strokeOpacity={0.3} strokeWidth={4} fill="none" strokeLinecap="round" />)}
            <path d={`M ${-gap + 28},-4 Q 0,-14 ${gap - 28},-4`} stroke={INK} strokeWidth={4} fill="none" />
          </g>
        )}
        <g transform={`translate(-40,${-46 + a.fc.browLy}) rotate(${-a.fc.browLa})`}>
          <path d="M -19,2 Q 0,-8 19,0" stroke={brow} strokeWidth={(spec.age === "child" ? 5.5 : 7) * browK} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(40,${-46 + a.fc.browRy}) rotate(${a.fc.browRa})`}>
          <path d="M -19,0 Q 0,-8 19,2" stroke={brow} strokeWidth={(spec.age === "child" ? 5.5 : 7) * browK} fill="none" strokeLinecap="round" />
        </g>
        {noseArt}

        {hasBeard && spec.beard !== "stubble" && (
          <g>
            {spec.beard === "beard" && <ellipse cx={0} cy={MOUTH_REST_POS + 8} rx={36} ry={27} fill={spec.skin} stroke={INK} strokeWidth={3} />}
            <path d={spec.beard === "beard" ? "M -32,52 Q -15,40 0,48 Q 15,40 32,52 Q 15,60 0,55 Q -15,60 -32,52 Z" : "M -30,52 Q -14,40 0,48 Q 14,40 30,52 Q 14,58 0,53 Q -14,58 -30,52 Z"} fill={spec.beard === "beard" ? spec.beardColor : spec.hairColor} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          </g>
        )}
        <g transform={`translate(0,${MOUTH_REST_POS}) scale(${mW},1)`}>
          <Mouth a={a} f={f} />
        </g>
      </g>
      <HairFront a={a} h={{ rx, ry, n: 2 + (fs?.jaw ?? 0) * 0.55 }} />
    </g>
  );
};

// ───────────────────────── v6: অ্যানিমেটেড অভিব্যক্তি-ইফেক্ট (মাথার স্থানাঙ্কে) ─────────────────────────
const Heart: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M 0,12 C -22,-4 -18,-24 0,-12 C 18,-24 22,-4 0,12 Z" fill="#e8506a" stroke="#7a1a2e" strokeWidth={3} opacity={o} />
);
const Star: React.FC<{ x: number; y: number; s: number; o: number; c?: string }> = ({ x, y, s, o, c = "#ffd84a" }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M 0,-14 L 4,-4 L 14,0 L 4,4 L 0,14 L -4,4 L -14,0 L -4,-4 Z" fill={c} stroke="#a8841a" strokeWidth={2} opacity={o} />
);
export const EmoFx: React.FC<{ a: ActorFrame; f: number }> = ({ a, f }) => {
  const e = a.emo;
  const m = a.moodFx;
  const ph = (k: number, sp = 1.4, len = 90) => ((f * sp + k * len * 0.37) % len) / len;
  const out: React.ReactNode[] = [];
  if (e === "crying") {
    [-1, 1].forEach((sd) => [0, 1].forEach((k) => {
      const t = ph(k * 2 + (sd > 0 ? 1 : 0), 1.5, 80);
      out.push(<path key={`t${sd}${k}`} transform={`translate(${sd * 46},${-2 + t * 96}) scale(${1 - t * 0.3})`} d="M 0,-10 Q 8,2 0,8 Q -8,2 0,-10 Z" fill="#7ec8f0" stroke="#2a6a9a" strokeWidth={2.2} opacity={1 - t * 0.8} />);
    }));
    out.push(<path key="wet" d="M -70,6 q 30,10 60,0 M 10,6 q 30,10 60,0" stroke="#7ec8f0" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />);
  }
  if (e === "love") [0, 1, 2].forEach((k) => { const t = ph(k, 0.9, 100); out.push(<Heart key={"h" + k} x={-54 + k * 52 + Math.sin(f / 8 + k) * 8} y={-130 - t * 90} s={0.9 - t * 0.3} o={1 - t} />); });
  if (e === "fear" || e === "nervous" || e === "embarrassed" || e === "worried" || m === "fear") {
    const t = ph(0, 1.1, 70);
    out.push(<path key="sw" transform={`translate(${96},${-50 + t * 70})`} d="M 0,-14 Q 10,2 0,10 Q -10,2 0,-14 Z" fill="#a8e4ff" stroke="#2a7aaa" strokeWidth={2.4} opacity={1 - t * 0.7} />);
    if (e === "fear") out.push(<path key="sw2" transform={`translate(${-100},${-20 + ph(1, 1.2, 70) * 60}) scale(0.8)`} d="M 0,-14 Q 10,2 0,10 Q -10,2 0,-14 Z" fill="#a8e4ff" stroke="#2a7aaa" strokeWidth={2.4} />);
  }
  if (e === "angry" || e === "menacing" || e === "restrained-anger" || m === "angry" || m === "menacing") {
    const k = 1 + Math.sin(f / 3) * 0.14;
    out.push(<g key="vein" transform={`translate(${78},${-96}) scale(${k})`} stroke="#d9302a" strokeWidth={6} fill="none" strokeLinecap="round"><path d="M -14,-14 q 8,2 8,10 M 14,-14 q -8,2 -8,10 M -14,14 q 8,-2 8,-10 M 14,14 q -8,-2 -8,-10" /></g>);
  }
  if (e === "excited" || e === "joy" || e === "awe" || e === "proud" || e === "relieved") [0, 1, 2].forEach((k) => out.push(<Star key={"s" + k} x={[-112, 116, 8][k]} y={[-70, -50, -146][k]} s={0.5 + 0.35 * Math.abs(Math.sin(f / 5 + k * 2))} o={0.5 + 0.5 * Math.abs(Math.sin(f / 5 + k * 2))} />));
  if (e === "sleepy") [0, 1, 2].forEach((k) => { const t = ph(k, 0.8, 100); out.push(<text key={"z" + k} x={88 + t * 30} y={-70 - t * 90} fontSize={34 + k * 10} fontWeight={800} fill="#4a5a9a" stroke="#fff" strokeWidth={1.2} opacity={1 - t}>z</text>); });
  if (e === "confused") out.push(<text key="q" x={70 + Math.sin(f / 9) * 8} y={-120 - Math.abs(Math.sin(f / 14)) * 14} fontSize={64} fontWeight={800} fill="#4a5a9a" stroke="#fff" strokeWidth={2} transform={`rotate(${Math.sin(f / 9) * 12} 70 -120)`}>?</text>);
  if (e === "yawn") [0, 1].forEach((k) => { const t = ph(k, 0.7, 110); out.push(<text key={"y" + k} x={92 + t * 26} y={-60 - t * 80} fontSize={30 + k * 10} fontWeight={800} fill="#6a7ab0" stroke="#fff" strokeWidth={1.2} opacity={1 - t}>z</text>); });
  if (e === "wink") out.push(<Star key="wk" x={-52} y={-8} s={0.55 + 0.3 * Math.abs(Math.sin(f / 4))} o={0.9} c="#fff3a8" />);
  if (e === "giggle") [0, 1, 2].forEach((k) => out.push(<path key={"g" + k} d={`M ${-120 - k * 6},${-30 + k * 22} q -14,${Math.sin(f / 2.2 + k) * 6 - 4} -26,0`} stroke="#e8788a" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />));
  if (e === "determined") [-1, 1].forEach((sd) => { const t = ph(sd > 0 ? 1 : 0, 1.3, 60); out.push(<g key={"pf" + sd} transform={`translate(${sd * (60 + t * 24)},${50 - t * 20}) scale(${0.5 + t * 0.7})`} opacity={0.75 - t * 0.7}><circle r={12} fill="#fff" stroke="#9aa4b4" strokeWidth={2.4} /></g>); });
  if (e === "devilish" || e === "mischief" || m === "menacing") out.push(<g key="horn" fill="#c9302a" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" opacity={e === "devilish" || m === "menacing" ? 1 : 0.0}><path d="M -66,-98 L -90,-150 L -36,-112 Z" /><path d="M 66,-98 L 90,-150 L 36,-112 Z" /></g>);
  if (e === "pain" || e === "disgust") [0, 1].forEach((k) => out.push(<path key={"p" + k} d={`M ${-120 + k * 240},-40 l 0,-20 M ${-130 + k * 260},-34 l -12,-12`} stroke="#6a4a8a" strokeWidth={5} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f / 3)} />));
  if (m === "pour") [0, 1, 2, 3, 4].forEach((k) => { const t = ph(k, 3.2, 60); out.push(<path key={"w" + k} d={`M ${-60 + k * 30},${-170 + t * 210} v 26`} stroke="#8ad0f2" strokeWidth={6} strokeLinecap="round" opacity={0.85 - t * 0.4} />); });
  return <g pointerEvents="none">{out}</g>;
};

const CarryArt: React.FC<{ kind: "sack" | "box" | "kolshi" | "ladle" | "dish" | "stick"; f?: number; face?: number }> = ({ kind, f = 0, face = 1 }) => {
  if (kind === "stick")
    // v10: বাঁশের লাঠি – মুঠোর নিচে ৩৮px, ওপরে ১৫০px; গাঁটসহ
    return (
      <g strokeLinecap="round">
        <path d="M 0,40 L 0,-150" stroke={INK} strokeWidth={15} />
        <path d="M 0,40 L 0,-150" stroke="#d8b552" strokeWidth={9} />
        <path d="M -2,40 L -2,-150" stroke="#f1d98a" strokeWidth={2.6} opacity={0.7} />
        {[-110, -62, -14, 28].map((y) => <path key={y} d={`M -8,${y} h 16`} stroke={INK} strokeWidth={3.2} />)}
        <path d="M 0,-150 l 3,-6" stroke={INK} strokeWidth={5} />
      </g>
    );
  if (kind === "ladle")
    return (
      <g stroke={INK} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" transform={`scale(${face},1)`}>
        <path d="M -2,-8 L 20,40" fill="none" stroke="#6a4a2a" strokeWidth={6} />
        <ellipse cx={24} cy={48} rx={14} ry={7} fill="#b9bcc2" />
        <ellipse cx={24} cy={46} rx={10} ry={4} fill="#d9a22a" stroke="none" />
        {[0, 1, 2].map((i) => {
          const u = ((f * 0.03 + i / 3) % 1);
          return <ellipse key={i} cx={24 + Math.sin(f * 0.2 + i * 2) * 5} cy={34 - u * 56} rx={6 + u * 7} ry={4 + u * 4} fill="#fff" stroke="none" opacity={0.7 * (1 - u)} />;
        })}
      </g>
    );
  if (kind === "dish")
    return (
      <g stroke={INK} strokeWidth={3.2} strokeLinejoin="round" transform={`scale(${face},1)`}>
        <ellipse cx={0} cy={-6} rx={34} ry={10} fill="#f4f0e6" />
        <ellipse cx={0} cy={-8} rx={24} ry={6} fill="#e5dfcf" stroke="none" />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-24 + i * 12 + Math.sin(f * 0.17 + i) * 3} cy={-18 - Math.abs(Math.sin(f * 0.11 + i * 1.7)) * 12} r={4 + (i % 3) * 2} fill="#eaf6ff" stroke="#7aa6c4" strokeWidth={1.6} opacity={0.9} />)}
      </g>
    );
  if (kind === "sack")
    return (
      <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
        <path d="M -44,-6 Q -56,-52 -20,-62 Q 22,-74 50,-44 Q 62,-8 28,6 Q -12,16 -44,-6 Z" fill="#c9b27a" />
        <path d="M -30,-30 q 20,-14 50,-8 M -34,-12 q 30,-8 56,-2" stroke="#8a7440" strokeWidth={2.4} fill="none" />
        <path d="M 40,-52 l 14,-16 l 4,14 Z" fill="#a89458" />
      </g>
    );
  if (kind === "box")
    return (
      <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
        <rect x={-46} y={-34} width={92} height={64} rx={4} fill="#c99a5a" />
        <rect x={-46} y={-34} width={92} height={14} fill="#dcb06e" />
        <rect x={-8} y={-34} width={16} height={64} fill="#e8d4a0" opacity={0.85} />
      </g>
    );
  return (
    <g stroke={INK} strokeWidth={3.6} strokeLinejoin="round">
      <path d="M -20,-34 Q -34,-10 -24,12 Q 0,26 24,12 Q 34,-10 20,-34 Z" fill="#d9a22a" />
      <rect x={-12} y={-50} width={24} height={18} rx={4} fill="#c9922a" />
      <ellipse cx={0} cy={-50} rx={16} ry={5} fill="#e8b84a" />
      <path d="M -18,-14 q 18,10 36,0" stroke="#fff" strokeOpacity={0.4} strokeWidth={3} fill="none" />
    </g>
  );
};

// ───────────────────────── props ─────────────────────────
export const PropArt: React.FC<{ kind: PropKind; lit?: boolean; f: number; floorDy: number }> = ({ kind, lit, f, floorDy }) => {
  const fx = useContext(ActorFxCtx);
  switch (kind) {
    case "cup":
      return (
        <g transform="translate(0,-22)">
          <path d="M -13,0 L 13,0 L 10,32 L -10,32 Z" fill="#eef4f6" fillOpacity={0.9} stroke={INK} strokeWidth={3.5} />
          <path d="M -11,6 L 11,6 L 10,14 L -10,14 Z" fill="#b5632f" />
          <path d="M 12,8 q 14,2 0,14" fill="none" stroke={INK} strokeWidth={3} />
          <g fill="#fff" opacity={0.6}>
            <circle cx={-2 + Math.sin(f / 5) * 3} cy={-10} r={4} />
            <circle cx={3 + Math.sin(f / 4) * 3} cy={-20 - ((f % 20) / 20) * 6} r={3} />
          </g>
        </g>
      );
    case "money":
      return (
        <g transform="translate(0,-14) rotate(-12)">
          <rect x={-20} y={-11} width={38} height={22} rx={2} fill="#9fd19a" stroke={INK} strokeWidth={3} />
          <rect x={-14} y={-16} width={38} height={22} rx={2} fill="#b6e0b0" stroke={INK} strokeWidth={3} />
          <circle cx={5} cy={-5} r={5} fill="none" stroke={INK} strokeWidth={2} />
        </g>
      );
    case "stick":
    case "umbrella":
    case "bat": {
      const len = Math.max(60, floorDy + 6);
      if (kind === "umbrella" && fx.upgrade && fx.rain) {
        // খোলা ছাতা – মাথা-কাঁধ ঢাকার মতো বড় (ব্যাস ≈ ১ মিটার)
        const R = 168;
        const top = -330;
        const ribs = [-1, -0.6, -0.2, 0.2, 0.6, 1];
        return (
          <g transform={`translate(0,${-4})`}>
            <path d={`M 0,${top} V 30`} stroke="#3a2f2a" strokeWidth={5} strokeLinecap="round" />
            <path d="M 0,30 Q 0,48 14,46 Q 24,44 22,32" fill="none" stroke="#6b3e3a" strokeWidth={8} strokeLinecap="round" />
            <path d={`M ${-R},${top + 52} Q ${-R * 0.8},${top - 56} 0,${top - 66} Q ${R * 0.8},${top - 56} ${R},${top + 52} Q ${R * 0.75},${top + 38} ${R * 0.5},${top + 52} Q ${R * 0.25},${top + 38} 0,${top + 52} Q ${-R * 0.25},${top + 38} ${-R * 0.5},${top + 52} Q ${-R * 0.75},${top + 38} ${-R},${top + 52} Z`} fill="#2f4f6f" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            {ribs.map((r, i) => <path key={i} d={`M 0,${top - 64} Q ${r * R * 0.55},${top - 20} ${r * R * 0.95},${top + 48}`} stroke={INK} strokeOpacity={0.35} strokeWidth={2.4} fill="none" />)}
            <path d={`M ${-R * 0.7},${top - 6} Q ${-R * 0.3},${top - 56} ${R * 0.1},${top - 60}`} stroke="#fff" strokeOpacity={0.25} strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
        );
      }
      if (kind === "umbrella") {
        const fat = fx.upgrade ? 1.7 : 1;
        return (
          <g>
            <path d="M 0,-10 L 0,-22 Q 0,-34 12,-34 Q 22,-34 22,-24" fill="none" stroke="#6b3e3a" strokeWidth={7} strokeLinecap="round" />
            <path d={`M ${-10 * fat},6 L ${10 * fat},6 L ${6 * fat},${len * 0.62} L 0,${len * 0.66} L ${-6 * fat},${len * 0.62} Z`} fill="#2f4f6f" stroke={INK} strokeWidth={3.5} />
            <line x1={0} y1={len * 0.66} x2={0} y2={len} stroke={INK} strokeWidth={4} />
          </g>
        );
      }
      if (kind === "bat") {
        return (
          <g>
            <path d={`M -4,-24 L 4,-24 L 4,${len * 0.35} L 12,${len * 0.4} L 12,${len} L -12,${len} L -12,${len * 0.4} L -4,${len * 0.35} Z`} fill="#d6b27a" stroke={INK} strokeWidth={3.5} />
          </g>
        );
      }
      return (
        <g>
          <path d="M 0,-4 L 0,-22 Q 0,-36 14,-36 Q 24,-36 24,-26" fill="none" stroke="#7a4d2e" strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={-6} x2={0} y2={len} stroke="#8a5a38" strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={-6} x2={0} y2={len} stroke={INK} strokeWidth={2} strokeOpacity={0.4} />
        </g>
      );
    }
    case "oar": {
      const len = Math.max(80, floorDy);
      return (
        <g>
          <line x1={0} y1={-130} x2={0} y2={len + 20} stroke="#8a5a38" strokeWidth={9} strokeLinecap="round" />
          <rect x={-18} y={len - 70} width={36} height={96} rx={8} fill="#a4713f" stroke={INK} strokeWidth={4} />
          <rect x={-12} y={-142} width={24} height={14} rx={5} fill="#6b3e3a" stroke={INK} strokeWidth={3} />
        </g>
      );
    }
    case "bag":
      return (
        <g transform="translate(0,6)">
          <path d="M -10,0 Q -10,-26 0,-26 Q 10,-26 10,0" fill="none" stroke={INK} strokeWidth={4} />
          <path d="M -30,0 L 30,0 L 24,64 L -24,64 Z" fill="#f4efe4" stroke={INK} strokeWidth={4} />
          <circle cx={-6} cy={34} r={14} fill="#d9503f" stroke={INK} strokeWidth={3} />
          <path d="M 4,28 q 12,-6 16,6 q -6,10 -16,4 Z" fill="#3f9a4a" stroke={INK} strokeWidth={3} />
        </g>
      );
    case "basket":
      return (
        <g transform="translate(0,4)">
          <path d="M -34,18 Q 0,-52 34,18" fill="none" stroke="#7a4d2e" strokeWidth={6} />
          <circle cx={-12} cy={22} r={11} fill="#d9503f" stroke={INK} strokeWidth={3} />
          <circle cx={10} cy={20} r={12} fill="#3f9a4a" stroke={INK} strokeWidth={3} />
          <path d="M -40,26 L 40,26 L 30,76 L -30,76 Z" fill="#c9a064" stroke={INK} strokeWidth={4} />
          <path d="M -36,40 H 36 M -33,54 H 33 M -30,66 H 30" stroke={INK} strokeOpacity={0.3} strokeWidth={2.5} />
        </g>
      );
    case "phone":
      return (
        <g transform="translate(0,-26) rotate(-8)">
          <rect x={-12} y={-20} width={24} height={42} rx={5} fill="#2a2630" stroke={INK} strokeWidth={3.5} />
          <rect x={-9} y={-16} width={18} height={32} rx={2} fill="#9fd0f0" />
        </g>
      );
    case "candle":
      return (
        <g transform="translate(0,-8)">
          <rect x={-6} y={-34} width={12} height={36} rx={3} fill="#fff3df" stroke={INK} strokeWidth={3.5} />
          {lit && (
            <g>
              <ellipse cx={0} cy={-48 + Math.sin(f / 2.5) * 1.5} rx={6} ry={12} fill="#ffb347" stroke={INK} strokeWidth={2.5} />
              <ellipse cx={0} cy={-46} rx={2.5} ry={6} fill="#fff3b0" />
            </g>
          )}
        </g>
      );
    case "fish":
      return (
        <g transform="translate(0,6)">
          <line x1={0} y1={0} x2={0} y2={30} stroke={INK} strokeWidth={3} />
          <g transform="translate(0,64) rotate(90)">
            <path d="M -40,0 Q -8,-22 36,-4 Q -8,20 -40,0 Z" fill="#cfd8de" stroke={INK} strokeWidth={3.5} />
            <path d="M 36,-4 L 54,-16 L 50,0 L 54,14 Z" fill="#aab6bf" stroke={INK} strokeWidth={3} />
          </g>
        </g>
      );
    case "book":
      return (
        <g transform="translate(0,-18) rotate(-8)">
          <rect x={-16} y={-22} width={32} height={42} rx={3} fill="#3b6ea5" stroke={INK} strokeWidth={3.5} />
          <rect x={-12} y={-18} width={24} height={8} fill="#fff3df" opacity={0.8} />
        </g>
      );
    case "towel":
      return (
        <g transform={`translate(0,6) rotate(${Math.sin(f / 7) * 3})`}>
          <path d="M -14,0 L 14,0 L 20,78 L -20,78 Z" fill="#d9503f" stroke={INK} strokeWidth={3.5} />
          <path d="M -17,16 H 17 M -18,34 H 18 M -19,52 H 19 M -5,0 V 78 M 6,0 V 78" stroke="#fff3df" strokeWidth={2.6} opacity={0.85} />
        </g>
      );
    case "plate":
      return (
        <g transform="translate(0,-8)">
          <ellipse cx={0} cy={0} rx={46} ry={10} fill="#f6efe2" stroke={INK} strokeWidth={4} />
          {[-24, -8, 8, 24].map((x, i) => (
            <ellipse key={x} cx={x} cy={-7 - (i % 2) * 3} rx={13} ry={7} fill={i % 2 ? "#e8d3a0" : "#f1e4c0"} stroke={INK} strokeWidth={2.8} />
          ))}
          <path d="M -26,-15 q 4,-8 0,-14 M -6,-16 q 4,-8 0,-14 M 14,-15 q 4,-8 0,-14" stroke="#fff" strokeOpacity={0.7} strokeWidth={3} fill="none" />
        </g>
      );
    case "tray":
      return (
        <g transform="translate(0,-6)">
          <ellipse cx={0} cy={0} rx={70} ry={9} fill="#c9ced2" stroke={INK} strokeWidth={4} />
          {[-30, 0, 30].map((x) => (
            <path key={x} d={`M ${x - 9},-2 L ${x + 9},-2 L ${x + 7},-26 L ${x - 7},-26 Z`} fill="#eef4f6" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      );
    case "newspaper":
      return (
        <g transform="translate(0,-8)">
          <path d="M -64,-58 L 64,-58 L 70,42 L -70,42 Z" fill="#f1e9d4" stroke={INK} strokeWidth={4} />
          <rect x={-52} y={-48} width={104} height={16} fill={INK} opacity={0.75} />
          <g stroke={INK} strokeOpacity={0.45} strokeWidth={3}>
            <path d="M -52,-20 H -4 M -52,-8 H -4 M -52,4 H -4 M -52,16 H -4 M 6,-20 H 52 M 6,-8 H 52 M 6,4 H 52" />
          </g>
          <rect x={6} y={14} width={46} height={20} fill={INK} opacity={0.25} />
        </g>
      );
    case "bowl":
      return (
        <g transform="translate(0,-6)">
          <path d="M -50,-6 Q 0,18 50,-6 L 42,22 Q 0,36 -42,22 Z" fill="#c9a064" stroke={INK} strokeWidth={4.5} />
          <ellipse cx={0} cy={-6} rx={50} ry={11} fill="#5d9a4a" stroke={INK} strokeWidth={4} />
          {[-30, -12, 8, 28, -4].map((x, i) => (
            <circle key={x} cx={x} cy={-8 + (i % 2) * 3} r={6} fill={i % 2 ? "#8fca6a" : "#6fb04f"} stroke={INK} strokeWidth={2} />
          ))}
        </g>
      );
    case "notebook":
      return (
        <g>
          <rect x={-36} y={-78} width={72} height={84} rx={4} fill="#fff8e6" stroke={INK} strokeWidth={4} />
          <rect x={-36} y={-78} width={10} height={84} rx={3} fill="#3b6ea5" stroke={INK} strokeWidth={3} />
          <path d="M -18,-62 H 28 M -18,-50 H 28 M -18,-38 H 28 M -18,-26 H 28 M -18,-14 H 28 M -18,-2 H 28" stroke="#9fb7d6" strokeWidth={2} />
        </g>
      );
    case "pen":
      return (
        <g>
          <path d="M 12,-34 L -9,26" stroke="#2f7f7a" strokeWidth={7} strokeLinecap="round" />
          <path d="M 12,-34 L 8,-22" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <circle cx={-9} cy={26} r={2.6} fill={INK} />
        </g>
      );
    default:
      return null;
  }
};

// ───────────────────────── limbs ─────────────────────────
const Limb: React.FC<{ a: Pt; j: Pt; e: Pt; w: number; c1: string; c2: string }> = ({ a, j, e, w, c1, c2 }) => {
  const fx = useContext(ActorFxCtx);
  if (!fx.upgrade) {
    return (
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <polyline points={`${a.x},${a.y} ${j.x},${j.y} ${e.x},${e.y}`} stroke={INK} strokeWidth={w + 7} />
        <line x1={a.x} y1={a.y} x2={j.x} y2={j.y} stroke={c1} strokeWidth={w} />
        <line x1={j.x} y1={j.y} x2={e.x} y2={e.y} stroke={c2} strokeWidth={w} />
      </g>
    );
  }
  // রাবার-হোস: কনুই/হাঁটুতে মসৃণ বাঁক, গোড়া মোটা → ডগা সরু, ভাঁজে ভলিউম ফোলে
  const L1 = Math.hypot(j.x - a.x, j.y - a.y) || 1;
  const L2 = Math.hypot(e.x - j.x, e.y - j.y) || 1;
  const u1 = { x: (j.x - a.x) / L1, y: (j.y - a.y) / L1 };
  const u2 = { x: (e.x - j.x) / L2, y: (e.y - j.y) / L2 };
  const bend = Math.acos(Math.max(-1, Math.min(1, u1.x * u2.x + u1.y * u2.y)));
  const k = Math.min(0.42, 0.18 + bend * 0.14);
  const m1 = { x: j.x - u1.x * L1 * k, y: j.y - u1.y * L1 * k };
  const m2 = { x: j.x + u2.x * L2 * k, y: j.y + u2.y * L2 * k };
  const N = 18;
  const pts: { x: number; y: number; w: number; t: number }[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    let p: Pt;
    if (t < 0.4) p = lerpPt(a, m1, t / 0.4);
    else if (t < 0.6) {
      const q = (t - 0.4) / 0.2;
      p = { x: (1 - q) * (1 - q) * m1.x + 2 * (1 - q) * q * j.x + q * q * m2.x, y: (1 - q) * (1 - q) * m1.y + 2 * (1 - q) * q * j.y + q * q * m2.y };
    } else p = lerpPt(m2, e, (t - 0.6) / 0.4);
    const squash = 1 + bend * 0.1 * Math.exp(-Math.pow((t - 0.5) / 0.14, 2));
    pts.push({ ...p, t, w: (w * (1.16 - 0.36 * t)) * squash });
  }
  const side = (sgn: 1 | -1, lo: number, hi: number) =>
    pts.filter((p) => p.t >= lo && p.t <= hi).map((p, i, arr) => {
      const n = arr[Math.min(arr.length - 1, i + 1)];
      const pv = arr[Math.max(0, i - 1)];
      const dx = n.x - pv.x;
      const dy = n.y - pv.y;
      const d = Math.hypot(dx, dy) || 1;
      return { x: p.x + (-dy / d) * sgn * (p.w / 2), y: p.y + (dx / d) * sgn * (p.w / 2) };
    });
  const poly = (lo: number, hi: number) => {
    const A = side(1, lo, hi);
    const B = side(-1, lo, hi).reverse();
    return [...A, ...B].map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");
  };
  const ew = pts[N].w;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <polygon points={poly(0, 1)} fill={c1} stroke={INK} strokeWidth={5} />
      <polygon points={poly(0.5, 1)} fill={c2} stroke="none" />
      <polygon points={poly(0, 1)} fill="none" stroke={INK} strokeWidth={5} />
      <circle cx={e.x} cy={e.y} r={ew / 2 + 0.5} fill={c2} stroke="none" />
    </g>
  );
};

// ───────────────────────── character ─────────────────────────
export const CharacterView: React.FC<{ a: ActorFrame; f: number }> = ({ a, f }) => {
  const fx = useContext(ActorFxCtx);
  if (!a.visible) return null;
  const { spec, d } = a;
  const P = a.P;
  const bt = a.bodyTurn;
  const px = a.px;
  const shL = shoulderAt(d, -1, P, bt, a.lean);
  const shR = shoulderAt(d, 1, P, bt, a.lean);
  const shY = shL.y;
  const hipY = -P + 8;
  const skin = spec.skin;
  const outfit = spec.outfit;
  const isSkirt = SKIRT_OUTFITS.has(outfit);
  const longTop = LONG_TOP.has(outfit);
  const pantColor = isSkirt ? skin : spec.bottom;
  const toeFace = a.sit > 0.5 ? a.sitFace : a.face;
  const clothKind: ClothKind = fx.upgrade ? (spec.pattern ?? "weave") : "plain";
  const weaveKind: ClothKind = fx.upgrade ? "weave" : "plain";

  // legs: IK to planted world-space feet (see engine/nav.ts footsteps)
  let legs = solveLegs({ d, px, P, sit: a.sit, sitFace: a.sitFace, face: a.face, feet: a.feet }).map((l) => ({ S: l.S, hip: l.hip, knee: l.knee, foot: l.foot }));
  const crossed = fx.upgrade && a.sit > 0.5 && a.lie < 0.5 && (a.pose === "cross" || a.pose === "bed-cross");
  const lying = fx.upgrade && a.lie > 0.05;
  if (crossed) {
    // v7: আসনপিঁড়ি – হাঁটু দুই পাশে ছড়ানো, পা ভেতরে এসে ক্রস, সবই বসার তলে (ঝুলে নেই)
    const k = Math.min(1, (a.sit - 0.5) * 2);
    const tlen = THIGH * d.leg;
    const slen = SHIN * d.leg;
    legs = legs.map((l) => {
      const knee = { x: l.hip.x + l.S * tlen * 0.93, y: l.hip.y - 2 + (l.S > 0 ? 0 : 1) };
      const foot = { x: knee.x - l.S * slen * 0.97, y: l.hip.y + 3 + (l.S > 0 ? 4 : 0) };
      return { ...l, knee: lerpPt(l.knee, knee, k), foot: lerpPt(l.foot, foot, k) };
    });
  }
  if (lying) {
    // v7: শুয়ে – পা সোজা লম্বা, ওপরের পা হালকা ভাঁজ করা (শরীরের স্থানাঙ্কে; পুরো দেহ ঘোরে)
    const up = a.rot < 0 ? 1 : -1;
    const tlen = THIGH * d.leg;
    const slen = SHIN * d.leg;
    const br = Math.sin(a.walk * 0 + a.breath * 0.9) * 1.5;
    legs = legs.map((l) => {
      const bent = l.S === up;
      const knee = bent ? { x: l.hip.x + up * 34, y: l.hip.y + tlen * 0.92 } : { x: l.hip.x + up * 2, y: l.hip.y + tlen };
      const foot = bent ? { x: l.hip.x + up * 10 + br, y: l.hip.y + tlen * 0.92 + slen * 0.9 } : { x: l.hip.x + up * 5, y: l.hip.y + tlen + slen * 0.98 };
      return { ...l, knee: lerpPt(l.knee, knee, a.lie), foot: lerpPt(l.foot, foot, a.lie) };
    });
  }

  const shoe = spec.footwear === "shoes" ? "#3a2f40" : spec.footwear === "sandal" ? skin : skin;
  const strap = spec.footwear === "sandal" ? "#d9503f" : INK;

  // garment (skirt-like). Standing: a flared skirt from waist to hem.
  // Sitting: the SAME cloth morphs (continuously with `a.sit`) into a drape that covers the lap/thighs,
  // folds over the knees and hangs down the shins – so nothing ever slides away and exposes bare skin.
  const hemFrac = outfit === "saree" ? 0.9 : outfit === "frock" ? 0.04 : outfit === "lungi-genji" || outfit === "lungi-shirt" ? 0.6 : outfit === "panjabi" ? 0.1 : outfit === "salwar" || outfit === "uniform-girl" ? 0.0 : outfit === "kurti-jeans" ? -0.3 : null;
  let garment: React.ReactNode = null;
  if (hemFrac !== null) {
    const lL = legs[0];
    const lR = legs[1];
    const sitK = Math.max(0, Math.min(1, a.sit));
    const hl = lerpPt(lL.knee, lL.foot, hemFrac);
    const hr = lerpPt(lR.knee, lR.foot, hemFrac);
    const flare = (outfit === "frock" ? 34 : outfit === "saree" ? 24 : 18) + Math.abs(Math.sin(a.walk)) * (a.moving ? 8 : 0);
    const wL = { x: px - 36 * d.w, y: -P - 6 };
    const wR = { x: px + 36 * d.w, y: -P - 6 };
    const midY = (wL.y + (hl.y + hr.y) / 2) / 2;
    const color = outfit === "saree" ? spec.bottom : longTop || outfit === "frock" ? spec.top : spec.bottom;

    type Cub = { p0: Pt; c1: Pt; c2: Pt; p3: Pt };
    const q2c = (p0: Pt, q: Pt, p3: Pt): Cub => ({
      p0,
      c1: { x: p0.x + ((q.x - p0.x) * 2) / 3, y: p0.y + ((q.y - p0.y) * 2) / 3 },
      c2: { x: p3.x + ((q.x - p3.x) * 2) / 3, y: p3.y + ((q.y - p3.y) * 2) / 3 },
      p3,
    });
    const rev = (c: Cub): Cub => ({ p0: c.p3, c1: c.c2, c2: c.c1, p3: c.p0 });
    const mixP = (p: Pt, q: Pt): Pt => ({ x: lerp(p.x, q.x, sitK), y: lerp(p.y, q.y, sitK) });
    const mixC = (c: Cub, s: Cub): Cub => ({ p0: mixP(c.p0, s.p0), c1: mixP(c.c1, s.c1), c2: mixP(c.c2, s.c2), p3: mixP(c.p3, s.p3) });

    // standing skirt (right curve waist→hem, left curve hem→waist).
    // The silhouette is stretched so it ALWAYS covers both knees and both shins (lifted leg, stride, knee pushed out…).
    const KNEE_PAD = 19; // leg half-width + outline
    const kxMax = Math.max(lL.knee.x, lR.knee.x) + KNEE_PAD;
    const kxMin = Math.min(lL.knee.x, lR.knee.x) - KNEE_PAD;
    const kyMid = (lL.knee.y + lR.knee.y) / 2;
    const hemR0 = { x: Math.max(hr.x, hl.x) + flare, y: hr.y };
    const hemL0 = { x: Math.min(hr.x, hl.x) - flare, y: hl.y };
    // quadratic control so that the curve passes at least through the padded knee
    const qR = { x: Math.max(wR.x + flare * 0.7, 2 * kxMax - (wR.x + hemR0.x) / 2), y: midY };
    const qL = { x: Math.min(wL.x - flare * 0.7, 2 * kxMin - (wL.x + hemL0.x) / 2), y: midY };
    if (kyMid > midY) { qR.y = (midY + kyMid) / 2; qL.y = (midY + kyMid) / 2; }
    const standR = q2c(wR, qR, hemR0);
    const standL = q2c(hemL0, qL, wL);

    let Rc = standR;
    let Lc = standL;
    if (sitK > 0.001) {
      // seated drape, built from the real (IK) knees/feet so it always follows the legs
      const t = a.sitFace;
      // use BOTH legs: the cloth must reach the front-most knee/shin and the back-most shin
      const knees = [lL.knee, lR.knee];
      const hems = [hl, hr];
      const fwd = (p: Pt) => p.x * t;
      const kF = knees.reduce((m, k) => (fwd(k) > fwd(m) ? k : m));
      const hF = hems.reduce((m, k) => (fwd(k) > fwd(m) ? k : m));
      const hB = hems.reduce((m, k) => (fwd(k) < fwd(m) ? k : m));
      const kLow = Math.max(lL.knee.y, lR.knee.y);
      const kHigh = Math.min(lL.knee.y, lR.knee.y, -P);
      const fl = 8 + (outfit === "frock" ? 8 : 0);
      const wFront = t > 0 ? wR : wL;
      const wBack = t > 0 ? wL : wR;
      const hemY = Math.max(hF.y, hB.y, kLow + 16);
      const hemF = { x: hF.x + t * (18 + fl * 0.5), y: hemY };
      const hemB = { x: hB.x - t * 16, y: hemY };
      const front: Cub = {
        p0: wFront,
        c1: { x: lerp(px, kF.x, 0.55), y: -P - 24 },
        c2: { x: kF.x + t * (16 + fl), y: kHigh - 24 },
        p3: hemF,
      };
      const back: Cub = {
        p0: hemB,
        c1: { x: hemB.x - t * 2, y: kLow + 26 },
        c2: { x: px - t * (52 * d.w), y: -P + 26 },
        p3: wBack,
      };
      const sRc = t > 0 ? front : rev(back);
      const sLc = t > 0 ? back : rev(front);
      Rc = mixC(standR, sRc);
      Lc = mixC(standL, sLc);
    }
    const hemR = Rc.p3;
    const hemL = Lc.p0;
    const cp = (p: Pt) => `${p.x},${p.y}`;
    const path = `M ${cp(wL)} L ${cp(wR)} C ${cp(Rc.c1)} ${cp(Rc.c2)} ${cp(Rc.p3)} L ${cp(Lc.p0)} C ${cp(Lc.c1)} ${cp(Lc.c2)} ${cp(Lc.p3)} Z`;
    const clipG = `gm-${a.id}`;
    garment = (
      <g>
        <clipPath id={clipG}>
          <path d={path} />
        </clipPath>
        <path d={path} fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <ClothOverlay id={a.id + "g"} d={path} base={color} kind={outfit === "saree" || outfit === "frock" || longTop ? (clothKind === "weave" ? weaveKind : clothKind) : weaveKind} />
        <g clipPath={`url(#${clipG})`}>
          {(outfit === "lungi-genji" || outfit === "lungi-shirt") && (
            <g stroke={spec.accent} strokeOpacity={0.55} strokeWidth={3}>
              {[0.3, 0.6].map((k) => (
                <line key={k} x1={lerp(wL.x, hemL.x, k)} y1={lerp(wL.y, hemL.y, k)} x2={lerp(wR.x, hemR.x, k)} y2={lerp(wR.y, hemR.y, k)} />
              ))}
              {[0.25, 0.5, 0.75].map((k) => (
                <line key={k} x1={lerp(wL.x, wR.x, k)} y1={wL.y + 4} x2={lerp(hemL.x, hemR.x, k)} y2={lerp(hemL.y, hemR.y, k) - 2} />
              ))}
            </g>
          )}
          {(outfit === "saree" || outfit === "frock" || longTop) && (
            <path d={`M ${hemL.x},${hemL.y - 3} L ${hemR.x},${hemR.y - 3}`} stroke={spec.accent} strokeWidth={outfit === "saree" ? 9 : 5} fill="none" opacity={outfit === "saree" ? 1 : 0.75} />
          )}
          {outfit === "saree" && (
            <path d={`M ${lerp(wL.x, hemL.x, 0.3)},${lerp(wL.y, hemL.y, 0.3)} L ${lerp(wR.x, hemR.x, 0.3)},${lerp(wR.y, hemR.y, 0.3)}`} stroke={spec.accent} strokeWidth={3} opacity={0.6} />
          )}
        </g>
        <path d={path} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {(outfit === "lungi-genji" || outfit === "lungi-shirt") && a.view !== "back" && <circle cx={px + 4} cy={wL.y + 10} r={9} fill={shade(spec.bottom, -20)} stroke={INK} strokeWidth={3} />}
      </g>
    );
  }

  // torso
  const hw = 46 * d.w * (1 + d.belly * 0.12);
  const bell = d.belly * 16;
  const midY = (shY + hipY) / 2;
  const torsoPath = `M ${shL.x - 4},${shY + 2} L ${shR.x + 4},${shY + 2} Q ${shR.x + 10 + bell},${midY} ${px + hw},${hipY} L ${px - hw},${hipY} Q ${shL.x - 10 - bell},${midY} ${shL.x - 4},${shY + 2} Z`;
  const topColor = outfit === "saree" ? spec.top : spec.top;
  const sleeve = outfit === "lungi-genji" || outfit === "jeans-top" ? "none" : outfit === "panjabi" || outfit === "salwar" || outfit === "uniform-girl" || outfit === "shirt-pant" || outfit === "kurti-jeans" ? "full" : "short";
  const upperColor = sleeve === "none" ? skin : topColor;
  const foreColor = sleeve === "full" ? topColor : skin;

  const torso = (
    <g>
      <path d={torsoPath} fill={topColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <ClothOverlay id={a.id + "t"} d={torsoPath} base={topColor} kind={clothKind} />
      {/* কাপড়ের ভাঁজ: বুক-কাঁধে ও পেটের কাছে হালকা রেখা, ঝোলানো হাত থাকলে বগলের টান */}
      {fx.upgrade && <path d={`M ${px - hw * 0.5},${midY + 8} q ${hw * 0.5},${10 + bell * 0.3} ${hw},0 M ${shL.x + 6},${shY + 14} q 14,10 18,28 M ${shR.x - 6},${shY + 14} q -14,10 -18,28`} stroke="#000" strokeOpacity={0.16} strokeWidth={2.6} fill="none" strokeLinecap="round" />}
      <path d={`M ${shR.x + 2},${shY + 6} Q ${shR.x + 10 + bell},${midY} ${px + hw - 4},${hipY - 2} L ${px + hw * 0.35},${hipY - 2} Q ${px + 20},${midY} ${px + 14},${shY + 6} Z`} fill={shade(topColor.startsWith("#") ? topColor : "#888888", -26)} opacity={0.28} />
      {outfit === "lungi-genji" && <path d={`M ${px - 26},${shY + 2} Q ${px},${shY + 44} ${px + 26},${shY + 2} Z`} fill={skin} stroke={INK} strokeWidth={4} />}
      {(outfit === "lungi-shirt" || outfit === "shirt-pant" || outfit === "tshirt-pant" || outfit === "uniform-boy") && (
        <g>
          <path d={`M ${px - 22},${shY + 2} L ${px},${shY + 34} L ${px + 22},${shY + 2}`} fill={outfit === "tshirt-pant" ? skin : "none"} stroke={INK} strokeWidth={4} />
          {outfit !== "tshirt-pant" && <path d={`M ${px},${shY + 34} V ${hipY - 4}`} stroke={INK} strokeWidth={3} opacity={0.6} />}
          {outfit === "uniform-boy" && <path d={`M ${px},${shY + 30} l -8,40 l 8,10 l 8,-10 Z`} fill={spec.accent} stroke={INK} strokeWidth={3} />}
          {outfit === "tshirt-pant" && <path d={`M ${px - hw + 8},${midY} H ${px + hw - 8}`} stroke={spec.accent} strokeWidth={9} opacity={0.8} />}
        </g>
      )}
      {outfit === "panjabi" && (
        <g stroke={INK} strokeWidth={3} fill="none">
          <path d={`M ${px},${shY + 2} V ${hipY + 40}`} />
          <path d={`M ${px - 16},${shY + 2} Q ${px},${shY + 22} ${px + 16},${shY + 2}`} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={px + 6} cy={shY + 34 + i * 26} r={3.4} fill={spec.accent} />
          ))}
        </g>
      )}
      {outfit === "saree" && (
        <g>
          <path d={`M ${shL.x - 6},${shY + 2} L ${shL.x + 36},${shY + 2} L ${px + hw + 4},${hipY} L ${px + hw - 40},${hipY} Z`} fill={spec.bottom} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M ${shL.x + 28},${shY + 6} L ${px + hw - 12},${hipY - 4}`} stroke={spec.accent} strokeWidth={8} opacity={0.9} />
          <path d={`M ${px - hw},${hipY - 10} H ${px + hw}`} stroke={skin} strokeWidth={6} opacity={0.0} />
        </g>
      )}
      {(outfit === "salwar" || outfit === "uniform-girl") && (
        <path d={`M ${shL.x - 2},${shY + 2} L ${shL.x + 34},${shY + 2} L ${px + hw},${hipY + 6} L ${px + hw - 36},${hipY + 6} Z`} fill={spec.accent} stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={0.95} />
      )}
      {outfit === "jeans-top" && (
        <g>
          <path d={`M ${px - hw + 3},${hipY - 36} Q ${px},${hipY - 30} ${px + hw - 3},${hipY - 36} L ${px + hw - 2},${hipY - 2} L ${px - hw + 2},${hipY - 2} Z`} fill={skin} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <circle cx={px + 2} cy={hipY - 16} r={2.4} fill={INK} opacity={0.6} />
          <path d={`M ${px - hw + 1},${hipY - 2} H ${px + hw - 1}`} stroke={spec.accent} strokeWidth={9} />
          <path d={`M ${px - 26},${shY + 2} Q ${px},${shY + 34} ${px + 26},${shY + 2} Z`} fill={skin} stroke={INK} strokeWidth={4} />
        </g>
      )}
      {outfit === "kurti-jeans" && <g stroke={spec.accent} strokeWidth={3.4} fill="none"><path d={`M ${px - 20},${shY + 2} Q ${px},${shY + 22} ${px + 20},${shY + 2}`} /><path d={`M ${px},${shY + 18} V ${hipY + 30}`} opacity={0.6} /></g>}
      {outfit === "frock" && <path d={`M ${px - 30},${shY + 2} Q ${px},${shY + 26} ${px + 30},${shY + 2}`} fill="none" stroke={spec.accent} strokeWidth={6} />}
      {spec.gamchha && (
        <g>
          <path d={`M ${shL.x - 8},${shY} L ${shL.x + 26},${shY} L ${shL.x + 40},${shY + 92} L ${shL.x + 6},${shY + 96} Z`} fill={spec.accent} stroke={INK} strokeWidth={4} />
          <path d={`M ${shL.x - 2},${shY + 22} L ${shL.x + 34},${shY + 20} M ${shL.x + 2},${shY + 48} L ${shL.x + 38},${shY + 46} M ${shL.x + 4},${shY + 72} L ${shL.x + 40},${shY + 70}`} stroke="#fff3df" strokeWidth={3} opacity={0.8} />
        </g>
      )}
      {a.showBackpack && (
        <g stroke={INK} strokeWidth={4}>
          <path d={`M ${shL.x + 6},${shY} L ${shL.x + 2},${hipY - 20}`} fill="none" stroke="#3a2f40" strokeWidth={9} />
          <path d={`M ${shR.x - 6},${shY} L ${shR.x - 2},${hipY - 20}`} fill="none" stroke="#3a2f40" strokeWidth={9} />
        </g>
      )}
    </g>
  );

  // arms (IK toward the hand targets computed by the director – same solver the validator uses)
  // v7: পেছন থেকে দেখলে "সামনে ধরা" হাত (থালা, খাতা, কোলে/পেটে হাত…) সামনের ভঙ্গিতে আঁকা যায় না –
  // হাত শরীরের মাঝের দিকে টেনে ধড়ের পেছনে লুকোনো হয়; কনুই পাশে থাকে, হাত ঝুলিয়ে হাঁটা/মাথার ওপরে তোলা হাত আগের মতোই দেখা যায়।
  let armsIn = a.arms;
  if (a.view === "back" && !a.carry && !a.work && fx.upgrade && !a.pay && !a.moving) {
    const fix = (h: Hand): Pt => {
      const S: 1 | -1 = h === "R" ? 1 : -1;
      const sh0 = shoulderAt(d, S, P, bt, a.lean);
      const off = a.arms[h];
      const dx = sh0.x + off.x - px;
      const frontHeld = off.y > 8 && off.y < 112 && Math.abs(dx) < 118;
      if (!frontHeld) return off;
      return { x: px - sh0.x + dx * 0.28, y: Math.max(off.y, 46) };
    };
    armsIn = { L: fix("L"), R: fix("R") };
  }
  // v12: রান্না/ধোয়ার হাতের লক্ষ্য perform.ts-এ দৃশ্যের আসল চুলা/সিংক থেকে আসে (a.work) — এখানে কোনো প্রপ আঁকা হয় না
  const armSol = solveArms({ d, P, bodyTurn: bt, lean: a.lean, arms: armsIn });
  const handsOut: Record<Hand, Pt> = { L: armSol.L.end, R: armSol.R.end };
  const arms = (["L", "R"] as Hand[]).map((h) => ({ h, sh: armSol[h].sh, r: { joint: armSol[h].joint, end: armSol[h].end } }));

  const backpack = a.showBackpack ? (
    <g>
      <rect x={px - 52 * d.w} y={shY - 10} width={104 * d.w} height={Math.abs(hipY - shY) + 6} rx={22} fill="#4a5d8f" stroke={INK} strokeWidth={SW} />
      <rect x={px - 30 * d.w} y={shY + 40} width={60 * d.w} height={40} rx={10} fill="#6b7fb0" stroke={INK} strokeWidth={3.5} />
    </g>
  ) : null;

  const { hx, hy } = headXY(a);

  // v7: পেছন থেকে দেখলে শরীরের সামনে ধরা হাত/জিনিস ধড়ের আড়ালে পড়ে (সামনের ভঙ্গি পেছনে আঁকা হয় না)
  const hw0 = 46 * d.w * (1 + d.belly * 0.12);
  const handHidden = (h: Hand) => {
    if (!(a.view === "back") || a.carry || a.work || a.pay || a.moving) return false;
    const e = armSol[h].end;
    return Math.abs(e.x - px) < hw0 * 0.95 && e.y > shY + 16 && e.y < hipY + 44;
  };
  const hiddenH: Record<Hand, boolean> = { L: handHidden("L"), R: handHidden("R") };
  const heldProps = a.holds.map((hd, i) => {
    const info = PROP_INFO[hd.kind];
    let at: Pt;
    if (info.mode === "one") at = handsOut[hd.hand as Hand];
    else at = { x: (handsOut.L.x + handsOut.R.x) / 2, y: (handsOut.L.y + handsOut.R.y) / 2 };
    const mirror = hd.kind === "pen" && hd.hand === "L" ? -1 : 1;
    const hidden = info.mode === "one" ? hiddenH[hd.hand as Hand] : hiddenH.L && hiddenH.R;
    return {
      hidden,
      node: (
        <g key={i} transform={`translate(${at.x},${at.y}) rotate(${hd.rot}) scale(${mirror},1)`}>
          <PropArt kind={hd.kind} lit={a.litCandle} f={f} floorDy={-at.y} />
        </g>
      ),
    };
  });
  const armNode = (h: Hand, sh: Pt, r: { joint: Pt; end: Pt }, withHand: boolean) => (
    <g key={"arm" + h}>
      <Limb a={sh} j={r.joint} e={r.end} w={19 * Math.min(1.2, d.w)} c1={upperColor} c2={foreColor} />
      {withHand && <circle cx={r.end.x} cy={r.end.y + 2} r={13.5} fill={skin} stroke={INK} strokeWidth={4} />}
    </g>
  );
  const behindNode = a.view === "back" && (hiddenH.L || hiddenH.R) ? (
    <g>
      {arms.filter((q) => hiddenH[q.h]).map((q) => armNode(q.h, q.sh, q.r, true))}
      {heldProps.filter((x) => x.hidden).map((x) => x.node)}
    </g>
  ) : null;
  const biteNode = a.bite && a.view !== "back" ? (
    <g transform={`translate(${handsOut[a.bite.hand].x},${handsOut[a.bite.hand].y - 7}) scale(${a.bite.size})`}>
      <ellipse rx={13} ry={8} fill="#f1e4c0" stroke={INK} strokeWidth={2.8} />
    </g>
  ) : null;

  const back = a.view === "back";
  // v7: শ্বাসের সাথে ধড় সামান্য ফোলে-নামে (কোমর থেকে), শুয়ে থাকলে আরও ধীর-গভীর
  const bk = fx.upgrade ? 1 + Math.sin(f / 22 + a.id.length * 1.7) * 0.014 * (1 + a.lie * 1.6) : 1;
  const bs = `translate(${px},${hipY}) scale(1,${bk}) translate(${-px},${-hipY})`;
  const carryNode = a.carry ? (
    <g transform={
      a.carry === "sack" ? `translate(${shR.x + 14},${shY - 34}) rotate(${a.face * -6})`
      : a.carry === "box" ? `translate(${(handsOut.L.x + handsOut.R.x) / 2},${(handsOut.L.y + handsOut.R.y) / 2 - 26})`
      : a.carry === "ladle" ? `translate(${handsOut.R.x},${handsOut.R.y})`
      : a.carry === "stick" ? `translate(${(handsOut.L.x + handsOut.R.x) / 2},${(handsOut.L.y + handsOut.R.y) / 2}) rotate(${a.swing})`
      : a.carry === "dish" ? `translate(${handsOut.L.x},${handsOut.L.y - 4})`
      : `translate(${handsOut.L.x - 8},${handsOut.L.y - 20})`
    }>
      <CarryArt kind={a.carry} f={f} face={a.face} />
    </g>
  ) : null;
  return (
    <g transform={`translate(${a.x},${a.y}) scale(${a.s})`}>
      {fx.upgrade ? (
        <g>
          <defs>
            <radialGradient id={`cs-${a.id}`}>
              <stop offset="0" stopColor={fx.night ? "#05081a" : "#14182e"} stopOpacity="0.62" />
              <stop offset="0.55" stopColor={fx.night ? "#05081a" : "#14182e"} stopOpacity="0.28" />
              <stop offset="1" stopColor="#14182e" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* নরম ছায়া: সূর্যের উল্টো দিকে লম্বা, সাথে পায়ের নিচে ঘন কন্টাক্ট-শ্যাডো */}
          <ellipse cx={px + fx.dir * fx.len * 70} cy={8} rx={(86 * d.w + fx.len * 70) * 1.15} ry={22} fill={`url(#cs-${a.id})`} opacity={fx.interior ? 0.55 : Math.min(1, 0.45 + fx.shadowA * 1.4)} />
          <ellipse cx={px} cy={4} rx={60 * d.w} ry={13} fill={`url(#cs-${a.id})`} opacity={0.9} />
        </g>
      ) : (
        <ellipse cx={px} cy={4} rx={72 * d.w} ry={13} fill="rgba(110,52,72,0.18)" />
      )}
      <g transform={`translate(${px} 0) scale(${a.sq.sx} ${a.sq.sy}) translate(${-px} 0) rotate(${a.rot + a.spin} ${px} ${-P}) scale(${a.flipX},1)`}>
      {!back && (
        <g transform={`translate(${hx},${hy}) scale(${d.head}) rotate(${a.tilt},0,100)`}>
          <HairBack a={a} h={headDims(spec, fx.upgrade)} />
        </g>
      )}
      {!back && backpack}
      {lying && (
        <g opacity={Math.min(1, a.lie * 1.5)}>
          <ellipse cx={hx + (a.rot < 0 ? -1 : 1) * 100 * d.head} cy={hy + 10} rx={34} ry={100 * d.head} fill="#f6f1e6" stroke={INK} strokeWidth={4} />
          <path d={`M ${hx + (a.rot < 0 ? -1 : 1) * 84 * d.head},${hy - 60 * d.head} Q ${hx + (a.rot < 0 ? -1 : 1) * 70 * d.head},${hy + 10} ${hx + (a.rot < 0 ? -1 : 1) * 84 * d.head},${hy + 78 * d.head}`} stroke="#b9a98a" strokeWidth={3} fill="none" opacity={0.6} />
        </g>
      )}
      {/* legs */}
      {legs.filter((l) => !(spec.quirk === "one-leg" && l.S === 1)).map((l) => (
        <Limb key={l.S} a={l.hip} j={l.knee} e={l.foot} w={33 * (d.w > 1 ? 1.12 : 1)} c1={pantColor} c2={pantColor} />
      ))}
      {spec.quirk === "one-leg" && (() => {
        const l = legs.find((q) => q.S === 1)!;
        const e = { x: l.hip.x + 4, y: l.hip.y + 58 };
        const j = { x: l.hip.x + 2, y: l.hip.y + 30 };
        return (
          <g>
            <Limb a={l.hip} j={j} e={e} w={33} c1={pantColor} c2={pantColor} />
            <path d={`M ${e.x - 17},${e.y - 4} q 17,14 34,0`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <circle cx={e.x + 5} cy={e.y - 8} r={3.4} fill="#c9ced2" stroke={INK} strokeWidth={1.6} />
          </g>
        );
      })()}
      {legs.filter((l) => !(spec.quirk === "one-leg" && l.S === 1)).map((l) => {
        const ft = l.S > 0 ? a.feet.R : a.feet.L;
        const pv = { x: l.foot.x + toeFace * 24, y: l.foot.y };
        if (lying) {
          return <ellipse key={"ft" + l.S} cx={l.foot.x} cy={l.foot.y + 6} rx={11} ry={21} fill={shoe} stroke={INK} strokeWidth={4} />;
        }
        if (back || crossed) {
          // পেছন থেকে/আসনে: পায়ের পাতা সামনে-পেছনে লম্বা নয়, গোড়ালি/পাতা মাঝামাঝি
          return (
            <g key={"ft" + l.S}>
              <ellipse cx={l.foot.x + (crossed ? toeFace * 8 : 0)} cy={l.foot.y - 2} rx={crossed ? 20 : 17} ry={10} fill={shoe} stroke={INK} strokeWidth={4} />
              {back && spec.footwear === "sandal" && <path d={`M ${l.foot.x - 12},${l.foot.y - 8} H ${l.foot.x + 12}`} stroke={strap} strokeWidth={5} strokeLinecap="round" />}
            </g>
          );
        }
        return (
          <g key={"ft" + l.S} transform={`rotate(${-ft.pitch * toeFace * 57.3} ${pv.x} ${pv.y})`}>
            <ellipse cx={l.foot.x + toeFace * 12} cy={l.foot.y - 2} rx={22} ry={10} fill={shoe} stroke={INK} strokeWidth={4} />
            {spec.footwear === "sandal" && <path d={`M ${l.foot.x - 6},${l.foot.y - 10} L ${l.foot.x + toeFace * 16},${l.foot.y - 4}`} stroke={strap} strokeWidth={5} strokeLinecap="round" />}
          </g>
        );
      })}
      {spec.quirk === "one-leg" && (() => {
        const sx = shR.x + 10;
        const gx = px + 46 + (a.moving ? Math.sin(a.walk) * 16 : 0);
        return (
          <g strokeLinecap="round">
            <path d={`M ${sx},${shY + 10} L ${gx},-2`} stroke={INK} strokeWidth={13} />
            <path d={`M ${sx},${shY + 10} L ${gx},-2`} stroke="#9a6a3e" strokeWidth={7} />
            <path d={`M ${sx - 16},${shY + 8} h 30`} stroke={INK} strokeWidth={12} />
            <path d={`M ${sx - 16},${shY + 8} h 30`} stroke="#6b4a2a" strokeWidth={6} />
            <path d={`M ${lerp(sx, gx, 0.42) - 10},${lerp(shY + 10, -2, 0.42)} h 22`} stroke={INK} strokeWidth={10} />
            <circle cx={gx} cy={-2} r={5} fill="#2a2220" />
          </g>
        );
      })()}
      {behindNode}
      {garment}
      <g transform={bs}>{torso}</g>
      {back && (
        <g transform={bs}>
          <path d={torsoPath} fill={spec.top} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${px},${shY + 8} V ${hipY - 6}`} stroke={shade(spec.top, -40)} strokeWidth={3} opacity={0.5} />
          <path d={`M ${px - hw * 0.8},${shY + 6} Q ${px},${shY + 26} ${px + hw * 0.8},${shY + 6}`} stroke={shade(spec.top, -36)} strokeWidth={3} fill="none" opacity={0.45} />
          {outfit === "saree" && <path d={`M ${shL.x - 4},${shY + 4} L ${shL.x + 40},${shY + 2} L ${px + hw},${hipY + 20} L ${px + hw - 44},${hipY + 24} Z`} fill={spec.bottom} stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={0.95} />}
          {outfit === "panjabi" && <path d={`M ${px - 14},${shY + 2} q 14,14 28,0`} stroke={INK} strokeWidth={3} fill="none" />}
          {spec.gamchha && <path d={`M ${shL.x - 8},${shY} L ${shL.x + 26},${shY} L ${shL.x + 40},${shY + 92} L ${shL.x + 6},${shY + 96} Z`} fill={spec.accent} stroke={INK} strokeWidth={4} />}
        </g>
      )}
      {back && backpack}
      {spec.bag && (
        <g>
          <path d={`M ${shL.x + 8},${shY + 2} Q ${px - 10},${midY} ${px + hw * 0.7},${hipY - 24}`} stroke={INK} strokeWidth={8} fill="none" />
          <path d={`M ${shL.x + 8},${shY + 2} Q ${px - 10},${midY} ${px + hw * 0.7},${hipY - 24}`} stroke="#7a4a3a" strokeWidth={4.4} fill="none" />
          <path d={`M ${px + hw * 0.7 - 26},${hipY - 30} h 52 l -6,44 h -40 Z`} fill="#a0583e" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M ${px + hw * 0.7 - 24},${hipY - 22} h 48`} stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />
        </g>
      )}
      {/* neck */}
      <rect x={hx - 18} y={shY - 30} width={36} height={40} fill={skin} stroke={INK} strokeWidth={4} />
      {/* head */}
      <g transform={`translate(${hx},${hy}) scale(${d.head}) rotate(${a.tilt},0,100)`}>
        {back && <HairBack a={a} h={headDims(spec, fx.upgrade)} />}
        <Head a={a} f={f} />
        <EmoFx a={a} f={f} />
      </g>
      {/* arms on top so they can reach the face (drinking, wiping, waving) */}
      {arms.filter(({ h }) => !hiddenH[h]).map(({ h, sh, r }) => (
        <Limb key={h} a={sh} j={r.joint} e={r.end} w={19 * Math.min(1.2, d.w)} c1={upperColor} c2={foreColor} />
      ))}
      {heldProps.map((x, i) => ({ x, i })).filter(({ x, i }) => !x.hidden && !(a.work?.kind === "wash" && a.holds[i]?.kind === "plate")).map(({ x }) => x.node)}
      {carryNode}
      {spec.quirk === "blind" && !a.holds.length && (() => {
        const h0 = handsOut.R;
        const sweep = Math.sin(a.moving ? a.walk : f / 30) * (a.moving ? 26 : 10);
        const gx = h0.x + a.face * 78 + sweep;
        return (
          <g strokeLinecap="round">
            <path d={`M ${h0.x},${h0.y} L ${gx},0`} stroke={INK} strokeWidth={9} />
            <path d={`M ${h0.x},${h0.y} L ${gx},0`} stroke="#fafafa" strokeWidth={4.6} />
            {[0.3, 0.5, 0.7, 0.9].map((k) => <circle key={k} cx={lerp(h0.x, gx, k)} cy={lerp(h0.y, 0, k)} r={2.6} fill="#d9503f" />)}
          </g>
        );
      })()}
      {biteNode}
      {arms.filter(({ h }) => !hiddenH[h]).map(({ h, r }) => (
        <circle key={"h" + h} cx={r.end.x} cy={r.end.y + 2} r={13.5} fill={skin} stroke={INK} strokeWidth={4} />
      ))}
      </g>
    </g>
  );
};

export { TORSO };
