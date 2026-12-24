import { CLIP_LIST, CLIPS } from "/home/user/sandbox/src/engine/motion";
import { RIG_CLIP_IDS } from "/home/user/sandbox/src/engine/motion/rigs";
import { PLACE_REQ } from "/home/user/sandbox/src/engine/motion/placeRules";
const rows = CLIP_LIST.map((c: any) => `${c.id}|${c.cat}|at=${c.at ?? ""}|tool=${c.tool?.k ?? ""}|walk=${c.walk ? 1 : ""}|rig=${RIG_CLIP_IDS.includes(c.id) ? 1 : ""}|place=${PLACE_REQ[c.id] ? 1 : ""}`);
console.log(CLIP_LIST.length); console.log(rows.join("\n"));
console.log(Object.keys(CLIPS[CLIP_LIST[0].id]));
