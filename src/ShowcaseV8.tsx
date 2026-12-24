/// <reference types="vite/client" />
import React from "react";
import stats from "./assets/v8/stats.json";

const IMG = import.meta.glob("./assets/v8/*.jpg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const img = (n: string) => IMG[`./assets/v8/${n}.jpg`];

const Tag: React.FC<{ kind: "before" | "after"; children: React.ReactNode }> = ({ kind, children }) => (
  <span className="pill !py-0 !px-2" style={{ background: kind === "before" ? "#f3c9c0" : "#c6e3c0" }}>{children}</span>
);

const Block: React.FC<{ icon: string; title: string; asked: string; was: string; now: string; name: string; wide?: boolean; note?: string; extra?: React.ReactNode }> = ({ icon, title, asked, was, now, name, wide = true, note, extra }) => (
  <section className="card p-4 space-y-3">
    <h3 className="text-2xl font-bold">{icon} {title}</h3>
    <p className="text-sm"><span className="pill !py-0 !px-2 mr-1" style={{ background: "#ffe6a8" }}>আপনি যা বলেছিলেন</span>{asked}</p>
    <div className={"grid gap-3 " + (wide ? "grid-cols-1" : "lg:grid-cols-2")}>
      <figure className="space-y-1"><Tag kind="before">আগে (v7)</Tag><img src={img(name + "_before")} alt="আগে" className="w-full rounded-xl border-[3px] border-ink" /></figure>
      <figure className="space-y-1"><Tag kind="after">এখন (v8)</Tag><img src={img(name + "_after")} alt="এখন" className="w-full rounded-xl border-[3px] border-ink" /></figure>
    </div>
    <p className="text-sm"><b>সমস্যা ছিল:</b> {was}</p>
    <p className="text-sm"><b>এখন:</b> {now}</p>
    {note && <p className="text-xs opacity-70">{note}</p>}
    {extra}
  </section>
);

const Num: React.FC<{ label: string; a: number; b: number }> = ({ label, a, b }) => (
  <div className="border-[3px] border-ink rounded-2xl p-3 bg-paper text-center">
    <div className="text-sm font-bold">{label}</div>
    <div className="text-lg"><span className="line-through opacity-60" style={{ color: "#b3382a" }}>{a}px</span> → <b style={{ color: "#2f7f3a" }}>{b}px</b></div>
  </div>
);

export function V8Compare() {
  const s = stats as any;
  return (
    <div className="space-y-4">
      <section className="card p-5 space-y-2">
        <h2 className="text-3xl font-bold">🆕 v8 — আপনার প্রজেক্ট আপগ্রেড রিপোর্ট (আগে ↔ এখন)</h2>
        <p className="text-sm">ড্রাইভের <code>improve-character-animation-and-logic.zip</code> (v7 ইঞ্জিন) খুলে এই আপগ্রেড করেছি। নিচের প্রতিটি ছবি একই গল্প, একই seed, একই ফ্রেম থেকে — একবার পুরোনো আচরণে (v7), একবার নতুনে (v8)। স্টুডিও ট্যাবে গিয়ে নতুন দুটি গল্প (<b>আয়নার সামনে</b>, <b>রান্না আর বাসন ধোয়া</b>) এবং বাকি সব গল্প ভিডিও হিসেবে চালাতে পারবেন।</p>
        <div className="flex flex-wrap gap-2 text-sm">
          {["এক-লাইন সাবটাইটেল (ভয়েস-সিঙ্ক)", "হাতবদলে ক্যামেরা-ইনসার্ট", "রান্না ও বাসন ধোয়া", "আয়নার প্রতিবিম্ব", "পশু-পাখি সরে যায়"].map((t) => <span key={t} className="pill" style={{ background: "#c6e3c0" }}>✔ {t}</span>)}
        </div>
      </section>

      <section className="card p-4 space-y-3">
        <h3 className="text-2xl font-bold">📝 ১. সাবটাইটেল — এক লাইন, ভয়েসের সাথে সিঙ্ক</h3>
        <p className="text-sm"><span className="pill !py-0 !px-2 mr-1" style={{ background: "#ffe6a8" }}>আপনি যা বলেছিলেন</span>সংলাপ স্পিচ-বাবলে উপরে থাকবে; সাবটাইটেল আলাদা, ভয়েসওভারের সাথে সিঙ্ক করে শুধু এক লাইন।</p>
        <div className="grid lg:grid-cols-2 gap-3">
          <figure className="space-y-1"><Tag kind="before">আগে — ২ লাইন, পুরো বাক্য একসাথে</Tag><img src={img("sub_before")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></figure>
          <figure className="space-y-1"><Tag kind="after">এখন — ১ লাইন, শব্দে-শব্দে জ্বলে ওঠে</Tag><img src={img("sub_after")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></figure>
        </div>
        <p className="text-sm"><b>কীভাবে:</b> প্রতিটি সংলাপ/ধারাভাষ্যকে দাঁড়ি-কমা-ড্যাশে ভেঙে ≤৪৪ অক্ষরের খণ্ডে ভাগ করা হয় (বক্তার নামসহ এক লাইনেই)। প্রতিটি খণ্ডের সময় বক্তার আসল শুরু-শেষ ফ্রেম থেকে অক্ষরের অনুপাতে বসে, আর বলার সাথে সাথে শব্দ ধবধবে সাদা হয় (কারাওকে-স্টাইল) — তাই দর্শক কণ্ঠের সাথে সাথে পড়ে। স্পিচ-বাবল আগের মতোই মুখের ওপরে, মুখ না ঢেকে।</p>
        <p className="text-xs opacity-70">লেখা: “{s.sub.text}” — ফ্রেম {s.sub.f}</p>
      </section>

      <Block icon="🤝" title="২. হাতবদল — ক্যামেরা জিনিসটা দেখায়" asked="চা নেওয়ার সময় ক্যামেরা কাপের কাছে যাবে; টাকা দেওয়ার সময় হাত থেকে হাতে — দর্শক যেন দেখে কী দেওয়া হচ্ছে।"
        was="ক্যামেরা দুজন মানুষকে মাঝারি শটে ধরে রাখত, কাপ/টাকা ছোট্ট দেখাত, কিছু হাতবদল হলো কি না বোঝাই যেত না।"
        now="প্রতিটি হাতবদলে (exchange) ক্যামেরা দুজনকে ছেড়ে দাতা ও গ্রহীতার আসল হাতের অবস্থানে ২.৩× জুম করে (হাতবদলের ~১২ ফ্রেম আগে থেকে ~১২ ফ্রেম পর পর্যন্ত), তারপর আবার স্বাভাবিক শটে ফেরে। জুমে স্পিচ-বাবল মুখ ঢেকে ফেললে ইঞ্জিন নিজে জুম কমিয়ে নেয়।" name="hand_cup" note="ফ্রেম: হাতবদলের আগে → ঠিক মুহূর্তে → পরে (চায়ের কাপ)। সীমাবদ্ধতা: কাউন্টারের পেছনে দাঁড়ানো দোকানির হাত কাউন্টারে আংশিক ঢাকা থাকে, তাই কাপ গ্রহীতার হাতে আসার পরের অংশটা বেশি স্পষ্ট।" extra={
          <div className="space-y-2 border-t-[3px] border-ink pt-3">
            <h4 className="font-bold">💵 টাকা দেওয়া</h4>
            <div className="space-y-1"><Tag kind="before">আগে</Tag><img src={img("hand_money_before")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></div>
            <div className="space-y-1"><Tag kind="after">এখন</Tag><img src={img("hand_money_after")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></div>
          </div>} />

      <Block icon="🍳" title="৩. রান্না ও বাসন ধোয়া" asked="কেউ চুলায় রান্না করছে, পিসা/ডাল নাড়ছে, কেউ বাসন ধুচ্ছে — এই কাজগুলো যেন সত্যিকারের কাজ মনে হয়।"
        was="রান্নাঘরে চরিত্ররা শুধু দাঁড়িয়ে কথা বলত; “চুলায় রান্না করছে” লেখা ছিল কিন্তু হাতে কোনো কাজ ছিল না।"
        now="নতুন দুটি অ্যাকশন। cook: সামনে ঝুঁকে ডান হাতে খুন্তি বৃত্তাকারে নাড়ে, বাঁ হাত হাঁড়ির কিনারে, ভাপ ওঠে, মাঝে মাঝে মাথা তুলে ঝোল দেখে। wash: মাথা নিচু, বাঁ হাতে থালা (সাবানের ফেনা), ডান হাত থালায় ঘষে। শরীরের ঝোঁক ও কাঁপুনি সবই ভঙ্গির সাথে মেলানো।"
        name="kitchen" note="আগের ছবিতে একই মুহূর্তে চরিত্ররা শুধু সোজা দাঁড়িয়ে (v7-এ এই অ্যাকশনই ছিল না)." />

      <Block icon="🪞" title="৪. আয়না — প্রতিবিম্ব, অঙ্গভঙ্গি ও ভঙ্গি (gesture + posture)" asked="আয়নার সামনে গেলে আয়নায় প্রতিফলন হবে — লজিক্যালি, ঠিক ঠিক।"
        was="ড্রেসিং-টেবিলের আয়না ছিল শুধু একটা ফাঁকা নীলচে আকৃতি; কেউ সামনে দাঁড়ালেও ভেতরে কিছু দেখা যেত না।"
        now="আয়নার সামনের (দেয়ালের ~৩৮০px মধ্যে) প্রত্যেক চরিত্র আয়নার ভেতরে আঁকা হয় — আয়নার আর্চ-আকৃতিতে ক্লিপ করা, কাচের ঝিলিকসহ। লজিক: যে আয়নার দিকে মুখ করে (পিঠ ক্যামেরায়) তার প্রতিবিম্বে সামনের মুখ ও অভিব্যক্তি; যে ক্যামেরার দিকে মুখ করে তার প্রতিবিম্বে পিঠ। একই ফ্রেমের একই হাত-মাথা-শরীরের ভঙ্গি প্রতিবিম্বে যায়, তাই চুল ঠিক করা, মাথা ডান-বাঁ, জামা মসৃণ — সবই প্রতিফলিত হয়।"
        name="mirror" note="চারটি ফ্রেম: ঝুঁকে মুখ দেখা → চুল ঠিক করা → মাথা ঘোরানো → জামা ঠিক ও শেষে পিছিয়ে দেখা।" extra={
          <div className="space-y-1 border-t-[3px] border-ink pt-3"><Tag kind="after">পুরো দৃশ্য (সাবটাইটেলসহ)</Tag><img src={img("mirror_full")} className="w-full max-w-3xl rounded-xl border-[3px] border-ink" alt="" /></div>} />

      <section className="card p-4 space-y-3">
        <h3 className="text-2xl font-bold">🐓 ৫. বাধা এড়ানো — পশু-পাখি পায়ের নিচে পড়ে না</h3>
        <p className="text-sm"><span className="pill !py-0 !px-2 mr-1" style={{ background: "#ffe6a8" }}>আপনি যা বলেছিলেন</span>ক্যারেক্টার বা পশু-পাখি বাধার ওপর দিয়ে হেঁটে যায় — এটা ঠিক করো: হয় ঘুরে যাবে, বা পাখি উড়ে যাবে, বা প্রাণী তাড়িয়ে দেবে; তারপর হেঁটে যাবে।</p>
        <div className="grid sm:grid-cols-3 gap-3">
          <Num label="🍵 চায়ের দোকান: সবচেয়ে কাছে এলে" a={s.tea.before} b={s.tea.after} />
          <Num label="🏡 উঠান: সবচেয়ে কাছে এলে" a={s.court.before} b={s.court.after} />
          <Num label="🛒 হাটবাজার" a={s.bazaar.before} b={s.bazaar.after} />
          <Num label="🛶 নদীর ঘাট" a={s.ghat.before} b={s.ghat.after} />
        </div>
        <p className="text-xs opacity-70">সংখ্যা = মানুষ আর পশু-পাখির মধ্যে সবচেয়ে কম দূরত্ব (গভীরতা-ওজনসহ, পিক্সেল)। ~০–৪০px মানে একে অপরের গায়ের ওপর (ওভারল্যাপ); এখন সব দৃশ্যে ব্যবধান বজায় থাকে।</p>
        <h4 className="font-bold">সবচেয়ে বিপজ্জনক মুহূর্ত (উঠান)</h4>
        <div className="grid lg:grid-cols-2 gap-3">
          <figure className="space-y-1"><Tag kind="before">আগে — মুরগি-ছানা মানুষের পায়ের ওপর ({s.court.before}px)</Tag><img src={img("near_court_before")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></figure>
          <figure className="space-y-1"><Tag kind="after">এখন — একই ফ্রেম, সরে গেছে ({s.court.after}px)</Tag><img src={img("near_court_after")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></figure>
        </div>
        <div className="grid lg:grid-cols-2 gap-3">
          <figure className="space-y-1"><Tag kind="before">আগে — চায়ের দোকানে কুকুরের গা ঘেঁষে ({s.tea.before}px)</Tag><img src={img("near_tea_before")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></figure>
          <figure className="space-y-1"><Tag kind="after">এখন — কুকুর সরে দাঁড়ায় ({s.tea.after}px)</Tag><img src={img("near_tea_after")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></figure>
        </div>
        <h4 className="font-bold">🎞️ চায়ের দোকান — অতিথি ঢুকছে (৪ ফ্রেম)</h4>
        <div className="space-y-1"><Tag kind="before">আগে: কবুতর-মুরগি-ছানা যেখানে ছিল সেখানেই, মানুষ ওদের ভেতর দিয়ে</Tag><img src={img("crit_tea_before")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></div>
        <div className="space-y-1"><Tag kind="after">এখন: মুরগি-ছানা ছুটে সরে, কবুতর ডানা ঝাপটে ওড়ে, কুকুর সরে যায়</Tag><img src={img("crit_tea_after")} className="w-full rounded-xl border-[3px] border-ink" alt="" /></div>
        <ul className="list-disc pl-6 text-sm space-y-1">
          <li><b>পাখি</b> (শালিক, কবুতর, কাক): মানুষ ১৫০–১৭০px-এর মধ্যে এলে ডানা ঝাপটে উড়ে ফ্রেমের বাইরে; ~৯ সেকেন্ড পর কেউ কাছে না থাকলে আবার নেমে এসে বসে।</li>
          <li><b>মুরগি, ছানা, হাঁস, ছাগল</b>: ছোট লাফ দিয়ে ছুটে সরে — মা-মুরগির সাথে ছানারা একসাথে।</li>
          <li><b>কুকুর, বিড়াল</b>: দ্রুত দৌড়ে সরে; <b>গরু</b>: ধীরে ঘুরে সরে দাঁড়ায় (আর মানুষ হাত নেড়ে “হুশ!” ভঙ্গি করে — নতুন shoo অ্যাকশন)।</li>
          <li>সরার দিক ঠিক হয় মানুষের উল্টো দিকে; দেয়াল, ঘর বা দৃশ্যের সীমানায় ঠেকে গেলে উল্টো দিকে যায়। চলে যাওয়ার পরেও তারা নিজের মতো হাঁটাহাঁটি করে।</li>
          <li>পাঁচটি দৃশ্যে চালু: চায়ের দোকান, উঠান, গলি, হাটবাজার, ঘাট।</li>
        </ul>
      </section>

      <section className="card p-5 space-y-2">
        <h2 className="text-2xl font-bold">🔎 সৎভাবে — যা আমি বুঝেছি আর যা বুঝিনি</h2>
        <ul className="list-disc pl-6 space-y-1 text-sm">
          <li>আপনার বার্তাটা ভয়েস-টাইপ করা, কিছু অংশ অস্পষ্ট (“John… Resulter তিন Flutter color… red object”, “পাত্র/পাতকা বর্ণচালা”)। ওই লাইনগুলোর অর্থ নিশ্চিত নই, তাই অনুমানে কিছু বদলাইনি। কোনটা চান বললে পরের ধাপে করব।</li>
          <li>“আরো অনেক জায়গায় ভুল আছে” — আমি যা পেয়েছি ঠিক করেছি: পশু-পাখির ওভারল্যাপ, ফাঁকা আয়না, হাতবদল দেখা না যাওয়া, নিষ্ক্রিয় রান্নাঘর। আরও ভুল দেখলে ছবি/সময় (ফ্রেম) জানালে নির্দিষ্ট করে ঠিক করতে পারব।</li>
          <li>আমি কোনো ভিডিও ফাইল রেন্ডার করিনি — ছবিগুলো ইঞ্জিনের নিজস্ব ফ্রেম-রেন্ডার। চলমান রূপ দেখতে “স্টুডিও” ট্যাবে প্লে করুন। (ছবিতে সাইনবোর্ডের বাংলা লেখা বক্স দেখায় — সেটা শুধু আমার স্ক্রিনশট-টুলের ফন্ট সীমাবদ্ধতা, অ্যাপে ঠিকঠাক দেখায়।)</li>
          <li>পাখি ওড়ার সময় ছোট সরল স্প্রাইট ব্যবহার করেছি (ডানা ঝাপটানো সহ), পুরো-বিস্তারিত পাখি নয়। মুরগির ডানা-ঝাপটা শুধু লাফ + দৌড়ে দেখানো।</li>
          <li>আয়নার প্রতিবিম্ব এখন শোবার ঘরের ড্রেসিং-টেবিলে; অন্য দৃশ্যে আয়না যোগ করতে scene-এ একটা <code>mirrors</code> লাইন লাগে।</li>
          <li>হাতে আঙুল এখনো নেই (২D কাট-আউট রিগ)।</li>
        </ul>
      </section>
    </div>
  );
}
