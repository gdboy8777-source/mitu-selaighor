// ════════════════════════════════════════════════════════════════════════════════════════
//  v15 · DYNAMIC SCENE STATE — দৃশ্যের "স্থির" বস্তুগুলো (নলকূপ, বালতি) যেন সত্যিই চরিত্রের কাজে সাড়া দেয়।
//  এই ফাইলে কোনো engine-import নেই (সাইকেল এড়াতে) — scenes এখান থেকে পড়ে, `dynUpdate.ts` প্রতি ফ্রেমে লেখে।
// ════════════════════════════════════════════════════════════════════════════════════════
export const TUBEWELL = { x: 900, y: 830, s: 0.9, pivot: { x: 900, y: 830 - 150 * 0.9 }, spout: { x: 900 + 60 * 0.9, y: 830 - 126 * 0.9 } };
/** নলকূপের ঠিক নিচের বালতি (আগে গোসলের বালতি আলাদা জায়গায় ছিল — পানি "শূন্য থেকে" আসত) */
export const BATH_BUCKET = {
  x: 900 + 78 * 0.9, y: 830, s: 0.9,
  /** পানির উচ্চতা (০..১) → বিশ্ব y */
  waterY: (lv: number) => 830 - (54 - (1 - Math.max(0, Math.min(1, lv))) * 30) * 0.9,
};
export const DYN = {
  pump: { ang: null as number | null, flow: 0, on: false },
  bucket: { level: 0.3, mug: true, pouring: false },
};
export const resetDyn = () => { DYN.pump = { ang: null, flow: 0, on: false }; DYN.bucket = { level: 0.3, mug: true, pouring: false }; };
