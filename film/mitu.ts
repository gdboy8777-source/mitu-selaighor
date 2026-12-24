import "../src/engine/motion";
import { STORY_BY_KEY } from "../src/engine/stories";
import type { Story } from "../src/engine/types";
import chapters from "./chapters.json";
export interface Chapter { key: string; B: number; E: number; dur: number; cues: { start: number; end: number }[]; env: { tod: string; weather: string; season: string } }
export const CHAPTERS: Chapter[] = chapters as any;
for (const c of chapters as any[]) {
  const st = { key: c.key, title: c.title, en: c.en, scene: c.scene, logline: c.logline, roles: c.roles, beats: c.beats } as Story;
  (st as any).fauna = "none";
  STORY_BY_KEY[c.key] = st;
}
