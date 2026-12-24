import type { Timeline } from "../timeline";
import { geo, headWorld } from "../perform";
import { FRAMING } from "./rules";

export interface Cam { cx: number; cy: number; z: number }
/**
 * FRAMING-GUARD (v15): মাথা/মুখ কখনো কাটা পড়বে না।
 *  • ওপরে headroom, নিচে সাবটাইটেল-জোন বাদ দিয়ে চিবুক ফ্রেমের ভেতরে
 *  • প্রধান চরিত্র (ids) অনুভূমিকভাবেও ফ্রেমের নিরাপদ অংশে (পোর্ট্রেটে ৯০% ক্ষেত্রে এটাই কাজে লাগে)
 *  • ক্যামেরা-সরানো যথেষ্ট না হলে জুম কমিয়ে (ওয়াইড করে) পুরো মাথা আনা হয়
 */
export function guardFrame(tl: Timeline, f: number, cam: Cam, ids: string[], vw = 1920, vh = 1080, bounds?: { x0: number; x1: number }): Cam {
  let { cx, cy, z } = cam;
  if (vw >= vh && z < FRAMING.minZ) return cam; // ওয়াইড শটে সবাই এমনিই ফ্রেমে
  const vis = ids.filter((i) => tl.by[i] && tl.init[i] && f >= tl.init[i].appear + 2 && f < tl.init[i].vanish - 2);
  if (!vis.length) return cam;
  const zFloor = vh > vw ? (vh / 1080) * 1.0 : 1;
  for (let it = 0; it < 4; it++) {
    const hh = vh / 2 / z, hw = vw / 2 / z;
    const top = cy - hh, bot = cy + hh;
    let up = 0, down = 0, sx = 0;
    for (const id of vis) {
      const g = geo(tl, id, f), h = headWorld(tl, id, f);
      if (Math.abs(g.x - cx) > hw * 1.02) continue;
      const hTop = h.y - FRAMING.headTopK * g.s, chin = h.y + FRAMING.chinK * g.s;
      const mTop = FRAMING.headroomTop * 2 * hh, mBot = FRAMING.bottomSafe * 2 * hh;
      if (hTop < top + mTop) up = Math.max(up, top + mTop - hTop);
      if (chin > bot - mBot) down = Math.max(down, chin - (bot - mBot));
    }
    if (vh > vw) { // পোর্ট্রেট: প্রধান চরিত্র অনুভূমিকভাবে ঢুকবেই
      const g = geo(tl, vis[0], f);
      const lim = hw * 0.34;
      if (g.x < cx - lim) sx = g.x - (cx - lim); else if (g.x > cx + lim) sx = g.x - (cx + lim);
      cx += sx;
    }
    if (!up && !down) break;
    if (up && down) { z = Math.max(zFloor, z * 0.93); continue; }
    const mv = Math.max(-FRAMING.maxShift, Math.min(FRAMING.maxShift, up ? -up : down));
    cy += mv;
    if (Math.abs(mv) >= FRAMING.maxShift - 1) z = Math.max(zFloor, z * 0.95);
  }
  if (bounds) cx = Math.max(bounds.x0 + vw / 2 / z - 60, Math.min(bounds.x1 - vw / 2 / z + 60, cx));
  cy = Math.max(vh / 2 / z - 40, Math.min(1080 - vh / 2 / z + 40, cy));
  return { cx, cy, z };
}
