# HOW TO USE — AI Agent-এর জন্য এক-পাতার গাইড (v15)

> প্রথমে পড়ো: `AGENTS.md` → `src/AGENT_RULES.md` (§১১ = v15) → এই ফাইল। মূল (v14) ব্যাকআপ: `backup/ORIGINAL_v14_BACKUP.zip` ও জীবন্ত কপি `src/legacy14/` (আগে/পরে তুলনার জন্য)। **কিছু মুছবে না।**

## ১. ভিডিও বানানোর ধাপ (Narration → Scene → Animation → Camera)
1. **Narration/অডিও শোনো, বিট-লিস্ট বানাও** (কে · কী করছে · কোন বস্তু · কোথায · কোন আবেগ). অডিই রাজা।
2. **দৃশ্য বাছো** (`src/engine/scenes/`): ঘাট/উঠান/বাজার/রাস্তা/গলি/চায়ের দোকান/মাঠ/গোসলের উঠান। বহিরঙ্গন দৃশ্য এখন **প্যানোরামিক** (x −৯০০ … ২৮২০): `far-left` / `far-right` স্পটে হাঁটানো যায়।
3. **অ্যাকশন বাছো** (৫০০+ ক্লিপ: `CLIP_LIST`, `src/engine/motion/`; লেগ্যাসি অ্যাক্ট: `extras.ts`)। কাজ হলে আগে ক্লিপ খোঁজো। **ফিজিক্যাল রিগ আছে** (বস্তু+পানির সাথে যুক্ত) এমন ক্লিপ: `fishing_cast_reel`, `fishing_wait_float`, `cast_net_jal`, `swim_*`, `row_boat`, `nouka_baich_cheer`, `stir_pot`, `cook_roti`, `wok_toss_cook`, `wash_clothes`, এবং অ্যাক্ট `pump` + `pour`।
4. **সঠিক জায়গায় বসাও** (নিচের "কোথায় কোন অ্যাকশন" টেবিল) — সাঁতার = `river-swim`, দাঁড় = `boat-stand`, জাল/ছিপ/কাপড় কাচা = `ghat-B`, নলকূপ = `bath-yard` (`pump` স্পট), রান্না = `work.cook` বা উঠান।
5. **ক্যামেরা** `planOf(tl)` নিজে বাছে (নিয়ম: `docs/CAMERA_RULES.md`)। হাতে ঠিক করতে চাইলেও `src/engine/cinema/rules.ts`-এর সীমা মানতে হবে।
6. **ফরম্যাট**: `<EpisodeView tl={tl} format="landscape" />` (1920×1080, YouTube) অথবা `format="portrait"` (1080×1920, Shorts/Reels/TikTok)। Remotion `compositionWidth/Height` ফরম্যাটের সাথে মেলাও।
7. **যাচাই**: `npx tsx scripts/v15audit.ts` (ডাচ/জুম-পাম্পিং/মাথা-কাটা মেট্রিক্স), `validate(tl)` (critical = 0), স্টিল: `npx tsx scripts/v15clip.tsx <clip> <performer> out.jpg <zoom> <u…>` ও `scripts/v15story.tsx`; আগে/পরে: `scripts/v15clip_legacy.tsx`।
8. **শো-রিল/প্রুফ**: `npx tsx scripts/v15reel.tsx <shard> <n>` → `/tmp/reel/*.jpg` → ffmpeg (দেখো `docs/CHANGELOG_v15.md`)।

## ২. কোথায় কোন অ্যাকশন (PLACE-RULE)
| অ্যাকশন | জায়গা/স্পট | কারণ |
|---|---|---|
| সাঁতার `swim_*` | ghat · `river-swim`, `river-swim-2` | জলেই; পাড়ে নয়। নিচের অংশ জলরেখার নিচে |
| দাঁড় `row_boat`, `nouka_baich_cheer` | ghat · `boat-stand` | নৌকার কাঁটায় পিভট, পাড়ে দাঁড়িয়ে নয় |
| ছিপ `fishing_*` | ghat · `ghat-B` (ঘাটের শেষ ধাপ) | সামনে খোলা জল; কাশবন মুখ ঢাকে না |
| জাল `cast_net_jal` | ghat · `ghat-B` | জল সামনে ৪০০px; ডানে/বামে জায়গা |
| কাপড় কাচা | ghat · `ghat-B` | পাথর + জল + বালতি |
| নলকূপ `pump`, গোসল `pour` | bath-yard · `pump` + `bucket` | বালতি নলের নিচে; পানি কেবল চাপলে |
| রান্না `stir_pot` | courtyard / যেকোনো `work.cook` | হাঁড়ির ভেতরে খুন্তি |

## ৩. প্যারামিটার-চিটশিট
- `format`: landscape | portrait · `cinema`: true (ডিফল্ট) · `shotTag`: কোন শট চলছে দেখাও
- রিগ যোগ: `src/engine/motion/rigs.tsx` → `CLIP_RIGS[clipId] = (rc) => ({ back, mid, front })` — `rc.hand("D", df)` = হাতের বিশ্ব-অবস্থান (df ফ্রেম আগে/পরে). **বস্তুর অবস্থান সবসময় হাত/জল/হাঁড়ি থেকে হিসাব করো, স্থির সংখ্যা নয়।**
- নতুন "স্থির বস্তু যা সাড়া দেয়" (নলকূপ-ধরনের): `motion/dynState.ts` (ডেটা) + `dynUpdate.ts` (প্রতি ফ্রেমে লেখে) — scenes শুধু `dynState` পড়ে (import-সাইকেল এড়াতে)।
- প্যানোরামা: `scenes/panorama.tsx` `CFG[sceneId] = { theme, gy, kind }`।
- বড় প্রাণী সরানো: `fauna-avoid.tsx` (`BIG_FAUNA` regex)।

## ৪. AI Agent-এর সিদ্ধান্ত-নীতি (Narration → Animation + Camera)
| ন্যারেশনে/দৃশ্যে যা আছে | অ্যানিমেশন | ক্যামেরা |
|---|---|---|
| "মাছ ধরছে/জাল ফেলল" | `fishing_*` / `cast_net_jal` (ঘাট) | মিডিয়াম+ওয়াইড (জল দেখা যাবে) → কামড়ে হাতের ইনসার্ট ≥২ সেকেন্ড |
| "সাঁতার কাটছে" | `swim_*` (`river-swim`) | ওয়াইড/ট্র্যাকিং, জলরেখা ফ্রেমে |
| "ভয় পেল/অন্ধকারে কেউ আছে" | `scare`/`tremble` | একবার ডাচ (≤১.৮ সেকেন্ড) তারপর লেভেল |
| "থাপ্পড় মারল" | `slap` (to: ভিক্টিম) | আঘাতের ফ্রেমে ক্র্যাশ/পাঞ্চ-ইন + হিট-স্টপ, তারপর মিডিয়াম |
| স্বাভাবিক কথোপকথন | `say` + gestures | OTS/মিডিয়াম, **ডাচ নয়** |
| কান্না/রাগের চূড়া | `cu` ধরে রাখা ≥১.৮ সেকেন্ড | ধীর পুশ, জুম-আউট নয় |
| নতুন জায়গা শুরু | — | প্যানোরামিক প্যান / ক্রেন-ডাউন |
| শর্টস/রিলস | যেকোনো | `format="portrait"` — বক্তা/অভিনেতা ফোকাসে |
