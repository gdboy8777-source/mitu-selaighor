import type React from "react";

export type Pt = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };

export type Emotion =
  | "neutral"
  | "happy"
  | "worried"
  | "grumpy"
  | "surprised"
  | "tired"
  | "sad"
  | "laugh"
  | "shy"
  | "angry"
  | "irritated"
  | "suspicious"
  | "disbelief"
  | "embarrassed"
  | "nervous"
  | "relieved"
  | "forced-smile"
  | "joy"
  | "disappointed"
  | "restrained-anger"
  // v6: নতুন অভিব্যক্তি
  | "fear" | "disgust" | "mischief" | "devilish" | "menacing" | "smug" | "love" | "crying"
  | "sleepy" | "pain" | "excited" | "proud" | "bored" | "awe"
  // v7: আরও অভিব্যক্তি
  | "wink" | "cheeky" | "yawn" | "confused" | "determined" | "giggle";

export type Hand = "L" | "R"; // L = screen-left, R = screen-right
export type MouthShape = "closed" | "A" | "O" | "E" | "teeth";

export type PropKind =
  | "cup"
  | "money"
  | "newspaper"
  | "towel"
  | "umbrella"
  | "basket"
  | "fish"
  | "tray"
  | "plate"
  | "bowl"
  | "phone"
  | "book"
  | "stick"
  | "oar"
  | "candle"
  | "bag"
  | "bat"
  | "notebook"
  | "pen";

export type GestureName =
  | "rest"
  | "talk"
  | "open"
  | "explain"
  | "point"
  | "chest"
  | "shrug"
  | "beckon"
  | "wave"
  | "scratch"
  | "clap"
  | "fan"
  | "count"
  | "fold"
  | "adjust"
  | "fidget"
  // v6: নতুন অঙ্গভঙ্গি
  | "pray" | "cover-mouth" | "head-hold" | "hips" | "stop" | "thumbs" | "hide-face" | "wipe-tears" | "dismiss" | "fist-shake" | "think" | "beg";

export type Age = "child" | "teen" | "adult" | "elder";
export type Build = "slim" | "mid" | "stocky" | "heavy";
export type HairStyle =
  | "short"
  | "crop"
  | "bun"
  | "braid"
  | "long"
  | "bald"
  | "tupi"
  | "hijab"
  | "ghomta"
  | "gamchha-head"
  | "twin"
  | "ponytail"
  | "bob"
  | "thin"
  | "curly";
export type Beard = "none" | "moustache" | "beard" | "stubble";
export type Outfit =
  | "lungi-genji"
  | "lungi-shirt"
  | "panjabi"
  | "shirt-pant"
  | "saree"
  | "salwar"
  | "frock"
  | "uniform-boy"
  | "uniform-girl"
  | "tshirt-pant"
  | "jeans-top"
  | "kurti-jeans";

export interface CharSpec {
  id: string;
  name: string;
  archetype: string;
  archetypeLabel: string;
  tags: string[];
  age: Age;
  gender: "m" | "f";
  build: Build;
  scale: number;
  skin: string;
  hair: HairStyle;
  hairColor: string;
  beard: Beard;
  beardColor: string;
  glasses: boolean;
  wrinkles: boolean;
  outfit: Outfit;
  top: string;
  topLight: string;
  bottom: string;
  accent: string;
  footwear: "barefoot" | "sandal" | "shoes";
  gamchha: boolean;
  backpack: boolean;
  ribbon?: string;
  color: string; // bubble accent
  /** মুখের গড়ন – প্রত্যেকের আলাদা (সেম-ফেস সিনড্রোম দূর) */
  face?: FaceShape;
  /** বিশেষ বৈশিষ্ট্য: এক পা নেই (ক্রাচ) / দৃষ্টিহীন (সাদা লাঠি, কালো চশমা) */
  quirk?: "one-leg" | "blind";
  /** জামার নকশা (টেক্সচার) */
  pattern?: "plain" | "check" | "stripe" | "dot" | "floral" | "weave";
  bag?: boolean;
}

export interface FaceShape {
  w: number; // মাথার প্রস্থ
  h: number; // মাথার উচ্চতা
  jaw: number; // 0 গোল … 1 চৌকো চোয়াল
  eyeGap: number;
  eyeSize: number;
  eyeTilt: number; // ডিগ্রি
  nose: 0 | 1 | 2 | 3;
  brow: number; // ভুরুর মোটা-ভাব
  ear: number;
  mouthW: number;
  cheek: number; // গালের ভরাট
}

export type SceneId =
  | "tea-stall" | "courtyard" | "ghat" | "bazaar" | "flat" | "rainy-home" | "street" | "lane"
  | "bedroom" | "kitchen-flat" | "dining"
  | "playground" | "pati-meal" | "bath-yard" | "aerial-paddy" | "aerial-mustard" | "aerial-river" | "paddy-eye" | "sky-peace";

/** বসার ধরন – প্রতিটির আলাদা ভঙ্গি (v6) */
export type SitPose = "chair" | "stool" | "mora" | "pidi" | "bench" | "sofa" | "cross" | "squat" | "bed-cross";
export interface Spot {
  id: string;
  kind: "stand" | "sit";
  /** বসার ধরন: চেয়ার / মোড়া / পিঁড়ি / আসন (cross) / উবু (squat) … */
  pose?: SitPose;
  x: number;
  y: number;
  seatH?: number;
  face: -1 | 1;
  why: string; // "reasoning of existence" – why a person is here
  roles: string[]; // archetype tags allowed here ("*" = anyone)
  floats?: boolean; // moves with the boat
  counter?: boolean; // stands behind a counter: customers keep their depth line when approaching
}

export interface SceneCtx {
  env?: import("./bd/light").Env;
  f: number;
  doorOpen: number;
  blackout: number;
  candle: number;
  flash: number;
  lightAt?: Pt;
  /** v9: মশারি টাঙানো আছে কি (আয়নার সামনে/দিনের দৃশ্যে নেই) */
  net?: boolean;
  /** v9: দৃশ্যের র‍্যান্ডম ভ্যারিয়েশন (০..১ সিড) */
  variant?: number;
  /** v12: এই ফ্রেমে কে কোন কাজের জায়গায় কাজ করছে (চুলা/সিংক জীবন্ত হয়) */
  work?: WorkCtx;
}

export interface Layer {
  key: string;
  y: number;
  node: React.ReactNode;
}

/** A moving obstacle (vehicle, cart…) – its floor footprint is known for every frame. */
export interface Mover {
  id: string;
  label: string;
  w: number; // footprint length along x
  d: number; // footprint depth (floor plane)
  at: (f: number) => Pt;
}

export interface SceneDef {
  id: SceneId;
  name: string;
  en: string;
  blurb: string;
  time: string;
  floor: { y0: number; y1: number; s0: number; s1: number };
  spots: Spot[];
  blocked: Rect[];
  points: Record<string, Pt>;
  entrances: Record<string, Pt>;
  bounds: { x0: number; x1: number };
  /** দূরের স্তর (আকাশ, দিগন্ত) – ক্যামেরা সরলে ধীরে সরে, ফলে 2.5D প্যারালাক্স */
  Far?: React.FC<{ ctx: SceneCtx }>;
  /** ভেতরের দৃশ্য? (আলো জানালা-নির্ভর) */
  interior?: boolean;
  /** এই দৃশ্যের স্বাভাবিক সময়/আবহাওয়া */
  defaultEnv?: Partial<import("./bd/light").Env>;
  Back: React.FC<{ ctx: SceneCtx }>;
  layers: (ctx: SceneCtx) => Layer[];
  Front?: React.FC<{ ctx: SceneCtx }>;
  /** গ্রেডিংয়ের পরে আঁকা আলো (বাতি, আগুনের আভা) – অন্ধকারেও উজ্জ্বল */
  Glow?: React.FC<{ ctx: SceneCtx }>;
  Overlay?: React.FC<{ ctx: SceneCtx }>;
  grade: { warm: string; dark: number };
  floatAt?: (f: number) => number;
  movers?: Mover[];
  /** v8: দেয়াল-আয়না – চরিত্রের প্রতিবিম্ব (উল্টো দিক) এতে আঁকা হয় */
  mirrors?: Mirror[];
  /** v12: কাজের জায়গা (চুলা-হাঁড়ি, সিংক/কল) — রান্না/ধোয়ার অ্যাকশন এখানেই হয় */
  work?: WorkStations;
  /** v17 WORK-SITES: গল্পের জন্য সক্রিয় স্থির স্টেশন (চুলা/পাটাতন/গরু/তুলসীমঞ্চ/ধানখেত/কাপড়ের দড়ি) — `motion/sites.tsx` */
  sites?: { kind: "chula" | "counter" | "cow" | "plant" | "crop" | "line"; x: number; y: number; face: 1 | -1; idx: number[] }[];
}
/** v12 WORKSTATION: দৃশ্যের আসল (ব্যাকগ্রাউন্ডের) চুলা/হাঁড়ি/সিংক — চরিত্র সেখানে গিয়ে কাজ করে; কোনো নতুন প্রপ আঁকা/বহন করা হয় না */
export interface WorkStations {
  /** হাঁড়ির মুখের (রিমের) কেন্দ্র, বিশ্ব-স্থানাঙ্কে */
  cook?: { x: number; rimY: number; rx: number; ry: number; spot: string };
  /** বেসিন/পানির উৎসের কেন্দ্র */
  wash?: { x: number; y: number; rx: number; spot: string };
}
export interface WorkCtx {
  cook?: { hand: Pt; tip: Pt; face: 1 | -1; s: number; skin: string; hand2?: Pt };
  wash?: { hands: { L: Pt; R: Pt }; s: number; skin: string; scrub: number };
}
export interface Mirror { x: number; y: number; w: number; h: number; arch?: boolean; wallY: number; layerY: number }

// ───────── script (story) model ─────────
export type Target = string | Pt;

export type Action =
  | { t: "narrate"; text: string; dur?: number }
  | {
      t: "say";
      who: string;
      to?: string | string[];
      text: string;
      emo?: Emotion;
      emo2?: Emotion; // secondary feeling for mixed emotions
      mix?: number; // weight of emo2 (0..1)
      g?: GestureName;
      pointAt?: string;
      gap?: number;
    }
  | { t: "emote"; who: string; emo: Emotion }
  | { t: "enter"; who: string; from: string; to: string | { near: string; gap?: number }; run?: boolean }
  | { t: "walk"; who: string; to: string | { near: string; gap?: number }; run?: boolean }
  | { t: "sit"; who: string; spot: string }
  | { t: "stand"; who: string }
  | { t: "give"; from: string; to: string; prop: PropKind; by?: "giver" | "receiver" | "none" }
  | { t: "take"; who: string; prop: PropKind; from: string }
  | { t: "use"; who: string; kind: "drink" | "wipe" | "count" }
  | { t: "put"; who: string; prop: PropKind; at: string }
  | { t: "write"; who: string; dur?: number }
  | { t: "eat"; who: string; bites?: number }
  | { t: "door"; who: string; op: "open" | "close" }
  | { t: "drop"; who: string; prop: PropKind }
  | { t: "react"; who: string; kind: "nod" | "shake" | "laugh" | "gasp" | "sigh" | "tilt"; dur?: number }
  | { t: "look"; who: string; at: string; dur: number }
  | { t: "event"; name: "blackout" | "candle" | "lights" | "door-open" | "door-close" | "thunder" }
  | { t: "wait"; frames: number }
  // v6
  | { t: "meal"; who: string; at: string | Pt; bites?: number; dish?: import("./extras").Dish }
  | { t: "act"; who: string; kind: import("./extras").ActKind; to?: string; dur?: number }
  | { t: "turn"; who: string; to: "front" | "back"; dur?: number }
  // v13 (পরিচালকের কাট): সত্যিকারের বিদায়/তোলা/আবেগ-ভিত্তিক অভিনয়
  /** প্রবেশপথ দিয়ে হেঁটে পর্দা থেকে বেরিয়ে যায় (থেমে দাঁড়ায় না); glance = যাওয়ার পথে একবার ফিরে তাকায়, wave = হাত নাড়ে */
  | { t: "exit"; who: string; via?: string; run?: boolean; glance?: string; wave?: boolean }
  /** মাটি থেকে জিনিস তোলা: ঝোঁকে, হাত বাড়ায়, ধরে, সোজা হয় — জিনিস হাতেই থাকে */
  | { t: "pickup"; who: string; prop: PropKind; side?: 1 | -1; dist?: number }
  /** মুহূর্তের অভিনয়: আবেগ + শরীরী প্রতিক্রিয়া (ঝুঁকে পড়া, কাঁধ ঝোলা, দীর্ঘশ্বাস) একসাথে */
  | { t: "beat"; who: string; emo: Emotion; react?: "nod" | "shake" | "laugh" | "gasp" | "sigh" | "tilt"; look?: string; hold?: number }
  | { t: "par"; actions: Action[] }
  | { t: "seq"; actions: Action[] };

export interface RoleSlot {
  id: string;
  pool: string[]; // archetype ids – seed picks one → variation
  spot: string;
  props?: PropKind[];
  hidden?: boolean; // not on screen at the start (will "enter")
  /** v18-mitu: নির্দিষ্ট চরিত্রের নাম ও চেহারার ওভাররাইড (মিতু সেলাইঘর) */
  name?: string;
  tweak?: Partial<CharSpec>;
}

export interface Story {
  key: string;
  title: string;
  en: string;
  scene: SceneId;
  logline: string;
  roles: RoleSlot[];
  beats: Action[];
  lab?: { test: number; title: string };
}

export interface CastMember {
  id: string;
  spec: CharSpec;
  spot: string;
  props: PropKind[];
  hidden: boolean;
  profile: import("./profiles").Profile;
}
