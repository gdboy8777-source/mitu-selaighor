import type { Action, Emotion, GestureName, Story } from "./types";
import { LAB_STORIES } from "./testStories";
import { V10_STORIES } from "./stories10";
import { V13_STORIES } from "./stories13";

// ───────────────────────────────────────────────────────────────────────────
//  STORIES = pure data. A story talks about ROLES (not fixed characters):
//  the cast of each slot is picked from a pool of archetypes + a seed,
//  so the same story can be shot again and again with different people.
// ───────────────────────────────────────────────────────────────────────────

type Extra = { emo?: Emotion; g?: GestureName; pointAt?: string };
const say = (who: string, to: string | string[], text: string, x: Extra = {}): Action => ({ t: "say", who, to, text, ...x });
const nar = (text: string, dur?: number): Action => ({ t: "narrate", text, dur });
const wait = (frames: number): Action => ({ t: "wait", frames });

const teaStall: Story = {
  key: "tea-stall",
  title: "চায়ের দোকানের সকাল",
  en: "Morning at the tea stall",
  scene: "tea-stall",
  logline: "কাউন্টারের ওপারে চা বানানো, কাপ হাতবদল, বেঞ্চে খবরের কাগজ — প্রত্যেকে নিজের জায়গায়, নিজের কাজে।",
  roles: [
    { id: "seller", pool: ["chaiwala"], spot: "counter" },
    { id: "reader", pool: ["uncle", "grandpa"], spot: "bench-R", props: ["newspaper"] },
    { id: "guest", pool: ["rickshaw", "farmer", "officeman"], spot: "front-counter", props: ["money"], hidden: true },
  ],
  beats: [
    nar("সকাল আটটা। রহমানিয়া চা স্টলে কেটলি থেকে ধোঁয়া উঠছে, আর বেঞ্চে বসে খবরের কাগজ পড়ছেন একজন মুরুব্বি।"),
    say("reader", "seller", "আরে {seller}, শুনেছ? কাগজে লিখেছে, চালের দাম নাকি আবার বাড়বে!", { emo: "worried" }),
    say("seller", "reader", "কী বলেন মুরুব্বি! আমার দোকানে তো চিনির দামই সামলাতে পারি না!", { emo: "surprised", g: "explain" }),
    { t: "par", actions: [{ t: "enter", who: "guest", from: "right", to: "front-counter" }, nar("এমন সময় ক্লান্ত পায়ে এক পথচারী এসে দাঁড়াল দোকানের সামনে।")] },
    say("guest", "seller", "ভাই, এক কাপ দুধ-চা দেন তো। সকাল থেকে পেটে এক ফোঁটা পানিও পড়েনি!", { emo: "tired" }),
    say("seller", "guest", "এই যে, এক্ষুনি দিচ্ছি। কেটলিতে গরম চা তৈরিই আছে!", { emo: "happy", g: "open" }),
    { t: "take", who: "seller", prop: "cup", from: "cups" },
    { t: "give", from: "seller", to: "guest", prop: "cup", by: "none" },
    { t: "use", who: "guest", kind: "drink" },
    say("guest", "seller", "আহ্! এই না হলে সকাল!", { emo: "happy" }),
    say("reader", "guest", "শুনেছেন ভাই, চালের দাম নাকি আবার বাড়ছে?", { emo: "worried" }),
    say("guest", "reader", "দাম বাড়ুক মুরুব্বি, চা তো খেতেই হবে! হা হা হা!", { emo: "laugh" }),
    say("seller", "guest", "ভাই, চা-বিস্কুট মিলিয়ে দশ টাকা।"),
    { t: "give", from: "guest", to: "seller", prop: "money", by: "none" },
    { t: "use", who: "seller", kind: "count" },
    say("seller", ["guest", "reader"], "আবার আসবেন, ভাই!", { emo: "happy", g: "wave" }),
    // v13: "আবার আসবেন" বলার পর অতিথি সত্যিই হেঁটে চলে যায় (আগে সে দাঁড়িয়েই থাকত)
    { t: "exit", who: "guest", via: "left", wave: true, glance: "seller" },
    nar("চা আর গল্প — দুটো মিলেই বাংলার সকাল।"),
  ],
};

const courtyard: Story = {
  key: "courtyard",
  title: "পরীক্ষার ফল",
  en: "The exam result",
  scene: "courtyard",
  logline: "রোদেলা উঠানে মটরশুঁটি ছাড়াতে ছাড়াতে নানির গল্প, রান্নাঘর থেকে আসা পিঠার থালা — আর ছুটে আসা শিশু।",
  roles: [
    { id: "nani", pool: ["grandma"], spot: "pidi", props: ["bowl"] },
    { id: "mother", pool: ["mother"], spot: "kitchen", props: ["plate"] },
    { id: "kid", pool: ["boyChild", "girlChild"], spot: "yard-right", hidden: true },
  ],
  beats: [
    nar("দুপুরবেলা। উঠানে নরম রোদ, বারান্দার সামনে পিঁড়িতে বসে {nani} মটরশুঁটি ছাড়াচ্ছেন।"),
    say("nani", "hens", "ওরে, মুরগির বাচ্চাগুলো আবার ছড়িয়ে পড়ল দেখছি!", { emo: "grumpy" }),
    say("mother", "nani", "আম্মা, পিঠা প্রায় হয়ে এল। একটু অপেক্ষা করেন।", { emo: "happy" }),
    { t: "par", actions: [{ t: "enter", who: "kid", from: "right", to: { near: "nani", gap: 290 } }, nar("হঠাৎ উঠানের মুখে স্কুলব্যাগ কাঁধে ছুটে এল {kid}।")] },
    say("kid", "nani", "নানু নানু! জানো, আজ পরীক্ষায় আমি অঙ্কে একশোতে একশো পেয়েছি!", { emo: "happy", g: "explain" }),
    say("nani", "kid", "বলিস কী! আমার সোনা মানিক! কাছে আয়, দেখি তোকে।", { emo: "surprised" }),
    say("mother", "kid", "আগে হাত-মুখ ধুয়ে নে, তোর জন্য গরম পিঠা বানিয়েছি।", { emo: "happy" }),
    { t: "give", from: "mother", to: "kid", prop: "plate" },
    say("kid", "mother", "ওয়াও! ধন্যবাদ মা! পিঠার গন্ধেই পেট ভরে গেল!", { emo: "laugh" }),
    say("nani", "kid", "পিঠা খাবি, কিন্তু আগে বল — কাল থেকে পড়াশোনা আরও করবি তো?", { emo: "grumpy" }),
    say("kid", "nani", "আচ্ছা নানু, কথা দিলাম!", { emo: "shy", g: "chest" }),
    nar("উঠানে সেদিন পিঠার গন্ধ আর হাসির আওয়াজ ছড়িয়ে পড়ল।"),
  ],
};

const ghat: Story = {
  key: "ghat",
  title: "শেষ খেয়া",
  en: "The last ferry",
  scene: "ghat",
  logline: "গোধূলির ঘাটে নৌকা দুলছে, মাঝি নিজের নৌকায় দাঁড়িয়ে — ভাড়া হাতবদল, ছুটে আসা একজন ছোট্ট যাত্রী।",
  roles: [
    { id: "boatman", pool: ["boatman"], spot: "boat-stand", props: ["oar"] },
    { id: "passenger", pool: ["youngWoman", "hijabi", "mother", "officeman", "farmer"], spot: "ghat-B", props: ["bag", "money"] },
    { id: "kid", pool: ["boyChild", "girlChild", "teenBoy"], spot: "bank-C", hidden: true },
  ],
  beats: [
    nar("গোধূলির আলোয় নদীর জল লাল হয়ে আছে। ঘাটে বাঁধা নৌকায় মাঝি শেষ যাত্রীর অপেক্ষা করছে।"),
    say("boatman", "passenger", "ওপারে যাবেন নাকি? শেষ খেয়া কিন্তু এখনই ছাড়ছি!", { emo: "happy", g: "beckon" }),
    say("passenger", "boatman", "হ্যাঁ ভাই, যাব। ভাড়া কত?"),
    say("boatman", "passenger", "বিশ টাকা। আকাশের অবস্থা ভালো না, তাড়াতাড়ি উঠে পড়ুন।", { emo: "worried", g: "point", pointAt: "sky" }),
    { t: "give", from: "passenger", to: "boatman", prop: "money", by: "none" },
    say("boatman", "passenger", "ঠিক আছে, আল্লাহ ভরসা।", { emo: "happy" }),
    { t: "par", actions: [{ t: "enter", who: "kid", from: "right", to: "bank-C" }, nar("ঠিক তখনই পাড় ধরে ছুটে এল এক ছোট্ট যাত্রী।")] },
    say("kid", "boatman", "মাঝিচাচা, আমাকেও নেবে? মা ওপারে অপেক্ষা করছে!", { emo: "worried", g: "explain" }),
    say("boatman", "kid", "ছোট মানুষ, তোমার ভাড়া লাগবে না। উঠে বসো, কিন্তু একদম নড়বে না!", { emo: "laugh", g: "beckon" }),
    say("passenger", "boatman", "দেরি করবেন না ভাই, মেঘ কিন্তু ঘনিয়ে আসছে।", { emo: "worried" }),
    { t: "par", actions: [{ t: "sit", who: "boatman", spot: "stern-sit" }, nar("দূরে সূর্য ডুবছে, আর ছোট্ট নৌকা ধীরে ধীরে ঢেউয়ের দিকে এগোল।")] },
    wait(30),
  ],
};

const bazaar: Story = {
  key: "bazaar",
  title: "বাজারের দরদাম",
  en: "Bargaining at the bazaar",
  scene: "bazaar",
  logline: "দুই দোকানি, একজন ক্রেতা — দাম নিয়ে টানাটানি, টাকা আর থলের লেনদেন, ভিড়ের মধ্যেও সবাই নিজের জায়গায়।",
  roles: [
    { id: "vendor", pool: ["vegseller", "vegsellerwoman"], spot: "veg-stall" },
    { id: "fishmonger", pool: ["fishseller"], spot: "fish-stall" },
    { id: "shopper", pool: ["mother", "hijabi", "youngWoman"], spot: "cust-A", props: ["basket", "money"], hidden: true },
  ],
  beats: [
    nar("বাজারের সকাল। ইলিশের গন্ধ, সবজির হাঁকডাক, আর দরদামের তুমুল কোলাহল।"),
    say("vendor", "crowd", "টাটকা সবজি! লাল টমেটো! আসুন আসুন, সস্তায় দিচ্ছি!", { emo: "happy", g: "beckon" }),
    { t: "par", actions: [{ t: "enter", who: "shopper", from: "left", to: "cust-A" }, nar("ঝুড়ি হাতে এক ক্রেতা এসে দাঁড়াল সবজির দোকানের সামনে।")] },
    say("shopper", "vendor", "ভাই, টমেটো কত করে কেজি?"),
    say("vendor", "shopper", "আশি টাকা, আপা। একদম টাটকা!", { emo: "happy", g: "open" }),
    say("shopper", "vendor", "কী! আশি? গত সপ্তাহেই তো ষাট ছিল!", { emo: "surprised" }),
    say("vendor", "shopper", "বৃষ্টিতে ক্ষেত ভেসে গেছে, কী করব বলুন? আপনার জন্য সত্তর।", { emo: "worried", g: "shrug" }),
    say("fishmonger", "shopper", "আপা, ইলিশ নেবেন? আজ সকালেই এসেছে পদ্মার ইলিশ!", { emo: "happy", g: "wave" }),
    say("shopper", "vendor", "একটু দাঁড়ান ভাই। ষাট হলে দুই কেজি নেব।", { emo: "grumpy" }),
    say("vendor", "shopper", "আচ্ছা আচ্ছা, আপনার জন্যই ষাট! আর কাউকে বলবেন না কিন্তু।", { emo: "laugh", g: "chest" }),
    { t: "give", from: "shopper", to: "vendor", prop: "money" },
    { t: "put", who: "vendor", prop: "money", at: "veg" },
    { t: "take", who: "vendor", prop: "bag", from: "veg" },
    { t: "give", from: "vendor", to: "shopper", prop: "bag", by: "receiver" },
    say("shopper", "vendor", "ধন্যবাদ ভাই, পরের সপ্তাহে আবার আসব।", { emo: "happy" }),
    say("fishmonger", "shopper", "আর আমার ইলিশ পড়েই রইল আপা!", { emo: "sad", g: "open" }),
    say("shopper", "fishmonger", "পরের বার, ইনশাআল্লাহ! হা হা হা!", { emo: "laugh" }),
    { t: "exit", who: "shopper", via: "left", glance: "vendor" },
    nar("বাজারের শব্দে আবার সব মিশে গেল — দরদাম চলতেই থাকল।"),
  ],
};

const flat: Story = {
  key: "flat",
  title: "লোডশেডিং",
  en: "Load-shedding evening",
  scene: "flat",
  logline: "ক্রিকেট ম্যাচের শেষ বলে হঠাৎ কারেন্ট চলে যায় — মোমের আলোয় পুরো পরিবার একসাথে।",
  roles: [
    { id: "dad", pool: ["officeman", "uncle"], spot: "sofa-R", props: ["phone"] },
    { id: "kid", pool: ["teenBoy", "teenGirl", "boyChild", "girlChild"], spot: "sofa-L" },
    { id: "mom", pool: ["mother"], spot: "kitchen-door", props: ["cup"] },
  ],
  beats: [
    { t: "par", actions: [nar("সন্ধ্যা সাতটা। ঢাকার ছোট্ট ফ্ল্যাটে বাংলাদেশের খেলা চলছে — শেষ ওভার, জিততে দরকার মাত্র সাত রান!"), { t: "look", who: "dad", at: "tv", dur: 70 }, { t: "look", who: "kid", at: "tv", dur: 70 }] },
    say("dad", "kid", "দেখ দেখ, এবার নির্ঘাত চার মারবে!", { emo: "happy", g: "explain" }),
    say("kid", "dad", "না বাবা, এবার ছক্কা! লিখে রাখো!", { emo: "happy", g: "explain" }),
    say("mom", "dad", "খেলা পরে দেখো, আগে চা-টা খেয়ে নাও। ঠান্ডা হয়ে যাচ্ছে।", { emo: "neutral" }),
    { t: "give", from: "mom", to: "dad", prop: "cup" },
    say("dad", "mom", "আহ্, বাঁচালে! তোমার হাতের চা-ই আলাদা।", { emo: "happy" }),
    { t: "use", who: "dad", kind: "drink" },
    say("kid", "mom", "আর আমার চা কই, মা?", { g: "open" }),
    say("mom", "kid", "আগে হোমওয়ার্ক দেখা, তারপর চা!", { emo: "grumpy" }),
    { t: "par", actions: [{ t: "look", who: "mom", at: "tv", dur: 40 }, say("dad", "kid", "ওই যে বল উঠেছে — মার মার মার—!", { emo: "surprised" })] },
    { t: "event", name: "blackout" },
    wait(24),
    say("dad", "kid", "আরে! কারেন্ট চলে গেল!", { emo: "angry" }),
    say("kid", "dad", "ধুর! শেষ বলটাই মিস হয়ে গেল!", { emo: "sad" }),
    say("mom", "kid", "চুপ করো তো। দাঁড়াও, মোমবাতি আনছি।", { emo: "neutral" }),
    { t: "walk", who: "mom", to: "kitchen-door" },
    { t: "take", who: "mom", prop: "candle", from: "kitchen" },
    { t: "par", actions: [{ t: "event", name: "candle" }, { t: "walk", who: "mom", to: { near: "dad", gap: 245 } }] },
    say("mom", ["dad", "kid"], "এই যে আলো। আজ আর টিভি নয়, সবাই মিলে গল্প করো।", { emo: "happy" }),
    say("kid", "dad", "বাবা, তুমি ছোটবেলায় লোডশেডিংয়ে কী করতে?"),
    say("dad", "kid", "জোনাকি ধরতাম রে! আর ভূতের গল্প বলতাম, হা হা!", { emo: "laugh" }),
    nar("অন্ধকার হলেও মোমের আলোয় পুরো পরিবার সেদিন একসাথে হাসল।"),
  ],
};

const rainyHome: Story = {
  key: "rainy-home",
  title: "রাতের অপেক্ষা",
  en: "Waiting on a rainy night",
  scene: "rainy-home",
  logline: "বৃষ্টির রাতে ঘরে দুজন অপেক্ষা করছে; দরজা খুলে ভেজা মানুষটি ঢুকতেই গামছা হাতবদল হয়।",
  roles: [
    { id: "elder", pool: ["grandma"], spot: "cot-edge", props: ["stick"] },
    { id: "host", pool: ["mother", "youngWoman"], spot: "mid", props: ["towel"] },
    { id: "returner", pool: ["rickshaw", "farmer", "officeman", "uncle"], spot: "by-door", props: ["umbrella"], hidden: true },
  ],
  beats: [
    nar("শ্রাবণের রাত। টিনের চালে ঝমঝম বৃষ্টি, আর হারিকেনের আলোয় ঘরে দুজন অপেক্ষা করছে।"),
    say("elder", "host", "এত রাত হয়ে গেল, {returner} এখনো ফিরল না কেন?", { emo: "grumpy" }),
    say("host", "elder", "বৃষ্টির জন্য হয়তো দেরি হচ্ছে, চিন্তা করবেন না।", { emo: "worried" }),
    say("elder", "host", "চিন্তা? আমার না! শুধু ভাত ঠান্ডা হচ্ছে…", { emo: "grumpy" }),
    { t: "event", name: "thunder" },
    wait(30),
    {
      t: "par",
      actions: [
        { t: "event", name: "door-open" },
        nar("হঠাৎ দরজায় ধাক্কা — আর বৃষ্টির শব্দ ছাপিয়ে কারও পায়ের আওয়াজ।", 90),
        { t: "look", who: "elder", at: "door", dur: 70 },
        { t: "look", who: "host", at: "door", dur: 70 },
        { t: "seq", actions: [wait(26), { t: "enter", who: "returner", from: "door", to: "by-door" }] },
      ],
    },
    { t: "event", name: "door-close" },
    say("returner", "elder", "আসসালামু আলাইকুম! রাস্তায় হাঁটুজল ছিল।", { emo: "tired" }),
    say("host", "returner", "ইশ, পুরো ভিজে গেছো! এই নাও গামছা।", { emo: "worried" }),
    { t: "give", from: "host", to: "returner", prop: "towel" },
    { t: "use", who: "returner", kind: "wipe" },
    say("elder", "host", "যাক, এবার ভাত বাড়ো।", { emo: "happy" }),
    say("host", "elder", "জি, এক্ষুনি বাড়ছি।", { emo: "happy" }),
    nar("বৃষ্টি তখনও থামেনি — কিন্তু ঘরটা ভরে উঠল ভাতের ওমে।"),
  ],
};

// ───────── নতুন গল্প: ঘরের নানা কামরা + ড্রোন/বিশ্রামের শট ─────────
const bedtime: Story = {
  key: "bedroom",
  title: "মশারির ভেতরে গল্প",
  en: "Bedtime under the mosquito net",
  scene: "bedroom",
  logline: "ঘুমের আগে মশারি টাঙিয়ে মা-ছেলের গল্প, আর একটা মশা ঢুকে গেলে কী কাণ্ড!",
  roles: [
    { id: "mom", pool: ["mother", "sareeLady", "youngWoman"], spot: "bed-L" },
    { id: "kid", pool: ["boyChild", "girlChild"], spot: "bed-R" },
  ],
  beats: [
    nar("রাত দশটা। ঢাকার ফ্ল্যাটের শোবার ঘর — ফ্যান ঘুরছে, মশারি টাঙানো।"),
    say("kid", "mom", "মা, একটা গল্প বলো না — ভূতের গল্প!", { emo: "happy", g: "open" }),
    say("mom", "kid", "না, আজ আর ভূতের গল্প নয়। কাল পরীক্ষা, ঘুমাতে হবে।", { emo: "grumpy" }),
    say("kid", "mom", "প্লিজ মা, শুধু একটা... ছোট্ট একটা!", { emo: "sad", g: "open" }),
    say("mom", "kid", "আচ্ছা বাবা, ঠিক আছে। একবার এক গ্রামে...", { emo: "relieved" }),
    { t: "par", actions: [{ t: "act", who: "kid", kind: "lie" }, { t: "act", who: "mom", kind: "lie" }] },
    { t: "react", who: "kid", kind: "gasp", dur: 40 },
    { t: "par", actions: [{ t: "act", who: "kid", kind: "situp" }, { t: "act", who: "mom", kind: "situp" }] },
    say("kid", "mom", "মা! মশারির ভেতরে মশা ঢুকেছে!", { emo: "surprised", g: "point" }),
    say("mom", "kid", "কী! এত যত্ন করে গুঁজলাম! দাঁড়া, মারছি—", { emo: "angry", g: "open" }),
    { t: "react", who: "mom", kind: "shake", dur: 30 },
    say("kid", "mom", "হি হি, মা মশা মারতে গিয়ে নিজেই ঘুরে পড়ল!", { emo: "laugh" }),
    nar("মশা পালাল, আর দুজনের হাসিতে ঘুম আরও দূরে সরে গেল।"),
  ],
};
const flatKitchen: Story = {
  key: "kitchen-flat",
  title: "পোড়া ডিমের সকাল",
  en: "The burnt-omelette morning",
  scene: "kitchen-flat",
  logline: "অফিসের তাড়ায় সকালের নাশতা — ডিম পুড়ে যায়, আর সবার মুখে নানা অভিব্যক্তি।",
  roles: [
    { id: "mom", pool: ["mother", "sareeLady", "fatAunty"], spot: "stove" },
    { id: "dad", pool: ["officeman", "uncle", "fatUncle", "greyUncle"], spot: "stool-L" },
    { id: "kid", pool: ["teenBoy", "teenGirl", "boyChild", "girlChild", "genZBoy"], spot: "stool-R" },
  ],
  beats: [
    nar("সকাল সাড়ে সাতটা। রান্নাঘরে ডিমভাজার গন্ধ — আর অফিসের দেরি!"),
    say("dad", "mom", "দেরি হয়ে যাচ্ছে! নাশতা হলো?", { emo: "irritated", g: "explain" }),
    say("mom", "dad", "এই তো, এক মিনিট।", { emo: "neutral" }),
    { t: "look", who: "mom", at: "window", dur: 24 },
    say("kid", "mom", "মা, কেমন যেন পোড়া গন্ধ আসছে!", { emo: "worried", g: "point" }),
    say("mom", "kid", "হায় হায়! ডিম!", { emo: "surprised", g: "open" }),
    { t: "react", who: "dad", kind: "sigh", dur: 40 },
    say("dad", "mom", "আবার! গত সপ্তাহেও এই কাণ্ড!", { emo: "angry", g: "explain" }),
    say("mom", "dad", "তুমিই তো তাড়া দিচ্ছিলে, তাই তো মন অন্যদিকে গেল!", { emo: "restrained-anger", g: "point" }),
    { t: "react", who: "kid", kind: "shake", dur: 36 },
    say("kid", "dad", "বাবা, আমি তো পোড়া ডিম খেতে ভালোই বাসি!", { emo: "forced-smile" }),
    say("dad", "kid", "...হা হা। তুই-ই আমাকে বাঁচালি।", { emo: "embarrassed" }),
    nar("পোড়া ডিম আর হাসি দিয়েই শুরু হলো দিনটা।"),
  ],
};
const diningResult: Story = {
  key: "dining",
  title: "রেজাল্টের দিন",
  en: "Result day at the dining table",
  scene: "dining",
  logline: "ভাতের টেবিলে পরীক্ষার রেজাল্ট — রাগ, ভয়, অবাক আর শেষে স্বস্তি।",
  roles: [
    { id: "dad", pool: ["officeman", "uncle", "fatUncle", "greyUncle"], spot: "chair-L" },
    { id: "kid", pool: ["teenBoy", "teenGirl", "genZBoy"], spot: "chair-R" },
    { id: "mom", pool: ["mother", "fatAunty", "sareeLady"], spot: "serve" },
  ],
  beats: [
    nar("দুপুরের খাবার সাজানো। আজ স্কুলের রেজাল্ট বেরিয়েছে।"),
    { t: "par", actions: [{ t: "meal", who: "dad", at: "plate-L", bites: 2, dish: "rice-fish" }, { t: "meal", who: "kid", at: "plate-R", bites: 2, dish: "rice-egg" }] },
    say("dad", "kid", "রেজাল্ট কী হলো? সত্যি করে বল।", { emo: "suspicious", g: "explain" }),
    say("kid", "dad", "বাবা... গণিতে... একটু কম পেয়েছি।", { emo: "nervous" }),
    { t: "react", who: "dad", kind: "gasp", dur: 30 },
    say("dad", "kid", "কী?! কত পেয়েছিস?", { emo: "angry", g: "point" }),
    say("kid", "dad", "ছেচল্লিশ...", { emo: "embarrassed" }),
    say("mom", "dad", "আহ্, খাবার সময় এসব নয়। ছেলেটার মুখটা দেখো।", { emo: "worried", g: "open" }),
    say("dad", "mom", "তুমি সবসময় ওকে আশকারা দাও!", { emo: "restrained-anger" }),
    say("kid", "dad", "বাবা, বাকি সব বিষয়ে কিন্তু এ-প্লাস পেয়েছি!", { emo: "happy", g: "open" }),
    { t: "react", who: "dad", kind: "tilt", dur: 30 },
    say("dad", "kid", "...এ-প্লাস? সত্যি? আগে বলবি তো!", { emo: "disbelief" }),
    say("dad", "kid", "আচ্ছা, গণিতটা আমি দেখিয়ে দেব। এবার ভাত খা।", { emo: "relieved" }),
    { t: "par", actions: [{ t: "meal", who: "dad", at: "plate-L", bites: 3, dish: "rice-fish" }, { t: "meal", who: "kid", at: "plate-R", bites: 3, dish: "rice-egg" }] },
    nar("রাগ গলে গিয়ে টেবিলে আবার গরম ভাতের ধোঁয়া উঠল।"),
  ],
};

// ───────── v6 নতুন গল্প ─────────
const patiMealStory: Story = {
  key: "pati-meal",
  title: "দাওয়ায় পাটিতে ভাত",
  en: "Rice on the floor mat",
  scene: "pati-meal",
  logline: "পাটিতে আসন করে বসে হাত দিয়ে ভাত মেখে খাওয়া — থালার ভাত-মাছ ধীরে কমে, দাদা মোড়ায় বসে গল্প করেন।",
  roles: [
    { id: "dad", pool: ["farmer", "uncle", "fatUncle"], spot: "pati-L" },
    { id: "kid", pool: ["boyChild", "girlChild", "dadiBoy"], spot: "pati-R" },
    { id: "grandpa", pool: ["grandpa", "greyUncle"], spot: "mora" },
    { id: "mom", pool: ["mother", "fatAunty", "sareeLady"], spot: "serve" },
  ],
  beats: [
    nar("দুপুরের ভাত। দাওয়ায় পাটি বিছিয়ে সবাই আসন করে বসেছে।"),
    say("mom", "kid", "নে, গরম গরম খেয়ে নে। রুই মাছের ঝোল আছে।", { emo: "happy", g: "open" }),
    { t: "par", actions: [{ t: "meal", who: "dad", at: "plate-L", bites: 4, dish: "rice-fish" }, { t: "meal", who: "kid", at: "plate-R", bites: 4, dish: "rice-egg" }] },
    say("grandpa", "kid", "আস্তে আস্তে খা দাদুভাই, গলায় বাঁধবে।", { emo: "relieved", g: "talk" }),
    say("kid", "grandpa", "দাদু, মাছের কাঁটাটা বেছে দাও না!", { emo: "shy", g: "beg" }),
    say("dad", "kid", "নিজে বাছতে শেখ। হাতেই তো খাচ্ছিস!", { emo: "mischief", g: "thumbs" }),
    { t: "par", actions: [{ t: "meal", who: "dad", at: "plate-L", bites: 3, dish: "rice-fish" }, { t: "meal", who: "kid", at: "plate-R", bites: 3, dish: "rice-egg" }] },
    say("kid", "mom", "মা, আরেকটু ভাত!", { emo: "excited", g: "open" }),
    say("mom", "kid", "এই তো পেট ভরে খা।", { emo: "love" }),
    nar("থালা প্রায় ফাঁকা — তৃপ্তির ঢেকুর ওঠে।"),
  ],
};
const bathStory: Story = {
  key: "bath-yard",
  title: "নলকূপের গোসল",
  en: "Bathing at the tubewell",
  scene: "bath-yard",
  logline: "সকালবেলা নলকূপ চেপে পানি তুলে বালতি-মগে গোসল, পাশে গামছা কাঁধে অপেক্ষা।",
  roles: [
    { id: "dad", pool: ["farmer", "uncle"], spot: "pump" },
    { id: "kid", pool: ["boyChild", "dadiBoy", "girlChild"], spot: "bucket" },
    { id: "mom", pool: ["mother", "sareeLady"], spot: "yard-right" },
  ],
  beats: [
    nar("সকাল। উঠানের নলকূপে পানি তোলার আওয়াজ — কল-কল!"),
    { t: "act", who: "dad", kind: "pump" },
    say("dad", "kid", "নে, পানি এসেছে। এবার ভালো করে গোসল কর।", { emo: "happy", g: "open" }),
    { t: "act", who: "kid", kind: "pour" },
    say("kid", "dad", "উহ্‌! পানিটা বরফের মতো ঠান্ডা!", { emo: "surprised", g: "shrug" }),
    { t: "act", who: "kid", kind: "tremble", dur: 40 },
    say("mom", "kid", "তাড়াতাড়ি সাবান মেখে নে, স্কুলের দেরি হবে।", { emo: "irritated", g: "dismiss" }),
    { t: "act", who: "kid", kind: "pour" },
    say("kid", "mom", "আহ্‌! এবার আরামই লাগছে!", { emo: "joy" }),
    nar("গামছায় মাথা মুছে নতুন দিনের শুরু।"),
  ],
};
const labStory: Story = {
  key: "v6-lab",
  title: "অভিনয়-পরীক্ষাগার (v6)",
  en: "Acting lab: back-view, flips, actions",
  scene: "courtyard",
  logline: "ব্যাক-ভিউ, ফ্লিপ, ভয় দেখানো, থাপ্পড়, লাফ, বোঝা-বহন, নতুন অভিব্যক্তি — সব একসাথে।",
  roles: [
    { id: "a", pool: ["handsomeMan", "genZBoy", "officeman"], spot: "yard-center" },
    { id: "b", pool: ["glamWoman", "dhakaGirl", "youngWoman"], spot: "yard-right" },
    { id: "c", pool: ["babyBoy", "babyGirl", "boyChild"], spot: "door-step" },
  ],
  beats: [
    nar("ব্যাক-ভিউ: পেছন ফিরে কাজ, তারপর ফ্লিপ করে সামনে।"),
    { t: "turn", who: "a", to: "back", dur: 16 },
    { t: "act", who: "a", kind: "shoulder", dur: 90 },
    { t: "turn", who: "a", to: "front", dur: 16 },
    say("a", "b", "দেখি তো, তুমি কতটা সাহসী!", { emo: "devilish", g: "fist-shake" }),
    { t: "act", who: "a", kind: "scare", to: "b" },
    say("b", "a", "আআআ! ভূত! ", { emo: "fear", g: "hide-face" }),
    { t: "walk", who: "b", to: { near: "a", gap: 120 } }, // v10 COMBAT-RULE: মারার আগে নাগালের মধ্যে আসা
    { t: "act", who: "b", kind: "slap", to: "a" },
    say("a", "b", "উফ্‌! থাপ্পড় কেন মারলে?", { emo: "pain", g: "cover-mouth" }),
    { t: "par", actions: [{ t: "act", who: "c", kind: "cheer" }, say("c", "a", "হি হি, ভাইয়া মার খেয়েছে!", { emo: "excited" })] },
    say("b", "a", "ঠিক হয়েছে! এবার আমার কাছে মাফ চাও।", { emo: "menacing", g: "stop" }),
    { t: "act", who: "a", kind: "bow" },
    say("a", "b", "সরি, সরি! আর কখনো না।", { emo: "embarrassed", g: "pray" }),
    { t: "act", who: "b", kind: "jump" },
    say("b", "a", "যাও, মাফ করলাম!", { emo: "love", g: "thumbs" }),
    { t: "turn", who: "b", to: "back", dur: 16 },
    { t: "act", who: "b", kind: "kolshi", dur: 70 },
    nar("ব্যাক-ভিউতে কলসি নিয়ে ফিরে যাচ্ছে।"),
  ],
};

const cutaway = (key: string, scene: Story["scene"], title: string, en: string, logline: string, frames = 330): Story => ({
  key, scene, title, en, logline, roles: [], beats: [{ t: "wait", frames }],
});
const cutaways: Story[] = [
  cutaway("aerial-paddy", "aerial-paddy", "ড্রোন: সবুজ-সোনালি ধানক্ষেত", "Drone over paddy", "মারামারির পরে শান্ত শট — ড্রোন ধানক্ষেতের ওপর দিয়ে ভেসে চলে।"),
  cutaway("aerial-mustard", "aerial-mustard", "ড্রোন: হলুদ সরিষা ক্ষেত", "Drone over mustard", "শীতের সকালে সরিষাফুলের হলুদ গালিচা।"),
  cutaway("aerial-river", "aerial-river", "ড্রোন: নদী ও কাশবন", "Drone over river & kash", "নদীর বাঁকে কাশফুলের দোল।"),
  cutaway("paddy-eye", "paddy-eye", "ধানের শীষ — মাটির চোখে", "Ground-level paddy", "ধানের শীষ দুলছে, ফড়িং উড়ছে, আকাশে বক।"),
  cutaway("sky-peace", "sky-peace", "শান্ত গোধূলির আকাশ", "Peaceful dusk", "দৃশ্য বদলের আগে চোখের বিশ্রাম।", 300),
];

// ───────── v8 নতুন গল্প: আয়না ও রান্নাঘরের কাজ ─────────
const mirrorStory: Story = {
  key: "v8-mirror",
  title: "আয়নার সামনে",
  en: "In front of the mirror",
  scene: "bedroom",
  logline: "বেরোনোর আগে আয়নায় নিজেকে দেখা — পিঠ ফেরানো মানুষের মুখ প্রতিবিম্বে, আর ঘুরে দাঁড়ালে প্রতিবিম্বে পিঠ।",
  roles: [
    { id: "teen", pool: ["teenGirl", "genZBoy", "rockerGirl", "teenBoy"], spot: "mirror" },
    { id: "mom", pool: ["mother", "sareeLady"], spot: "door", hidden: true },
  ],
  beats: [
    nar("সকাল সাতটা। বেরোনোর আগে {teen} ড্রেসিং-টেবিলের আয়নার সামনে এসে দাঁড়াল।"),
    { t: "turn", who: "teen", to: "back", dur: 16 },
    { t: "act", who: "teen", kind: "mirror" },
    say("teen", "mom", "উফ, চুলটা কিছুতেই ঠিকমতো বসছে না!", { emo: "irritated" }),
    { t: "par", actions: [{ t: "enter", who: "mom", from: "door", to: { near: "teen", gap: 300 } }, nar("পেছন থেকে মা ঢুকলেন।")] },
    say("mom", "teen", "আয়নার সামনেই সারাদিন কাটাবি? বাস মিস হবে তো!", { emo: "grumpy", g: "point" }),
    { t: "turn", who: "teen", to: "front", dur: 14 },
    say("teen", "mom", "এই তো মা, শেষবার দেখে নিলাম। কেমন লাগছে?", { emo: "happy", g: "open" }),
    say("mom", "teen", "সুন্দর। যা, আর দেরি করিস না।", { emo: "happy" }),
    nar("আয়নায় তখন শুধু ওর পিঠ — ঘরটা আবার চুপচাপ।"),
  ],
};
const kitchenWork: Story = {
  key: "v8-kitchen",
  title: "রান্না আর বাসন ধোয়া",
  en: "Cooking & washing up",
  scene: "kitchen-flat",
  logline: "মা চুলায় ঝোল নাড়ছেন, থালা হাতবদল হয়ে সিংকে ধোয়া হচ্ছে — হাতের কাজগুলো এবার সত্যিকারের কাজের মতো।",
  roles: [
    { id: "mom", pool: ["mother", "sareeLady", "fatAunty"], spot: "stove", props: ["plate"] },
    { id: "kid", pool: ["teenGirl", "genZBoy", "teenBoy"], spot: "sink" },
  ],
  beats: [
    nar("দুপুরের রান্নাঘর। চুলায় মাংসের ঝোল ফুটছে, সিংকে বাসনের স্তূপ।"),
    // v12: মায়ের হাতের থালা আগে কাউন্টারে নামানো — রান্নার সময় এক হাতে থালা ধরে নাড়া নয়
    { t: "put", who: "mom", prop: "plate", at: "counter-plate" },
    { t: "walk", who: "mom", to: "stove" },
    { t: "par", actions: [{ t: "act", who: "mom", kind: "cook" }, { t: "act", who: "kid", kind: "wash" }, { t: "seq", actions: [wait(30), say("mom", "kid", "ঝোলে আরেকটু নুন লাগবে। তোর বাসন কতদূর?", { emo: "neutral" }), say("kid", "mom", "এই তো মা, শেষ করছি!", { emo: "happy" })] }] },
    say("mom", "kid", "এই থালাটা ধুয়ে দে, ভাত বাড়ব।", { emo: "neutral", g: "open" }),
    { t: "take", who: "mom", prop: "plate", from: "counter-plate" },
    { t: "give", from: "mom", to: "kid", prop: "plate" },
    // হাতবদলের পর দুজনেই নিজের কাজের জায়গায় ফেরে (চুলা/সিংক) — তারপর আবার কাজ
    { t: "par", actions: [{ t: "walk", who: "mom", to: "stove" }, { t: "walk", who: "kid", to: "sink" }] },
    { t: "par", actions: [{ t: "act", who: "kid", kind: "wash" }, { t: "act", who: "mom", kind: "cook" }] },
    say("kid", "mom", "মা, ঝোলের গন্ধে তো পেট চোঁ-চোঁ করছে!", { emo: "joy" }),
    say("mom", "kid", "আর পাঁচ মিনিট। হাত ধুয়ে বস।", { emo: "happy" }),
    nar("রান্নাঘরে ভাপ আর সাবানের ফেনা — আর দুজনের হাতের ছন্দ।"),
  ],
};

// ───────── v9: খেলার মাঠ ─────────
const playgroundStory: Story = {
  key: "v9-playground",
  title: "বিকেলের মাঠ",
  en: "Afternoon at the village field",
  scene: "playground",
  logline: "ফুটবল-ক্রিকেটের বিকেলে ঝালমুড়ির ভ্যান, বেঞ্চে বসা দাদুর কমেন্টারি — আর টাকা দিয়ে কেনার দৃশ্যে ক্রেতার পিঠ ক্যামেরার দিকে, দোকানির মুখ সামনে।",
  roles: [
    { id: "vendor", pool: ["vegseller", "farmer", "uncle"], spot: "van" },
    { id: "kidA", pool: ["boyChild", "teenBoy"], spot: "pitch-L" },
    { id: "kidB", pool: ["teenBoy", "boyChild", "genZBoy"], spot: "pitch-R", props: ["money"] },
    { id: "grandpa", pool: ["grandpa", "greyUncle"], spot: "bench-A" },
  ],
  beats: [
    nar("বিকেল পাঁচটা। গ্রামের মাঠে খেলা জমে উঠেছে, আকাশে ঘুড়ি উড়ছে।"),
    { t: "par", actions: [{ t: "act", who: "kidA", kind: "jump" }, say("kidA", "kidB", "এই {kidB}, বলটা এদিকে পাস দে!", { emo: "excited", g: "open" })] },
    say("grandpa", "kidA", "আরে, আমাদের সময়ে এমন লাথি মারলে বল সোজা পুকুরে যেত!", { emo: "laugh" }),
    say("kidB", "grandpa", "দাদু, আজ আমরা জিতবই! ঝালমুড়ি খেয়ে এসে দেখবেন!", { emo: "joy" }),
    { t: "walk", who: "kidB", to: "buy" },
    say("kidB", "vendor", "মামা, দশ টাকার ঝালমুড়ি দেন, ঝাল বেশি করে!", { emo: "excited" }),
    say("vendor", "kidB", "এই নাও বাবা, গরম গরম মাখিয়ে দিচ্ছি!", { emo: "happy", g: "open" }),
    { t: "give", from: "kidB", to: "vendor", prop: "money", by: "none" },
    { t: "use", who: "vendor", kind: "count" },
    say("vendor", ["kidB", "kidA"], "জিতে এসো, কাল ফ্রি!", { emo: "happy", g: "wave" }),
    { t: "act", who: "kidA", kind: "cheer" },
    nar("মাঠে ধুলো, আকাশে ঘুড়ি — বিকেলটা বাংলার নিজস্ব।"),
  ],
};
export const STORIES: Story[] = [teaStall, courtyard, ghat, bazaar, flat, rainyHome, bedtime, flatKitchen, diningResult, patiMealStory, bathStory, labStory, mirrorStory, kitchenWork, playgroundStory, ...V10_STORIES, ...V13_STORIES];
export const CUTAWAYS: Story[] = cutaways;
export { LAB_STORIES };
export const STORY_BY_KEY: Record<string, Story> = Object.fromEntries([...STORIES, ...CUTAWAYS, ...LAB_STORIES].map((s) => [s.key, s]));
