# CHANGELOG v16 — "শান্ত পরিচালক" (কিছুই মোছা হয়নি; v15 ইঞ্জিন `src/legacy15/`-এ অক্ষত)
## নতুন
`src/engine/motion/placeRules.ts` (PLACE-GUARD) · `src/engine/scenes/panoramaLife.tsx` (বেড়া, কাপড়ের দড়ি, গোয়াল, রান্নাঘর+ধোঁয়া, FarFolk…) · `CALM` কনফিগ (`cinema/rules.ts`) · `src/Showcase16.tsx` · `scripts/v16audit.ts`, `v16cmp.ts`, `v16story_legacy15.tsx` · `docs/V16_PREVENTION_GUIDE.md` · `src/AGENT_RULES.md §১২`
## বদলানো
`camera.ts` (গসিয়ান-স্মুথ পথ, ডেড-জোন, সংলাপে স্থির ফ্রেম, বক্তা-ইন-ফ্রেম সংশোধন) · `cinema/index.tsx` (হুইপ/টিল্ট/বার/অরবিট/ক্রেন-আপ বন্ধ, ধীর পুশ, ছোট ওপেনিং-প্যান) · `Episode.tsx` (হ্যান্ডহেল্ড বন্ধ, আঘাত-ঝাঁকুনি ৩৫%) · `timeline.ts` (PLACE-GUARD, প্যান-ধারাবাহিক প্রবেশ/প্রস্থান) · `critters.tsx` (খুঁটিতে বাঁধা গবাদিপশু, কিনারায়) · `bd/fauna.tsx` (বাছুর/ছাগলছানার লাফ ছোট) · `scenes/courtyard.tsx` (বাছুর গোয়ালের কোণে) · `scenes/panorama.tsx` (WingLife, far-spot)
## ফলাফল (৫০ গল্প-রান, আগে → এখন)
ক্যামেরা-প্যান ১০০.৫→৫৭ px/s · জুম-বদল ৪.৯→১.৮/মিনিট · দিক-বদল ১০.৬→৩.৯/মিনিট · ঝাঁকুনি ৭.৬৭→০.১১px · হুইপ ৬২→০ · দৃশ্যমান জায়গায় মিলিয়ে যাওয়া ১২→০, শূন্য থেকে আসা ২২→০ · গরু-ছাগল চরিত্রের কাছে ৪৯.৮%→৬.৫% · validate: নতুন major = ০।
## জানা বাকি (আগে থেকেই ছিল)
`flat` ফ্ল্যাটে আসবাবের ভেতর দিয়ে হাঁটা ও পা-নাগাল (critical ৯, v15-তেও একই) — পরবর্তী কাজ।
