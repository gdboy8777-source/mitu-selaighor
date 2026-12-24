/// <reference types="vite/client" />
import React from "react";

const IMG = import.meta.glob("./assets/v7/*.jpg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const img = (n: string) => IMG[`./assets/v7/${n}.jpg`];

const Tag: React.FC<{ kind: "before" | "after"; children: React.ReactNode }> = ({ kind, children }) => (
  <span className="pill !py-0 !px-2" style={{ background: kind === "before" ? "#f3c9c0" : "#c6e3c0" }}>{children}</span>
);

const Pair: React.FC<{ title: string; name: string; was: string; now: string; wide?: boolean; extra?: React.ReactNode }> = ({ title, name, was, now, wide, extra }) => (
  <div className="card p-4 space-y-3">
    <h3 className="text-xl font-bold">{title}</h3>
    <div className={"grid gap-3 " + (wide ? "grid-cols-1" : "lg:grid-cols-2")}>
      <figure className="space-y-1">
        <Tag kind="before">আগে (আপনার v6)</Tag>
        <img src={img("before_" + name)} alt="আগে" className="w-full rounded-xl border-[3px] border-ink" />
      </figure>
      <figure className="space-y-1">
        <Tag kind="after">এখন (v7)</Tag>
        <img src={img("after_" + name)} alt="এখন" className="w-full rounded-xl border-[3px] border-ink" />
      </figure>
    </div>
    <p className="text-sm"><b>সমস্যা ছিল:</b> {was}</p>
    <p className="text-sm"><b>এখন:</b> {now}</p>
    {extra}
  </div>
);

const Strip: React.FC<{ title: string; name: string; note: string }> = ({ title, name, note }) => (
  <div className="space-y-2 border-t-[3px] border-ink pt-3">
    <h4 className="font-bold">🎞️ {title} — ফ্রেম-বাই-ফ্রেম (মোশন)</h4>
    <div className="space-y-1"><Tag kind="before">আগে</Tag><img src={img("before_" + name)} className="w-full rounded-xl border-[3px] border-ink" alt="আগে" /></div>
    <div className="space-y-1"><Tag kind="after">এখন</Tag><img src={img("after_" + name)} className="w-full rounded-xl border-[3px] border-ink" alt="এখন" /></div>
    <p className="text-xs opacity-70">{note}</p>
  </div>
);

const FIX: [string, string][] = [
  ["🔙 ব্যাক-ভিউ হাত", "পেছন থেকে দেখলে 'সামনে ধরা' হাত (থালা, খাতা, কোল/পেটে হাত) সামনের ভঙ্গিতেই আঁকা হতো। এখন সেই হাত শরীরের মাঝের দিকে টেনে ধড়ের পেছনে লুকোনো হয় (শুধু কনুই পাশে দেখা যায়), সাথে ধরা জিনিসও ধড়ের আড়ালে। ঝুলানো হাত, হাঁটার দোলা ও মাথার ওপরে তোলা হাত আগের মতোই দেখা যায়। পেছন থেকে পায়ে 'পায়ের পাতা সামনে লম্বা' ভাবও গেছে, লুঙ্গির সামনের গিঁট আর আসে না।"],
  ["🛏️ খাটে বসা", "'bed-cross' পোজ আগে কোনো আলাদা অঙ্গবিন্যাসই পেত না — চেয়ারের মতো পা ঝুলিয়ে তোশকের ভেতর বসত। এখন সত্যিকারের আসনপিঁড়ি: হাঁটু দুই পাশে, পায়ের পাতা ভেতরে ক্রস, সবই তোশকের তলে। পাটি/মেঝের 'cross' বসাতেও একই।"],
  ["😴 শোয়া", "আগে বসা-পোজ-সহ পুরো শরীর ঘুরে যেত (ভাঁজ-পা, বালিশহীন, তোশকে ডুবে)। এখন: শরীর তোশকের ওপরে ভর দেয়, পা সোজা লম্বা (ওপরের পা হালকা ভাঁজ), মাথার নিচে বালিশ, নিচের হাত বালিশের নিচে, ওপরের হাত পেটে, শ্বাসের সাথে বুক-মাথা ওঠানামা, মুখ আপনাআপনি ঘুম-ঘুম (আধবোজা চোখ + 'z')। মশারির সামনের পর্দা এত ঘোলা ছিল না — এখন হালকা, ভেতরের মানুষ স্পষ্ট।"],
  ["🍚 বসে খাওয়া", "আগে ডাইনিং টেবিলের পুরো তল ও ঢাল মানুষের ওপরে আঁকা হতো — বুক, হাত, থালা সব ঢাকা, শুধু মাথা আর পা দেখা যেত। এখন টেবিল দুই স্তরে: ওপরের তল মানুষের পেছনে, সামনের পাতলা ঢাল মানুষের সামনে। তাই বুক, কনুই, ভাত মেখে মুখে তোলা সবই পরিষ্কার দেখা যায়।"],
  ["🛋️ সোফা ও বসার ভঙ্গি", "বসা অবস্থায় হাত ঝুলে থাকত। এখন প্রত্যেকের নিজস্ব অভ্যাস (সিড থেকে): দুই হাঁটুতে, কোলে হাত জড়ো, এক হাত উরুতে + অন্য হাত হাতলে। সোফায় সামান্য হেলান দিয়ে আরাম করে বসে (কথা বললে সোজা), সবাই খুব ধীরে দুলে ও ওজন বদলায়, কথা শোনার সময় সামান্য সামনে ঝোঁকে।"],
  ["🛶 নৌকা/ঘাট", "নৌকার যাত্রীর শরীরের সামনে গরু এসে দাঁড়াত — মুখ ছাড়া সব ঢাকা পড়ত। গরুটিকে পাড়ে সরানো হয়েছে; যাত্রী এখন নৌকার ভেতরে স্পষ্ট বসা।"],
  ["🙂 নতুন ৬টি অভিব্যক্তি", "চোখ-টেপা (wink, পালা করে টেপে), জিভ-ভেংচি (cheeky, জিভ নড়ে), হাই (yawn, মুখ ধীরে খোলে-বন্ধ হয়, 'z' ওড়ে), কনফিউজড (এক ভুরু ওপরে, '?' দোলে), দৃঢ়-সংকল্প (নাক দিয়ে ভাপ), খিলখিল (giggle, কাঁপে, গালে লালচে, হাসির রেখা)। মোট ৪০টি।"],
  ["🫀 মাইক্রো-এক্সপ্রেশন", "সবার মুখে এখন সারাক্ষণ সূক্ষ্ম জীবন: ভুরুর আচমকা ঝিলিক (ব্যক্তিভেদে আলাদা সময়), ঠোঁটের কোণে হাসির কাঁপন, আর কেউ কথা বললে বাকিরা ভুরু সামান্য তুলে শোনে। আগে মুখ একটা অভিব্যক্তিতে স্থির থাকত।"],
];

const ADDED = [
  "স্ক্রিপ্ট scripts/sitqa.tsx — সব দৃশ্যের সব ২৩টি বসার জায়গা একসাথে রেন্ডার করে কনট্যাক্ট-শিট বানায় (ঢাকা পড়া/ঝুলে-থাকা বসা এক নজরে ধরা পড়ে)।",
  "scripts/v7shots.tsx — একই স্ক্রিপ্ট পুরনো ও নতুন কোডে চালিয়ে এই পাতার সব আগে/এখন ছবি বানানো; মক-আপ নয়, ইঞ্জিনের আসল আউটপুট।",
  "scripts/shot.tsx-এর ডেপথ-সর্ট ঠিক করা হয়েছে (আসল Episode রেন্ডারারের মতো বসা মানুষ সিটের ওপরে)।",
  "ActorFrame-এ নতুন ফিল্ড `lie` (০..১) — শোয়ার মাত্রা; Face-এ নতুন `tongue`।",
];

export function V7Compare() {
  return (
    <section className="space-y-4">
      <div className="card p-5 space-y-2" style={{ background: "#e4f3d8" }}>
        <h2 className="text-3xl font-bold">🆕 v7 — আপগ্রেড: আগে ↔ এখন</h2>
        <p className="text-sm">আপনার পাঠানো জিপ (v6) থেকে শুরু করে ব্যাক-ভিউ, শোয়া/বসা, সোফা, খাওয়া, অভিব্যক্তি ও নড়াচড়া ঠিক ও উন্নত করা হয়েছে। প্রতিটি ছবি একই সিড (৭) ও একই ফ্রেমে — বাঁ-দিকে আপনার পুরনো কোড, ডান-দিকে নতুন কোড থেকে সরাসরি রেন্ডার করা। লাইভ দেখতে <b>🎬 স্টুডিও</b> ট্যাবে 'শোবার ঘর', 'ডাইনিং', 'ফ্ল্যাট' গল্পগুলো চালান।</p>
      </div>

      <div className="card p-4 space-y-2">
        <h3 className="text-xl font-bold">📋 কী কী ঠিক করেছি (সংক্ষেপে)</h3>
        <div className="grid lg:grid-cols-2 gap-3">
          {FIX.map(([t, d]) => (
            <div key={t} className="border-[3px] border-ink rounded-2xl p-3 bg-paper space-y-1">
              <h4 className="font-bold">{t}</h4>
              <p className="text-sm">{d}</p>
            </div>
          ))}
        </div>
      </div>

      <Pair title="🔙 ব্যাক-ভিউ: ১২ জন চরিত্র, পেছন থেকে" name="back"
        was="হাতগুলো সামনের ভঙ্গিতে — থালা-ধরা কনুই-বাঁকা হাত পেছন থেকেও সামনের দিকে ঝুলে ছিল; পা-ও সামনের দিকে লম্বা।"
        now="সামনে-ধরা হাত ধড়ের পেছনে লুকিয়েছে (কনুই পাশে), থালা আর দেখা যায় না; ঝুলানো হাত পাশে থাকে। পায়ের পাতা সোজা পেছনের গোড়ালি-ভঙ্গিতে।" />

      <Pair title="🛏️ খাটে বসা (মশারির ভেতরে)" name="bed_sit"
        was="খাট-ক্রস পোজে পা ঝুলে/ডুবে থাকত; মশারির পর্দা ঘোলা, মানুষ আবছা।"
        now="তোশকের ওপর আসনপিঁড়ি, হাত কোলে/হাঁটুতে, মশারির পর্দা হালকা — মুখ পরিষ্কার।" />

      <Pair title="😴 খাটে শুয়ে থাকা" name="bed_lie"
        was="ভাঁজ-পা-সহ পুরো বসা-শরীর ঘুরে যেত, বালিশ নেই, বাচ্চা প্রায় অদৃশ্য, শরীর তোশকে ডুবে।"
        now="তোশকের ওপর শরীর, সোজা পা, মাথার নিচে বালিশ, হাত বালিশের নিচে/পেটে, শ্বাস চলছে, ঘুম-ঘুম মুখ।"
        extra={<Strip title="বসা → কাত হওয়া → শুয়ে থাকা → উঠে বসা" name="strip_lie" note="ফ্রেম ৫৮৮ · ৬০৮ · ৬৩৪ · ৭০২ (শুয়ে-পড়ার ধাপগুলো মসৃণ ঘুরে যায়; ঘুমের সময় চোখ আধবোজা)।" />} />

      <Pair title="🍚 টেবিলে বসে ভাত খাওয়া" name="dining"
        was="টেবিলের তল-ঢাল মানুষের ওপরে — বুক, হাত, থালা ঢাকা; দর্শক শুধু মাথা আর পা দেখত।"
        now="টেবিল দুই স্তরে (তল পেছনে, ঢাল সামনে): কাঁধ-কনুই-হাত সব দেখা যায়, ভাত মুখে তোলা স্পষ্ট।"
        extra={<Strip title="ভাত মাখা → মুখে তোলা → চিবানো" name="strip_eat" note="ফ্রেম ১৪৭ · ১৭৯ · ২০২ · ২২৫। বসা অবস্থায় না-খাওয়া হাতও এখন উরুতে ভর দিয়ে থাকে।" />} />

      <Pair title="🛋️ সোফায় বসা" name="sofa"
        was="দুই হাত ঝুলে, শরীর সোজা-শক্ত।"
        now="সামান্য হেলান, হাত উরু/হাতলে, সূক্ষ্ম দুলুনি; ভুরু ও হাসির মাইক্রো-অ্যানিমেশন।" />

      <Pair title="🥘 পাটিতে বসে খাওয়া" name="pati"
        was="আসনপিঁড়ি নেই — চেয়ার-বসার পা পাটিতে।"
        now="সত্যিকারের ক্রস-পা, হাত কোলে/হাঁটুতে।" />

      <div className="card p-4 space-y-3">
        <h3 className="text-xl font-bold">🧪 সব ২৩টি বসার জায়গা — এক শিটে (QA)</h3>
        <div className="space-y-1"><Tag kind="before">আগে</Tag><img src={img("before_sitall")} alt="আগে" className="w-full rounded-xl border-[3px] border-ink" /></div>
        <div className="space-y-1"><Tag kind="after">এখন</Tag><img src={img("after_sitall")} alt="এখন" className="w-full rounded-xl border-[3px] border-ink" /></div>
        <p className="text-sm">খেয়াল করুন: ঘাটে নৌকার যাত্রী গরুর আড়াল থেকে বেরিয়েছে; ডাইনিংয়ের টেবিল আর বুক ঢাকে না; খাটে আসনপিঁড়ি; সবার হাত উরুতে।</p>
      </div>

      <Pair title="🙂 অভিব্যক্তি — পুরনো ৩৪ → নতুন ৪০ (এখানে বাছাই ১৬টি)" name="emotions" wide
        was="৩৪টি অভিব্যক্তি, মুখ একই অবস্থায় স্থির, জিভ/হাই/চোখ-টেপা নেই।"
        now="নতুন: wink, cheeky, yawn, confused, determined, giggle — নিজস্ব অ্যানিমেটেড ইফেক্ট সহ (তারা, '?', 'z', ভাপ, হাসির রেখা)। পুরনোগুলোতেও মাইক্রো-অ্যানিমেশন যুক্ত।" />

      <div className="card p-4 space-y-2">
        <h3 className="text-xl font-bold">🧰 অতিরিক্ত যা যোগ হলো</h3>
        <ul className="list-disc pl-5 text-sm space-y-1">{ADDED.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
    </section>
  );
}
