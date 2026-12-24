import React from "react";
import type { ActorFrame } from "./perform";
import { INK } from "./furniture";
import { shade } from "./math";

const SW = 5;

/** মাথার অবয়বের (সুপার-এলিপ্স) ওপর বিন্দু — চুল সবসময় মাথার ঠিক বাইরের রেখা ধরে আঁকা হয়, তাই টাক-ফাঁক থাকে না */
const arc = (rx: number, ry: number, n: number, a0: number, a1: number, steps = 28): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = a0 + ((a1 - a0) * i) / steps;
    const c = Math.cos(t);
    const s = Math.sin(t);
    out.push([Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * rx, Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * ry]);
  }
  return out;
};
const pl = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L ");

export interface HairDims {
  rx: number;
  ry: number;
  n: number;
}

type HairKind = "cap" | "fringe" | "side-part" | "wavy";

/** চুলের মূল ছাউনি: বাইরের কিনারা = মাথার কিনারা + পুরুত্ব; ভেতরের কিনারা = হেয়ারলাইন */
export function capPath(h: HairDims, kind: HairKind, lift = 0, drop = 0): { d: string; end: [number, number]; endL: [number, number] } {
  const { rx, ry, n } = h;
  const pad = 8 + lift;
  const outer = arc(rx + pad, ry + pad + 1, n, Math.PI + 0.02, Math.PI * 2 - 0.02, 30);
  const [xr, yr] = outer[outer.length - 1];
  const [xl, yl] = outer[0];
  const hl = ry * (kind === "fringe" ? 0.56 : kind === "wavy" ? 0.7 : 0.74) - drop;
  let inner: string;
  if (kind === "fringe") {
    inner = `L ${xr - 3},${yr + 6} C ${rx * 0.95},${-ry * 0.3} ${rx * 0.8},${-hl + 2} ${rx * 0.55},${-hl + 6} Q ${rx * 0.32},${-hl + 28} ${rx * 0.06},${-hl + 6} Q ${-rx * 0.2},${-hl + 30} ${-rx * 0.42},${-hl + 8} Q ${-rx * 0.62},${-hl - 4} ${-rx * 0.82},${-ry * 0.32} C ${-rx * 0.95},${-ry * 0.2} ${xl + 4},${yl + 4} ${xl + 3},${yl + 6}`;
  } else if (kind === "side-part") {
    inner = `L ${xr - 3},${yr + 6} C ${rx * 0.96},${-ry * 0.42} ${rx * 0.62},${-hl - 2} ${rx * 0.12},${-hl - 2} C ${-rx * 0.05},${-hl + 18} ${-rx * 0.5},${-hl + 20} ${-rx * 0.8},${-ry * 0.42} C ${-rx * 0.94},${-ry * 0.3} ${xl + 4},${yl + 6} ${xl + 3},${yl + 6}`;
  } else if (kind === "wavy") {
    inner = `L ${xr - 3},${yr + 6} C ${rx * 0.98},${-ry * 0.46} ${rx * 0.7},${-hl} ${rx * 0.3},${-hl - 4} Q ${rx * 0.05},${-hl + 14} ${-rx * 0.1},${-hl - 2} C ${-rx * 0.5},${-hl + 6} ${-rx * 0.92},${-ry * 0.4} ${xl + 3},${yl + 6}`;
  } else {
    inner = `L ${xr - 3},${yr + 6} C ${rx * 0.95},${-ry * 0.46} ${rx * 0.55},${-hl} 0,${-hl} C ${-rx * 0.55},${-hl} ${-rx * 0.95},${-ry * 0.46} ${xl + 3},${yl + 6}`;
  }
  return { d: `M ${pl(outer)} ${inner} Z`, end: [xr, yr], endL: [xl, yl] };
}

const Strands: React.FC<{ h: HairDims; color: string; clip: string; count?: number }> = ({ h, color, clip, count = 9 }) => {
  const dark = shade(color, -34);
  const light = shade(color, 46);
  return (
    <g clipPath={`url(#${clip})`}>
      <ellipse cx={-h.rx * 0.25} cy={-h.ry * 0.82} rx={h.rx * 0.5} ry={h.ry * 0.14} fill={light} opacity={0.35} transform="rotate(-12)" />
      {Array.from({ length: count }).map((_, i) => {
        const k = (i / (count - 1)) * 2 - 1;
        return <path key={i} d={`M ${k * h.rx * 0.15},${-h.ry * 1.06} Q ${k * h.rx * 0.65},${-h.ry * 0.8} ${k * h.rx * 1.02},${-h.ry * 0.12}`} stroke={dark} strokeWidth={2.2} strokeOpacity={0.4} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

export const HairBack: React.FC<{ a: ActorFrame; h: HairDims }> = ({ a, h }) => {
  const { spec } = a;
  const c = spec.hairColor;
  const sd = a.turn > 0.2 ? 1 : a.turn < -0.2 ? -1 : a.face;
  switch (spec.hair) {
    case "bun":
      return (
        <g>
          <circle cx={-sd * 4} cy={-h.ry - 12} r={36} fill={c} stroke={INK} strokeWidth={SW} />
          <path d={`M ${-sd * 4 - 22},${-h.ry - 20} q 22,-14 44,0 M ${-sd * 4 - 24},${-h.ry - 8} q 24,-14 48,0`} stroke={shade(c, -40)} strokeOpacity={0.5} strokeWidth={2.6} fill="none" />
        </g>
      );
    case "long":
      return (
        <g>
          <path d={`M ${-h.rx - 12},-20 Q ${-h.rx - 28},100 ${-h.rx + 6},190 Q 0,208 ${h.rx - 6},190 Q ${h.rx + 28},100 ${h.rx + 12},-20 Z`} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${-h.rx * 0.6},40 q -6,60 -2,140 M ${h.rx * 0.6},40 q 6,60 2,140 M 0,60 q 0,60 0,126`} stroke={shade(c, -36)} strokeOpacity={0.5} strokeWidth={3} fill="none" />
        </g>
      );
    case "bob":
      return (
        <g>
          <path d={`M ${-h.rx - 14},-24 Q ${-h.rx - 24},60 ${-h.rx + 8},96 Q 0,110 ${h.rx - 8},96 Q ${h.rx + 24},60 ${h.rx + 14},-24 Z`} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        </g>
      );
    case "ponytail":
      return (
        <g>
          <path d={`M ${-sd * (h.rx - 10)},-64 C ${-sd * (h.rx + 60)},-70 ${-sd * (h.rx + 70)},20 ${-sd * (h.rx + 36)},${96 + Math.sin(a.walk) * 6} C ${-sd * (h.rx + 20)},${112} ${-sd * (h.rx - 4)},70 ${-sd * (h.rx - 14)},-20 Z`} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <circle cx={-sd * (h.rx - 6)} cy={-62} r={9} fill={spec.ribbon ?? "#d9503f"} stroke={INK} strokeWidth={3} />
        </g>
      );
    case "braid":
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              {[0, 1, 2, 3, 4].map((i) => (
                <ellipse key={i} cx={s * (h.rx - 2 + i * 3)} cy={30 + i * 32} rx={17} ry={20} fill={c} stroke={INK} strokeWidth={4} />
              ))}
              <path d={`M ${s * (h.rx + 2)},166 l ${s * 4},34`} stroke={spec.ribbon ?? "#d9503f"} strokeWidth={9} strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    case "twin":
      return (
        <g>
          {[-1, 1].map((s) => (
            <g key={s}>
              <circle cx={s * (h.rx + 12)} cy={-44} r={32} fill={c} stroke={INK} strokeWidth={SW} />
              <circle cx={s * (h.rx + 2)} cy={-66} r={12} fill={spec.ribbon ?? "#d9503f"} stroke={INK} strokeWidth={3} />
            </g>
          ))}
        </g>
      );
    case "hijab":
    case "ghomta": {
      const cloth = spec.hair === "ghomta" ? spec.bottom : spec.hairColor;
      return <path d="M -120,-10 Q -130,-150 0,-150 Q 130,-150 120,-10 Q 128,70 112,150 L -112,150 Q -128,70 -120,-10 Z" fill={cloth} stroke={INK} strokeWidth={SW} />;
    }
    default:
      return null;
  }
};

export const HairFront: React.FC<{ a: ActorFrame; h: HairDims }> = ({ a, h }) => {
  const { spec } = a;
  const c = spec.hairColor;
  const clip = `hc-${a.id}`;
  const capOf = (kind: HairKind, lift = 0, drop = 0) => capPath(h, kind, lift, drop);
  const Cap: React.FC<{ kind: HairKind; lift?: number; drop?: number; extra?: React.ReactNode }> = ({ kind, lift, drop, extra }) => {
    const p = capOf(kind, lift, spec.gender === "f" ? drop ?? h.ry * 0.12 : drop);
    return (
      <g>
        <clipPath id={clip}>
          <path d={p.d} />
        </clipPath>
        <path d={p.d} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <Strands h={h} color={c} clip={clip} />
        {extra}
        <path d={p.d} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      </g>
    );
  };
  switch (spec.hair) {
    case "short":
      return <Cap kind={spec.age === "child" ? "fringe" : "side-part"} />;
    case "long":
      return (
        <g>
          <Cap kind="side-part" lift={2} />
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * (h.rx + 6)},-24 C ${s * (h.rx + 14)},20 ${s * (h.rx + 6)},70 ${s * (h.rx - 12)},96 C ${s * (h.rx - 16)},50 ${s * (h.rx - 12)},10 ${s * (h.rx - 6)},-26 Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          ))}
        </g>
      );
    case "bun":
    case "ponytail":
      return <Cap kind="side-part" />;
    case "bob":
      return <Cap kind="fringe" lift={2} />;
    case "braid":
      return <Cap kind="side-part" extra={<path d={`M 0,${-h.ry * 0.74} L 0,${-h.ry - 8}`} stroke={INK} strokeWidth={3} />} />;
    case "twin":
    case "crop":
      return <Cap kind="fringe" />;
    case "curly": {
      const outer = arc(h.rx + 8, h.ry + 9, h.n, Math.PI + 0.05, Math.PI * 2 - 0.05, 12);
      return (
        <g>
          {outer.map(([x, y], i) => (
            <circle key={i} cx={x * 1.02} cy={y * 1.02} r={17 + (i % 2) * 3} fill={c} stroke={INK} strokeWidth={4} />
          ))}
          <Cap kind="wavy" lift={4} />
        </g>
      );
    }
    case "thin": {
      // বয়স্কদের পাতলা পাকা চুল: দুই পাশ ও পেছনে ঘন, মাথার তালুতে সামান্য আঁচড়ানো আঁশ — ইচ্ছাকৃত, তবে আউটলাইনের ভেতরে
      const L = arc(h.rx + 6, h.ry + 7, h.n, Math.PI + 0.02, Math.PI + 0.9, 8);
      const R = arc(h.rx + 6, h.ry + 7, h.n, Math.PI * 2 - 0.9, Math.PI * 2 - 0.02, 8);
      const side = (P: [number, number][], s: 1 | -1) => `M ${pl(P)} L ${s * (h.rx - 8)},${-h.ry * 0.42} Q ${s * (h.rx - 4)},-6 ${s * (h.rx - 2)},-6 Z`;
      return (
        <g>
          <path d={side(L, -1)} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d={side(R, 1)} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${-h.rx * 0.62},${-h.ry * 0.62} Q 0,${-h.ry * 1.02} ${h.rx * 0.62},${-h.ry * 0.62} M ${-h.rx * 0.5},${-h.ry * 0.78} Q 0,${-h.ry * 1.06} ${h.rx * 0.5},${-h.ry * 0.78}`} stroke={c} strokeWidth={3.4} fill="none" strokeLinecap="round" opacity={0.9} />
        </g>
      );
    }
    case "bald":
      return (
        <g>
          <path d="M -104,-10 q -10,-26 6,-42 q 8,18 4,44 Z M 104,-10 q 10,-26 -6,-42 q -8,18 -4,44 Z" fill={c} stroke={INK} strokeWidth={3.5} />
          <ellipse cx={-h.rx * 0.3} cy={-h.ry * 0.8} rx={h.rx * 0.22} ry={h.ry * 0.1} fill="#fff" opacity={0.22} transform="rotate(-18)" />
        </g>
      );
    case "tupi":
      return (
        <g transform={`scale(${h.rx / 100},${h.ry / 106})`}>
          <path d="M -104,-40 C -110,-100 -60,-122 0,-122 C 60,-122 110,-100 104,-40 C 70,-62 -70,-62 -104,-40 Z" fill="#f6f1e4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <g stroke={INK} strokeOpacity={0.4} strokeWidth={2.5} fill="none">
            {[-60, -30, 0, 30, 60].map((x) => (
              <path key={x} d={`M ${x},-114 q ${x * 0.12},16 ${x * 0.24},40`} />
            ))}
            <path d="M -98,-62 Q 0,-82 98,-62" />
          </g>
          <path d="M -101,-32 q 2,-8 8,-13 M 101,-32 q -2,-8 -8,-13" stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case "gamchha-head":
      return (
        <g>
          <Cap kind="cap" />
          <path d={`M ${-h.rx - 6},-68 Q 0,-104 ${h.rx + 6},-68 L ${h.rx + 4},-42 Q 0,-74 ${-h.rx - 4},-42 Z`} fill={spec.accent} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -86,-69 l 6,24 M -48,-79 l 5,26 M -10,-83 l 3,26 M 30,-81 l 3,26 M 68,-74 l 4,26" stroke="#fff3df" strokeWidth={3} opacity={0.7} />
          <path d="M 96,-54 l 26,12 l -6,16 Z" fill={spec.accent} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      );
    case "hijab":
    case "ghomta": {
      const cloth = spec.hair === "ghomta" ? spec.bottom : spec.hairColor;
      return (
        <g>
          <path fillRule="evenodd" d="M -124,0 A 124,132 0 1 1 124,0 A 124,132 0 1 1 -124,0 Z M -78,8 A 80,92 0 1 0 78,8 A 80,92 0 1 0 -78,8 Z" fill={cloth} stroke={INK} strokeWidth={SW} />
          <path d="M -80,-60 Q 0,-96 80,-60" stroke={shade(cloth.startsWith("#") ? cloth : "#888888", -40)} strokeWidth={3} fill="none" opacity={0.7} />
          <path d="M -100,-30 q 6,60 4,110 M 100,-30 q -6,60 -4,110 M -60,-90 q -20,50 -30,100 M 60,-90 q 20,50 30,100" stroke={shade(cloth.startsWith("#") ? cloth : "#888888", -34)} strokeWidth={2.4} fill="none" opacity={0.45} />
        </g>
      );
    }
    default:
      return null;
  }
};
