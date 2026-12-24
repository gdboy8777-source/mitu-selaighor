import React from "react";
import { rng } from "./math";
import { H, W } from "./consts";

// ═════════════════════════════════════════════════════════════════════════
//  v9 · চ্যানেল-মাসকট "ছোট্ট ছায়া" — ভিডিওর মাঝে মাঝে হঠাৎ নিচের কোণে ঢুকে ৩–৪ সেকেন্ডের মজার অভিনয় করে চলে যায়।
//  কম জায়গা (≈ ১৮% উচ্চতা), কোণায়, সাবটাইটেলের মাঝের জায়গা ফাঁকা — তাই দর্শকের মনোযোগ নষ্ট করে না।
//  ৫টি অভিনয়: ১) ভারী সাবস্ক্রাইব বোতাম তুলতে গিয়ে চ্যাপ্টা  ২) ঘণ্টা-ঘণ্টা দোলনা (বেল আইকন + নোটিফিকেশন)
//             ৩) লাইক-বেলুনে পাম্প, ফট! ৪) শেয়ার-কাগজের প্লেন ছোড়া ৫) কমেন্ট-বাবল মাথায় পড়ে টুপির মতো পরা
// ═════════════════════════════════════════════════════════════════════════
export type MascotAct = "subscribe" | "bell" | "like" | "share" | "comment";
export const MASCOT_ACTS: MascotAct[] = ["subscribe", "bell", "like", "share", "comment"];
export const MASCOT_LABEL: Record<MascotAct, string> = { subscribe: "সাবস্ক্রাইব বোতাম (ভারী!)", bell: "বেল আইকন দোলা", like: "লাইক-বেলুন পাম্প", share: "শেয়ার-প্লেন", comment: "কমেন্ট-বাবল টুপি" };
export const MASCOT_DUR: Record<MascotAct, number> = { subscribe: 152, bell: 120, like: 114, share: 108, comment: 114 };
const FONT = "'Hind Siliguri', sans-serif";
const INK = "#2b1d33";

export interface MascotSlot { f0: number; act: MascotAct; side: 1 | -1 }
export function mascotPlan(seed: number, duration: number): MascotSlot[] {
  const r = rng(seed * 6007 + 11);
  const out: MascotSlot[] = [];
  const slotLen = 450;
  const rest = MASCOT_ACTS.filter((a) => a !== "subscribe").sort(() => r.next() - 0.5);
  const order: MascotAct[] = ["subscribe", ...rest]; // v10: প্রতিটি ভিডিওর প্রথম মাসকট-অভিনয় সবসময় "সাবস্ক্রাইব-দৌড়"
  let ai = 0;
  for (let k = 0; k * slotLen + 150 < duration; k++) {
    const must = k === 0 && duration > 330;
    if (!must && !r.chance(0.7)) continue;
    const act = order[ai++ % order.length];
    const f0 = Math.floor(k * slotLen + 130 + r.next() * (slotLen - 330));
    if (f0 + MASCOT_DUR[act] + 24 > duration) continue;
    out.push({ f0, act, side: r.chance(0.55) ? 1 : -1 });
  }
  return out;
}

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (v: number) => { const c = cl(v); return c * c * (3 - 2 * c); };
const seg = (t: number, a: number, b: number) => sm((t - a) / (b - a));
const back = (v: number) => { const c = cl(v); const s = 1.7; return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2); };

type Eye = "open" | "strain" | "dizzy" | "happy" | "wide";
type Mouth = "smile" | "open" | "grit" | "o" | "grin" | "flat";
interface Pose {
  dy?: number; dx?: number; sx?: number; sy?: number; tilt?: number; look?: number;
  eye?: Eye; mouth?: Mouth; brow?: number;
  armL?: [number, number]; armR?: [number, number]; knee?: number; sweat?: boolean; blink?: number; hair?: number;
  /** v10: দৌড়ের পায়ের দোলা (রেডিয়ান-ফেজ) */
  run?: number; rot?: number;
}

const Chhaya: React.FC<{ p: Pose; f: number }> = ({ p, f }) => {
  const dy = p.dy ?? 0, sx = p.sx ?? 1, sy = p.sy ?? 1, tilt = p.tilt ?? 0, look = p.look ?? 0, knee = p.knee ?? 0;
  const eye = p.eye ?? "open", mouth = p.mouth ?? "smile";
  const aL = p.armL ?? [-44, -70], aR = p.armR ?? [44, -70];
  const blink = p.blink ?? (Math.floor(f / 7) % 23 === 0 ? 1 : 0);
  const legH = 52 - knee;
  const body = -48 - knee;
  const skin = "#c98a5a", shirt = "#f2b33a", shorts = "#2f5a8a", band = "#d9392f";
  const hy = body - 58;
  const arm = (sx0: number, tgt: [number, number]) => {
    const s0 = { x: sx0 * 24, y: body - 52 };
    const e = { x: tgt[0], y: tgt[1] + body * 0.0 };
    const mx = (s0.x + e.x) / 2 + sx0 * 6, my = (s0.y + e.y) / 2 + 14;
    return (
      <g>
        <path d={`M ${s0.x},${s0.y} Q ${mx},${my} ${e.x},${e.y}`} stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" />
        <path d={`M ${s0.x},${s0.y} Q ${mx},${my} ${e.x},${e.y}`} stroke={shirt} strokeWidth={11} fill="none" strokeLinecap="round" />
        <circle cx={e.x} cy={e.y} r={9} fill={skin} stroke={INK} strokeWidth={3.4} />
      </g>
    );
  };
  return (
    <g transform={`translate(${p.dx ?? 0},${dy}) rotate(${p.rot ?? 0}) scale(${sx},${sy})`}>
      <ellipse cx={0} cy={2} rx={46} ry={8} fill="#000" opacity={0.22} />
      {/* পা */}
      {[-13, 13].map((lx) => {
        const ph = p.run !== undefined ? p.run + (lx > 0 ? Math.PI : 0) : 0;
        const ang = p.run !== undefined ? Math.sin(ph) * 42 : 0;
        const up = p.run !== undefined ? Math.max(0, Math.cos(ph)) * 10 : 0;
        return (
          <g key={lx} transform={`translate(0,${-up}) rotate(${ang} ${lx} ${-legH})`}>
            <rect x={lx - 8} y={-legH} width={16} height={legH - 6} rx={6} fill={skin} stroke={INK} strokeWidth={3.4} />
            <ellipse cx={lx + (lx > 0 ? 4 : -4)} cy={-5} rx={14} ry={7} fill="#6a3a22" stroke={INK} strokeWidth={3.4} />
          </g>
        );
      })}
      {/* শর্টস + জামা */}
      <rect x={-27} y={body + 36} width={54} height={20 + knee * 0.3} rx={8} fill={shorts} stroke={INK} strokeWidth={3.6} />
      <rect x={-28} y={body - 54} width={56} height={92} rx={22} fill={shirt} stroke={INK} strokeWidth={3.8} />
      <path d={`M -16,${body - 40} h 32 M -20,${body - 22} h 40`} stroke="#d98f1a" strokeWidth={3.4} opacity={0.7} />
      <circle cx={0} cy={body - 8} r={6} fill="#fff" stroke={INK} strokeWidth={2.4} />
      <text x={0} y={body - 3} textAnchor="middle" fontSize={9} fontWeight={700} fontFamily={FONT} fill="#d9392f">ছা</text>
      {arm(-1, aL)}
      {arm(1, aR)}
      {/* মাথা */}
      <g transform={`translate(0,${hy}) rotate(${tilt})`}>
        <path d={`M -36,-26 Q -24,-62 ${Math.sin(f / 8) * (p.hair ?? 2) + 2},-58 Q 24,-62 36,-26`} fill="#2a1f2e" stroke={INK} strokeWidth={3.4} />
        <path d={`M 0,-54 q ${6 + Math.sin(f / 5) * (p.hair ?? 2)},-20 14,-16 q -6,8 -4,18 Z`} fill="#2a1f2e" stroke={INK} strokeWidth={2.4} />
        <ellipse cx={-47} cy={2} rx={8} ry={11} fill={skin} stroke={INK} strokeWidth={3.2} /><ellipse cx={47} cy={2} rx={8} ry={11} fill={skin} stroke={INK} strokeWidth={3.2} />
        <ellipse cx={0} cy={0} rx={46} ry={43} fill={skin} stroke={INK} strokeWidth={4} />
        {/* গামছা-বাঁধা মাথা (লাল-সাদা চেক) */}
        <path d="M -44,-18 Q 0,-44 44,-18 L 44,-4 Q 0,-30 -44,-4 Z" fill={band} stroke={INK} strokeWidth={3.2} />
        <path d="M -30,-28 v 16 M -14,-33 v 18 M 2,-34 v 18 M 18,-32 v 18 M 32,-27 v 16" stroke="#fff" strokeWidth={3} opacity={0.75} />
        <path d="M 40,-14 q 16,10 10,26 q -8,-6 -12,-14 Z" fill={band} stroke={INK} strokeWidth={2.6} />
        {/* গাল */}
        <circle cx={-27} cy={16} r={8} fill="#e8736a" opacity={0.55} /><circle cx={27} cy={16} r={8} fill="#e8736a" opacity={0.55} />
        {/* ভুরু */}
        <path d={`M -28,${-6 - (p.brow ?? 0) * 8} q 10,${-6 + (p.brow ?? 0) * 6} 20,${(p.brow ?? 0) * 6}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M 28,${-6 - (p.brow ?? 0) * 8} q -10,${-6 + (p.brow ?? 0) * 6} -20,${(p.brow ?? 0) * 6}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* চোখ */}
        {[-17, 17].map((ex) => (
          <g key={ex} transform={`translate(${ex},3)`}>
            {eye === "strain" ? <path d={`M -9,0 q 9,-9 18,0 M -9,0 q 9,9 18,0`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
              : eye === "happy" ? <path d="M -10,3 q 10,-14 20,0" stroke={INK} strokeWidth={4.4} fill="none" strokeLinecap="round" />
              : eye === "dizzy" ? <g stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round"><path d={`M 0,0 m -2,0 a 2,2 0 1 1 4,0 a 5,5 0 1 1 -10,0 a 8,8 0 1 1 16,0`} transform={`rotate(${f * 18})`} /></g>
              : <g>
                <ellipse cx={0} cy={0} rx={eye === "wide" ? 11.5 : 10} ry={blink ? 1.6 : eye === "wide" ? 14 : 12} fill="#fff" stroke={INK} strokeWidth={3.2} />
                {!blink && <circle cx={look * 4} cy={1} r={eye === "wide" ? 4 : 5.4} fill={INK} />}
                {!blink && <circle cx={look * 4 + 1.8} cy={-1.4} r={1.7} fill="#fff" />}
              </g>}
          </g>
        ))}
        {/* মুখ */}
        <g transform="translate(0,26)">
          {mouth === "smile" && <path d="M -11,0 q 11,10 22,0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
          {mouth === "grin" && <g><path d="M -15,-2 q 15,20 30,0 Z" fill="#7a1f2a" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" /><path d="M -11,0 h 22" stroke="#fff" strokeWidth={4} /></g>}
          {mouth === "open" && <ellipse cx={0} cy={3} rx={9} ry={9 + Math.abs(Math.sin(f / 3)) * 3} fill="#7a1f2a" stroke={INK} strokeWidth={3.2} />}
          {mouth === "o" && <ellipse cx={0} cy={3} rx={6} ry={8} fill="#7a1f2a" stroke={INK} strokeWidth={3} />}
          {mouth === "grit" && <g><rect x={-13} y={-4} width={26} height={11} rx={4} fill="#fff" stroke={INK} strokeWidth={3.2} /><path d="M -6,-4 v 11 M 0,-4 v 11 M 6,-4 v 11" stroke={INK} strokeWidth={1.6} /></g>}
          {mouth === "flat" && <path d="M -9,3 h 18" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
        </g>
        {p.sweat && [0, 1].map((i) => <path key={i} d={`M ${-52 + i * 104},${-10 + ((f * 2 + i * 14) % 30)} q -5,10 0,14 q 5,-4 0,-14 Z`} fill="#8fd3ff" stroke="#3a7ab0" strokeWidth={1.6} opacity={0.9} />)}
      </g>
    </g>
  );
};

const SubDone: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-122} y={-40} width={244} height={80} rx={16} fill="#8f969c" stroke={INK} strokeWidth={5} />
    <rect x={-116} y={-36} width={232} height={30} rx={12} fill="#fff" opacity={0.2} />
    <text x={14} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={29} fill="#fff" stroke="#4a5056" strokeWidth={1.2} paintOrder="stroke">সাবস্ক্রাইবড ✓</text>
    <path d="M -100,-14 q 0,-14 14,-14 q 14,0 14,14 l 8,14 h -44 Z" fill="#ffd23a" stroke={INK} strokeWidth={2} />
  </g>
);
const SubBtn: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-122} y={-40} width={244} height={80} rx={16} fill="#e62117" stroke={INK} strokeWidth={5} />
    <rect x={-116} y={-36} width={232} height={30} rx={12} fill="#fff" opacity={0.2} />
    <text x={10} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#fff" stroke="#8a0f0a" strokeWidth={1.4} paintOrder="stroke">সাবস্ক্রাইব</text>
    <path d="M -88,-8 q 0,-14 12,-14 q 12,0 12,14 l 6,12 h -36 Z M -82,8 q 6,8 12,0" fill="#fff" stroke="#8a0f0a" strokeWidth={2} />
  </g>
);
const Bell: React.FC<{ rot: number; ring: number }> = ({ rot, ring }) => (
  <g transform={`rotate(${rot})`}>
    <path d="M -46,0 Q -46,-62 0,-74 Q 46,-62 46,0 L 58,14 H -58 Z" fill="#f6c431" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -34,-4 Q -34,-48 -4,-60" stroke="#fff" strokeWidth={6} opacity={0.5} fill="none" strokeLinecap="round" />
    <circle cx={0} cy={-80} r={9} fill="#f6c431" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={24 + Math.sin(ring * 2) * 4} r={11} fill="#c9972a" stroke={INK} strokeWidth={4} />
  </g>
);
const Thumb: React.FC = () => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <rect x={-52} y={-8} width={32} height={66} rx={8} fill="#1877f2" />
    <path d="M -14,-6 L 4,-64 Q 12,-78 24,-66 Q 30,-56 24,-36 L 56,-36 Q 70,-32 66,-18 Q 70,-6 62,2 Q 66,14 58,22 Q 60,34 50,40 Q 52,52 40,56 L -14,56 Z" fill="#4a9bff" />
  </g>
);

const Stars: React.FC<{ f: number; r?: number }> = ({ f, r = 30 }) => (
  <g>{[0, 1, 2].map((i) => <text key={i} x={Math.cos(f / 5 + i * 2.1) * r} y={Math.sin(f / 5 + i * 2.1) * 8} fontSize={22} textAnchor="middle" fill="#f6c431" stroke={INK} strokeWidth={1}>★</text>)}</g>
);
const Burst: React.FC<{ u: number; n?: number; r?: number; colors?: string[] }> = ({ u, n = 10, r = 120, colors = ["#e62117", "#f6c431", "#1877f2", "#3b9a6a", "#e87a9a"] }) => (
  <g opacity={1 - u}>{Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.3;
    return <rect key={i} x={Math.cos(a) * r * u - 5} y={Math.sin(a) * r * u + 40 * u * u - 5} width={10} height={10} rx={2} fill={colors[i % colors.length]} stroke={INK} strokeWidth={1.4} transform={`rotate(${u * 300 + i * 40} ${Math.cos(a) * r * u} ${Math.sin(a) * r * u})`} />;
  })}</g>
);

/** একটি অভিনয়ের ফ্রেম t (0..dur) আঁকে; মূল (0,0) = মাসকটের পায়ের গোড়া (নিচের কোণ) */
const Act: React.FC<{ act: MascotAct; t: number; side?: 1 | -1 }> = ({ act, t, side = 1 }) => {
  const f = t;
  if (act === "subscribe") {
    // v10 · ছোট্ট ছায়া হালকা বোতাম মাথায় নিয়ে দৌড়ে আসে → থামে → বোতাম নামায় → কার্সর ক্লিক ("সাবস্ক্রাইবড ✓") → বোতাম তুলে আবার দৌড়ে বেরোয় → কিনারায় হোঁচট খেয়ে নিচে পড়ে যায়
    const D = 330;
    const eo = (x: number) => 1 - Math.pow(1 - cl(x), 2.2);
    const ei = (x: number) => Math.pow(cl(x), 2.0);
    const m = side;
    let x = 0;
    if (t < 34) x = -D * (1 - eo(t / 34));
    else if (t >= 96) x = -D * ei((t - 96) / 40);
    x *= m;
    const runningIn = t < 36, runningOut = t >= 96 && t < 114;
    const running = runningIn || runningOut;
    const faceDir = (t >= 96 ? -1 : 1) * m; // +1 = ডানে মুখ
    const brake = t >= 30 && t < 46 ? Math.sin(((t - 30) / 16) * Math.PI) : 0;
    const bob = running ? Math.abs(Math.sin(t * 0.95)) * 9 : 0;
    // বোতামের অবস্থা: মাথায় (ছোট) → মাটিতে (বড়) → আবার মাথায় → ছিটকে ওড়ে
    const put = seg(t, 44, 60), take = seg(t, 90, 100);
    const down = put * (1 - take);
    const clicked = t >= 70;
    const press = t >= 68 && t < 76 ? Math.sin(((t - 68) / 8) * Math.PI) : 0;
    const btnS = 0.5 + 0.17 * down;
    const hold = { x: 0, y: -232 + Math.sin(t * 0.95) * (running ? 5 : 0) };
    const floor = { x: 118 * m, y: -36 * 0.67 };
    const btnPos = { x: (hold.x * (1 - down) + floor.x * down), y: hold.y * (1 - down) + floor.y * down - 40 * Math.sin(Math.PI * put) * (1 - take) * 1 };
    // হোঁচট ও পতন
    const trip = t >= 112;
    const tripU = seg(t, 112, 128);
    const slideU = seg(t, 126, 148);
    const fallRot = trip ? (-96 * tripU - 70 * slideU) * faceDir * -1 : 0;
    const fallDy = trip ? 26 * tripU + 340 * ei(slideU) : 0;
    const flung = t >= 113; // বোতাম ছিটকে ওপরে ওঠে
    const fu = flung ? t - 113 : 0;
    const flyX = faceDir * (30 + fu * 3.2), flyY = -240 - (60 * fu - 2.6 * fu * fu) * 0.9;
    const jumpU = t >= 70 && t < 88 ? Math.sin(((t - 70) / 18) * Math.PI) : 0;
    const wave = t >= 60 && t < 100;
    const pose: Pose = {
      dx: 0, dy: -bob - jumpU * 34 + fallDy, rot: fallRot,
      run: running ? t * 0.95 : undefined,
      tilt: running ? faceDir * 6 : trip ? 0 : brake * -8,
      knee: brake * 10 + (t >= 44 && t < 58 ? 8 : 0),
      look: faceDir * 1,
      eye: trip ? "wide" : t >= 70 && t < 112 ? "happy" : "open",
      mouth: trip ? "o" : t >= 70 && t < 112 ? "grin" : running ? "open" : "smile",
      brow: trip ? 0.5 : 0,
      sweat: t >= 100 && t < 112,
      armL: running && !flung ? [-24, -190 + Math.sin(t * 0.95) * 6] : trip ? [-52, -90] : t >= 44 && t < 60 ? [-30 * m, -60] : jumpU > 0 ? [-48, -140] : [-44, -70],
      armR: running && !flung ? [24, -190 + Math.sin(t * 0.95) * 6] : trip ? [52, -90] : t >= 44 && t < 60 ? [34 * m, -60] : jumpU > 0 ? [48, -140] : wave ? [50, -118 + Math.sin(t * 0.8) * 8] : [44, -70],
      sx: 1, sy: 1,
    };
    const showBtn = !flung;
    // কার্সর: ওপর-ডান থেকে এসে বোতামে টোকা
    const cu = seg(t, 56, 68), cOut = seg(t, 76, 86);
    const cur = { x: floor.x + 26 * m + (1 - cu) * 120 * m + cOut * 140 * m, y: floor.y - 30 + (1 - cu) * -150 - cOut * 80 };
    return (
      <g>
        {/* ধুলো – দৌড়ের সময় পেছনে */}
        {running && [0, 1, 2].map((i) => {
          const u = ((t * 0.12 + i / 3) % 1);
          return <circle key={i} cx={x - faceDir * (24 + u * 44)} cy={-8 - u * 18} r={5 + u * 9} fill="#e8dcc0" stroke="#bfb08a" strokeWidth={1.5} opacity={0.75 * (1 - u)} />;
        })}
        {brake > 0.1 && [0, 1].map((i) => <ellipse key={i} cx={x - faceDir * (30 + i * 22)} cy={-6} rx={14 + i * 6} ry={6} fill="#e8dcc0" opacity={0.6 * brake} />)}
        {/* ছায়া */}
        <g transform={`translate(${x},0)`}><ellipse cx={0} cy={2} rx={40} ry={7} fill="#000" opacity={0.18} /></g>
        {/* মাসকট (মুখের দিক অনুযায়ী উল্টানো) */}
        <g transform={`translate(${x},0) scale(${faceDir},1)`}>
          <Chhaya p={{ ...pose, dx: 0 }} f={f} />
        </g>
        {/* বোতাম */}
        {showBtn && (
          <g transform={`translate(${x * (1 - down) + btnPos.x * down},${btnPos.y}) rotate(${running ? Math.sin(t * 0.95) * 5 : 0}) scale(${btnS},${btnS * (1 - press * 0.18)})`}>
            {clicked ? <SubDone /> : <SubBtn />}
          </g>
        )}
        {flung && (
          <g transform={`translate(${x + flyX},${flyY}) rotate(${fu * 16 * -faceDir}) scale(${0.5})`} opacity={cl(1 - (fu - 20) / 14)}><SubDone /></g>
        )}
        {/* কার্সর */}
        {t >= 56 && t < 88 && (
          <g transform={`translate(${cur.x},${cur.y}) rotate(${-14 * m}) scale(${m * 1.1},1.1)`}>
            <path d="M 0,0 L 0,34 L 9,26 L 15,40 L 21,37 L 15,24 L 26,24 Z" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          </g>
        )}
        {t >= 68 && t < 92 && <g transform={`translate(${floor.x},${floor.y - 28})`}><Burst u={seg(t, 68, 92)} r={90} n={12} /></g>}
        {t >= 68 && t < 84 && <text x={floor.x} y={floor.y - 96 - seg(t, 68, 84) * 14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={1 - seg(t, 78, 84)}>টিক!</text>}
        {trip && t < 138 && <g transform={`translate(${x},${-70})`}><Stars f={t} r={34} /></g>}
        {t >= 120 && t < 140 && <text x={x + faceDir * 20} y={-130} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={1 - seg(t, 132, 140)}>ধপাস!</text>}
      </g>
    );
  }
  if (act === "bell") {
    const enter = back(seg(t, 0, 16));
    const swing = t > 30 && t < 96 ? Math.sin((t - 30) * 0.55) * 26 * (1 - seg(t, 80, 100)) : 0;
    const jump = t > 22 && t < 40 ? Math.sin(((t - 22) / 18) * Math.PI) * 54 : 0;
    const hang = t >= 36 && t < 86;
    const exitD = seg(t, 104, 118);
    const dot = seg(t, 42, 50);
    const pose: Pose = hang
      ? { dy: -100 + (enter - 1) * 0 + Math.sin((t - 36) * 0.55) * 8, dx: Math.sin((t - 36) * 0.55) * 14, knee: 0, armL: [-10, -190], armR: [10, -190], eye: "happy", mouth: "open", tilt: swing * 0.15 }
      : t < 22 ? { dy: (1 - enter) * 260, look: 1, eye: "open", mouth: "smile", armL: [-44, -70], armR: [44, -70] }
      : t < 36 ? { dy: -jump, knee: t < 26 ? 14 : 0, armL: [-14, -180], armR: [14, -180], eye: "wide", mouth: "o" }
      : { dy: exitD * 220, eye: "happy", mouth: "grin", armR: [48, -118 + Math.sin(t) * 4], armL: [-44, -70] };
    return (
      <g>
        <g transform="translate(0,-318)"><path d="M -44,-8 H 44 M 0,-8 V 8" stroke={INK} strokeWidth={6} /></g>
        <g transform={`translate(0,-300) rotate(${swing})`}>
          <path d="M 0,0 V 40" stroke={INK} strokeWidth={5} />
          <g transform="translate(0,120)"><Bell rot={0} ring={t} /></g>
          <path d="M 0,160 V 190" stroke="#c9573b" strokeWidth={6} strokeLinecap="round" />
          <g transform="translate(34,80)" opacity={dot}><circle r={16} fill="#e62117" stroke={INK} strokeWidth={3.4} /><text y={7} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={20} fill="#fff">১</text></g>
        </g>
        {t > 36 && t < 96 && [0, 1].map((i) => <path key={i} d={`M ${-70 - i * 22},-210 q -14,${20} 0,${40}`} stroke="#f6c431" strokeWidth={5} fill="none" opacity={0.8 - i * 0.3} strokeLinecap="round" transform={`translate(0,${Math.sin(t * 0.8 + i) * 4})`} />)}
        {t > 36 && t < 100 && <text x={90} y={-250} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke" transform={`rotate(${Math.sin(t) * 4} 90 -250)`}>টিং টং!</text>}
        <Chhaya p={pose} f={f} />
      </g>
    );
  }
  if (act === "like") {
    const enter = back(seg(t, 0, 16));
    const pumps = t > 22 && t < 70 ? (t - 22) / 48 : t >= 70 ? 1 : 0;
    const bs = t < 76 ? 0.2 + pumps * 1.0 + Math.abs(Math.sin((t - 22) * 0.4)) * 0.04 * (t > 22 ? 1 : 0) : 0;
    const pop = seg(t, 76, 96);
    const pump = t > 22 && t < 70 ? Math.abs(Math.sin((t - 22) * 0.4)) : 0;
    const exitD = seg(t, 98, 112);
    const pose: Pose = t < 22 ? { dy: (1 - enter) * 260, eye: "open", mouth: "smile", look: 1 }
      : t < 70 ? { knee: pump * 12, armL: [60, -54 - pump * 22], armR: [60, -54 - pump * 22], eye: "strain", mouth: "grit", sweat: pumps > 0.6, look: 1 }
      : t < 78 ? { eye: "wide", mouth: "o", armL: [-30, -150], armR: [30, -150], knee: 6 }
      : t < 90 ? { dx: -pop * 14, tilt: -pop * 16, eye: "dizzy", mouth: "open", armL: [-46, -40], armR: [46, -40] }
      : { dy: exitD * 220, eye: "happy", mouth: "grin", armL: [-44, -70], armR: [48, -118 + Math.sin(t) * 4], dx: 0 };
    return (
      <g>
        {/* পাম্প */}
        {t < 80 && <g transform="translate(104,0)"><rect x={-16} y={-26} width={32} height={26} rx={5} fill="#555" stroke={INK} strokeWidth={4} /><rect x={-5} y={-80 + pump * 30} width={10} height={58} fill="#aaa" stroke={INK} strokeWidth={3} /><rect x={-22} y={-86 + pump * 30} width={44} height={10} rx={4} fill="#e8573a" stroke={INK} strokeWidth={3.4} /><path d={`M 0,-18 Q -40,-30 -52,-110 `} stroke="#2a2a2a" strokeWidth={4} fill="none" /></g>}
        {t < 76 && <g transform={`translate(66,${-130 - bs * 40}) scale(${bs})`}><Thumb /></g>}
        {t >= 76 && t < 98 && <g transform="translate(66,-170)"><Burst u={pop} r={140} /><text x={0} y={-60 + pop * -20} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={1 - pop * 0.6}>ফট!</text></g>}
        {t >= 80 && t < 112 && <g transform={`translate(${-10 + exitD * 10},-60) rotate(${-14})`} opacity={1 - exitD}><Thumb /></g>}
        <Chhaya p={pose} f={f} />
        {t >= 78 && t < 96 && <g transform="translate(0,-210)"><Stars f={t} /></g>}
      </g>
    );
  }
  if (act === "share") {
    const enter = back(seg(t, 0, 16));
    const throwU = seg(t, 30, 38);
    const flyU = seg(t, 36, 96);
    const exitD = seg(t, 94, 108);
    const px = 40 + flyU * 520, py = -150 - Math.sin(flyU * Math.PI * 1.2) * 70 + flyU * 10;
    const pose: Pose = t < 22 ? { dy: (1 - enter) * 260, eye: "open", mouth: "smile", armL: [-44, -70], armR: [30, -150] }
      : t < 36 ? { knee: t < 30 ? 10 : 0, armR: [30 + throwU * 30, -170 + throwU * 56 - (t < 30 ? -30 : 0)], armL: [-44, -70], eye: "open", mouth: "open", look: 1, tilt: -4 }
      : t < 94 ? { eye: "happy", mouth: "grin", armR: [52, -128 + Math.sin(t * 0.5) * 8], armL: [-44, -70], look: 1 }
      : { dy: exitD * 220, eye: "happy", mouth: "smile", armR: [48, -118], armL: [-44, -70] };
    return (
      <g>
        <Chhaya p={pose} f={f} />
        {t >= 30 && t < 108 && (
          <g transform={`translate(${px},${py}) rotate(${-14 + Math.sin(flyU * 8) * 10})`} opacity={1 - seg(t, 98, 108)}>
            <path d="M -34,6 L 36,-10 L 6,18 Z" fill="#fff" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
            <path d="M -34,6 L 6,18 L -4,2 Z" fill="#cfe6ff" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
            <path d="M 36,-10 L -4,2" stroke={INK} strokeWidth={2} />
            <g transform="translate(-8,-26)"><circle r={15} fill="#1877f2" stroke={INK} strokeWidth={3} /><path d="M -6,2 l 8,-8 l 0,5 l 6,0 l 0,5 l -6,0 l 0,5 Z" fill="#fff" /></g>
          </g>
        )}
        {t >= 34 && t < 100 && Array.from({ length: 8 }).map((_, i) => { const u = flyU - i * 0.04; return u > 0 ? <circle key={i} cx={40 + u * 520 - 30} cy={-150 - Math.sin(u * Math.PI * 1.2) * 70 + u * 10 + 10} r={3 - i * 0.25} fill="#fff" stroke={INK} strokeWidth={1.2} opacity={0.8 - i * 0.09} /> : null; })}
        {t >= 36 && t < 84 && <text x={150} y={-200} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill="#fff" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={seg(t, 36, 44)}>শেয়ার করুন!</text>}
      </g>
    );
  }
  // comment
  const enter = back(seg(t, 0, 16));
  const drop = seg(t, 30, 44);
  const hit = t >= 44 && t < 70;
  const lift = seg(t, 72, 92);
  const exitD = seg(t, 98, 112);
  const bubY = t < 44 ? -420 + drop * 300 : t < 72 ? -120 : -120 - lift * 60;
  const sq = hit ? 0.8 + Math.abs(Math.sin((t - 44) * 0.5)) * 0.1 * (1 - seg(t, 44, 70)) : 1;
  const pose: Pose = t < 28 ? { dy: (1 - enter) * 260, eye: "open", mouth: "smile", look: 0 }
    : t < 44 ? { eye: "wide", mouth: "o", armL: [-44, -70], armR: [44, -70], look: 0, brow: 0.8 }
    : t < 72 ? { sy: sq, sx: 1.12 - (sq - 0.8), eye: "dizzy", mouth: "flat", knee: 10, armL: [-44, -70], armR: [44, -70] }
    : t < 98 ? { sy: 1, eye: "happy", mouth: "grin", armL: [-30, -180], armR: [40, -118 + Math.sin(t * 0.7) * 6] }
    : { dy: exitD * 220, eye: "happy", mouth: "smile", armR: [48, -118], armL: [-44, -70] };
  return (
    <g>
      <Chhaya p={pose} f={f} />
      <g transform={`translate(${t >= 72 ? 0 : 0},${bubY + (t >= 44 && t < 72 ? 0 : 0)})`} opacity={t < 30 ? 0 : 1 - exitD}>
        <g transform={`translate(0,${t >= 72 ? -lift * 40 : 0}) scale(${t >= 44 && t < 72 ? 1 + (1 - sq) : 1},${t >= 44 && t < 72 ? sq : 1}) `}>
          <path d="M -96,-36 Q -96,-60 -70,-60 H 70 Q 96,-60 96,-36 V 14 Q 96,38 70,38 H 10 L -20,66 L -18,38 H -70 Q -96,38 -96,14 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <text x={0} y={2} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#1f1f2e">কী ভাবলেন?</text>
          <text x={0} y={32} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#e62117">কমেন্টে জানান 💬</text>
        </g>
      </g>
      {hit && <g transform="translate(0,-210)"><Stars f={t} r={50} /></g>}
    </g>
  );
};

export const MascotLayer: React.FC<{ seed: number; f: number; duration: number }> = ({ seed, f, duration }) => {
  const plan = React.useMemo(() => mascotPlan(seed, duration), [seed, duration]);
  const cur = plan.find((s) => f >= s.f0 && f < s.f0 + MASCOT_DUR[s.act]);
  if (!cur) return null;
  const t = f - cur.f0;
  // মাসকট সবসময় নিচের কোণে (সাবটাইটেল মাঝে)। সাবস্ক্রাইব-দৌড়ে পাশ (বাঁ/ডান) বদলায়, অন্যগুলো বাঁ-কোণে।
  const sub = cur.act === "subscribe";
  const ax = sub ? (cur.side === 1 ? 210 : W - 210) : 150;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "hidden" }}>
      <g transform={`translate(${ax},${H - 6}) scale(${sub ? 0.78 : 0.9})`}>
        <Act act={cur.act} t={t} side={cur.side} />
      </g>
    </svg>
  );
};

/** স্টুডিও-শোকেসের জন্য: একটি অভিনয়ের একটি ফ্রেম */
export const MascotStill: React.FC<{ act: MascotAct; t: number; w?: number; side?: 1 | -1 }> = ({ act, t, w = 520, side = 1 }) => (
  <svg viewBox="-380 -420 960 440" width={w} style={{ background: "#dfe9ee" }}>
    <Act act={act} t={t} side={side} />
  </svg>
);
