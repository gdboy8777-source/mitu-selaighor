import { cat, def, cy, type CySpec, type FxSpec, type ToolSpec } from "./kit";
import type { Emotion } from "../types";

// ══════════ নাচ (প্যারামেট্রিক) ও হাঁটার ধরন ══════════
cat("dance", "নাচ", "Dance", "💃");
cat("gait", "হাঁটার ধরন (গেইট)", "Walk styles (gait)", "🚶");

type Part = Pick<CySpec, "D" | "O" | "wd" | "tilt" | "lean" | "nod" | "sx" | "shake">;
type FPart = Pick<CySpec, "FL" | "FR" | "dy" | "dP">;
// হাতের প্যাটার্ন (k = বিস্তার)
const ARM: Record<string, (k: number) => Part> = {
  altUp: (k) => ({ D: [[30, 10, 0], [-34, 76 * k, 0]], O: [[30, 10, 0.5], [-34, 76 * k, 0.5]], wd: 50 }),
  pump: (k) => ({ D: [32, [-56, 34 * k, 0, "a"]], O: [32, [-56, 34 * k, 0, "a"]], wd: 48 }),
  wave: (k) => ({ D: [[10, 40 * k, 0], -100], O: [[10, 40 * k, 0.5], -100], wd: 48 }),
  disco: (k) => ({ D: [[50, 22 * k, 0, "p"], [-60, 54 * k, 0, "p"]], O: [-10, 90], wd: 44 }),
  snake: (k) => ({ D: [[30, 26 * k, 0], [10, 24 * k, 0.25]], O: [[30, 26 * k, 0.5], [10, 24 * k, 0.75]], wd: 46 }),
  clap: (k) => ({ D: [44, [-10, 8 * k, 0]], O: [44, [-10, 8 * k, 0]], wd: [2, 22 * k, 0, "a"] }),
  hips: (k) => ({ D: [-6, [84, 4 * k, 0]], O: [-6, [84, 4 * k, 0.5]], wd: 46 }),
  swing: (k) => ({ D: [[0, 70 * k, 0], 40], O: [[0, 70 * k, 0.5], 40], wd: 26 }),
  twirl: (k) => ({ D: [[20, 22 * k, 0], [-100, 20 * k, 0.25]], O: [10, 102], wd: 40 }),
  lasso: (k) => ({ D: [[30, 40 * k, 0], [-100, 16 * k, 0.25]], O: [[-10, 4, 0], 84], wd: 40 }),
  robot: (k) => ({ D: [[40, 30 * k, 0, "p"], [-20, 60 * k, 0.5, "p"]], O: [[40, 30 * k, 0.5, "p"], [-20, 60 * k, 0, "p"]], wd: 10 }),
  shimmy: (k) => ({ D: [22, 20], O: [22, 20], wd: 8, shake: [0, 3.4 * k, 0] }),
  chicken: (k) => ({ D: [[0, 6, 0], [24, 16 * k, 0, "a"]], O: [[0, 6, 0], [24, 16 * k, 0, "a"]], wd: 52 }),
  reach: (k) => ({ D: [[70, 30 * k, 0], [-40, 50 * k, 0, "s"]], O: [[70, 30 * k, 0.5], [-40, 50 * k, 0.5, "s"]], wd: 34 }),
  waltz: (k) => ({ D: [60, [10, 6 * k, 0]], O: [-30, [20, 6 * k, 0]], wd: 10 }),
  salsa: (k) => ({ D: [[40, 10 * k, 0], [40, 10 * k, 0.25]], O: [[40, 10 * k, 0.5], [40, 10 * k, 0.75]], wd: 28 }),
  ballet: (k) => ({ D: [38, [-38, 10 * k, 0]], O: [38, [-38, 10 * k, 0]], wd: 44 }),
  headHold: () => ({ D: [8, -112], O: [8, -112], wd: 18 }),
  flamenco: (k) => ({ D: [[20, 12 * k, 0], [-100, 14 * k, 0.25]], O: [[20, 10, 0.5], 60], wd: 44 }),
  hakaSlap: (k) => ({ D: [[40, 16 * k, 0], [36, 10 * k, 0, "a"]], O: [[40, 16 * k, 0.5], [36, 10 * k, 0.5, "a"]], wd: 30 }),
  floss: (k) => ({ D: [[10, 30 * k, 0, "s"], 44], O: [[10, 30 * k, 0, "s"], 44], wd: 36 }),
  sprinkler: (k) => ({ D: [[60, 10 * k, 0], -62], O: [10, -90], wd: 8, nod: [0, 3, 0] }),
  pointUp: (k) => ({ D: [[50, 14 * k, 0, "p"], [-90, 14 * k, 0, "p"]], O: [-10, 90], wd: 26 }),
  fanOut: (k) => ({ D: [[40, 26 * k, 0], [-20, 40 * k, 0.25]], O: [[40, 26 * k, 0.5], [-20, 40 * k, 0.75]], wd: 54 }),
};
const FOOT = (kind: string, per: number, bounce: number, dP: number): FPart => {
  void per;
  switch (kind) {
    case "stepTouch": return { FL: [[0, 8, 0], 0, [0, 0.9, 0, "p"]], FR: [[0, 8, 0.5], 0, [0, 0.9, 0.5, "p"]], dy: [0, bounce, 0, "a"], dP: [dP, 4, 0, "a"] };
    case "hop": return { FL: [0, 0, 0.3], FR: [0, 0, 0.3], dy: [0, bounce * 1.6, 0, "a"], dP: [dP, 8, 0.25, "a"] };
    case "kick": return { FL: [0, 0, [0, 0.4, 0, "p"]], FR: [[14, 24, 0.5, "p"], 0, [0, 2.2, 0.5, "p"]], dy: [0, bounce, 0, "a"], dP };
    case "march": return { FL: [0, 0, [0, 1.6, 0, "p"]], FR: [0, 0, [0, 1.6, 0.5, "p"]], dy: [0, bounce, 0, "a"], dP };
    case "shuffle": return { FL: [[0, 14, 0], 0, 0.15], FR: [[0, 14, 0.5], 0, 0.15], dy: [0, bounce * 0.5, 0, "a"], dP: [dP + 6, 0, 0] };
    case "cross": return { FL: [[10, 12, 0], 4, [0, 0.6, 0, "p"]], FR: [[10, 12, 0.5], -4, [0, 0.6, 0.5, "p"]], dy: [0, bounce, 0, "a"], dP };
    case "toeTap": return { FL: [0, 0, 0], FR: [[8, 10, 0], 0, [0, 0.5, 0, "p"]], dy: [0, bounce, 0, "a"], dP };
    case "plie": return { FL: [0, 0, 0], FR: [0, 0, 0], dy: 0, dP: [dP + 16, 18, 0.25, "s"] };
    case "stomp": return { FL: [0, 0, [0, 1.2, 0, "p"]], FR: [0, 0, [0, 1.2, 0.5, "p"]], dy: [0, bounce, 0.1, "a"], dP: [dP + 10, 6, 0, "a"] };
    case "twist": return { FL: [[0, 8, 0], 0, 0], FR: [[0, 8, 0.5], 0, 0], dy: [0, bounce * 0.4, 0, "a"], dP: [dP + 12, 6, 0, "a"] };
    case "slide": return { FL: [[0, 20, 0], 0, 0], FR: [[0, 20, 0.5], 0, 0], dy: 0, dP: [dP, 2, 0, "a"] };
    default: return { FL: 0 as unknown as [number, number, number], FR: 0 as unknown as [number, number, number], dy: [0, bounce, 0, "a"], dP };
  }
};
let dn = 0;
function dance(id: string, bn: string, en: string, arm: string, foot: string, per: number, o: { k?: number; bounce?: number; sway?: number; dP?: number; tilt?: number; spin?: number; emo?: Emotion; tool?: ToolSpec; fx?: FxSpec[]; ex?: Partial<CySpec>; ref?: string } = {}) {
  const k = o.k ?? 1;
  const fp = FOOT(foot, per, o.bounce ?? 8, o.dP ?? 8);
  const fpNoFeet: Partial<FPart> = { ...fp };
  if (foot === "none") { delete fpNoFeet.FL; delete fpNoFeet.FR; }
  const spec: CySpec = { ...ARM[arm](k), ...fpNoFeet, lean: [0, o.sway ?? 6, 0.25], tilt: [0, o.tilt ?? 5, 0], ...(o.spin ? { sx: [0.66, 0.34, 0, "a"] } : {}), ...(o.ex ?? {}) };
  def("dance", id, bn, en, 96 + (dn++ % 3) * 12, cy(per, spec), { emo: o.emo ?? "joy", tool: o.tool, fx: o.fx ?? [{ k: "notes", at: "above" }], ex: 1.12, ref: o.ref });
}
const N = (n = 2): FxSpec[] => [{ k: "notes", at: "above", n }];

dance("d_bhangra", "ভাঙড়া-ধাঁচ (কাঁধ ওপরে, লাফ)", "Bhangra-style", "altUp", "hop", 14, { k: 1.2, bounce: 10, sway: 8, ref: "পাঞ্জাবি ভাঙড়ার ঊর্ধ্ব-হাত ও লাফের ছন্দ (স্টাইলাইজড)" });
dance("d_baul", "বাউল-ধাঁচ ঘূর্ণি-নাচ", "Baul-style whirl", "wave", "stepTouch", 24, { k: 1.1, spin: 1, sway: 10, ref: "একতারা হাতে বাউলের মাটির-সুরের ঘূর্ণি" });
dance("d_jatra", "যাত্রাপালা — নাটুকে ঘূর্ণি", "Jatra dramatic flourish", "flamenco", "slide", 28, { sway: 10, emo: "excited" });
dance("d_dhamail", "ধামাইল-ধাঁচ (সিলেটি তালি-নাচ)", "Dhamail-style clap circle", "clap", "stepTouch", 16, { sway: 6 });
dance("d_lathi", "লাঠি-নাচের ছন্দ", "Stick-dance rhythm", "hakaSlap", "stomp", 14, { emo: "excited" });
dance("d_garba", "গরবা-ধাঁচ (ঘুরে তালি)", "Garba-style", "twirl", "stepTouch", 20, { spin: 1 });
dance("d_dandiya", "ডান্ডিয়া-ধাঁচ (কাঠি ঠুকে)", "Dandiya-style", "clap", "cross", 16, { sway: 8 });
dance("d_kathak_spin", "কথক-ধাঁচ চক্কর", "Kathak-style spin", "twirl", "plie", 18, { spin: 1, k: 1.2 });
dance("d_bharatanatyam", "ভরতনাট্যম-ধাঁচ আরামণ্ডি", "Bharatanatyam-style stance", "fanOut", "plie", 26, { dP: 42, k: 0.8, ex: { FL: [[6, 6, 0], 0, 0], FR: [[6, 6, 0.5], 0, 0] } });
dance("d_manipuri", "মণিপুরি-ধাঁচ কোমল দোল", "Manipuri-style sway", "ballet", "slide", 36, { k: 0.8, sway: 5, emo: "neutral" });
dance("d_santhal", "সাঁওতালি-ধাঁচ (কোমর ধরে ঝুঁকে)", "Santhal-style line step", "hips", "stepTouch", 22, { sway: 8, ex: { lean: [8, 6, 0.25] } });
dance("d_holud", "গায়ে-হলুদের নাচ", "Holud wedding dance", "snake", "stepTouch", 18, { k: 1.1 });
dance("d_wedding_baraat", "বরযাত্রীর হাত তুলে নাচ", "Baraat dance", "pump", "hop", 12, { bounce: 9 });
dance("d_bollywood_hook", "বলিউড-ধাঁচ হুক-স্টেপ", "Bollywood hook step", "disco", "cross", 16, { sway: 8, tilt: 7 });
dance("d_hiphop_bounce", "হিপ-হপ বাউন্স", "Hip-hop bounce", "swing", "shuffle", 12, { bounce: 6, sway: 8, dP: 14, k: 0.6, emo: "cheeky" });
dance("d_robot", "রোবট ড্যান্স", "Robot", "robot", "none", 20, { sway: 0, tilt: 2, emo: "neutral", ex: { dy: 0, lean: 0 } });
dance("d_moonwalk", "মুনওয়াক-ধাঁচ", "Moonwalk-style glide", "pointUp", "slide", 20, { sway: 3, emo: "smug", ex: { dx: [0, -3, 0, "s"] } });
dance("d_disco_point", "ডিস্কো-পয়েন্ট", "Disco point", "disco", "stepTouch", 18, { sway: 6, k: 1.2 });
dance("d_twist", "টুইস্ট", "The twist", "swing", "twist", 10, { k: 0.5, sway: 4, ex: { sx: [0.84, 0.16, 0, "a"] } });
dance("d_charleston", "চার্লস্টন (হাঁটু-হাত ঘষা)", "Charleston", "swing", "kick", 14, { k: 0.9, sway: 5 });
dance("d_cha_cha", "চা-চা-চা", "Cha-cha-cha", "salsa", "stepTouch", 16, { sway: 5 });
dance("d_waltz", "ওয়াল্টজ-দোল", "Waltz sway", "waltz", "slide", 40, { sway: 9, emo: "love" });
dance("d_tango", "টাঙ্গো-ধাঁচ (খাড়া ও তীক্ষ্ণ)", "Tango-style", "waltz", "cross", 24, { sway: 4, tilt: 8, emo: "menacing", ex: { lean: [-4, 4, 0, "s"] } });
dance("d_salsa", "সালসা হিপ-দোল", "Salsa", "salsa", "stepTouch", 14, { sway: 7, bounce: 4 });
dance("d_flamenco", "ফ্লামেঙ্কো-ধাঁচ", "Flamenco", "flamenco", "stomp", 18, { emo: "determined", sway: 4 });
dance("d_ballet_pirouette", "ব্যালে পাইরুয়েট", "Ballet pirouette", "ballet", "plie", 22, { spin: 1, k: 0.8, emo: "neutral" });
dance("d_ballet_arabesque", "ব্যালে আরাবেস্ক", "Arabesque", "ballet", "none", 60, { ex: { FR: [[-50, 0, 0], 0, 3.0], lean: [14, 2, 0, "s"], dP: 0, dy: 0 }, emo: "love" });
dance("d_breakdance_toprock", "ব্রেকডান্স টপরক", "Breakdance toprock", "swing", "cross", 12, { sway: 10, dP: 22, emo: "cheeky" });
dance("d_floss", "ফ্লস", "The floss", "floss", "shuffle", 8, { emo: "cheeky" });
dance("d_running_man", "রানিং-ম্যান", "Running man", "altUp", "march", 10, { k: 0.8, emo: "cheeky" });
dance("d_sprinkler", "স্প্রিংকলার", "Sprinkler", "sprinkler", "stepTouch", 16, { emo: "cheeky" });
dance("d_chicken_dance", "মুরগি-নাচ", "Chicken dance", "chicken", "hop", 10, { emo: "giggle" });
dance("d_conga", "কঙ্গা-লাইন স্টেপ", "Conga step", "swing", "kick", 12, { k: 0.5 });
dance("d_limbo", "লিম্বো (পিছিয়ে ঝুঁকে)", "Limbo", "hips", "none", 40, { ex: { lean: [-40, 4, 0.25, "s"], dP: [40, 4, 0], dy: 0 }, emo: "cheeky" });
dance("d_hula_sway", "হুলা-দোল", "Hula sway", "wave", "slide", 30, { sway: 4, k: 0.9, ex: { sx: [0.92, 0.08, 0.25, "s"] } });
dance("d_haka_stomp", "হাকা-ধাঁচ পা ঠোকা", "Haka-style stomp", "hakaSlap", "stomp", 14, { emo: "menacing", dP: 20 });
dance("d_can_can", "ক্যান-ক্যান কিক", "Can-can", "swing", "kick", 12, { k: 0.5, emo: "cheeky" });
dance("d_square_dance", "স্কোয়ার-ডান্স হো-ডাউন", "Square-dance hoedown", "lasso", "stepTouch", 14, { emo: "excited" });
dance("d_headbang_pop", "পপ-ঝাঁকুনি", "Pop-head bop", "pump", "stepTouch", 10, { k: 0.7, ex: { nod: [8, 8, 0] } });
dance("d_shoulder_shimmy", "কাঁধ কাঁপানো (শিমি)", "Shoulder shimmy", "shimmy", "stepTouch", 8, { k: 1.2 });
dance("d_celebrate_happy_feet", "আনন্দের পায়ে-পায়ে নাচ", "Happy feet", "pump", "stomp", 10, { emo: "excited", bounce: 10 });
dance("d_lungi_dance", "লুঙ্গি-ডান্স (গিঁট ধরে)", "Lungi dance", "hips", "kick", 14, { emo: "cheeky", sway: 8 });
dance("d_rain_dance_kids", "বৃষ্টিতে ভেজার নাচ", "Dance in the rain", "wave", "hop", 14, { emo: "joy", fx: [{ k: "drop", at: "above" }, { k: "splash", at: "feet" }] });
dance("d_slow_dance_hug", "স্লো-ডান্স (হাত বেড়িয়ে)", "Slow dance", "waltz", "slide", 50, { emo: "love", fx: [{ k: "heart", at: "above", n: 2 }] });
dance("d_victory_dance", "বিজয়ের নাচ", "Victory dance", "pump", "hop", 12, { emo: "excited", bounce: 12, fx: [{ k: "confetti", at: "above" }] });
dance("d_toddler_wiggle", "বাচ্চার কোমর দুলিয়ে নাচ", "Toddler wiggle", "swing", "stomp", 10, { k: 0.6, bounce: 5, dP: 22, emo: "giggle" });
dance("d_grandpa_two_step", "দাদুর ধীর দু-পায়ের নাচ", "Grandpa two-step", "snake", "stepTouch", 30, { k: 0.6, bounce: 3, sway: 4, emo: "happy" });
dance("d_folk_circle_clap", "গ্রামের গোল-নাচ (হাততালি)", "Village circle clap", "clap", "hop", 12, { bounce: 7 });
dance("d_gambhira", "গম্ভীরা-ধাঁচ মুখোশ-নাচ", "Gambhira-style", "fanOut", "stomp", 20, { emo: "menacing", dP: 24 });
dance("d_chhau_leap", "ছৌ-ধাঁচ লাফ ও ঘূর্ণি", "Chhau-style leap", "reach", "hop", 18, { bounce: 14, emo: "determined" });
dance("d_tiktok_hands", "হাত-ঢেউ (শর্ট-ভিডিও স্টাইল)", "Hand-wave trend", "snake", "stepTouch", 12, { k: 1.2, emo: "cheeky", fx: [{ k: "sparkle", at: "hand" }] });

// ══════════ হাঁটার ধরন (গেইট) — হাঁটার ইঞ্জিনের ওপর বসানো ভঙ্গি ══════════
const G = (id: string, bn: string, en: string, spec: CySpec, o: { emo?: Emotion; tool?: ToolSpec; fx?: FxSpec[]; ex?: number } = {}) =>
  def("gait", id, bn, en, 100, cy(1, spec, true), { walk: true, emo: o.emo, tool: o.tool, fx: o.fx, ex: o.ex ?? 1.15, at: "pitch" });

G("g_tiptoe", "আঙুলে ভর করে চলা", "Tiptoe", { dP: -14, dy: 3, lean: 6, D: [[30, 6, 0], -10], O: [[30, 6, 0.5], -10], wd: 24 }, { emo: "suspicious" });
G("g_ninja_crouch", "নিঃশব্দে ঝুঁকে চলা (নিঞ্জা)", "Ninja crouch", { dP: 56, lean: 24, D: [[30, 4, 0], 70], O: [[30, 4, 0.5], 70], wd: 20, nod: 4 }, { emo: "determined" });
G("g_march", "সৈনিকের কুচকাওয়াজ", "Military march", { lean: 0, dy: [0, 4, 0, "a"], D: [[30, 26, 0], [40, 24, 0]], O: [[30, 26, 0.5], [40, 24, 0.5]], wd: 14, nod: -2, FL: [0, 0, [0, 0.7, 0, "p"]], FR: [0, 0, [0, 0.7, 0.5, "p"]] }, { emo: "determined" });
G("g_limp_left", "বাঁ পায়ে খুঁড়িয়ে", "Limp (left)", { lean: [0, 10, 0], dP: [4, 8, 0, "a"], D: [[14, 8, 0], 96], O: [[24, 6, 0], 80], tilt: [4, 4, 0], nod: 6 }, { emo: "pain" });
G("g_limp_right", "ডান পায়ে খুঁড়িয়ে", "Limp (right)", { lean: [0, 10, 0.5], dP: [4, 8, 0.5, "a"], D: [[24, 6, 0], 80], O: [[14, 8, 0], 96], tilt: [-4, 4, 0], nod: 6 }, { emo: "pain" });
G("g_drunk_stagger", "টলতে টলতে (মাতাল-ধাঁচ)", "Stagger", { lean: [0, 14, 0], tilt: [0, 10, 0.25], D: [[20, 30, 0], [40, 30, 0.25]], O: [[20, 30, 0.5], [40, 30, 0.75]], wd: 40, dP: 8, nod: [4, 6, 0.25] }, { emo: "sleepy", fx: [{ k: "stars", at: "head" }] });
G("g_proud_strut", "বুক ফুলিয়ে গটগট", "Proud strut", { lean: -6, nod: -8, dy: [0, 3, 0, "a"], D: [[8, 30, 0], 60], O: [[8, 30, 0.5], 60], wd: 34, sy: 1.03 }, { emo: "smug" });
G("g_tired_drag", "ক্লান্ত পা টেনে টেনে", "Tired drag", { lean: 16, dP: 12, nod: 20, D: [10, 124], O: [10, 124], wd: 10, tilt: [0, 3, 0] }, { emo: "tired", fx: [{ k: "sweat", at: "head" }] });
G("g_skip_happy", "খুশিতে লাফিয়ে লাফিয়ে (স্কিপ)", "Happy skip", { dy: [0, 14, 0, "a"], D: [[20, 6, 0], [-30, 60, 0, "a"]], O: [[20, 6, 0.5], [-30, 60, 0.5, "a"]], wd: 26, lean: [4, 3, 0], tilt: [0, 4, 0] }, { emo: "joy", fx: [{ k: "notes", at: "above" }] });
G("g_gallop", "ঘোড়ার মতো ছুটে চলা (গ্যালপ)", "Gallop", { dy: [0, 18, 0, "a"], lean: [10, 6, 0.25], D: [[40, 10, 0], 40], O: [[40, 10, 0], 40], wd: 10, FL: [0, 0, [0, 0.8, 0, "p"]], FR: [8, 0, [0, 0.8, 0.2, "p"]] }, { emo: "excited" });
G("g_bunny_hop", "খরগোশের মতো লাফিয়ে", "Bunny hop", { dy: [0, 22, 0, "a"], dP: [8, 10, 0.25, "a"], D: [26, 20], O: [26, 20], wd: 4, lean: [8, 4, 0], FL: [0, 0, 0.4], FR: [0, 0, 0.4] }, { emo: "cheeky" });
G("g_catwalk", "ক্যাটওয়াক (সোজা-সরল)", "Catwalk", { lean: -4, nod: -4, tilt: [0, 3, 0], D: [[10, 16, 0], [60, 6, 0]], O: [[10, 16, 0.5], [60, 6, 0.5]], wd: 22, sx: [0.9, 0.1, 0.25, "a"], dy: [0, 2, 0, "a"] }, { emo: "smug" });
G("g_zombie", "জম্বি-হাঁটা (হাত সামনে ঝুলিয়ে)", "Zombie walk", { lean: 16, nod: 18, tilt: [8, 4, 0], D: [[70, 4, 0], 10], O: [[64, 4, 0.5], 14], wd: 12, dP: 6 }, { emo: "sleepy" });
G("g_robot_walk", "রোবট-হাঁটা", "Robot walk", { lean: 0, dy: [0, 2, 0, "a"], D: [[30, 24, 0, "p"], [60, 24, 0, "p"]], O: [[30, 24, 0.5, "p"], [60, 24, 0.5, "p"]], wd: 10, tilt: 0, nod: 0 }, { emo: "neutral" });
G("g_waddle_duck", "হাঁসের মতো দুলকি-চালে", "Duck waddle", { dP: 54, lean: [0, 8, 0], tilt: [0, 8, 0.25], D: [-20, 80], O: [-20, 80], wd: 42, nod: 4 }, { emo: "cheeky" });
G("g_penguin_waddle", "পেঙ্গুইন-চাল (হাত পাশে)", "Penguin waddle", { lean: [0, 6, 0], tilt: [0, 6, 0.25], D: [-6, 90], O: [-6, 90], wd: [34, 6, 0, "a"], dP: 6 }, { emo: "cheeky" });
G("g_giant_stomp", "দৈত্যের ভারী পদক্ষেপ", "Giant stomp", { dy: [0, 5, 0, "a"], dP: [10, 8, 0, "a"], lean: 6, D: [[20, 30, 0], 50], O: [[20, 30, 0.5], 50], wd: 36, shake: [0, 0.8, 0], FL: [0, 0, [0, 1.2, 0, "p"]], FR: [0, 0, [0, 1.2, 0.5, "p"]] }, { emo: "menacing", fx: [{ k: "dust", at: "feet" }] });
G("g_mouse_tiny", "ইঁদুরের মতো ছোট্ট ছোট্ট পা", "Tiny mouse steps", { dP: 24, lean: 12, D: [20, 20], O: [20, 20], wd: 6, nod: 8, dy: [0, 2, 0, "a"] }, { emo: "nervous" });
G("g_jog_easy", "হালকা জগিং", "Easy jog", { lean: 10, dy: [0, 6, 0, "a"], D: [[20, 18, 0], 60], O: [[20, 18, 0.5], 60], wd: 14, nod: 2 }, { emo: "joy", fx: [{ k: "sweat", at: "head" }] });
G("g_power_walk", "জোর কদমে (পাওয়ার-ওয়াক)", "Power walk", { lean: 8, D: [[24, 40, 0], [60, 20, 0]], O: [[24, 40, 0.5], [60, 20, 0.5]], wd: 12, dy: [0, 3, 0, "a"] }, { emo: "determined" });
G("g_hands_behind_stroll", "হাত পেছনে দিয়ে পায়চারি", "Stroll, hands behind", { lean: -2, nod: 4, D: [-24, 84], O: [-24, 84], wd: 6, tilt: [0, 2, 0] }, { emo: "suspicious" });
G("g_baby_steps", "বাচ্চার টলমল পা", "Toddler steps", { dP: 36, lean: [0, 8, 0], D: [[50, 14, 0], -40], O: [[50, 14, 0.5], -40], wd: 40, tilt: [0, 6, 0.25] }, { emo: "giggle" });
G("g_wet_floor_caution", "পিচ্ছিল মেঝেতে সাবধানে", "Caution on wet floor", { dP: 22, lean: 4, D: [[40, 20, 0], 40], O: [[40, 20, 0.5], 40], wd: 50, tilt: [0, 3, 0] }, { emo: "worried", fx: [{ k: "sweat", at: "head" }] });
G("g_heavy_trudge", "ভারী বোঝা নিয়ে ধুঁকে ধুঁকে", "Heavy trudge", { lean: 20, dP: 24, nod: 14, D: [-10, 40], O: [-10, 40], wd: 18, dy: [0, 2, 0, "a"] }, { emo: "tired", fx: [{ k: "sweat", at: "head" }] });
G("g_sleepwalk", "ঘুমের ঘোরে হাঁটা (হাত সামনে)", "Sleepwalk", { lean: 2, nod: 10, D: [90, -6], O: [90, -6], wd: 20, dy: [0, 1.5, 0, "a"] }, { emo: "sleepy", fx: [{ k: "zzz", at: "above" }] });
G("g_blindfold_feel", "চোখ বাঁধা — হাতড়ে হাতড়ে", "Blindfolded feel-way", { lean: 8, dP: 12, D: [[80, 20, 0], [10, 20, 0.25]], O: [[80, 20, 0.5], [10, 20, 0.75]], wd: 16, tilt: [0, 6, 0.25] }, { emo: "worried" });
G("g_tightrope", "দড়ির ওপর ব্যালান্স", "Tightrope", { dP: 6, D: [[10, 6, 0], [-4, 20, 0.25]], O: [[10, 6, 0.5], [-4, 20, 0.75]], wd: 70, lean: [0, 6, 0], tilt: [0, 3, 0] }, { emo: "fear" });
G("g_hot_sand", "গরম বালিতে পা ফেলে ফেলে", "Hot-sand dash", { dy: [0, 9, 0, "a"], FL: [0, 0, [0, 1.4, 0, "p"]], FR: [0, 0, [0, 1.4, 0.5, "p"]], D: [[24, 14, 0], 30], O: [[24, 14, 0.5], 30], wd: 30, lean: 6 }, { emo: "pain", fx: [{ k: "sweat", at: "head" }] });
G("g_hurry_late", "দেরি হয়ে গেছে — তাড়াহুড়ো", "Rushing late", { lean: 22, dy: [0, 5, 0, "a"], D: [[20, 20, 0], 56], O: [[20, 20, 0.5], 56], wd: 14, nod: 4 }, { emo: "worried", fx: [{ k: "sweat", at: "head" }, { k: "speed", at: "body" }] });
G("g_lazy_amble", "আলসে ঢিমে চাল", "Lazy amble", { lean: 4, nod: 8, D: [10, 110], O: [10, 110], wd: 18, dP: 4, tilt: [0, 3, 0] }, { emo: "bored" });
G("g_cane_old", "বুড়ো — লাঠি ভর দিয়ে", "Elder with a cane", { lean: 14, dP: 14, nod: 14, D: [40, 62], O: [8, 110], wd: 8, dy: [0, 1.5, 0, "a"] }, { tool: { k: "lathi", h: "D", a: 8 }, emo: "tired" });
G("g_hunch_cold", "শীতে কুঁজো হয়ে হনহন", "Hunched in the cold", { lean: 14, dP: 12, nod: 16, D: [24, 30], O: [24, 30], wd: 4, shake: [0, 1, 0] }, { emo: "fear", fx: [{ k: "puff", at: "head" }] });
G("g_school_bag_trudge", "স্কুলব্যাগ কাঁধে মনমরা", "School-bag trudge", { lean: 12, nod: 14, D: [-14, 60], O: [8, 110], wd: 14, dP: 6 }, { emo: "bored" });
G("g_shy_hide_face", "লাজুক — মুখ আড়াল করে", "Shy walk", { lean: 6, nod: 14, D: [16, -42], O: [8, 106], wd: 10, tilt: 6, dP: 6 }, { emo: "shy", fx: [{ k: "heart", at: "above", n: 1 }] });
G("g_angry_stomp", "রেগে গটগট", "Angry stomp", { lean: 14, nod: 6, dy: [0, 5, 0, "a"], D: [[30, 6, 0], 44], O: [[30, 6, 0.5], 44], wd: 12, FL: [0, 0, [0, 0.8, 0, "p"]], FR: [0, 0, [0, 0.8, 0.5, "p"]] }, { emo: "angry", fx: [{ k: "anger", at: "head" }, { k: "dust", at: "feet" }] });
G("g_sad_slow", "দুঃখে ধীরে ধীরে", "Slow sad walk", { lean: 12, nod: 22, dP: 8, D: [8, 126], O: [8, 126], wd: 14 }, { emo: "sad", fx: [{ k: "cloud", at: "head" }] });
G("g_joy_swing_arms", "আনন্দে হাত দুলিয়ে", "Joyful arm-swing", { dy: [0, 5, 0, "a"], D: [[20, 70, 0], 50], O: [[20, 70, 0.5], 50], wd: 20, lean: [0, 3, 0], tilt: [0, 3, 0.25] }, { emo: "joy" });
G("g_spy_walk", "গোয়েন্দার চুপিচুপি চলা", "Spy walk", { dP: 20, lean: 10, tilt: [0, 8, 0.25], D: [26, [-20, 6, 0]], O: [20, 56], wd: 6 }, { emo: "suspicious" });
G("g_bow_legged_cowboy", "কাউবয়-চাল (পা ফাঁক করে)", "Cowboy swagger", { dP: 18, lean: [0, 6, 0], D: [[8, 30, 0], 70], O: [[8, 30, 0.5], 70], wd: 32, tilt: [0, 4, 0.25], FL: [-6, 4, 0], FR: [-6, -4, 0] }, { emo: "smug" });
G("g_carry_toddler_hip", "বাচ্চাকে কোমরে নিয়ে হাঁটা", "Walk with child on hip", { lean: -6, dP: 4, D: [30, 66], O: [[10, 8, 0.5], 110], wd: 8, tilt: [3, 2, 0] }, { emo: "love" });
