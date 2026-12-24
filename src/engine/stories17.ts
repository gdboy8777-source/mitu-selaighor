import type { Action, Story } from "./types";
import { STORY_BY_KEY } from "./stories";

// ═════════════════════════════════════════════════════════════════════════════════
//  v17 · "গ্রামের সকাল" — WORK-SITES ডেমো: প্রতিটি কাজের জন্য স্থির স্টেশন আগে থেকেই আছে;
//  চরিত্র আগে সেখানে হেঁটে যায়, থামে, তারপর কাজ করে। (হাওয়ায় রান্না/দুধ-দোয়ানো/জল-দেওয়া নয়)
// ═════════════════════════════════════════════════════════════════════════════════
const say = (who: string, to: string, text: string): Action => ({ t: "say", who, to, text });
const wait = (frames: number): Action => ({ t: "wait", frames });
const act = (who: string, kind: string, dur: number): Action => ({ t: "act", who, kind: kind as never, dur });

export const v17Morning: Story = {
  key: "v17-village-morning",
  title: "গ্রামের সকাল (v17 কাজের-স্টেশন ডেমো)",
  en: "Village morning — work-sites demo",
  scene: "courtyard",
  logline: "মা চুলায় রান্না করছে, ছেলে তুলসীগাছে জল দিচ্ছে — সব কাজ নিজ নিজ জায়গায়, বস্তুসহ।",
  roles: [
    { id: "ma", pool: ["sareeLady"], spot: "door-step" },
    { id: "chele", pool: ["teenBoy"], spot: "yard-right" },
  ],
  beats: [
    wait(20),
    say("ma", "chele", "বাবু, তুলসীগাছে একটু জল দিয়ে আসো তো।"),
    { t: "par", actions: [act("chele", "water_plant", 110), act("ma", "chop_veg", 110)] },
    say("chele", "ma", "দিয়েছি মা। আজ কী রান্না হচ্ছে?"),
    act("ma", "stir_pot", 120),
    say("ma", "chele", "ডাল আর ভাত। রুটিটাও সেঁকে নিই।"),
    act("ma", "cook_roti", 110),
    wait(30),
  ],
} as Story;
(v17Morning as Story & { fauna?: string }).fauna = "none";
STORY_BY_KEY[v17Morning.key] = v17Morning;
export const V17_STORIES: Story[] = [v17Morning];
