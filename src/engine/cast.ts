import type { CastMember, CharSpec, Story } from "./types";
import { hashStr, rng, shade } from "./math";
import { makeProfile } from "./profiles";

type R = ReturnType<typeof rng>;

const SKIN = ["#f0cca6", "#e6bd92", "#d8a678", "#c68e5f", "#b07a4d", "#9a6a43", "#82563a"];
const HAIR = ["#1d1520", "#2b1d33", "#33241f", "#3d2b22"];
const GREY = ["#a39ca6", "#b9b4bd", "#8f8a95"];
const SHIRT = ["#7f9a55", "#3b6ea5", "#c9573b", "#e3a83b", "#2f7f7a", "#8e5aa8", "#d9708a", "#4a5d8f", "#5a8f5a", "#d6c8a8", "#c46a3a"];
const SHIRT_QUIET = ["#dfe8f2", "#b8d0e6", "#e9e1d3", "#9fc3a8", "#d9d2c0", "#c5d3e8"];
const PANT = ["#2e3a4f", "#3a3a3f", "#4a3b32", "#2f4a5a", "#51423a"];
const LUNGI = ["#3b5b8c", "#2e6b57", "#7a3d4d", "#5b4a8c", "#8a5a2c", "#2f4f6f", "#a14f3b"];
const SAREE = ["#a14f63", "#d9503f", "#2f7f7a", "#e3a83b", "#6a4c93", "#2e7d5b", "#c0396b", "#ce7b2d", "#3b6ea5"];
const SAREE_QUIET = ["#9aa8b5", "#b7a58f", "#a39ca6", "#c8bfae", "#8fa39a"];
const KAMEEZ = ["#d9708a", "#3b8f8a", "#e3a83b", "#8e5aa8", "#c9573b", "#4a78b8", "#6aa56a", "#e58a5a"];
const GAMCHHA = ["#d9503f", "#b5423a", "#c4583a", "#3b6ea5"];
const BUBBLE = ["#a14f63", "#2f7f7a", "#7f9a55", "#3b6ea5", "#c9573b", "#8e5aa8", "#b5832a", "#4a5d8f"];

const NAMES = {
  m: ["রহিম", "জামাল", "সোহেল", "মিজান", "কবির", "শফিক", "রফিক", "নাসির", "হাসান", "বাবুল", "আনোয়ার", "মান্নান", "তারেক", "ফারুক", "সুমন", "করিম", "জসিম", "লিটন"],
  f: ["আমিনা", "রোকেয়া", "সালমা", "নাজমা", "শিউলি", "ফাতেমা", "রেহানা", "মর্জিনা", "সুমি", "রুনা", "লিপি", "জরিনা", "পারুল", "মনোয়ারা"],
  cm: ["রনি", "সাজু", "টুটুল", "বাপ্পি", "রাব্বি", "শান্ত", "পলাশ", "নয়ন"],
  cf: ["মিম", "তিথি", "পুতুল", "রিয়া", "নুসরাত", "মিতু", "সুবর্ণা", "প্রীতি"],
  em: ["আব্দুল", "ইব্রাহিম", "সামাদ", "মোতালেব", "ওসমান"],
  ef: ["দাদি", "নানি"],
};

type Gen = (r: R) => Partial<CharSpec>;
interface Arch {
  label: string;
  tags: string[];
  age: CharSpec["age"];
  gender: "m" | "f";
  gen: Gen;
}

const darkSkin = (r: R) => r.pick(SKIN.slice(3));
const anySkin = (r: R) => r.pick(SKIN);

const labour: Gen = (r) => {
  const band = r.chance(0.6);
  const gam = r.pick(GAMCHHA);
  return {
    skin: darkSkin(r),
    build: r.pick(["slim", "mid"] as const),
    scale: r.range(0.96, 1.04),
    hair: band ? "gamchha-head" : "short",
    hairColor: r.pick(HAIR),
    beard: r.pick(["moustache", "stubble", "none", "moustache"] as const),
    outfit: "lungi-genji",
    top: r.pick(["#e8e2d2", "#c9c2b0", "#9fb6c8", "#b8b0a0", "#d9d2c0"]),
    bottom: r.pick(LUNGI),
    accent: gam,
    footwear: r.pick(["barefoot", "sandal"] as const),
    gamchha: !band && r.chance(0.7),
    wrinkles: false,
  };
};

const ARCHS: Record<string, Arch> = {
  rickshaw: { label: "রিকশাওয়ালা", tags: ["customer", "worker", "male", "passerby", "passenger"], age: "adult", gender: "m", gen: labour },
  farmer: { label: "কৃষক", tags: ["customer", "worker", "male", "passerby", "passenger"], age: "adult", gender: "m", gen: labour },
  boatman: { label: "মাঝি", tags: ["boatman", "male", "worker"], age: "adult", gender: "m", gen: labour },
  chaiwala: {
    label: "চা-ওয়ালা",
    tags: ["seller", "male"],
    age: "adult",
    gender: "m",
    gen: (r) => ({
      skin: anySkin(r),
      build: r.pick(["mid", "stocky"] as const),
      scale: r.range(0.97, 1.03),
      hair: r.pick(["short", "bald", "short"] as const),
      hairColor: r.pick(HAIR),
      beard: r.pick(["moustache", "none", "moustache"] as const),
      glasses: r.chance(0.2),
      outfit: "lungi-shirt",
      top: r.pick(SHIRT),
      bottom: r.pick(LUNGI),
      accent: r.pick(GAMCHHA),
      footwear: "sandal",
      gamchha: r.chance(0.7),
    }),
  },
  vegseller: {
    label: "সবজি-বিক্রেতা",
    tags: ["seller", "male"],
    age: "adult",
    gender: "m",
    gen: (r) => ({
      skin: darkSkin(r),
      build: r.pick(["mid", "stocky"] as const),
      hair: r.pick(["short", "tupi", "gamchha-head"] as const),
      hairColor: r.pick(HAIR),
      beard: r.pick(["moustache", "beard", "none"] as const),
      outfit: "lungi-shirt",
      top: r.pick(SHIRT),
      bottom: r.pick(LUNGI),
      accent: r.pick(GAMCHHA),
      footwear: "sandal",
      gamchha: r.chance(0.5),
    }),
  },
  fishseller: {
    label: "মাছ-বিক্রেতা",
    tags: ["seller", "male"],
    age: "adult",
    gender: "m",
    gen: (r) => ({
      skin: darkSkin(r),
      build: r.pick(["mid", "stocky"] as const),
      hair: r.pick(["short", "gamchha-head"] as const),
      hairColor: r.pick(HAIR),
      beard: r.pick(["moustache", "stubble"] as const),
      outfit: "lungi-genji",
      top: r.pick(["#d9d2c0", "#9fb6c8", "#c9c2b0"]),
      bottom: r.pick(LUNGI),
      accent: r.pick(GAMCHHA),
      footwear: "barefoot",
      gamchha: false,
    }),
  },
  vegsellerwoman: {
    label: "সবজি-বিক্রেতা (খালা)",
    tags: ["seller", "female"],
    age: "adult",
    gender: "f",
    gen: (r) => ({
      skin: darkSkin(r),
      build: r.pick(["mid", "stocky"] as const),
      scale: 0.95,
      hair: "ghomta",
      hairColor: r.pick(HAIR),
      outfit: "saree",
      top: r.pick(SHIRT),
      bottom: r.pick(SAREE),
      accent: r.pick(SAREE),
      footwear: "sandal",
    }),
  },
  officeman: {
    label: "অফিসযাত্রী",
    tags: ["customer", "male", "family", "passerby", "passenger", "father"],
    age: "adult",
    gender: "m",
    gen: (r) => ({
      skin: anySkin(r),
      build: r.pick(["slim", "mid"] as const),
      hair: "short",
      hairColor: r.pick(HAIR),
      beard: r.pick(["none", "none", "stubble", "moustache"] as const),
      glasses: r.chance(0.45),
      outfit: "shirt-pant",
      top: r.pick(SHIRT_QUIET),
      bottom: r.pick(PANT),
      accent: r.pick(["#a14f3b", "#2f4f6f", "#5b4a8c"]),
      footwear: "shoes",
    }),
  },
  uncle: {
    label: "মধ্যবয়সী চাচা",
    tags: ["customer", "male", "family", "passerby", "passenger", "father", "elder-ish"],
    age: "adult",
    gender: "m",
    gen: (r) => ({
      skin: anySkin(r),
      build: r.pick(["mid", "stocky"] as const),
      hair: r.pick(["tupi", "short", "short", "thin", "curly"] as const),
      hairColor: r.pick([...HAIR, ...GREY]),
      beard: r.pick(["beard", "moustache", "stubble"] as const),
      beardColor: r.pick(["#2b1d33", "#8f8a95", "#b9b4bd"]),
      glasses: r.chance(0.35),
      outfit: "panjabi",
      top: r.pick(["#e8e0cf", "#7fb0b5", "#b6c7a0", "#d6b88a", "#c9d3e6", "#e6c9c0"]),
      bottom: r.pick(["#f2ece0", "#e8e0cf", ...LUNGI.slice(0, 3)]),
      accent: "#f5f1e6",
      footwear: "sandal",
      wrinkles: r.chance(0.3),
    }),
  },
  grandpa: {
    label: "দাদু",
    tags: ["customer", "male", "family", "elder", "passerby"],
    age: "elder",
    gender: "m",
    gen: (r) => ({
      skin: anySkin(r),
      build: "slim",
      scale: 0.93,
      hair: r.pick(["tupi", "thin", "tupi", "bald"] as const),
      hairColor: r.pick(GREY),
      beard: "beard",
      beardColor: "#e8e4ea",
      glasses: r.chance(0.65),
      wrinkles: true,
      outfit: "panjabi",
      top: r.pick(["#f1ece0", "#e8e4d6", "#d9e3e8"]),
      bottom: r.pick(["#f2ece0", "#a8b8a0", "#5b6b8c"]),
      accent: "#ffffff",
      footwear: "sandal",
    }),
  },
  boyChild: {
    label: "ছেলে (শিশু)",
    tags: ["kid", "family", "passerby", "male"],
    age: "child",
    gender: "m",
    gen: (r) => {
      const uni = r.chance(0.5);
      return {
        skin: anySkin(r),
        build: "slim",
        scale: r.range(0.62, 0.7),
        hair: "crop",
        hairColor: r.pick(HAIR),
        outfit: uni ? "uniform-boy" : "tshirt-pant",
        top: uni ? "#f3f0ea" : r.pick(SHIRT),
        bottom: uni ? "#2b3f6e" : r.pick(["#5b6b8c", "#6b4f3a", "#2f4a5a"]),
        accent: "#d9503f",
        footwear: "sandal",
        backpack: r.chance(0.7),
      };
    },
  },
  girlChild: {
    label: "মেয়ে (শিশু)",
    tags: ["kid", "family", "passerby", "female"],
    age: "child",
    gender: "f",
    gen: (r) => ({
      skin: anySkin(r),
      build: "slim",
      scale: r.range(0.6, 0.68),
      hair: r.pick(["twin", "twin", "bob", "ponytail"] as const),
      hairColor: r.pick(HAIR),
      ribbon: r.pick(["#d9503f", "#e3a83b", "#3b6ea5", "#d9708a"]),
      outfit: "frock",
      top: r.pick(KAMEEZ),
      bottom: r.pick(KAMEEZ),
      accent: "#fff3df",
      footwear: "sandal",
      backpack: r.chance(0.4),
    }),
  },
  teenBoy: {
    label: "স্কুলের ছেলে",
    tags: ["kid", "teen", "family", "passerby", "male"],
    age: "teen",
    gender: "m",
    gen: (r) => {
      const uni = r.chance(0.5);
      return {
        skin: anySkin(r),
        build: r.pick(["slim", "mid"] as const),
        scale: r.range(0.86, 0.94),
        hair: "short",
        hairColor: r.pick(HAIR),
        outfit: uni ? "uniform-boy" : "tshirt-pant",
        top: uni ? "#f3f0ea" : r.pick(SHIRT),
        bottom: uni ? "#2b3f6e" : r.pick(["#3b4a6b", "#2f3a4f", "#5b4a3a"]),
        accent: "#d9503f",
        footwear: "shoes",
        backpack: true,
      };
    },
  },
  teenGirl: {
    label: "স্কুলের মেয়ে",
    tags: ["kid", "teen", "family", "passerby", "female"],
    age: "teen",
    gender: "f",
    gen: (r) => {
      const uni = r.chance(0.6);
      return {
        skin: anySkin(r),
        build: "slim",
        scale: r.range(0.84, 0.92),
        hair: r.pick(["braid", "ponytail", "bob", "braid", "hijab"] as const),
        hairColor: r.pick(HAIR),
        ribbon: "#d9503f",
        outfit: uni ? "uniform-girl" : "salwar",
        top: uni ? "#cfe0f2" : r.pick(KAMEEZ),
        bottom: uni ? "#2b5ea8" : r.pick(["#f2ece0", "#3b4a6b"]),
        accent: uni ? "#ffffff" : r.pick(KAMEEZ),
        footwear: "shoes",
        backpack: true,
      };
    },
  },
  mother: {
    label: "মা",
    tags: ["family", "mother", "female", "customer", "passerby", "passenger"],
    age: "adult",
    gender: "f",
    gen: (r) => ({
      skin: anySkin(r),
      build: r.pick(["mid", "stocky", "slim"] as const),
      scale: 0.96,
      hair: r.pick(["bun", "ghomta", "bun", "bob"] as const),
      hairColor: r.pick(HAIR),
      outfit: "saree",
      top: r.pick(SHIRT),
      bottom: r.pick(SAREE),
      accent: r.pick(SAREE),
      footwear: "sandal",
    }),
  },
  youngWoman: {
    label: "তরুণী",
    tags: ["family", "female", "customer", "passerby", "passenger", "young"],
    age: "adult",
    gender: "f",
    gen: (r) => ({
      skin: anySkin(r),
      build: r.pick(["slim", "mid"] as const),
      scale: 0.96,
      hair: r.pick(["long", "braid", "ponytail", "bob", "curly", "long"] as const),
      hairColor: r.pick(HAIR),
      outfit: "salwar",
      top: r.pick(KAMEEZ),
      bottom: r.pick(["#f2ece0", "#3b4a6b", "#2f4f6f"]),
      accent: r.pick(KAMEEZ),
      footwear: "sandal",
    }),
  },
  hijabi: {
    label: "হিজাবি নারী",
    tags: ["family", "female", "customer", "passerby", "passenger"],
    age: "adult",
    gender: "f",
    gen: (r) => ({
      skin: anySkin(r),
      build: r.pick(["slim", "mid"] as const),
      scale: 0.96,
      hair: "hijab",
      hairColor: r.pick(["#3b6ea5", "#2f7f7a", "#8e5aa8", "#a14f63", "#4a5d8f", "#e8e0cf"]),
      outfit: "salwar",
      top: r.pick(KAMEEZ),
      bottom: r.pick(["#f2ece0", "#3b4a6b"]),
      accent: r.pick(KAMEEZ),
      footwear: "shoes",
    }),
  },
  grandma: {
    label: "দাদি / নানি",
    tags: ["family", "elder", "female", "passerby"],
    age: "elder",
    gender: "f",
    gen: (r) => ({
      skin: anySkin(r),
      build: r.pick(["slim", "mid"] as const),
      scale: 0.9,
      hair: r.pick(["bun", "ghomta", "thin", "bun"] as const),
      hairColor: r.pick(GREY),
      glasses: r.chance(0.7),
      wrinkles: true,
      outfit: "saree",
      top: r.pick(["#a14f63", "#6b6f8c", "#8e7a5a"]),
      bottom: r.pick(SAREE_QUIET),
      accent: r.pick(["#a14f63", "#5b7a9c", "#8a6a3b"]),
      footwear: "sandal",
    }),
  },
};


// ───────── নতুন ক্যারেক্টার-ভেরিয়েশন (একই আঁকার স্টাইল, বেশি বৈচিত্র্য) ─────────
const like = (base: string, label: string, gen: Gen, extra: Partial<Arch> = {}): Arch => ({ ...ARCHS[base], label, gen, ...extra });
const FAT_SKIN = (r: R) => r.pick(SKIN.slice(1, 6));
ARCHS.fatUncle = like("uncle", "মোটা চাচা (দোকানদার/মহাজন)", (r) => ({
  skin: FAT_SKIN(r), build: "heavy", scale: 1.0, hair: r.pick(["short", "thin", "tupi"] as const), hairColor: r.pick([...HAIR, ...GREY]),
  beard: r.pick(["moustache", "stubble", "beard"] as const), beardColor: r.pick(["#2b1d33", "#8f8a95"]), glasses: r.chance(0.3),
  outfit: r.pick(["panjabi", "lungi-shirt"] as const), top: r.pick(["#e8e0cf", "#c9d3e6", "#d6b88a", "#b6c7a0"]), bottom: r.pick(["#f2ece0", ...LUNGI.slice(0, 3)]),
  accent: "#f5f1e6", footwear: "sandal", pattern: r.pick(["weave", "stripe", "check"] as const),
}));
ARCHS.fatAunty = like("mother", "মোটাসোটা খালা", (r) => ({
  skin: FAT_SKIN(r), build: "heavy", scale: 0.95, hair: r.pick(["bun", "ghomta"] as const), hairColor: r.pick(HAIR),
  outfit: "saree", top: r.pick(SHIRT), bottom: r.pick(SAREE), accent: r.pick(SAREE), footwear: "sandal", pattern: r.pick(["floral", "dot", "stripe"] as const),
}));
ARCHS.oneLegMan = like("uncle", "এক-পা-নেই (ক্রাচ হাতে)", (r) => ({
  skin: darkSkin(r), build: r.pick(["slim", "mid"] as const), hair: "short", hairColor: r.pick(HAIR), beard: r.pick(["stubble", "moustache"] as const),
  outfit: "shirt-pant", top: r.pick(["#c9c2b0", "#9fb6c8", "#d9d2c0"]), bottom: r.pick(PANT), accent: "#a14f3b", footwear: "sandal", quirk: "one-leg", pattern: "weave",
}));
ARCHS.blindElder = like("grandpa", "অন্ধ বৃদ্ধ (সাদা লাঠি)", (r) => ({
  skin: anySkin(r), build: "slim", scale: 0.94, hair: r.pick(["tupi", "thin"] as const), hairColor: r.pick(GREY), beard: "beard", beardColor: "#e8e4ea",
  wrinkles: true, outfit: "panjabi", top: r.pick(["#f1ece0", "#e8e4d6"]), bottom: "#f2ece0", accent: "#ffffff", footwear: "sandal", quirk: "blind",
}));
ARCHS.greyUncle = like("uncle", "পাকা-চুলের মধ্যবয়সী", (r) => ({
  skin: anySkin(r), build: r.pick(["mid", "stocky"] as const), hair: r.pick(["thin", "short"] as const), hairColor: r.pick(GREY), beard: r.pick(["moustache", "stubble"] as const), beardColor: "#a39ca6",
  glasses: r.chance(0.6), wrinkles: true, outfit: r.pick(["shirt-pant", "panjabi"] as const), top: r.pick(SHIRT_QUIET), bottom: r.pick(PANT), accent: "#a14f3b", footwear: "shoes", pattern: r.pick(["check", "stripe", "weave"] as const),
}));
ARCHS.imam = like("uncle", "ইমাম/হুজুর (লম্বা দাড়ি)", (r) => ({
  skin: anySkin(r), build: "mid", hair: "tupi", hairColor: "#2b1d33", beard: "beard", beardColor: r.pick(["#2b1d33", "#8f8a95", "#d8d4da"]), glasses: r.chance(0.3),
  outfit: "panjabi", top: r.pick(["#f4f1ea", "#e6efe8", "#dfe6f0"]), bottom: "#f4f1ea", accent: "#ffffff", footwear: "sandal",
}));
ARCHS.genZBoy = like("teenBoy", "জেন-জি ছেলে (ট্রেন্ডি)", (r) => ({
  skin: anySkin(r), build: r.pick(["slim", "mid"] as const), scale: r.range(0.94, 1.0), hair: r.pick(["curly", "short", "crop"] as const), hairColor: r.pick(HAIR),
  outfit: "tshirt-pant", top: r.pick(["#1f2a44", "#d9503f", "#2f7f7a", "#e3a83b", "#8e5aa8"]), bottom: r.pick(["#3b4a6b", "#2f3a4f", "#6b6f78"]), accent: r.pick(["#fff3df", "#e3a83b"]), footwear: "shoes", backpack: r.chance(0.5), glasses: r.chance(0.2), pattern: r.pick(["plain", "stripe", "weave"] as const),
}));
ARCHS.dhakaGirl = like("youngWoman", "ঢাকার আধুনিক মেয়ে (জিন্স-টপ)", (r) => ({
  skin: r.pick(SKIN.slice(0, 5)), build: "slim", scale: 0.97, hair: r.pick(["ponytail", "long", "curly", "bob"] as const), hairColor: r.pick([...HAIR, "#5a3b2c"]), glasses: r.chance(0.25),
  outfit: "jeans-top", top: r.pick(["#f3f0ea", "#d9708a", "#2f7f7a", "#e3a83b", "#1f2a44", "#c9573b"]), bottom: r.pick(["#3b5b8c", "#2f4a7a", "#1f2a44", "#4a6a9a"]), accent: "#3a2f28", footwear: r.pick(["shoes", "sandal"] as const), bag: true, pattern: r.pick(["plain", "stripe", "dot", "weave"] as const),
}));
ARCHS.dhakaKurti = like("youngWoman", "ঢাকার তরুণী (কুর্তি-জিন্স)", (r) => ({
  skin: r.pick(SKIN.slice(0, 5)), build: r.pick(["slim", "mid"] as const), scale: 0.97, hair: r.pick(["bob", "ponytail", "long", "curly"] as const), hairColor: r.pick([...HAIR, "#5a3b2c"]), glasses: r.chance(0.35),
  outfit: "kurti-jeans", top: r.pick(KAMEEZ), bottom: r.pick(["#3b5b8c", "#2f4a7a", "#1f2a44"]), accent: r.pick(["#fff3df", "#e3a83b"]), footwear: "shoes", bag: true, pattern: r.pick(["floral", "dot", "stripe"] as const),
}));
ARCHS.sareeLady = like("mother", "শাড়ি-পরা শিক্ষিত নারী", (r) => ({
  skin: anySkin(r), build: r.pick(["slim", "mid"] as const), scale: 0.97, hair: r.pick(["bob", "bun", "long"] as const), hairColor: r.pick(HAIR), glasses: r.chance(0.4),
  outfit: "saree", top: r.pick(SHIRT_QUIET.concat(["#7a3d4d", "#2e6b57"])), bottom: r.pick(SAREE), accent: r.pick(SAREE), footwear: "shoes", bag: r.chance(0.6), pattern: r.pick(["floral", "dot", "stripe"] as const),
}));
ARCHS.thinGranny = like("grandma", "পাকা-পাতলা-চুলের দাদি", (r) => ({
  skin: anySkin(r), build: "slim", scale: 0.88, hair: "thin", hairColor: r.pick(GREY), glasses: r.chance(0.7), wrinkles: true,
  outfit: "saree", top: r.pick(["#a14f63", "#6b6f8c", "#8e7a5a"]), bottom: r.pick(SAREE_QUIET), accent: r.pick(["#a14f63", "#5b7a9c"]), footwear: "sandal", pattern: "stripe",
}));

// ───────── v6: নতুন ক্যারেক্টার-ডিজাইনার অপশন (বেবি, হ্যান্ডসাম, স্টাইলিশ, ইন্টারেস্টিং) ─────────
ARCHS.babyBoy = like("boyChild", "বেবি ছেলে (দুধের শিশু)", (r) => ({
  skin: r.pick(SKIN.slice(0, 5)), build: "mid", scale: 0.52, hair: "crop", hairColor: "#2b1d33", outfit: "frock",
  top: r.pick(["#f6e6a8", "#bfe0d6", "#f2c6c0", "#c9d8f0"]), bottom: "#fff3df", accent: "#fff3df", footwear: "barefoot", pattern: "dot",
}), { tags: ["kid", "baby", "family", "passerby"] });
ARCHS.babyGirl = like("girlChild", "বেবি মেয়ে (কাজল-টিপ)", (r) => ({
  skin: r.pick(SKIN.slice(0, 5)), build: "mid", scale: 0.5, hair: r.pick(["twin", "bob"] as const), hairColor: "#1f1722", ribbon: r.pick(["#d9503f", "#e3a83b", "#d9708a"]),
  outfit: "frock", top: r.pick(["#f2a9b8", "#f6e6a8", "#b9a6dc", "#a8d8c8"]), bottom: "#fff3df", accent: "#fff3df", footwear: "barefoot", pattern: "floral",
}), { tags: ["kid", "baby", "family", "passerby"] });
ARCHS.handsomeMan = like("officeman", "হ্যান্ডসাম যুবক (পরিপাটি)", (r) => ({
  skin: r.pick(SKIN.slice(0, 5)), build: "mid", scale: 1.04, hair: r.pick(["short", "curly"] as const), hairColor: "#1f1722", beard: r.pick(["stubble", "none", "stubble"] as const), beardColor: "#2b1d33",
  glasses: r.chance(0.2), outfit: r.pick(["shirt-pant", "panjabi"] as const), top: r.pick(["#1f2a44", "#2f5f6b", "#f3efe6", "#6a2f3f"]), bottom: r.pick(["#2f3a4f", "#23252e", "#e8e2d2"]), accent: "#e3a83b", footwear: "shoes", pattern: "weave",
}), { tags: ["handsome", "adult", "male", "passerby", "customer", "family"] });
ARCHS.glamWoman = like("youngWoman", "স্টাইলিশ নারী (গ্ল্যামারাস শাড়ি)", (r) => ({
  skin: r.pick(SKIN.slice(0, 5)), build: "slim", scale: 1.0, hair: r.pick(["long", "curly", "ponytail"] as const), hairColor: r.pick(["#1f1722", "#3a2218", "#5a3b2c"]), glasses: r.chance(0.15),
  outfit: "saree", top: r.pick(["#7a1f3d", "#1f4a5a", "#111118"]), bottom: r.pick(["#b3263f", "#1f5a8a", "#6a2a8a", "#d9a21f"]), accent: "#e8c25a", footwear: "shoes", bag: true, pattern: "floral",
}), { tags: ["glam", "adult", "female", "passerby", "customer", "family"] });
ARCHS.rockerGirl = like("youngWoman", "ইন্টারেস্টিং তরুণী (কিউট-কুল)", (r) => ({
  skin: r.pick(SKIN.slice(0, 5)), build: "slim", scale: 0.96, hair: r.pick(["twin", "bob", "curly"] as const), hairColor: r.pick(["#1f1722", "#6a2a3a", "#2a3a6a"]), glasses: true, ribbon: "#e3a83b",
  outfit: "jeans-top", top: r.pick(["#111118", "#8e5aa8", "#e3a83b"]), bottom: "#23305a", accent: "#e3a83b", footwear: "shoes", bag: true, pattern: "stripe",
}), { tags: ["quirky", "adult", "female", "passerby", "customer", "kid"] });
ARCHS.quirkyPoet = like("uncle", "ইন্টারেস্টিং কবি-চাচা (ঝোলা-কাঁধে)", (r) => ({
  skin: anySkin(r), build: "slim", scale: 1.0, hair: "curly", hairColor: r.pick(["#2b1d33", "#8f8a95"]), beard: "beard", beardColor: "#6f6a75", glasses: true,
  outfit: "panjabi", top: r.pick(["#c9573b", "#5b7a4a", "#3b5b8c", "#b88a2a"]), bottom: "#f2ece0", accent: "#fff3df", footwear: "sandal", bag: true, pattern: "stripe",
}), { tags: ["quirky", "adult", "male", "elder", "passerby", "customer"] });
ARCHS.dadiBoy = like("boyChild", "দুষ্টু ছোট ছেলে (লুঙ্গি-গেঞ্জি)", (r) => ({
  skin: r.pick(SKIN.slice(1, 6)), build: "slim", scale: 0.7, hair: "crop", hairColor: "#1f1722", outfit: "lungi-genji", top: r.pick(["#f3f0ea", "#e3a83b"]), bottom: r.pick(LUNGI), accent: "#d9503f", footwear: "barefoot", pattern: "check",
}), { tags: ["kid", "quirky", "family", "passerby"] });
export const ALT: Record<string, string[]> = {
  officeman: ["greyUncle", "fatUncle", "genZBoy", "handsomeMan"],
  uncle: ["fatUncle", "greyUncle", "imam", "oneLegMan", "quirkyPoet"],
  grandpa: ["blindElder", "greyUncle"],
  grandma: ["thinGranny"],
  mother: ["fatAunty", "sareeLady"],
  youngWoman: ["dhakaGirl", "dhakaKurti", "sareeLady", "glamWoman", "rockerGirl"],
  teenBoy: ["genZBoy"],
  teenGirl: ["dhakaKurti", "rockerGirl"],
  boyChild: ["dadiBoy", "babyBoy"],
  girlChild: ["babyGirl"],
  farmer: ["oneLegMan", "blindElder"],
  chaiwala: ["fatUncle"],
  vegsellerwoman: ["fatAunty"],
};

export const ARCHETYPES = Object.keys(ARCHS);
export const archLabel = (id: string) => ARCHS[id]?.label ?? id;
export const archTags = (id: string) => ARCHS[id]?.tags ?? [];

function makeFace(seed: number, id: string, age: string, gender: string, build: string): import("./types").FaceShape {
  const r = rng(seed * 7 + hashStr(id + "face"));
  const u = (a: number, b: number) => a + r.next() * (b - a);
  const kid = age === "child";
  return {
    w: u(0.9, 1.1) * (build === "stocky" ? 1.05 : build === "slim" ? 0.95 : 1),
    h: u(0.93, 1.08) * (kid ? 0.96 : 1),
    jaw: gender === "m" ? u(0.15, 0.9) : u(0, 0.45),
    eyeGap: u(0.9, 1.12),
    eyeSize: kid ? u(1.0, 1.14) : u(0.86, 1.08),
    eyeTilt: u(-4, 6),
    nose: Math.floor(r.next() * 4) as 0 | 1 | 2 | 3,
    brow: u(0.75, 1.5),
    ear: u(0.75, 1.3),
    mouthW: u(0.82, 1.18),
    cheek: u(0, 1),
  };
}

function pickPattern(r: R, outfit: string): NonNullable<CharSpec["pattern"]> {
  if (outfit === "saree") return r.pick(["floral", "dot", "stripe", "weave"] as const);
  if (outfit === "salwar" || outfit === "frock") return r.pick(["floral", "dot", "weave", "stripe"] as const);
  if (outfit === "shirt-pant" || outfit === "lungi-shirt" || outfit === "panjabi") return r.pick(["weave", "check", "stripe", "weave", "weave"] as const);
  if (outfit === "tshirt-pant") return r.pick(["plain", "stripe", "dot"] as const);
  return "weave";
}

/** স্পিচ-বাবলের রং = চরিত্রের পোশাকের রং (পড়ার মতো গাঢ় করে) – কে কথা বলছে সহজে চেনা যায় */
export const bubbleInk = (top: string, fallback: string) => {
  if (!top.startsWith("#") || top.length < 7) return fallback;
  const n = parseInt(top.slice(1, 7), 16);
  let rr = (n >> 16) & 255, gg = (n >> 8) & 255, bb = n & 255;
  const lum = (0.299 * rr + 0.587 * gg + 0.114 * bb) / 255;
  const k = lum > 0.38 ? 0.38 / lum : 1; // উজ্জ্বল রং গাঢ় করা
  rr = Math.round(rr * k); gg = Math.round(gg * k); bb = Math.round(bb * k);
  return "#" + [rr, gg, bb].map((v) => v.toString(16).padStart(2, "0")).join("");
};

export function makeCharacter(archId: string, seed: number, id: string, used: Set<string>): CharSpec {
  const a = ARCHS[archId];
  const r = rng(seed ^ hashStr(id + archId));
  const g = a.gen(r);
  if (!a) throw new Error(archId);
  // নারীদের মাথা কখনো ফাঁকা/টাক নয়: পাতলা/টাক স্টাইল → খোঁপা, টাক → বব
  if (a.gender === "f") {
    if (g.hair === "thin") g.hair = "bun";
    if (g.hair === "bald") g.hair = "bob";
  }
  const top = g.top ?? r.pick(SHIRT);
  const pool =
    a.age === "child" ? (a.gender === "m" ? NAMES.cm : NAMES.cf) : a.age === "elder" ? (a.gender === "m" ? NAMES.em : NAMES.ef) : a.gender === "m" ? NAMES.m : NAMES.f;
  let name = r.pick(pool);
  for (let i = 0; i < 12 && used.has(name); i++) name = r.pick(pool);
  used.add(name);
  return {
    id,
    name,
    archetype: archId,
    archetypeLabel: a.label,
    tags: a.tags,
    age: a.age,
    gender: a.gender,
    build: g.build ?? "mid",
    scale: g.scale ?? 1,
    skin: g.skin ?? SKIN[2],
    hair: g.hair ?? "short",
    hairColor: g.hairColor ?? HAIR[0],
    beard: g.beard ?? "none",
    beardColor: g.beardColor ?? "#2b1d33",
    glasses: g.glasses ?? false,
    wrinkles: g.wrinkles ?? false,
    outfit: g.outfit ?? "shirt-pant",
    top,
    topLight: shade(top.startsWith("#") ? top : "#888888", 38),
    bottom: g.bottom ?? "#3a3a3f",
    accent: g.accent ?? "#d9503f",
    footwear: g.footwear ?? "sandal",
    gamchha: g.gamchha ?? false,
    backpack: g.backpack ?? false,
    ribbon: g.ribbon,
    color: bubbleInk(top, r.pick(BUBBLE)),
    face: makeFace(seed, id + archId, a.age, a.gender, g.build ?? "mid"),
    quirk: g.quirk,
    bag: g.bag,
    pattern: g.pattern ?? pickPattern(r, g.outfit ?? "shirt-pant"),
  };
}

/** Cast a story: every slot gets an archetype from its pool + a unique look, driven by `seed`. */
export function castStory(story: Story, seed: number): CastMember[] {
  const used = new Set<string>();
  const r = rng(seed * 31 + hashStr(story.key));
  const usedArch = new Set<string>();
  return story.roles.map((slot) => {
    let arch = r.pick(slot.pool);
    // বৈচিত্র্য: একই ভূমিকায় প্রায়ই ভিন্ন ধরনের মানুষ (মোটা, পাকা-চুল, আধুনিক, দৃষ্টিহীন…)
    const alt = ALT[arch];
    if (alt && r.chance(0.5) && !slot.name) arch = r.pick(alt);
    for (let i = 0; i < 6 && usedArch.has(arch) && slot.pool.length > 1; i++) arch = r.pick(slot.pool);
    usedArch.add(arch);
    const spec = makeCharacter(arch, seed + hashStr(slot.id), slot.id, used);
    if (slot.name) spec.name = slot.name;
    if (slot.tweak) Object.assign(spec, slot.tweak);
    return { id: slot.id, spec, spot: slot.spot, props: slot.props ?? [], hidden: !!slot.hidden, profile: makeProfile(spec) };
  });
}
