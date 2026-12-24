import type { Timeline } from "./timeline";
import { geo } from "./perform";
import type { Cam } from "./cinema/guard";

export const PORTRAIT = { w: 1080, h: 1920 };
/** কাকে ফ্রেমে রাখতে হবে: বক্তা → চলমান অ্যাকশনের অভিনেতা → শ্রোতা → বাকিরা (গুরুত্ব-ক্রমে) */
export function focusIds(tl: Timeline, f: number, shotWho?: string, shotTgt?: string): string[] {
  const out: string[] = [];
  const add = (id?: string) => { if (id && tl.by[id] && tl.init[id] && f >= tl.init[id].appear && f < tl.init[id].vanish && !out.includes(id)) out.push(id); };
  add(shotWho);
  tl.lines.filter((l) => f >= l.start - 8 && f <= l.end + 10).forEach((l) => { add(l.who); l.to.forEach(add); });
  tl.extras.acts.filter((a) => f >= a.f0 - 6 && f <= a.f1 + 6).forEach((a) => { add(a.who); add(a.to); });
  add(shotTgt);
  tl.cast.forEach((c) => add(c.id));
  return out;
}
/** পোর্ট্রেট (১০৮০×১৯২০) ক্যামেরা: উচ্চতা ১০৮০ বিশ্ব-px (দৃশ্যের পুরোটা), প্রস্থ ৬০৭ — তাই অনুভূমিকভাবে ফোকাসে অনুসরণ */
export function portraitCam(tl: Timeline, f: number, cam: Cam, vw = PORTRAIT.w, vh = PORTRAIT.h, shotWho?: string, shotTgt?: string): { cam: Cam; ids: string[] } {
  const ids = focusIds(tl, f, shotWho, shotTgt);
  const zmin = (vh / 1080) * 1.03;
  const z = Math.max(zmin, cam.z * (vh / 1080));
  const hw = vw / 2 / z;
  // ফোকাস-কেন্দ্র: সময়ের ওপর মসৃণ (±১৬ ফ্রেম) — ক্যামেরা লাফায় না
  const focusX = (ff: number) => {
    const vis = ids.filter((i) => tl.init[i] && ff >= tl.init[i].appear && ff < tl.init[i].vanish);
    if (!vis.length) return cam.cx;
    const g0 = geo(tl, vis[0], ff).x;
    const second = vis[1] ? geo(tl, vis[1], ff).x : g0;
    // দুজন একসাথে আঁটলে মাঝখানে, নইলে প্রথমজন (বক্তা/অভিনেতা) কেন্দ্রে
    return Math.abs(second - g0) < hw * 1.5 ? (g0 * 1.6 + second) / 2.6 : g0;
  };
  let sx = 0, n = 0;
  for (let k = -16; k <= 16; k += 8) { sx += focusX(f + k); n++; }
  const b = tl.scene.bounds;
  const cx = Math.max(b.x0 + hw - 60, Math.min(b.x1 - hw + 60, sx / n));
  return { cam: { cx, cy: cam.cy, z }, ids };
}
