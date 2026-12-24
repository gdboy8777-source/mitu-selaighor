# CHANGELOG v15 — "Physical Director" (কিছুই মোছা হয়নি)
## নতুন ফাইল
`src/engine/motion/{rigs.tsx,dynState.ts,dynUpdate.ts}` · `src/engine/cinema/{rules.ts,guard.ts}` · `src/engine/portrait.ts` · `src/engine/fauna-avoid.tsx` · `src/engine/scenes/panorama.tsx` · `src/Showcase15.tsx` · `src/legacy14/` (মূল v14 ইঞ্জিনের জীবন্ত কপি — আগে/পরে) · `scripts/v15*.ts(x)` · `docs/*` · `backup/ORIGINAL_v14_BACKUP.zip`
## বদলানো (শুধু উন্নতি)
`motion/art.tsx` (রিগ হুক) · `motion/lab.ts` (সঠিক স্পট) · `Episode.tsx` (format, guard, hit-stop, dynamics, fauna-avoid) · `cinema/index.tsx` (ডাচ-গভর্নর, জুম-হোল্ড, `why`, `pan` ওপেনিং) · `combatPose.ts`/`impact.tsx` (থাপ্পড়) · `extras.ts` (`pour`) · `bd/buildings.tsx` (Tubewell হাতল+ধারা) · `scenes/{courtyard,meals,ghat,index}.tsx` · `bubbles.ts` (VIEW)
## স্থির করা বাগ (প্রমাণ: Showcase ট্যাব ও `out15/`, `showreel`)
সাঁতারের নীল ব্লক · পাড়ে দাঁড়িয়ে সাঁতার/দাঁড় · হাওয়ায় ছিপ/জাল/খুন্তি/কাপড় · স্থির নলকূপ-হাতল · বালতি আলাদা জায়গায় (শূন্য থেকে পানি) · মগ নেই · অকারণ ডাচ (১৮+ → ২) · জুম-পাম্পিং (৬৫ → ০) · কাটা মাথা (৬৬ → ০) · ১৯২০px-এ বন্দি পরিবেশ · কেবল ১৬:৯
## শো-রিল ভিডিও কীভাবে বানানো
```
npx tsx scripts/v15reel.tsx 0 2 & npx tsx scripts/v15reel.tsx 1 2 &   # /tmp/reel/*.jpg
ffmpeg -framerate 20 -i /tmp/reel/%05d.jpg -c:v libx264 -pix_fmt yuv420p -crf 29 src/assets/v15/showreel.mp4
```
