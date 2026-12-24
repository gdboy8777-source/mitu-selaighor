// ════════════════════════════════════════════════════════════════════════════════════════
//  v16 · PLACE-GUARD — "হাওয়ায় অ্যাকশন" চিরতরে বন্ধ।
//  কিছু অ্যাকশন কেবল নির্দিষ্ট জায়গায় অর্থবহ (সাঁতার = নদীর জলে, দাঁড় = নৌকায়, ছিপ/জাল/কাপড়-কাচা = ঘাটের জলের ধারে,
//  নলকূপ/গোসল = কলপাড়ে, দুধ-দোয়ানো = গরুর পাশে)। গল্পের কম্পাইলার (`timeline.ts` → `act`) প্রতিটি অ্যাক্টের আগে
//  এই টেবিল দেখে:
//    ১. দৃশ্য মেলে + চরিত্র স্পট থেকে `r` px-এর বেশি দূরে  → আগে স্পটে হেঁটে যায় (তারপর কাজ শুরু)
//    ২. দৃশ্য মেলে না (যেমন রাস্তায় সাঁতার)                → অ্যাক্টটি শূন্যে করা হয় না; চরিত্র স্বাভাবিক অপেক্ষা-ভঙ্গিতে
//                                                              থাকে এবং `issues`-এ সতর্কতা আসে (লেখক/এজেন্ট ঠিক করবে)
//  নতুন লোকেশন-নির্ভর ক্লিপ যোগ করলে এখানে এক লাইন যোগ করো।
// ════════════════════════════════════════════════════════════════════════════════════════
export interface PlaceReq {
  /** যে দৃশ্যগুলোতে কাজটি সম্ভব */
  scenes: string[];
  /** অগ্রাধিকার-ক্রমে স্পট (প্রথম যেটা দৃশ্যে আছে) */
  spots: string[];
  /** স্পট থেকে সর্বোচ্চ কত px দূরে থাকলে কাজ শুরু করা যাবে */
  r: number;
  /** কারণ (মানুষের পড়ার জন্য) */
  why: string;
}

const GHAT = ["ghat"];
const mk = (scenes: string[], spots: string[], why: string, r = 120): PlaceReq => ({ scenes, spots, r, why });

export const PLACE_REQ: Record<string, PlaceReq> = {
  // নদী/জল — সাঁতার কেবল জলে
  swim_freestyle: mk(GHAT, ["river-swim", "river-swim-2"], "সাঁতার জলের ভেতরে; পাড়ে দাঁড়িয়ে নয়", 90),
  swim_breaststroke: mk(GHAT, ["river-swim", "river-swim-2"], "সাঁতার জলের ভেতরে", 90),
  swim_backstroke: mk(GHAT, ["river-swim", "river-swim-2"], "সাঁতার জলের ভেতরে", 90),
  swim_butterfly: mk(GHAT, ["river-swim", "river-swim-2"], "সাঁতার জলের ভেতরে", 90),
  tread_water: mk(GHAT, ["river-swim", "river-swim-2"], "জলে ভেসে থাকা", 90),
  // নৌকা
  row_boat: mk(GHAT, ["boat-stand"], "দাঁড় নৌকার কাঁটায় পিভট করে", 90),
  pole_boat_lagi: mk(GHAT, ["boat-stand"], "লগি নৌকা থেকে নদীর তলায়", 90),
  nouka_baich_cheer: mk(GHAT, ["boat-stand"], "নৌকা-বাইচ নৌকায় বসে/দাঁড়িয়ে", 90),
  // ঘাটের ধাপ — সামনে খোলা জল
  fishing_cast_reel: mk(GHAT, ["ghat-B", "ghat-A"], "ছিপের সামনে জল চাই"),
  fishing_wait_float: mk(GHAT, ["ghat-B", "ghat-A"], "ফাতনা জলে"),
  cast_net_jal: mk(GHAT, ["ghat-B", "ghat-A"], "জাল জলে পড়ে"),
  pull_net_rope: mk(GHAT, ["ghat-B", "ghat-A"], "জাল জলে"),
  wash_clothes: mk(GHAT, ["ghat-B", "ghat-A"], "কাপড় পাথর+জলের ধারে কাচা হয়"),
  dive_plunge: mk(GHAT, ["ghat-B", "ghat-A"], "ঝাঁপ জলে"),
  wade_in_water: mk(GHAT, ["ghat-B", "ghat-A"], "জলে নামা"),
  // কলপাড়/উঠান
  pump_water: mk(["bath-yard", "courtyard", "pati-meal"], ["pump", "yard-center"], "নলকূপ ছাড়া পাম্প করা যায় না", 130),
  wudu_wash: mk(["bath-yard", "courtyard", "pati-meal", "ghat"], ["pump", "yard-center", "ghat-A"], "অজুর পানি-উৎস", 140),
};

/** দৃশ্যের কোন স্পট ব্যবহার করব — প্রথম যেটা আছে */
export const placeSpotOf = (req: PlaceReq, spotIds: string[]): string | null => req.spots.find((s) => spotIds.includes(s)) ?? null;
