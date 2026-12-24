import type { SceneDef, SceneId } from "../../types";
import { teaStall } from "./teaStall";
import { courtyard } from "./courtyard";
import { ghat } from "./ghat";
import { bazaar } from "./bazaar";
import { flat } from "./flat";
import { rainyHome } from "./rainyHome";
import { street } from "./street";
import { lane } from "./lane";

/** আগের (v3) দৃশ্যগুলো – শুধু "আগে ↔ পরে" তুলনার জন্য রাখা */
export const LEGACY_SCENES: Partial<Record<SceneId, SceneDef>> = { "tea-stall": teaStall, courtyard, ghat, bazaar, flat, "rainy-home": rainyHome, street, lane };
