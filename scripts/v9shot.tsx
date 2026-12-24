import { frame } from "./frame8";
const [key, seed, f, out, cx, cy, z, tod] = process.argv.slice(2);
const view = cx ? { cx: +cx, cy: +cy, z: +z } : undefined;
await frame(key, +seed, +f, { v8: true, view, w: 1280, env: tod ? { tod } : undefined } as any, out);
console.log("ok", out);
