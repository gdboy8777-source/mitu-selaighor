import sharp from "sharp";
import fs from "node:fs";
import { createCanvas } from "@napi-rs/canvas";
import { drawActor } from "./actors";
const OUT = process.argv[2] || "out";
fs.mkdirSync(OUT, { recursive: true });
const W = 1280, H = 720;
// ───── hand-drawn props (own drawings, project style: thick dark outline) ─────
const INK = "#2a1a30";
const cow = (x: number, y: number, s = 1, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" stroke="${INK}" stroke-width="5" stroke-linejoin="round">
<ellipse cx="0" cy="-60" rx="78" ry="46" fill="#fbf7ee"/><ellipse cx="-20" cy="-72" rx="22" ry="15" fill="#6b4a32" stroke="none"/><ellipse cx="30" cy="-48" rx="16" ry="11" fill="#6b4a32" stroke="none"/>
<rect x="-60" y="-26" width="16" height="48" rx="6" fill="#fbf7ee"/><rect x="-26" y="-26" width="16" height="48" rx="6" fill="#efe9dc"/><rect x="26" y="-26" width="16" height="48" rx="6" fill="#efe9dc"/><rect x="52" y="-26" width="16" height="48" rx="6" fill="#fbf7ee"/>
<path d="M70 -86 q40 -16 62 8 l-6 52 q-26 12 -52 -8z" fill="#fbf7ee"/><ellipse cx="126" cy="-44" rx="22" ry="16" fill="#e9b7a6"/><circle cx="104" cy="-72" r="5" fill="${INK}"/>
<path d="M94 -90 l-8 -22 M112 -90 l6 -22" fill="none"/><path d="M-78 -76 q-30 20 -22 60" fill="none"/><circle cx="60" cy="-22" r="8" fill="#e8b020"/></g>`;
const glass = (x: number, y: number, s = 1, milk = 0, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke="${INK}" stroke-width="6" stroke-linejoin="round">
<path d="M-46 -150 L46 -150 L34 0 L-34 0 Z" fill="#dfe9ee" fill-opacity="0.55"/>${milk ? `<path d="M-41 ${-150 + (1 - milk) * 130} L41 ${-150 + (1 - milk) * 130} L33 -8 L-33 -8 Z" fill="#fffdf5" stroke="none"/>` : ""}
<path d="M-46 -150 L46 -150 L34 0 L-34 0 Z" fill="none"/><path d="M-30 -130 L-24 -30" stroke="#ffffff" stroke-width="7" stroke-opacity="0.8" fill="none"/></g>`;
const machine = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
<rect x="-210" y="-250" width="420" height="40" rx="8" fill="#5a3a22"/><rect x="-190" y="-210" width="30" height="210" fill="#2c2c34"/><rect x="160" y="-210" width="30" height="210" fill="#2c2c34"/>
<rect x="-210" y="-30" width="420" height="22" rx="6" fill="#2c2c34"/><circle cx="-140" cy="-130" r="78" fill="#3a3a44"/><circle cx="-140" cy="-130" r="54" fill="none" stroke="#9aa0ac"/><g stroke="#9aa0ac" stroke-width="5"><path d="M-140 -184 v108 M-194 -130 h108 M-178 -168 l76 76 M-102 -168 l-76 76"/></g><circle cx="-140" cy="-130" r="10" fill="#d4a53a"/>
<path d="M-60 -250 q0 -110 100 -110 h100 q70 0 70 60 v60 h-60 v-30 q0 -20 -20 -20 h-90 q-30 0 -30 40 v50z" fill="#1f1f27"/><rect x="120" y="-330" width="26" height="76" fill="#c8ccd6"/><path d="M133 -254 v40" stroke="#e7e7ee" stroke-width="5"/>
<circle cx="-10" cy="-370" r="26" fill="#c33a30"/><rect x="-24" y="-352" width="48" height="26" fill="#c33a30"/><path d="M-10 -370 q60 -30 130 40" fill="none" stroke="#f1e5c8" stroke-width="3"/>
<path d="M30 -255 q70 -10 120 4 l30 0 v8 h-190z" fill="#e6d7a8" stroke="${INK}" stroke-width="5"/></g>`;
const tin = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INK}" stroke-width="7" stroke-linejoin="round">
<ellipse cx="0" cy="-70" rx="150" ry="40" fill="#2a1f26"/><path d="M-150 -70 v140 q150 50 300 0 v-140" fill="#c9372c"/><path d="M-150 -20 q150 50 300 0 M-150 30 q150 50 300 0" stroke="#f2c14e" fill="none"/>
<g stroke-width="5"><circle cx="-70" cy="-92" r="26" fill="#e8b020"/><circle cx="-20" cy="-84" r="26" fill="#f2cf5a"/><circle cx="40" cy="-92" r="26" fill="#e8b020"/><rect x="60" y="-150" width="90" height="46" rx="4" fill="#7fbf86" transform="rotate(14 100 -120)"/><rect x="-120" y="-164" width="86" height="44" rx="4" fill="#d9a35b" transform="rotate(-12 -80 -140)"/></g>
</g>`;
const fish = (x: number, y: number, s = 1, rot = 0, c = "#cdd7de") => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-60 0 q40 -40 90 -10 l40 -26 v72 l-40 -26 q-50 30 -90 -10z" fill="${c}"/><circle cx="-36" cy="-6" r="5" fill="${INK}"/><path d="M-10 -26 q20 -16 40 -4" fill="none"/></g>`;
const basket = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INK}" stroke-width="7" stroke-linejoin="round"><ellipse cx="0" cy="0" rx="230" ry="60" fill="#c9954f"/><path d="M-230 0 q30 160 230 160 t230 -160" fill="#b27b3a"/><path d="M-200 50 q200 70 400 0 M-170 100 q170 60 340 0" fill="none" stroke="#7a4f22"/></g>`;
const pot = (x: number, y: number, s = 1, milk = true) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${INK}" stroke-width="7" stroke-linejoin="round"><path d="M-110 -150 q-20 60 -10 120 q10 40 110 40 t120 -40 q10 -60 -10 -120z" fill="#b8643a"/>${milk ? `<ellipse cx="0" cy="-150" rx="110" ry="26" fill="#fffdf5"/>` : `<ellipse cx="0" cy="-150" rx="110" ry="26" fill="#3b2418"/>`}<ellipse cx="0" cy="-150" rx="110" ry="26" fill="none"/><path d="M-90 -90 q90 30 180 0" fill="none" stroke="#e2a15c"/></g>`;
const paper = (x: number, y: number, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"><rect x="-120" y="-160" width="240" height="320" rx="8" fill="#fffaf0"/><g stroke="#8a8f9c" stroke-width="5"><path d="M-84 -90 h168 M-84 -50 h168 M-84 -10 h120 M-84 30 h140 M-84 70 h90"/></g><path d="M40 70 l24 30 l56 -64" stroke="#2fa64a" stroke-width="14" fill="none"/></g>`;
const ribbon = (x: number, y: number, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M0 0 l-90 -50 v100z" fill="#e0301f"/><path d="M0 0 l90 -50 v100z" fill="#e0301f"/><circle r="22" fill="#b3200f"/></g>`;
const rays = (cx: number, cy: number, c: string, n = 18, op = 0.18) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, b = a + Math.PI / n; return `<path d="M${cx} ${cy} L${cx + 1800 * Math.cos(a)} ${cy + 1800 * Math.sin(a)} L${cx + 1800 * Math.cos(b)} ${cy + 1800 * Math.sin(b)}z" fill="${c}" opacity="${op}"/>`; }).join("");
const grad = (id: string, a: string, b: string, v = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
type T = { t: string; x: number; y: number; size: number; fill: string; align?: "center" | "left" | "right"; rot?: number; maxW?: number; stroke?: string };
interface Thumb { n: string; svg: string; texts: T[]; alt: string }
// head-centre helper: feet y so that the head centre lands at hc
const fy = (hc: number, s: number) => hc + 383 * s;
const D = (id: string, inner: string, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${inner}</svg>`;
const cows12 = (x0: number, y0: number, s: number) => Array.from({ length: 12 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4; return cow(x0 + c * 150 * s + (r % 2) * 60 * s, y0 + r * 70 * s, s * (0.8 + r * 0.12), r % 2 === 1); }).join("");
const THUMBS: Thumb[] = [
  { n: "01_khali_glass_vs_12_gavi", alt: "split: grey empty glass + sad Mitu vs golden 12 cows + joyful Shiuli",
    svg: D("1", `<rect width="${W}" height="${H}" fill="url(#g1)"/><g clip-path="url(#cl)"><rect width="${W}" height="${H}" fill="url(#gg)"/>${rays(950, 420, "#fff4b0", 20, 0.22)}${cows12(585, 520, 0.9)}</g><g clip-path="url(#cr)"><rect width="${W}" height="${H}" fill="#555b68"/><rect width="${W}" height="${H}" fill="url(#gg0)" opacity="0.7"/></g>
      ${drawActor("mitu", "sad", 290, fy(330, 2.5), 2.5)}${glass(120, 690, 1.15)}${drawActor("shiuli", "joy", 1110, fy(300, 1.75), 1.75, true)}<path d="M700 0 L560 720" stroke="#fff" stroke-width="10"/>`,
      `${grad("g1", "#3a3f4a", "#1c1f27")}${grad("gg", "#ffd34e", "#ff9a2e")}${grad("gg0", "#6d7480", "#2c303a")}<clipPath id="cl"><path d="M700 0 H1280 V720 H560 Z"/></clipPath><clipPath id="cr"><path d="M0 0 H700 L560 720 H0 Z"/></clipPath>`),
    texts: [{ t: "খালি গ্লাস", x: 330, y: 120, size: 118, fill: "#e9eef7", align: "center" }, { t: "বারোটা গাভী", x: 930, y: 690, size: 118, fill: "#fff04a", align: "center" }] },
  { n: "02_mitur_ek_glass_dudh", alt: "huge crying Mitu, empty glass",
    svg: D("2", `<rect width="${W}" height="${H}" fill="url(#b)"/>${rays(640, 360, "#7aa8ff", 24, 0.07)}${drawActor("mitu", "crying", 640, fy(380, 3.2), 3.2)}${glass(1060, 700, 1.6, 0, 8)}`, `<radialGradient id="b" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stop-color="#46607f"/><stop offset="1" stop-color="#0f1622"/></radialGradient>`),
    texts: [{ t: "মিতুর এক গ্লাস দুধ", x: 640, y: 115, size: 112, fill: "#ffe14a", align: "center" }] },
  { n: "03_dudh_rafir_jonno", alt: "angry grandma vs small Mitu",
    svg: D("3", `<rect width="${W}" height="${H}" fill="url(#b)"/>${rays(300, 300, "#ff4a2a", 16, 0.18)}${pot(700, 720, 1.2)}${drawActor("janahara", "angry", 300, fy(310, 2.7), 2.7)}${drawActor("mitu", "fear", 1070, fy(500, 1.45), 1.45, true)}`, `<linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a1420"/><stop offset="1" stop-color="#1a0a16"/></linearGradient>`),
    texts: [{ t: "দুধ রাফির জন্য!", x: 800, y: 190, size: 120, fill: "#fff", align: "center", stroke: "#b3140c" }] },
  { n: "04_machine_theke_sab_shuru", alt: "determined Shiuli at old sewing machine, lamp glow",
    svg: D("4", `<rect width="${W}" height="${H}" fill="url(#b)"/><circle cx="880" cy="330" r="380" fill="url(#gl)"/>${machine(880, 720, 1.5)}${drawActor("shiuli", "determined", 280, fy(330, 2.1), 2.1)}`, `<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a3a"/><stop offset="1" stop-color="#1c2a52"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffcf5a" stop-opacity="0.8"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>`),
    texts: [{ t: "মেশিন থেকেই", x: 960, y: 130, size: 112, fill: "#ffe14a", align: "center" }, { t: "সব শুরু", x: 960, y: 300, size: 118, fill: "#ffffff", align: "center" }] },
  { n: "05_kautay_175_taka", alt: "tin box with coins, Shiuli counting, top-down layout",
    svg: D("5", `<rect width="${W}" height="${H}" fill="url(#b)"/><rect y="470" width="${W}" height="250" fill="#5a3a22"/>${drawActor("shiuli", "happy", 960, fy(260, 1.9), 1.9, true)}${tin(360, 690, 1.6)}`, `${grad("b", "#fdeab4", "#f0b45a")}`),
    texts: [{ t: "কৌটায় ১৭৫ টাকা", x: 400, y: 130, size: 104, fill: "#c9372c", align: "center", stroke: "#fff" }] },
  { n: "06_taka_ki_gache_dhore", alt: "tired Kashem big face, empty pocket",
    svg: D("6", `<rect width="${W}" height="${H}" fill="url(#b)"/>${drawActor("kashem", "worried", 330, fy(360, 3.0), 3.0)}<g transform="translate(1030 520) rotate(-6)" stroke="${INK}" stroke-width="7"><path d="M-130 -150 h260 v240 q0 60 -130 80 q-130 -20 -130 -80z" fill="#6b7a99"/><path d="M-90 -40 q90 120 180 0" fill="#3a4561" stroke="none"/><circle cx="-30" cy="40" r="22" fill="#e8b020"/><circle cx="34" cy="60" r="22" fill="#f2cf5a"/></g>`, `${grad("b", "#3b3350", "#14101f")}`),
    texts: [{ t: "টাকা কি গাছে ধরে?", x: 830, y: 150, size: 104, fill: "#ff6a5a", align: "center" }] },
  { n: "07_obhab_theke_safollo", alt: "stacked: grey poor/worried Shiuli above, golden proud Shiuli with cows below",
    svg: D("7", `<rect width="${W}" height="360" fill="url(#t)"/><rect y="360" width="${W}" height="360" fill="url(#bm)"/>${rays(640, 540, "#fff3a0", 16, 0.18).replace(/<path/g, '<path clip-path="url(#cb)"')}<g clip-path="url(#ct)">${pot(1000, 330, 0.8, false)}${drawActor("shiuli", "sad", 330, fy(150, 1.2), 1.2)}${glass(560, 340, 0.8)}</g><g clip-path="url(#cb)">${cows12(610, 425, 0.5)}${drawActor("shiuli", "proud", 300, fy(500, 1.2), 1.2)}</g><rect y="352" width="${W}" height="16" fill="#fff"/>`,
      `${grad("t", "#6b7078", "#3a3e48")}${grad("bm", "#ffd34e", "#ff9a2e")}<clipPath id="ct"><rect width="${W}" height="352"/></clipPath><clipPath id="cb"><rect y="368" width="${W}" height="352"/></clipPath>`),
    texts: [{ t: "অভাব থেকে", x: 940, y: 130, size: 100, fill: "#e0e6f2", align: "center" }, { t: "সাফল্য!", x: 940, y: 640, size: 130, fill: "#c9170c", align: "center", stroke: "#fff" }] },
  { n: "08_ami_mach_bechbo", alt: "three panels: Rahima / fish basket / shocked Shiuli",
    svg: D("8", `<rect width="${W}" height="${H}" fill="#1b3b4f"/><rect width="420" height="${H}" fill="url(#a)"/><rect x="430" width="420" height="${H}" fill="url(#b)"/><rect x="860" width="420" height="${H}" fill="url(#c)"/><g clip-path="url(#p1)">${drawActor("rahima", "happy", 210, fy(300, 1.75), 1.75)}</g>${basket(640, 520, 0.85)}${fish(560, 450, 1.3, -15)}${fish(680, 430, 1.3, 10, "#e6c9a0")}${fish(760, 480, 1.1, -25)}${fish(600, 500, 1.2, 15, "#b9c8d4")}<g clip-path="url(#p3)">${drawActor("shiuli", "surprised", 1070, fy(300, 1.8), 1.8, true)}</g>`,
      `${grad("a", "#ffb86b", "#c9702f")}${grad("b", "#8fd3ea", "#3b8bb0")}${grad("c", "#ffe9a0", "#e5b94a")}<clipPath id="p1"><rect width="420" height="${H}"/></clipPath><clipPath id="p3"><rect x="860" width="420" height="${H}"/></clipPath>`),
    texts: [{ t: "আমি মাছ বেচবো?", x: 640, y: 120, size: 112, fill: "#fff04a", align: "center" }] },
  { n: "09_mitur_porikkhar_fol", alt: "spotlight circle on teen Mitu with red ribbon and result paper",
    svg: D("9", `<rect width="${W}" height="${H}" fill="url(#b)"/>${rays(640, 380, "#ffffff", 22, 0.12)}<circle cx="640" cy="380" r="330" fill="#ffe9a8" stroke="#fff" stroke-width="12"/><g clip-path="url(#c)">${drawActor("mitu", "joy", 640, fy(400, 2.3), 2.3, false, { teen: true })}</g>${paper(1080, 480, 1.05, 10)}${ribbon(200, 520, 1.3, -12)}`, `${grad("b", "#2a8a6a", "#0d4a4a")}<clipPath id="c"><circle cx="640" cy="380" r="330"/></clipPath>`),
    texts: [{ t: "মিতুর পরীক্ষার ফল", x: 640, y: 665, size: 104, fill: "#ffffff", align: "center", stroke: "#0d4a4a" }] },
  { n: "10_goyale_barotta_gavi", alt: "golden dawn, relieved Shiuli, full glass with red ribbon, 12 cows",
    svg: D("10", `<rect width="${W}" height="${H}" fill="url(#b)"/>${rays(1000, 300, "#fff6c0", 20, 0.2)}<circle cx="1000" cy="300" r="120" fill="#fff6c0" opacity="0.9"/><rect y="560" width="${W}" height="160" fill="#6fa14a"/>${cows12(730, 590, 0.55)}${drawActor("shiuli", "relieved", 260, fy(330, 2.2), 2.2)}${glass(560, 700, 1.4, 0.9)}${ribbon(470, 690, 0.5, -8)}`, `${grad("b", "#ffd37a", "#ff9360")}`),
    texts: [{ t: "গোয়ালে বারোটা গাভী", x: 640, y: 110, size: 110, fill: "#fff", align: "center", stroke: "#8a3a10" }] },
];
for (const th of THUMBS) {
  const base = await sharp(Buffer.from(th.svg)).png().toBuffer();
  const cv = createCanvas(W, H), g = cv.getContext("2d");
  g.lineJoin = "round"; g.textBaseline = "alphabetic";
  for (const t of th.texts) {
    let size = t.size;
    g.font = `700 ${size}px "Hind Siliguri"`;
    const maxW = t.maxW ?? 1200;
    while (g.measureText(t.t).width > maxW && size > 40) { size -= 4; g.font = `700 ${size}px "Hind Siliguri"`; }
    g.save(); g.translate(t.x, t.y + (t.y <= 200 ? 42 : 0)); if (t.rot) g.rotate((t.rot * Math.PI) / 180);
    g.textAlign = t.align ?? "center";
    g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 14; g.shadowOffsetY = 8;
    g.lineWidth = size * 0.17; g.strokeStyle = t.stroke ?? "#1a0f24"; g.strokeText(t.t, 0, 0);
    g.shadowColor = "transparent"; g.fillStyle = t.fill; g.fillText(t.t, 0, 0);
    g.restore();
  }
  const out = `${OUT}/${th.n}.jpg`;
  await sharp(base).composite([{ input: cv.toBuffer("image/png") }]).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
  console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + "KB");
}
