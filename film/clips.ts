import "../src/engine/motion";
import { CLIPS } from "../src/engine/motion/kit";
const ids=Object.keys(CLIPS);
console.log(ids.length);
console.log(ids.map(i=>i+":"+(CLIPS as any)[i].dur).join(" "));
