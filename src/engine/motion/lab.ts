import type { Action, SceneId, Story } from "../types";
import { STORY_BY_KEY } from "../stories";
import { CLIPS, CLIP_LIST } from "./kit";
import "./index";
import { CLIP_SITE } from "./sites";

// ══════════ ল্যাব-স্টোরি বিল্ডার: যেকোনো ক্লিপ বা ক্লিপের তালিকা (শো-রিল) দেখাতে ══════════
interface Stage { scene: SceneId; a: string; b: string }
const STAGES: Record<string, Stage> = {
  pitch: { scene: "playground", a: "pitch-L", b: "pitch-R" },
  yard: { scene: "courtyard", a: "yard-center", b: "yard-right" },
  ghat: { scene: "ghat", a: "ghat-A", b: "ghat-B" },
  room: { scene: "bedroom", a: "mid", b: "mirror" },
  flat: { scene: "flat", a: "mid", b: "by-tv" },
  street: { scene: "street", a: "near-L", b: "near-R" },
  tea: { scene: "tea-stall", a: "street", b: "front-counter" },
};
export const PERFORMERS: [string, string][] = [
  ["teenBoy", "কিশোর"], ["farmer", "কৃষক"], ["dhakaGirl", "ঢাকার মেয়ে"], ["sareeLady", "শাড়ি-পরা নারী"], ["grandpa", "দাদু"], ["boyChild", "ছোট ছেলে"], ["genZBoy", "জেন-জি ছেলে"], ["mother", "মা"],
];
// v15: কিছু ক্লিপের নিজস্ব "সঠিক জায়গা" — সাঁতার = নদীর জলে, দাঁড় = নৌকার ওপর (পাড়ে দাঁড়িয়ে নয়)
const SPOT_OVERRIDE: Record<string, Stage> = {
  swim_freestyle: { scene: "ghat", a: "river-swim", b: "river-swim-2" }, swim_breaststroke: { scene: "ghat", a: "river-swim", b: "river-swim-2" },
  swim_backstroke: { scene: "ghat", a: "river-swim", b: "river-swim-2" }, swim_butterfly: { scene: "ghat", a: "river-swim", b: "river-swim-2" },
  row_boat: { scene: "ghat", a: "boat-stand", b: "boat-stand" }, nouka_baich_cheer: { scene: "ghat", a: "boat-stand", b: "boat-stand" },
  cast_net_jal: { scene: "ghat", a: "ghat-B", b: "ghat-A" }, fishing_cast_reel: { scene: "ghat", a: "ghat-B", b: "ghat-A" }, fishing_wait_float: { scene: "ghat", a: "ghat-B", b: "ghat-A" }, wash_clothes: { scene: "ghat", a: "ghat-B", b: "ghat-A" },
  stir_pot: { scene: "courtyard", a: "yard-center", b: "yard-right" },
};
export const stageOf = (clipId: string): Stage => (CLIP_SITE[clipId] ? { scene: "courtyard", a: "yard-center", b: "yard-right" } : undefined) ?? SPOT_OVERRIDE[clipId] ?? STAGES[CLIPS[clipId]?.at ?? "pitch"] ?? STAGES.pitch;

const wait = (frames: number): Action => ({ t: "wait", frames });
function clipBeats(id: string, who: string, st: Stage): Action[] {
  const d = CLIPS[id];
  const act: Action = { t: "act", who, kind: id, dur: d.dur };
  if (d.walk) return [{ t: "par", actions: [{ t: "walk", who, to: st.b }, act] }, wait(10)];
  return [act, wait(8)];
}

export function labKey(id: string, performer: string): string {
  const key = `v14-clip-${id}-${performer}`;
  if (STORY_BY_KEY[key]) return key;
  const st = stageOf(id);
  const d = CLIPS[id];
  const s: Story = {
    key, title: d.bn, en: d.en, scene: st.scene, logline: `মোশন-ল্যাব: ${d.bn}`,
    roles: [{ id: "a", pool: [performer], spot: st.a }],
    beats: [wait(14), ...clipBeats(id, "a", st)],
  };
  (s as Story & { fauna?: string }).fauna = "none"; // ল্যাবে অকারণ প্রাণী নয় (FAUNA-RULE)
  STORY_BY_KEY[key] = s;
  return key;
}

/** শো-রিল: একটি মঞ্চে একজন অভিনেতা একের-পর-এক ক্লিপ করে যায় */
export function reelKey(ids: string[], performer: string, scene: keyof typeof STAGES = "pitch", name = "reel"): string {
  const key = `v14-${name}-${performer}-${scene}-${ids.length}-${ids[0]}-${ids[ids.length - 1]}`;
  if (STORY_BY_KEY[key]) return key;
  const st = STAGES[scene];
  const beats: Action[] = [wait(16)];
  let at = "a";
  ids.forEach((id) => {
    const d = CLIPS[id];
    if (d.walk) {
      const to = at === "a" ? st.b : st.a;
      beats.push({ t: "par", actions: [{ t: "walk", who: "p", to }, { t: "act", who: "p", kind: id, dur: Math.min(d.dur, 80) }] });
      at = at === "a" ? "b" : "a";
    } else beats.push({ t: "act", who: "p", kind: id, dur: d.dur });
    beats.push(wait(4));
  });
  const s: Story = { key, title: "শো-রিল", en: "Showreel", scene: st.scene, logline: "মোশন-লাইব্রেরির শো-রিল", roles: [{ id: "p", pool: [performer], spot: st.a }], beats };
  (s as Story & { fauna?: string }).fauna = "none";
  STORY_BY_KEY[key] = s;
  return key;
}

/** ক্লিপ-তালিকায় কোন ক্লিপ কোথায় শুরু (শো-রিলের ক্যাপশনের জন্য) */
export function reelCaptions(tl: { extras: { acts: { kind: string; f0: number; f1: number }[] } }) {
  return tl.extras.acts.filter((a) => CLIPS[a.kind]).map((a) => ({ id: a.kind, f0: a.f0, f1: a.f1 }));
}
export { CLIP_LIST };
