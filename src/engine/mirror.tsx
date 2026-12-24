import React from "react";
import type { Mirror } from "./types";
import type { Timeline } from "./timeline";
import { FrameData, headWorld } from "./perform";
import { CharacterView } from "./CharacterView";

// ───────── v8: আয়নার প্রতিবিম্ব – সামনে-ফেরা মানুষের পেছন দেখা যায়, পেছন-ফেরা (আয়নার দিকে মুখ) মানুষের সামনের মুখ ─────────
export const MirrorReflection: React.FC<{ m: Mirror; mi: number; fd: FrameData; tl: Timeline; f: number }> = ({ m, mi, fd, tl, f }) => {
  const K = 0.5;
  const cx = m.x + m.w / 2;
  const who = fd.actors.filter((a) => a.visible && a.lie < 0.3 && a.y > m.wallY + 30 && a.y < m.wallY + 380 && Math.abs(a.x - cx) * K < m.w / 2 + 26);
  if (!who.length) return null;
  const id = `mclip-${mi}`;
  return (
    <g>
      <defs>
        <clipPath id={id}><rect x={m.x} y={m.y} width={m.w} height={m.h} rx={m.arch ? m.w / 2 : 6} /></clipPath>
        <linearGradient id={id + "g"} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity="0.38" /><stop offset="0.3" stopColor="#ffffff" stopOpacity="0" /><stop offset="1" stopColor="#274a63" stopOpacity="0.18" /></linearGradient>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="#b9d0da" opacity={0.92} />
        {who.map((a) => {
          const hy = headWorld(tl, a.id, f).y;
          const rx = cx + (a.x - cx) * K;
          const ry = m.y + m.h * 0.34;
          const ra = { ...a, view: a.view === "back" ? ("front" as const) : ("back" as const) };
          return (
            <g key={a.id} transform={`translate(${rx},${ry}) scale(${K}) translate(${-a.x},${-hy})`} opacity={0.88}>
              <CharacterView a={ra} f={f} />
            </g>
          );
        })}
        <rect x={m.x} y={m.y} width={m.w} height={m.h} fill={`url(#${id}g)`} />
        <path d={`M ${m.x + m.w * 0.18},${m.y + m.h * 0.08} l ${m.w * 0.2},0 l -${m.w * 0.22},${m.h * 0.5} l -${m.w * 0.1},0 Z`} fill="#fff" opacity={0.18} />
      </g>
    </g>
  );
};

