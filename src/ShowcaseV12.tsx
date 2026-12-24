/// <reference types="vite/client" />
import React from "react";

const IMG = import.meta.glob("./assets/v12/*.jpg", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const img = (n: string) => IMG[`./assets/v12/${n}.jpg`];

const Tag: React.FC<{ kind: "before" | "after"; children: React.ReactNode }> = ({ kind, children }) => (
  <span className="pill !py-0 !px-2" style={{ background: kind === "before" ? "#f3c9c0" : "#c6e3c0" }}>{children}</span>
);

const Pair: React.FC<{ before: string; after: string; bl?: string; al?: string }> = ({ before, after, bl = "আগে (v11)", al = "এখন (v12)" }) => (
  <div className="grid lg:grid-cols-2 gap-3">
    <figure className="space-y-1"><Tag kind="before">{bl}</Tag><img src={img(before)} alt={bl} className="w-full rounded-xl border-[3px] border-ink" /></figure>
    <figure className="space-y-1"><Tag kind="after">{al}</Tag><img src={img(after)} alt={al} className="w-full rounded-xl border-[3px] border-ink" /></figure>
  </div>
);

const Card: React.FC<{ icon: string; title: string; asked: string; was: string; now: string; children: React.ReactNode }> = ({ icon, title, asked, was, now, children }) => (
  <section className="card p-4 space-y-3">
    <h3 className="text-2xl font-bold">{icon} {title}</h3>
    <p className="text-sm"><span className="pill !py-0 !px-2 mr-1" style={{ background: "#ffe6a8" }}>আপনি যা বলেছিলেন</span>{asked}</p>
    {children}
    <p className="text-sm"><b>সমস্যা ছিল:</b> {was}</p>
    <p className="text-sm"><b>এখন:</b> {now}</p>
  </section>
);

const KEPT: [string, string][] = [
  ["ছায়া-কাট স্টুডিও (ভিডিও বানানোর UI)", "পুরোনো ভার্সনের পুরো স্টুডিও প্যানেল — গল্প/সিড/সময়/আবহাওয়া/মৌসুম সিলেক্ট, প্লেয়ার, ভ্যালিডেশন, বাবল-সাবটাইটেল, বছর-কার্ড — আবার ফিরে এসেছে (v11-এ বাদ পড়েছিল)।"],
  ["সব আগে-পরে শোকেস ট্যাব (v5 → v9)", "বসা, অনুপাত, আলো-ছায়া, ২.৫D গভীরতা, মুখ, চুল, প্রাণীজগৎ, স্কেল-চার্ট, ঘর-দোকান-স্কুল, ড্রোন শট, গ্রামের ম্যাপ, অ্যাসেট গ্যালারি, আলো-আবহাওয়া — সব ট্যাব ও ছবি ফেরত।"],
  ["পুরো ইঞ্জিন (৯০+ ফাইল)", "২৯ আর্কিটাইপ, ৮ জাতের গরু, কুকুর-বিড়াল-পাখি, ১১ রকম দোকান, রিকশা-ভ্যান-বাস, ১৪ রকম গাছ, আয়না, মেয়েদের শাড়ি-কাপড়ের টেক্সচার, ইম্প্যাক্ট-ইফেক্ট, যুদ্ধ-ভঙ্গি, অডিও, QA — কিছুই বাদ যায়নি।"],
  ["গল্প ও দৃশ্য", "চায়ের দোকান, উঠান, ঘাট, হাটবাজার, ফ্ল্যাট, বৃষ্টির রাত, রাস্তা, গলি, শোবার ঘর, রান্নাঘর, খাবার ঘর, খেলার মাঠ, আয়না, দুপুরের খাওয়া, কলপাড়ে গোসল — সব গল্প।"],
];
const FROM_V11: [string, string][] = [
  ["ব্যাক-ভিউ হাত দোলা", "পেছন থেকে হাঁটলে হাত লুকোয় না; দূরে যেতে সামনের হাত ওপরে, পেছনেরটা নিচে (perform.ts)।"],
  ["FACE-BLOCK-RULE", "কেউ কারও মুখের ঠিক সামনে দাঁড়ায় না — টাইমলাইন স্পেসিং + ভ্যালিডেটর দুটোতেই (timeline.ts, validate.ts)।"],
  ["STARE-RULE", "কথা বলার সময় মাথা সোজা ক্যামেরার দিকে ঘোরে না — অন্তত ¾ (perform.ts)।"],
  ["প্রাণী-বাজেট (FAUNA-RULE)", "ডিফল্ট ০–১টি প্রাণী; গল্পে উল্লেখিত থাকলে অবশ্যই; একই জাত দুটি নয় (fauna-policy.ts, critters.tsx)।"],
  ["AGENT_RULES.md", "এজেন্টদের জন্য প্রতিরোধ-নির্দেশনা — এখন v12-এর নতুন নিয়মসহ (src/AGENT_RULES.md)।"],
];
const NEW12: [string, string][] = [
  ["🍲 রান্না = আসল চুলা-হাঁড়িতে", "চুলার আসল হাঁড়ির ভেতরে খুন্তি ঘোরে; অন্য হাতে হাঁড়ির কানা; ঝোল ফুটে, ভাপ ওঠে। নতুন কোনো হাঁড়ি/চুলা হাতে আসে না।"],
  ["🧼 ধোয়া = আসল সিংকে", "কলের পানি পড়ে, বেসিনে ফেনা জমে, থালা পানিতে দুই হাতের মাঝে ঘষা খায়। বেসিন কখনো খুলে হাতে আসে না।"],
  ["🚶 স্টেশনে হেঁটে যাওয়া", "হাতবদলের পর চরিত্র নিজে হেঁটে চুলা/সিংকে ফেরে; স্টেশনের কাছে না থাকলে কাজই শুরু হয় না (হাওয়ায় নাড়া বন্ধ)।"],
  ["🍽️ হাতে থালা নিয়ে রান্না — বন্ধ", "মা রান্নার আগে থালা কাউন্টারে নামিয়ে রাখেন; তারপর দরকারে তুলে ছেলে/মেয়েকে দেন।"],
  ["🧑‍🦱 ঘাড় চুলের নিচে", "পেছন থেকে চামড়ার ঘাড়-ব্লক আর চুলের ওপরে বসে না; চুল ঘাড়ের ওপর নেমে আসে (সঠিক লেয়ার)।"],
  ["🧩 SceneDef.work", "যেকোনো দৃশ্যে `work: { cook, wash }` দিলেই সেই দৃশ্যের বস্তুতে কাজ হয় — নতুন দৃশ্যে রিইউজ করা যায় (workstations.tsx)।"],
];

export const V12Compare: React.FC = () => (
  <div className="space-y-5">
    <section className="card p-5 space-y-2">
      <p className="text-sm font-bold uppercase tracking-widest" style={{ color: "#a14f63" }}>ছায়া-কাট Studio · v12 — মার্জড প্রোডাকশন ভার্সন</p>
      <h2 className="text-3xl font-bold">পুরোনো সব ফিচার + v11-এর ফিক্স + নতুন ইমপ্রুভমেন্ট — একটাই প্রজেক্ট</h2>
      <p className="opacity-80">আগের ভার্সনের সবকিছু ফিরিয়ে এনেছি, v11-এর ভালো ফিক্সগুলো রেখেছি, আর যে দুটো জিনিস আপনি বারবার বলেছিলেন (রান্না/ধোয়া ও পেছনের ঘাড়) সেগুলো গোড়া থেকে ঠিক করেছি। নিচে আগে-পরে ছবি (ইঞ্জিন থেকেই রেন্ডার করা, হাতে আঁকা নয়)।</p>
    </section>

    <Card
      icon="🍲🧼"
      title="রান্না ও বাসন ধোয়া — ব্যাকগ্রাউন্ডের আসল জিনিসেই কাজ"
      asked="চুলায় আগে থেকেই পাতিল আছে — সেখানে না নেড়ে নতুন ড্রয়িং এসে নাড়ছে; হাতে প্লেট নিয়ে রান্না, আরেক হাতে পুরো গ্যাসের চুলা; ধোয়ার সময় পুরো বেসিন খুলে হাতে চলে আসে।"
      was="v11 চরিত্রের হাতে একটা নতুন ছোট হাঁড়ি+চুলা (আর বেসিন) এঁকে দিত — ব্যাকগ্রাউন্ডের আসল পাতিল/সিংক পড়ে থাকত। মনে হতো চুলা-বেসিন খুলে হাতে নিয়ে ঘুরছে। মায়ের হাতেও একই সময়ে থালা থাকত।"
      now="দৃশ্যের নিজের চুলা-হাঁড়ি ও সিংক-কলই কাজের জায়গা। চরিত্র সেখানে দাঁড়ায়, হাত সেই বস্তুর বিন্দুতে বসে; খুন্তির ডগা হাঁড়ির ভেতরে (সামনের দেয়ালের পেছনে ঢাকা পড়ে), অন্য হাতে হাঁড়ির কানা। সিংকে কল চলে, ফেনা জমে, থালা পানিতে ঘষা খায়। থালা আগে কাউন্টারে নামানো — হাতে থালা নিয়ে রান্না নেই।"
    >
      <Pair before="kitchen_before" after="kitchen_after" />
      <div className="grid lg:grid-cols-2 gap-3">
        <div className="space-y-2">
          <Pair before="cook_before" after="cook_after" bl="রান্না — আগে" al="রান্না — এখন" />
        </div>
        <div className="space-y-2">
          <Pair before="wash_before" after="wash_after" bl="ধোয়া — আগে" al="ধোয়া — এখন" />
        </div>
      </div>
    </Card>

    <Card
      icon="🧑‍🦱"
      title="পেছন থেকে ঘাড় — চুলের ওপরে নয়"
      asked="ঘাড়ের লেয়ার চুলের ওপরে কেন? ঘাড় এখনো ঠিক হয়নি।"
      was="ছোট চুলে ঘাড়ের চামড়ার একটা ব্লক চুলের ওপরে আঁকা হতো (মাঝখানে 'হাসির' মতো হেয়ারলাইনসহ) — তাই মনে হতো ঘাড় চুল ফুঁড়ে উঠেছে। v11-এ সরু হলেও লেয়ার ভুলই ছিল।"
      now="চামড়ার নেপ-ব্লক সরানো; মূল চুলের নিচে একটা ছোট চুলের ডগা (nape tuft) আঁকা — চুল ঘাড়ের ওপরে নামে, ঘাড় চুলের নিচের লেয়ারে। কান আগের মতোই পাশে।"
    >
      <div className="space-y-3">
        {[3, 7, 11].map((s) => <Pair key={s} before={`neck${s}_before`} after={`neck${s}_after`} bl={`আগে — সিড ${s}`} al={`এখন — সিড ${s}`} />)}
      </div>
    </Card>

    <section className="grid lg:grid-cols-3 gap-4">
      <div className="card p-4 space-y-2">
        <h3 className="text-xl font-bold">📦 পুরোনো ভার্সন থেকে ফেরত (KEPT)</h3>
        <ul className="space-y-2 text-sm">{KEPT.map(([t, d]) => <li key={t}><b>{t}</b><br />{d}</li>)}</ul>
      </div>
      <div className="card p-4 space-y-2">
        <h3 className="text-xl font-bold">🔧 v11 থেকে রাখা ফিক্স</h3>
        <ul className="space-y-2 text-sm">{FROM_V11.map(([t, d]) => <li key={t}><b>{t}</b><br />{d}</li>)}</ul>
      </div>
      <div className="card p-4 space-y-2">
        <h3 className="text-xl font-bold">✨ v12-তে নতুন</h3>
        <ul className="space-y-2 text-sm">{NEW12.map(([t, d]) => <li key={t}><b>{t}</b><br />{d}</li>)}</ul>
      </div>
    </section>

    <section className="card p-4 space-y-2">
      <h3 className="text-xl font-bold">♻️ রিইউজ করার নিয়ম (সংক্ষেপে)</h3>
      <ul className="list-disc pl-6 text-sm space-y-1">
        <li>নতুন গল্প: <code>src/engine/stories.ts</code>-এ <code>Story</code> যোগ করো; রান্না/ধোয়ার আগে <code>{`{ t: "walk", who, to: "stove" | "sink" }`}</code> দাও, তারপর <code>{`{ t: "act", kind: "cook" | "wash" }`}</code>।</li>
        <li>নতুন দৃশ্যে রান্না/ধোয়া: দৃশ্যের <code>work: {`{ cook: { x, rimY, rx, ry, spot }, wash: { x, y, rx, spot } }`}</code> দাও এবং <code>StovePot</code>/<code>SinkBasin</code>/<code>LadleOverlay</code> (workstations.tsx) নিজের লেয়ারে বসাও — <code>rooms.tsx</code>-এর কিচেন উদাহরণ দেখো।</li>
        <li>আগে <code>src/AGENT_RULES.md</code> পড়ো; শেষে <code>validate()</code> চালাও (critical = 0)।</li>
        <li>স্টিল রেন্ডার: <code>npx tsx scripts/k.tsx v8-kitchen 3 450 out/x.jpg 960 640 1.7</code> (গল্প, সিড, ফ্রেম, আউটপুট, ক্যামেরা cx cy zoom)।</li>
      </ul>
    </section>
  </div>
);
