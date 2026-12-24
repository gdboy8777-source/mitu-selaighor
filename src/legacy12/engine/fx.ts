import { createContext } from "react";

/**
 * আপগ্রেড চালু/বন্ধ (আগে ↔ পরে তুলনার জন্য)।
 * `ENGINE.upgrade` – অ্যানিমেশন গণনায় (বসা-ওঠার অ্যান্টিসিপেশন, বিশ্রামের সূক্ষ্ম আচরণ) পড়া হয়।
 * `ActorFxCtx` – চরিত্র আঁকার সময় (রাবারি অঙ্গ, মুখের ভিন্নতা, আলো-নির্ভর ছায়া) পড়া হয়।
 */
export const ENGINE = { vseed: 1, upgrade: true, /** v8: ক্রিটার-রিঅ্যাকশন, আয়নার প্রতিবিম্ব, হ্যান্ড-ইনসার্ট ক্যামেরা, এক-লাইন সাবটাইটেল */ v8: true };

export interface ActorFx {
  upgrade: boolean;
  dir: 1 | -1; // ছায়া কোন দিকে পড়বে
  len: number;
  shadowA: number;
  amb: string;
  sun: string;
  night: boolean;
  interior: boolean;
  rain?: boolean;
}

export const ActorFxCtx = createContext<ActorFx>({ upgrade: true, dir: 1, len: 0.6, shadowA: 0.3, amb: "#8aa2c0", sun: "#fff6dc", night: false, interior: false });
