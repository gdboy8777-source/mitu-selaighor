# CHANGELOG v18 — "দর্শকের চোখে অডিট" (কিছুই মোছা হয়নি)
## বদলানো
- `cinema/rules.ts` — `CALM` v18 ক্ষেত্র (soloZoom, maxZoom, groupZoomMax, insertZoomMax, bystanderPx, edgePad, lineLeadFrames, cinemaZMax, cinemaEcuZMax, cinemaVignetteScale); নতুন `FAUNA18`
- `camera.ts` — BYSTANDER-IN-FRAME + জুম-ক্যাপ + সংলাপ-লিড; ইনসার্ট-জুম ২.৩ → ১.৫
- `cinema/index.tsx` — কাট-শট জুম-ক্যাপ ও ভিনিয়েট/DOF অর্ধেক
- `critters.tsx` — `settleFauna` (চলাচল-পথ মেপে প্রাণীর জায়গা)
- `scenes/panoramaLife.tsx` — `river` ডানা সীমার ভেতরে (বেড়া, কুঁড়ে, গোয়াল, কাপড়ের দড়ি, কাশ, ঘাস, কলসি, হাঁস, মুরগি, ধোঁয়া)
- `nav.ts` — NO-FREE-HALO (`freeStatic`) · `timeline.ts` — FACE-CLEAR
## নতুন
- `scripts/v18audit.ts`, `v18story.tsx` (`SUB=1` বাবলসহ), `v18pano.tsx` (পুরো প্যানোরামা), `_crit.ts`, `_zoomstat.ts`, `_list.ts` · `src/Showcase18.tsx` + `src/assets/v18/` · এই ডক ও `V18_PREVENTION_GUIDE.md`
## ফলাফল (৫০ গল্প-রান, v17 → v18)
ক্যামেরা-প্যান ২৭.৮→২৩.৪ px/s · p95 ৯৯→৮৭ · জুম-বদল ১.১১→০.৬২/মিন · গরু-চরিত্রের-কাছে ৬.৫→০.৬% · validate critical ৪→৪, major ২২→২২ (নতুন ০) · compile error ০ · বক্তা ফ্রেমের বাইরে ০ · popIn/popOut ০
## জানা বাকি → `docs/V18_PREVENTION_GUIDE.md §৪`
