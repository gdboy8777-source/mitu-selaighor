import sharp from "sharp";
import { drawActor } from "./actors";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#e8d9b0"/>${drawActor("mitu","sad",200,700,1.2)}${drawActor("janahara","angry",600,700,1.2)}${drawActor("shiuli","joy",1000,700,1.2,true)}</svg>`;
await sharp(Buffer.from(svg)).jpeg().toFile("/home/user/sandbox/_v/th0.jpg");
