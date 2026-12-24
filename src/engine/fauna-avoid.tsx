import React from "react";
import type { Layer } from "./types";
import type { Timeline } from "./timeline";
import { geo } from "./perform";
import { focusIds } from "./portrait";

// ════════════════════════════════════════════════════════════════════════════════════════
//  v15 · BIG-FAUNA AVOIDANCE — গরু/বাছুর/ছাগল (বড় প্রাণী) যেন চরিত্রের মুখ বা গুরুত্বপূর্ণ অ্যাকশন না ঢাকে।
//  মুরগি/হাঁস/পাখি ছোট — থাকতে পারে। নিয়ম: ফোকাস-চরিত্রের (বক্তা/অভিনেতা) সামনে ২৪০px-এর মধ্যে বড় প্রাণী এলে
//  সে ধীরে (চরিত্রের x থেকে দূরে) সরে যায়; চরিত্র সরলে আবার নিজের জায়গায় ফেরে — সবই (timeline, frame)-এর খাঁটি ফাংশন।
// ════════════════════════════════════════════════════════════════════════════════════════
export const BIG_FAUNA = /^(cow|calf|goat|street-cow|cow-ghat|buffalo|sheep|ox)/;
const anchorX = (n: React.ReactNode): number | null => {
  if (!React.isValidElement(n)) return null;
  const p = n.props as { x?: unknown; children?: React.ReactNode };
  if (typeof p.x === "number") return p.x;
  const ch = React.Children.toArray(p.children);
  for (const c of ch) { const v = anchorX(c); if (v !== null) return v; }
  return null;
};
const sm = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
export function avoidBigFauna(tl: Timeline, f: number, layers: Layer[]): Layer[] {
  const ids = focusIds(tl, f).slice(0, 3);
  if (!ids.length) return layers;
  return layers.map((l) => {
    if (!BIG_FAUNA.test(l.key)) return l;
    const ax = anchorX(l.node);
    if (ax === null) return l;
    let dx = 0;
    for (const id of ids) {
      const g = geo(tl, id, f);
      if (l.y < g.y - 40) continue; // প্রাণী আরও পেছনে — মুখ আড়াল করে না
      const d = ax - g.x;
      const R = 300;
      if (Math.abs(d) < R) dx = Math.abs(dx) > 0 ? dx : (d >= 0 ? 1 : -1) * (R - Math.abs(d)) * sm((R - Math.abs(d)) / 90);
    }
    if (!dx) return l;
    return { ...l, node: <g transform={`translate(${dx.toFixed(1)},0)`}>{l.node}</g> };
  });
}
