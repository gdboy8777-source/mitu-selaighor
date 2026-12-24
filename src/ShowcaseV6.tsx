/// <reference types="vite/client" />
import React from "react";
import { ACT_LABEL, DISH_LABEL } from "./engine/extras";
import { FACES } from "./engine/skeleton";

const IMG = import.meta.glob("./assets/v6/*.jpg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const img = (n: string) => IMG[`./assets/v6/${n}.jpg`];

const Pair: React.FC<{ title: string; before: string; after: string[]; note: string; was: string; now: string }> = ({ title, before, after, note, was, now }) => (
  <div className="card p-4 space-y-3">
    <h3 className="text-xl font-bold">{title}</h3>
    <div className={"grid gap-3 " + (after.length > 1 ? "lg:grid-cols-3" : "lg:grid-cols-2")}>
      <figure className="space-y-1">
        <span className="pill !py-0 !px-2" style={{ background: "#f3c9c0" }}>আগে</span>
        <img src={img(before)} alt="আগে" className="w-full rounded-xl border-[3px] border-ink" />
      </figure>
      {after.map((a, i) => (
        <figure key={a} className="space-y-1">
          <span className="pill !py-0 !px-2" style={{ background: "#c6e3c0" }}>এখন {after.length > 1 ? i + 1 : ""}</span>
          <img src={img(a)} alt="এখন" className="w-full rounded-xl border-[3px] border-ink" />
        </figure>
      ))}
    </div>
    <p className="text-sm"><b>সমস্যা ছিল:</b> {was}</p>
    <p className="text-sm"><b>এখন:</b> {now}</p>
    <p className="text-xs opacity-70">{note}</p>
  </div>
);

const Chips: React.FC<{ items: string[] }> = ({ items }) => (
  <div className="flex flex-wrap gap-1.5">{items.map((x) => <span key={x} className="pill !py-0 !px-2 text-xs">{x}</span>)}</div>
);

export function V6Compare() {
  const emos = Object.keys(FACES);
  return (
    <section className="space-y-4">
      <div className="card p-5 space-y-2" style={{ background: "#fff3d6" }}>
        <h2 className="text-3xl font-bold">🆕 v6 — আগে ↔ এখন (সরাসরি ইঞ্জিন-রেন্ডার, মক-আপ নয়)</h2>
        <p className="text-sm">নিচের প্রতিটি ছবি আপনার প্রজেক্টের একই ইঞ্জিন থেকে একই সিড (৭) দিয়ে নেওয়া। "আগে" = আপনার পাঠানো v5 কোড, "এখন" = v6। লাইভ দেখতে <b>🎬 স্টুডিও</b> ট্যাবে নতুন গল্পগুলো বেছে নিন।</p>
      </div>

      <Pair title="🛏️ মশারি + খাটে বসা/শোয়া" before="before_bedroom" after={["after_bedroom_sit", "after_bedroom_lie"]}
        was="মশারি খাটের ওপরে ভাসছিল, নিচে অনেক ফাঁকা; মা খাটের সামনে হেলান দিয়ে, বাচ্চা মেঝেতে — মনে হতো খাটে বসেইনি।"
        now="মশারি এখন খাট ঘিরে ছাদ থেকে মেঝে পর্যন্ত বাক্সের মতো: পেছনের দেয়াল মানুষের পেছনে, সামনের স্বচ্ছ জালি মানুষের ওপরে। দুজনেই তোশকে আসন করে বসে (bed-cross), তারপর কাত হয়ে শুয়ে পড়ে (lie) আর উঠে বসে (situp) — সবই জালির ভেতরে।"
        note="বাকি সীমা: শোয়া ভঙ্গি পুরো শরীর ঘুরিয়ে (সামনের দিক থেকে) — সাইড-ভিউ নয়, তাই হাঁটু-ওঠা ভঙ্গি দেখা যায়।" />

      <Pair title="🍚 ডাইনিং টেবিলে ভাত খাওয়া — খাবার কমে" before="before_dining" after={["after_dining_eat", "after_dining_end"]}
        was="টেবিল ছোট (১০৬px উঁচু) আর চেয়ারের সিট সামঞ্জস্যহীন — পা শূন্যে ঝুলত। খাওয়ার কোনো দৃশ্য ছিল না।"
        now="টেবিল বড় (৮৭২px চওড়া, ১৯০px উঁচু, সিটের ১.৭ গুণ — বাস্তব অনুপাত), চেয়ার ঠিক সিটের উচ্চতায়। থালা থেকে হাত দিয়ে ভাত মেখে (দু-আঙুলে নাড়াচাড়া) মুখে তোলে, চিবোয়, গেলে। প্রতিটি লোকমায় থালার ভাতের স্তূপ ছোট হয়, মাছ/ডিমের টুকরো কমে, ভাপ মিলিয়ে যায়, ছড়ানো দানা বাড়ে।"
        note="৬ রকম খাবার: ভাত-রুই, ভাত-মাংস, ভাত-ডাল, ভাত-সবজি, ভাত-ডিম, ভাত-ইলিশ।" />

      <Pair title="🛋️ সোফায় বসা" before="before_flat" after={["after_flat"]}
        was="সোফার সামনের কিনারায় ঝুলে বসত, মনে হতো সোফার নিচে।"
        now="বসার জায়গা (সেফ-জোন) গদির ওপরে ঠিক করা: সিট-উচ্চতা ৯৪px, গভীরতা ভেতরে। মানুষ গদিতে বসে, পা সামনে মেঝেতে।"
        note="স্পটে `pose: sofa` ট্যাগ আছে; শোয়া `act lie` দিয়ে সম্ভব।" />

      <Pair title="👩 মেয়েদের টাক / ফাঁকা কপাল" before="before_line" after={["after_line"]}
        was="'পাতলা চুল' ও 'টাক' স্টাইল মেয়েদের ক্ষেত্রেও আসত; 'লম্বা চুলে' হেয়ারলাইন অনেক উঁচুতে — কপাল-টাক।"
        now="নারী-চরিত্রে `thin`/`bald` আর আসেই না (খোঁপা/বব হয়ে যায়); হেয়ারলাইন নামানো — কপালের ফাঁকা অংশ ঢাকা। পুরুষে টাক থাকে।"
        note="" />

      <div className="card p-4 space-y-3">
        <h3 className="text-xl font-bold">🏠 নতুন দৃশ্য ও বসার ধরন</h3>
        <div className="grid lg:grid-cols-3 gap-3">
          {["after_pati_eat", "after_pati_end", "after_bath"].map((n) => <img key={n} src={img(n)} className="w-full rounded-xl border-[3px] border-ink" alt={n} />)}
        </div>
        <ul className="list-disc pl-6 text-sm space-y-1">
          <li><b>দাওয়ায় পাটিতে ভাত</b> (pati-meal): আসন করে (cross) বসে হাতে ভাত; মোড়ায় (mora) দাদা; দরজার কাছে উবু (squat); মা দাঁড়িয়ে পরিবেশন।</li>
          <li><b>নলকূপের গোসল</b> (bath-yard): নলকূপ চাপা (pump), মগে পানি ঢালা (pour — ঝরনা-ফোঁটা), বালতি, সাবান, গামছা, ঠান্ডায় কাঁপা।</li>
          <li><b>বসার ১০ ধরন:</b> চেয়ার · টুল · মোড়া · পিঁড়ি · বেঞ্চ · সোফা · আসন (cross) · উবু (squat) · বিছানায় আসন (bed-cross) · শুয়ে থাকা (lie).</li>
          <li><b>আসবাব-শিল্প:</b> চেয়ার (সিট-উচ্চতা বদলায়), বেতের মোড়া, পাটি/মাদুর (বুনন-ডোরা), থালা, বাটি।</li>
        </ul>
      </div>

      <div className="card p-4 space-y-3">
        <h3 className="text-xl font-bold">🔄 ব্যাক-ভিউ + ফ্লিপ (সব ক্যারেক্টার)</h3>
        <img src={img("backview")} className="w-full rounded-xl border-[3px] border-ink" alt="back view" />
        <p className="text-sm">প্রতিটি পোশাক-চুলের জন্য: পেছনের মাথা (চুল, খোঁপা, বেণি, ঘোমটা, টুপি, গামছা-বাঁধা, টাক), পিঠের সেলাই, শাড়ির আঁচল, কাঁধের ব্যাগ-স্ট্র্যাপ। স্ক্রিপ্টে: <code>{`{ t: "turn", who: "a", to: "back" }`}</code> — কার্ড-ফ্লিপের মতো আড়াআড়ি সরু হয়ে ঘুরে যায়; দূরে (স্ক্রিনের ভেতরে) হেঁটে গেলে নিজে থেকেই পিঠ দেখায়।</p>
        <div className="grid lg:grid-cols-3 gap-3">
          {["after_lab_back", "after_lab_scare", "after_lab_slap"].map((n) => <img key={n} src={img(n)} className="w-full rounded-xl border-[3px] border-ink" alt={n} />)}
        </div>
        <p className="text-xs opacity-70">ওপরে: কাঁধে বস্তা নিয়ে পেছন ফিরে হাঁটা · ভয় দেখানো (শিং + থাবা) · থাপ্পড়।</p>
      </div>

      <div className="card p-4 space-y-3">
        <h3 className="text-xl font-bold">😀 অভিব্যক্তি: ৫ → {emos.length}টি (অ্যানিমেটেড ইফেক্টসহ)</h3>
        <img src={img("emotions")} className="w-full rounded-xl border-[3px] border-ink" alt="expressions" />
        <Chips items={emos} />
        <p className="text-sm">নতুন: ভয় (ঘাম), ঘৃণা, দুষ্টুমি, শয়তানি (শিং), ভয়-দেখানো (রাগের শিরা), অহংকারী হাসি, প্রেম (ভেসে-ওঠা হৃদয়), কান্না (গড়িয়ে-পড়া অশ্রু), ঘুম (z z), ব্যথা, উত্তেজনা (ঝিকমিক তারা), গর্ব, একঘেয়েমি, বিস্ময়। সব মিশ্রণযোগ্য (<code>emo + emo2 + mix</code>)।</p>
      </div>

      <div className="card p-4 space-y-3">
        <h3 className="text-xl font-bold">🤸 নতুন অ্যাকশন ও অঙ্গভঙ্গি</h3>
        <Chips items={Object.values(ACT_LABEL)} />
        <p className="text-sm">স্ক্রিপ্টে: <code>{`{ t: "act", who: "a", kind: "slap", to: "b" }`}</code> — থাপ্পড়ে শিকারের মাথা ঝটকা খায়; "scare"-এ শিকার চমকে লাফায়।</p>
        <p className="text-sm font-semibold">নতুন হাতের ভঙ্গি (জেসচার):</p>
        <Chips items={["হাতজোড় (pray)", "মুখে হাত (cover-mouth)", "মাথা ধরা (head-hold)", "কোমরে হাত (hips)", "থামো (stop)", "থাম্বস-আপ", "মুখ ঢাকা", "অশ্রু মোছা", "তাড়ানো (dismiss)", "মুষ্টি-নাড়া", "ভাবা (think)", "ভিক্ষা/মিনতি (beg)"]} />
        <p className="text-sm font-semibold">খাবারের ধরন:</p>
        <Chips items={Object.values(DISH_LABEL)} />
      </div>

      <div className="card p-4 space-y-3">
        <h3 className="text-xl font-bold">🧑‍🎨 ক্যারেক্টার-ডিজাইনার: নতুন ধরন</h3>
        <img src={img("newchars")} className="w-full rounded-xl border-[3px] border-ink" alt="new characters" />
        <p className="text-sm">বেবি ছেলে/মেয়ে (ছোট অনুপাত, কাজল-ফ্রক) · দুষ্টু ছোট ছেলে · হ্যান্ডসাম যুবক (পরিপাটি, হালকা দাড়ি) · স্টাইলিশ/গ্ল্যামারাস নারী (গাঢ় শাড়ি, সোনালি পাড়) · কিউট-কুল তরুণী (চশমা, টুইন-বব) · কবি-চাচা (ঝোলা, কোঁকড়া চুল-দাড়ি)। গল্পের ভূমিকা-পুলে ৫০% সম্ভাবনায় আসে।</p>
      </div>

      <div className="card p-4 space-y-2">
        <h3 className="text-xl font-bold">🎛️ বাকি যা বদলেছে</h3>
        <ul className="list-disc pl-6 text-sm space-y-1">
          <li><b>লাইন-বয়েল ও হ্যান্ডহেল্ড ক্যামেরা</b>: এখন ডিফল্ট <b>বন্ধ</b>। স্টুডিওর সুইচ/স্লাইডার থেকে (বা AI এজেন্ট বেছে নিলে) তবেই চালু।</li>
          <li><b>বৃষ্টি</b>: অটো / ১x হালকা / ২x মাঝারি / ৩x মুষলধারা (ফোঁটার সংখ্যা, গতি, হেলান, আকাশ-অন্ধকার বাড়ে)। <b>⚡ বজ্র</b>: দৃশ্যমান বিদ্যুৎ-রেখা + পর্দা-জুড়ে ঝলক, মাত্রা বাড়লে ঘন ঘন।</li>
          <li><b>সাবটাইটেল (নেটফ্লিক্স/প্রাইম ধাঁচ)</b>: সর্বোচ্চ ২ লাইন, ৩৪ অক্ষর/লাইন সুষম ভাঙা, বাক্য-ধরে সময়, ছায়া ও আউটলাইন, বক্তার নামের রঙিন ট্যাগ, ধারাভাষ্য ইটালিক, নিচে নরম গ্র্যাডিয়েন্ট। স্পিচ বাবল আলাদা — দুটো আলাদা সুইচ।</li>
          <li><b>স্পিচ বাবলের রং = পোশাকের রং</b>: নীল জামা → নীল বর্ডার/নাম/ছায়া, হালকা টিন্ট কাগজ; লাল জামা → লাল। বেশি নয়: শুধু রেখা, নাম, ঊর্ধ্ব-ডোরা।</li>
          <li><b>কাক-পাখি র‍্যান্ডম</b>: প্রতিটি সিডে/দৃশ্যে কাক, দোয়েল, আকাশের পাখি কিছু থাকে কিছু থাকে না; আকাশের পাখির পথ সরে।</li>
          <li><b>বসা মানুষের লেয়ার</b>: বসার স্পট এখন বর্তমান স্পট থেকে (শুরুর স্পট নয়) মুখের দিক নেয় — আগে অন্য স্পটে বসলে উল্টো দিকে বসত।</li>
          <li>আকাশে মেঘ আগে থেকেই ধীরে সরে (Cumulus drift) — অপরিবর্তিত।</li>
        </ul>
      </div>

      <div className="card p-4 space-y-2" style={{ background: "#ffe9e4" }}>
        <h3 className="text-xl font-bold">⚠️ সৎভাবে: যা পুরোটা হয়নি</h3>
        <ul className="list-disc pl-6 text-sm space-y-1">
          <li>আমি এখানে "হাজার হাজার রেফারেন্স ছবি/ভিডিও দেখে" গবেষণা করতে পারিনি — ছবি দেখার সেই ক্ষমতা এই টুলে নেই। ডিজাইন আমার জানা ভিজ্যুয়াল জ্ঞান (বাংলাদেশি মোড়া, পাটি, ডাইনিং টেবিলের অনুপাত) থেকে। আপনি রেফারেন্স ছবি দিলে প্রতিটি আসবাব মিলিয়ে নিখুঁত করা যাবে।</li>
          <li>সব দৃশ্যের কাক/থামের লেয়ার আলাদা করে যাচাই করিনি; মূল ক্রম-নিয়ম (y-সর্ট) অপরিবর্তিত, শুধু বসা-মানুষ ও আকাশ-পাখি ঠিক করেছি। কোনো নির্দিষ্ট দৃশ্যে ক্রসাগল/থাম এখনো ভুল দেখলে দৃশ্য+সিড জানান।</li>
          <li>বসা এখনো ফ্রন্ট/থ্রি-কোয়ার্টার: আসন/উবুতে পা গুটানো সংক্ষেপে আঁকা; শোয়া = শরীর ঘোরানো। সাইড-ভিউ নেই (আপনার কথামতো)।</li>
          <li>ফিমেল-চরিত্রে টাক সরানো হয়েছে; মোট ৩৬ আর্কিটাইপে পরীক্ষিত। ফিলার "সেক্সি" অপশন আমি শোভন "স্টাইলিশ/গ্ল্যামারাস" রেখেছি।</li>
        </ul>
      </div>
    </section>
  );
}
