import type { SceneDef, SceneId } from "../types";
import { teaStall } from "./teaStall";
import { courtyard } from "./courtyard";
import { ghat } from "./ghat";
import { bazaar } from "./bazaar";
import { flat } from "./flat";
import { rainyHome } from "./rainyHome";
import { street } from "./street";
import { lane } from "./lane";
import { bedroom, kitchenFlat, dining } from "./rooms";
import { playground } from "./playground";
import { patiMeal, bathYard } from "./meals";
import { withPanorama } from "./panorama";
import { aerialPaddy, aerialMustard, aerialRiver, paddyEye, skyPeace } from "./aerial";

const BASE_SCENES: Record<SceneId, SceneDef> = {
  "tea-stall": teaStall,
  courtyard,
  ghat,
  bazaar,
  flat,
  "rainy-home": rainyHome,
  street,
  lane,
  bedroom,
  "kitchen-flat": kitchenFlat,
  dining,
  playground,
  "pati-meal": patiMeal,
  "bath-yard": bathYard,
  "aerial-paddy": aerialPaddy,
  "aerial-mustard": aerialMustard,
  "aerial-river": aerialRiver,
  "paddy-eye": paddyEye,
  "sky-peace": skyPeace,
};

/** v15: বহিরঙ্গন দৃশ্যগুলো প্যানোরামিক (বিস্তৃত) — ভেতরের/আকাশের দৃশ্য অপরিবর্তিত */
export const SCENES: Record<SceneId, SceneDef> = Object.fromEntries(Object.entries(BASE_SCENES).map(([k, v]) => [k, withPanorama(v)])) as Record<SceneId, SceneDef>;
export { BASE_SCENES };

export const SCENE_LIST: SceneDef[] = Object.values(SCENES);
