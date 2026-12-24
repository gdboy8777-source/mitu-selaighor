import type { Timeline } from "./timeline";

// ════════════════════════════════════════════════════════════════════
//  v11 · ফনা-বাজেট (FAUNA-RULE) — প্রতিটি দৃশ্যে গরু/কুকুর/ছাগল/মুরগি ঠাসা নয়
//   • গল্প/ন্যারেশন/সংলাপে যে প্রাণীর কথা আছে → সেটা অবশ্যই থাকবে (গল্পের প্রয়োজনে)
//   • বাকি সময় "পরিবেশ-প্রাণী" খুব কম: বেশিরভাগ দৃশ্যে ০–১টি, কদাচিৎ ২টি, আর কখনো ৩+ নয়
//   • একই জাতের দুটি নয়; বড় প্রাণী (গরু/ছাগল) সর্বোচ্চ ১; পাখি আধা-হিসাবে গোনা হয়
//   • story.fauna = "none" | "rich" দিয়ে হাতে ঠিক করা যায়
// ════════════════════════════════════════════════════════════════════

export type FaunaKind = "cow" | "dog" | "cat" | "goat" | "hen" | "duck" | "bird";

const WORDS: Record<FaunaKind, RegExp> = {
  cow: /গরু|গরুর|বলদ|বাছুর|গোয়াল|দুধ দু|cow|cattle/i,
  dog: /কুকুর|ঘেউ|কুত্তা|শিয়াল|শেয়াল|dog|fox|jackal/i,
  cat: /বিড়াল|মিয়াউ|cat\b/i,
  goat: /ছাগল|ভেড়া|goat/i,
  hen: /মুরগি|মোরগ|মুরগী|ছানা|হাঁস-মুরগি|hen|rooster|chick/i,
  duck: /হাঁস|duck/i,
  bird: /পাখি|কাক|শালিক|কবুতর|চড়ুই|দোয়েল|বক\b|মাছরাঙা|bird|crow|pigeon/i,
};

export interface FaunaPlan { need: Set<FaunaKind>; budget: number; birds: number; mentioned: boolean }

/** গল্পের লেখা (সংলাপ, ন্যারেশন, শিরোনাম) থেকে কোন প্রাণী "গল্পের প্রয়োজনে" তা বের করে */
export function faunaNeeds(tl: Timeline): Set<FaunaKind> {
  const text = [
    ...tl.lines.map((l) => l.text),
    ...tl.narr.map((n) => n.text),
    tl.story.title ?? "",
    (tl.story as { logline?: string }).logline ?? "",
  ].join(" ");
  const need = new Set<FaunaKind>();
  (Object.keys(WORDS) as FaunaKind[]).forEach((k) => { if (WORDS[k].test(text)) need.add(k); });
  return need;
}

/** seeded u∈[0,1) থেকে বাজেট: শান্ত দৃশ্যই স্বাভাবিক */
export function faunaPlan(tl: Timeline, u: number, rural: boolean): FaunaPlan {
  const need = faunaNeeds(tl);
  const mode = (tl.story as { fauna?: string }).fauna;
  let budget: number;
  if (mode === "none") budget = 0;
  else if (mode === "rich") budget = 3;
  else if (rural) budget = u < 0.2 ? 0 : u < 0.62 ? 1 : u < 0.92 ? 2 : 3;
  else budget = u < 0.4 ? 0 : u < 0.82 ? 1 : 2;
  const birds = u > 0.5 && budget < 3 ? 1 : 0;
  return { need, budget: mode === "none" ? 0 : Math.max(budget, need.size ? Math.min(need.size, 3) : 0), birds: mode === "none" ? 0 : birds, mentioned: need.size > 0 };
}
