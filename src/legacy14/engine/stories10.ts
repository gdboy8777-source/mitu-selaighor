import type { Action, Emotion, GestureName, Story } from "./types";

type Extra = { emo?: Emotion; g?: GestureName };
const say = (who: string, to: string | string[], text: string, x: Extra = {}): Action => ({ t: "say", who, to, text, ...x });
const nar = (text: string, dur?: number): Action => ({ t: "narrate", text, dur });
const wait = (frames: number): Action => ({ t: "wait", frames });

// ───────── v10 · অ্যাকশন: দৌড়, ঘুষি, থাপ্পড়, লাথি, গাট্টা, লাঠির বাড়ি – প্রতিটিতে ভিক্টিমের স্বাভাবিক প্রতিক্রিয়া ─────────
export const actionStory: Story = {
  key: "v10-action",
  title: "মাঠের ঝগড়া (অ্যাকশন)",
  en: "Field fight: run, punch, slap, kick, head-bop, bamboo stick",
  scene: "playground",
  logline: "ফাউল নিয়ে তর্ক থেকে হাতাহাতি — দৌড়, ঘুষি, থাপ্পড়, লাথি; শেষে দাদুর বাঁশের লাঠি আর মাথায় গাট্টা। প্রতিটি আঘাতে ইমপ্যাক্ট, ঝাঁকুনি ও স্বাভাবিক পতন।",
  roles: [
    { id: "a", pool: ["teenBoy", "genZBoy"], spot: "pitch-L" },
    { id: "b", pool: ["genZBoy", "teenBoy"], spot: "pitch-R" },
    { id: "grandpa", pool: ["grandpa", "greyUncle"], spot: "bench-A" },
  ],
  beats: [
    nar("বিকেলের মাঠ। ফাউল নিয়ে তর্ক এবার গরম হতে শুরু করল।"),
    say("a", "b", "তুই ইচ্ছে করে ফাউল করেছিস!", { emo: "angry", g: "point" }),
    say("b", "a", "মিথ্যে বলিস না! বলটা আগে আমি ছুঁয়েছি!", { emo: "angry", g: "fist-shake" }),
    { t: "walk", who: "a", to: { near: "b", gap: 135 }, run: true },
    { t: "act", who: "a", kind: "punch", to: "b" },
    say("b", "a", "উফ্‌! ঘুষি মারলি আমাকে?!", { emo: "pain" }),
    { t: "act", who: "b", kind: "slap", to: "a" },
    say("a", "b", "থাপ্পড় মারলি? দাঁড়া!", { emo: "angry" }),
    { t: "act", who: "a", kind: "kick", to: "b" },
    wait(26),
    say("b", "a", "আহ্‌... পড়ে গেলাম...", { emo: "pain" }),
    nar("হইচই শুনে বেঞ্চ থেকে দাদু বাঁশের লাঠি হাতে উঠে এলেন।"),
    { t: "stand", who: "grandpa" },
    { t: "walk", who: "grandpa", to: { near: "a", gap: 190 }, run: true },
    say("grandpa", ["a", "b"], "কী হচ্ছে এখানে? খেলার মাঠে মারামারি!", { emo: "angry", g: "point" }),
    { t: "act", who: "grandpa", kind: "clubhit", to: "a" },
    say("a", "grandpa", "আউচ! দাদু, আর করব না!", { emo: "pain", g: "pray" }),
    { t: "walk", who: "b", to: { near: "grandpa", gap: 120 } },
    { t: "act", who: "grandpa", kind: "headhit", to: "b" },
    say("b", "grandpa", "সরি দাদু... আর কক্ষনো না!", { emo: "embarrassed", g: "pray" }),
    say("grandpa", ["a", "b"], "যাও, হাত মেলাও। খেলা মাঠে — হাতাহাতি নয়!", { emo: "relieved", g: "open" }),
    nar("দুজনে হাত মেলাল — আর দাদু লাঠি কাঁধে আবার বেঞ্চের দিকে।"),
  ],
};

// ───────── v10 · সাল-মোশন-গ্রাফিক্স ─────────
export const memoryStory: Story = {
  key: "v10-memory",
  title: "দাদুর স্মৃতি (সাল-গ্রাফিক্স)",
  en: "Grandpa's memory: year title cards",
  scene: "courtyard",
  logline: "দাদুর মুখে বন্যার স্মৃতি — \"উনিশশো আটানব্বই সাল\" আর \"দুই হাজার চার সাল\" এলেই সিনেমাটিক টাইটেল-কার্ড।",
  roles: [
    { id: "grandpa", pool: ["grandpa", "greyUncle"], spot: "yard-center" },
    { id: "kid", pool: ["boyChild", "girlChild"], spot: "yard-right" },
  ],
  beats: [
    nar("উনিশশো আটানব্বই সাল। সেই বছরের কথা আজও দাদুর স্পষ্ট মনে আছে।"),
    say("kid", "grandpa", "দাদু, সবাই বলে সেই বড় বন্যার কথা। তুমি দেখেছিলে?", { emo: "surprised" }),
    say("grandpa", "kid", "দেখেছি বইকি! উনিশশো আটানব্বই সালে উঠান ডুবে হাঁটুজল হয়েছিল।", { emo: "sad", g: "open" }),
    say("kid", "grandpa", "তখন তুমি কী করলে?", { emo: "surprised" }),
    say("grandpa", "kid", "নৌকা বেঁধে সবাইকে ঘাটে পৌঁছে দিলাম। কেউ একা পড়েনি।", { emo: "relieved", g: "talk" }),
    wait(24),
    nar("দুই হাজার চার সালে আবার বন্যা এল — কিন্তু এবার গ্রাম তৈরি ছিল।"),
    say("kid", "grandpa", "আমি বড় হয়ে বাঁধ বানাব দাদু!", { emo: "joy", g: "thumbs" }),
    say("grandpa", "kid", "আমার দাদুভাই! বন্যা আসুক, মানুষ হারবে না।", { emo: "love" }),
  ],
};
export const V10_STORIES: Story[] = [actionStory, memoryStory];
