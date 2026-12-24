import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { MascotStill } from "../src/engine/Mascot";
const side = (Number(process.argv[3] ?? 1) as 1 | -1);
const ts = (process.argv[4] ?? "8,26,40,54,70,84,104,116,126,138").split(",").map(Number);
const tiles = await Promise.all(ts.map(async (t) => sharp(Buffer.from(renderToStaticMarkup(<MascotStill act="subscribe" t={t} w={640} side={side} />).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" height="293" '))).flatten({ background: "#dfe9ee" }).resize(480, 220).jpeg().toBuffer()));
await sharp({ create: { width: 480 * 3, height: 220 * Math.ceil(ts.length / 3), channels: 3, background: "#fff" } }).composite(tiles.map((b, i) => ({ input: b, left: (i % 3) * 480, top: Math.floor(i / 3) * 220 }))).jpeg({ quality: 85 }).toFile(process.argv[2] ?? "out/mascot.jpg");
