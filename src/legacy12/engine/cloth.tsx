import React from "react";
import { shade } from "./math";

export type ClothKind = "plain" | "check" | "stripe" | "dot" | "floral" | "weave";

/** জামা-কাপড়ের টেক্সচার: একই পাথের ওপর হালকা প্যাটার্ন (বুনন/চেক/ডোরা/বুটি/ফুল) বসে, তাই কাপড়ের বাইরে কিছু বেরোয় না */
export const ClothOverlay: React.FC<{ id: string; d: string; base: string; kind: ClothKind; strength?: number }> = ({ id, d, base, kind, strength = 1 }) => {
  if (kind === "plain") return null;
  const dk = shade(base, -52);
  const lt = shade(base, 58);
  const pid = `cl-${id}-${kind}`;
  let pat: React.ReactNode;
  let size = 8;
  switch (kind) {
    case "check":
      size = 22;
      pat = (
        <g>
          <path d="M 0,0 H 22 M 0,11 H 22" stroke={dk} strokeWidth={2.4} opacity={0.38} />
          <path d="M 0,0 V 22 M 11,0 V 22" stroke={lt} strokeWidth={2} opacity={0.4} />
        </g>
      );
      break;
    case "stripe":
      size = 14;
      pat = <path d="M 3,0 V 14" stroke={lt} strokeWidth={3.4} opacity={0.5} />;
      break;
    case "dot":
      size = 20;
      pat = (
        <g fill={lt} opacity={0.55}>
          <circle cx={5} cy={5} r={2.8} />
          <circle cx={15} cy={15} r={2.8} />
        </g>
      );
      break;
    case "floral":
      size = 36;
      pat = (
        <g opacity={0.5}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={0} cy={-5} rx={2.6} ry={4.6} fill={lt} transform={`translate(10,10) rotate(${a})`} />
          ))}
          <circle cx={10} cy={10} r={2} fill={dk} />
          <path d="M 28,24 q 4,-6 8,0 q -4,6 -8,0 Z" fill={dk} opacity={0.6} />
        </g>
      );
      break;
    default:
      size = 6;
      pat = (
        <g>
          <path d="M 0,3 H 6" stroke={dk} strokeWidth={1} opacity={0.28} />
          <path d="M 3,0 V 6" stroke={lt} strokeWidth={1} opacity={0.22} />
        </g>
      );
  }
  return (
    <g opacity={strength}>
      <defs>
        <pattern id={pid} width={size} height={size} patternUnits="userSpaceOnUse">
          {pat}
        </pattern>
      </defs>
      <path d={d} fill={`url(#${pid})`} />
    </g>
  );
};

/** কাপড়ের ভাঁজ-রেখা (হালকা) */
export const Folds: React.FC<{ d: string; opacity?: number }> = ({ d, opacity = 0.22 }) => <path d={d} stroke="#000" strokeOpacity={opacity} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
