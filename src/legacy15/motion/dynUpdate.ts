import type { Timeline } from "../timeline";
import { actorFrame, handWorldOf } from "../perform";
import { DYN, TUBEWELL, resetDyn } from "./dynState";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const IDLE = Math.atan2(42.8, -86.1);

/** প্রতি ফ্রেমে, দৃশ্য আঁকার *আগে* চালাও: কে নলকূপ চাপছে, পানি কখন আসছে, বালতিতে কতটা পানি, মগ কার হাতে */
export function updateDynamics(tl: Timeline, f: number): void {
  resetDyn();
  if (tl.scene.id !== "courtyard" && tl.scene.id !== "bath-yard") return;
  const acts = tl.extras.acts;
  let fill = 0, used = 0;
  for (const a of acts) {
    if (a.kind === "pump") {
      const prime = a.f0 + 58;
      const flowEnd = a.f1 + 16;
      const upto = Math.min(f, flowEnd);
      if (upto > prime) fill += (upto - prime) * 0.62;
      if (f >= a.f0 - 4 && f <= a.f1 + 12) {
        const fr = actorFrame(tl, a.who, Math.max(0, f));
        const hand = handWorldOf(fr, fr.prof.dominant);
        const ang = Math.atan2(hand.y - TUBEWELL.pivot.y, hand.x - TUBEWELL.pivot.x);
        const k = clamp01(Math.min((f - (a.f0 - 4)) / 8, (a.f1 + 12 - f) / 10));
        let d = ang - IDLE; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        DYN.pump.ang = IDLE + d * k;
        DYN.pump.on = f >= a.f0 && f <= a.f1;
      }
      if (f > prime && f <= flowEnd) {
        const ph = f / 6;
        const down = Math.max(0, Math.cos(ph));
        const fade = f > a.f1 ? clamp01(1 - (f - a.f1) / 16) : 1;
        DYN.pump.flow = Math.max(0.22, down) * fade;
      }
    }
    if (a.kind === "pour") {
      if (f >= a.f0 && f <= a.f1) { DYN.bucket.mug = false; DYN.bucket.pouring = true; }
      used += 0.11 * clamp01((f - a.f0 - 10) / Math.max(1, a.f1 - a.f0 - 20));
    }
  }
  DYN.bucket.level = Math.max(0.1, Math.min(0.96, 0.3 + clamp01(fill / 240) * 0.62 - used));
}
