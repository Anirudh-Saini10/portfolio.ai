// Exam Hall, drawn on a 320×180 canvas and scaled up with crisp pixels.
// The camera sits behind the player's student, over the right shoulder: the
// teacher is at the front, the topper sits one desk to the right.

import { CAUGHT_AT, STARE_AT } from "@/lib/proctor/game";
import type { Pose } from "@/lib/proctor/pose";

export const W = 320;
export const H = 180;

export type SceneState = {
  /** Real time in seconds, for idle animation. */
  now: number;
  /** Student's head, relative to calibration. */
  pose: Pose;
  copying: boolean;
  phoneOut: boolean;
  /** 0–10 answers on the paper. */
  answered: number;
  suspicion: number;
  /** The teacher has put the newspaper down for good (risk 25 or more, the phone left out). */
  stare: boolean;
  /** Seconds left on the exam clock. */
  left: number;
  /** Seconds since the teacher was triggered, or null. */
  caughtFor: number | null;
  /** now of the last logged violation, for the camera's flash. */
  flashAt: number;
  /** The teacher's routine look-up: 0 reading, 0–1 lowering the newspaper, 1 looking. */
  look: number;
  /** Seconds since she said "stop trying to look there". */
  scoldFor: number;
};

// 3×5 pixel font, rows top to bottom.
const F: Record<string, string> = {
  A: "010101111101101",
  B: "110101110101110",
  C: "011100100100011",
  D: "110101101101110",
  E: "111100110100111",
  F: "111100110100100",
  G: "011100101101011",
  H: "101101111101101",
  I: "111010010010111",
  J: "001001001101010",
  K: "101101110101101",
  L: "100100100100111",
  M: "101111111101101",
  N: "110101101101101",
  O: "010101101101010",
  P: "110101110100100",
  Q: "010101101110011",
  R: "110101110101101",
  S: "011100010001110",
  T: "111010010010010",
  U: "101101101101111",
  V: "101101101101010",
  W: "101101111111101",
  X: "101101010101101",
  Y: "101101010010010",
  Z: "111001010100111",
  "0": "111101101101111",
  "1": "010110010010111",
  "2": "110001010100111",
  "3": "110001010001110",
  "4": "101101111001001",
  "5": "111100110001110",
  "6": "011100111101111",
  "7": "111001010010010",
  "8": "111101111101111",
  "9": "111101111001110",
  "-": "000000111000000",
  ":": "000010000010000",
  ".": "000000000000010",
  "!": "010010010000010",
  "?": "110001010000010",
  "/": "001001010100100",
  "+": "000010111010000",
};

type Ctx = CanvasRenderingContext2D;
const rect = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
/** A pixel-crisp filled ellipse: one rect per row, no anti-aliased edge. */
const ell = (c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) => {
  if (rx <= 0.2 || ry <= 0.2) return;
  c.fillStyle = col;
  const y0 = Math.round(cy - ry);
  const y1 = Math.round(cy + ry);
  for (let y = y0; y < y1; y++) {
    const v = (y + 0.5 - cy) / ry;
    if (v * v > 1) continue;
    const w = rx * Math.sqrt(1 - v * v);
    const x0 = Math.round(cx - w);
    c.fillRect(x0, y, Math.max(1, Math.round(cx + w) - x0), 1);
  }
};
export function text(c: Ctx, s: string, x: number, y: number, col: string, scale = 1) {
  c.fillStyle = col;
  let cx = Math.round(x);
  y = Math.round(y);
  for (const ch of s.toUpperCase()) {
    const g = F[ch];
    if (g) for (let i = 0; i < 15; i++) if (g[i] === "1") c.fillRect(cx + (i % 3) * scale, y + Math.floor(i / 3) * scale, scale, scale);
    cx += 4 * scale;
  }
}
export const textWidth = (s: string, scale = 1) => s.length * 4 * scale - scale;
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const OUT = "#17120f"; // outline

// ---------------------------------------------------------------- the room
function room(c: Ctx, s: SceneState) {
  // wall: darker toward the ceiling, warm where the window light falls
  const wall = ["#2e3953", "#323e5a", "#36435f", "#3a4763", "#3d4a66", "#3f4c68"];
  wall.forEach((col, i) => rect(c, 0, i * 10, W, 10, col));
  for (let x = 0; x < W; x += 2) for (let y = 1; y < 55; y += 4) if (hash(x * 7 + y) > 0.94) rect(c, x, y, 1, 1, "#45536f");
  // ceiling and its two strip lights
  rect(c, 0, 0, W, 4, "#232b3e");
  rect(c, 0, 4, W, 1, "#1b2131");
  for (const lx of [44, 246]) {
    const flick = hash(Math.floor(s.now * 12) + lx) > 0.985 ? 0.4 : 1;
    rect(c, lx, 4, 34, 3, "#cfd8e6");
    rect(c, lx + 1, 5, 32, 1, flick > 0.5 ? "#ffffff" : "#aab4c4");
    const g = c.createLinearGradient(0, 7, 0, 40);
    g.addColorStop(0, `rgba(230,240,255,${0.16 * flick})`);
    g.addColorStop(1, "rgba(230,240,255,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(lx, 7);
    c.lineTo(lx + 34, 7);
    c.lineTo(lx + 54, 40);
    c.lineTo(lx - 20, 40);
    c.closePath();
    c.fill();
  }
  // wainscot panels
  rect(c, 0, 55, W, 15, "#2a3348");
  rect(c, 0, 55, W, 1, "#1d2434");
  rect(c, 0, 56, W, 1, "#4a5874");
  for (let x = 6; x < W; x += 24) {
    rect(c, x, 59, 18, 8, "#262e42");
    rect(c, x, 59, 18, 1, "#1e2536");
    rect(c, x, 67, 18, 1, "#34405a");
  }

  // window, with sky, a drifting cloud and a branch
  rect(c, 9, 9, 46, 40, OUT);
  rect(c, 10, 10, 44, 38, "#d9d4c5");
  const sky = ["#7fa8d6", "#8fb7e0", "#a2c4e8", "#b9d3ee"];
  sky.forEach((col, i) => rect(c, 12, 12 + i * 8.5, 40, 9, col));
  const cx = 12 + ((s.now * 2.2) % 70) - 18;
  c.save();
  c.beginPath();
  c.rect(12, 12, 40, 34);
  c.clip();
  ell(c, cx, 20, 9, 3, "#f3f7fc");
  ell(c, cx + 6, 18, 6, 3, "#ffffff");
  ell(c, cx + 34, 30, 7, 2, "#eef3fa");
  rect(c, 38, 36, 14, 2, "#3b4a2e");
  rect(c, 44, 32, 2, 5, "#3b4a2e");
  ell(c, 47, 31, 5, 3, "#4f6b3a");
  ell(c, 40, 35, 4, 2, "#5b7a42");
  c.restore();
  rect(c, 31, 12, 2, 34, "#d9d4c5");
  rect(c, 12, 28, 40, 2, "#d9d4c5");
  rect(c, 8, 48, 48, 2, "#e8e3d4");
  rect(c, 8, 50, 48, 1, "#9b968a");

  // a poster between the window and the board
  rect(c, 64, 13, 26, 30, OUT);
  rect(c, 65, 14, 24, 28, "#e9e2cf");
  rect(c, 65, 14, 24, 7, "#c2493a");
  text(c, "QUIET", 67, 15, "#fff4e4");
  rect(c, 68, 24, 18, 1, "#9b968a");
  rect(c, 68, 27, 14, 1, "#9b968a");
  rect(c, 68, 30, 16, 1, "#9b968a");
  ell(c, 77, 37, 3, 3, "#2b2b2b");
  rect(c, 76, 34, 2, 1, "#2b2b2b");

  // board: frame, chalk, smudges and a tray
  rect(c, 97, 5, 126, 40, OUT);
  rect(c, 98, 6, 124, 38, "#8a6038");
  rect(c, 98, 6, 124, 1, "#a87a4a");
  rect(c, 100, 8, 120, 33, "#22433a");
  rect(c, 100, 8, 120, 1, "#1a352e");
  c.fillStyle = "rgba(214,228,218,.06)";
  for (let i = 0; i < 7; i++) c.fillRect(104 + hash(i) * 100, 10 + hash(i + 9) * 26, 10 + hash(i + 3) * 14, 3);
  const chalk = "#dbe7df";
  text(c, "FINAL EXAM", 160 - textWidth("FINAL EXAM") / 2, 13, chalk);
  rect(c, 160 - textWidth("FINAL EXAM") / 2, 19, textWidth("FINAL EXAM"), 1, "rgba(219,231,223,.5)");
  text(c, "Q1-Q10  60 S", 160 - textWidth("Q1-Q10  60 S") / 2, 23, chalk);
  text(c, "NO PHONES!", 160 - textWidth("NO PHONES!") / 2, 32, "#f4b8a6");
  rect(c, 98, 41, 124, 3, "#6e4a2a");
  rect(c, 98, 41, 124, 1, "#a87a4a");
  rect(c, 128, 39, 10, 2, "#ece9e0");
  rect(c, 141, 40, 5, 1, "#f2c6b8");
  rect(c, 196, 38, 12, 3, "#3a3a44");
  rect(c, 196, 38, 12, 1, "#7a7a88");

  // clock: the exam's remaining time on its face
  ell(c, 252, 22, 11, 11, OUT);
  ell(c, 252, 22, 10, 10, "#9aa0ac");
  ell(c, 252, 22, 8.5, 8.5, "#efe9dc");
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    rect(c, 252 + Math.cos(a) * 7 - 0.5, 22 + Math.sin(a) * 7 - 0.5, 1, 1, k % 3 ? "#b8b0a0" : "#3a3a3a");
  }
  const a = -Math.PI / 2 + ((60 - s.left) / 60) * Math.PI * 2;
  for (let r = 0; r < 7; r += 0.5) rect(c, 252 + Math.cos(a) * r - 0.5, 22 + Math.sin(a) * r - 0.5, 1, 1, "#e0402f");
  rect(c, 251, 21, 2, 2, "#222");

  // floor: parquet in perspective, darker at the back
  const floor = c.createLinearGradient(0, 70, 0, H);
  floor.addColorStop(0, "#43342a");
  floor.addColorStop(1, "#6e5440");
  c.fillStyle = floor;
  c.fillRect(0, 70, W, H - 70);
  let prev = 70;
  for (let y = 73, k = 0; y < H + 8; k++, y += 3 + k * 1.7) {
    const yy = Math.round(y);
    rect(c, 0, yy, W, 1, "rgba(40,28,20,.55)");
    const persp = (prev - 28) / 150;
    const sp = 30 * persp * 1.6;
    for (let x = 160 + (k % 2 ? sp / 2 : 0) - sp * 12; x < W; x += sp) rect(c, x, prev + 1, 1, yy - prev - 1, "rgba(40,28,20,.35)");
    prev = yy;
  }
}

/** Light through the window: two soft shafts and some dust in them. */
function sunlight(c: Ctx, now: number) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const [x0, x1, b0, b1, al] of [
    [12, 30, 58, 120, 0.05],
    [33, 52, 128, 190, 0.045],
  ] as const) {
    c.fillStyle = `rgba(255,226,170,${al})`;
    c.beginPath();
    c.moveTo(x0, 12);
    c.lineTo(x1, 12);
    c.lineTo(b1, H);
    c.lineTo(b0, H);
    c.closePath();
    c.fill();
  }
  for (let i = 0; i < 16; i++) {
    const u = (hash(i) + now * (0.01 + hash(i + 4) * 0.015)) % 1;
    const y = 14 + u * 150;
    const x = 18 + (y - 12) * 0.72 + Math.sin(now * 0.6 + i) * 6 + hash(i + 8) * 18;
    if (Math.sin(now * 2 + i * 3) > -0.3) rect(c, x, y, 1, 1, "rgba(255,240,200,.5)");
  }
  c.restore();
}

/** ProctorVision's camera, with its field of view. It sweeps when calm and locks onto you when it isn't. */
function camera(c: Ctx, s: SceneState) {
  const hot = s.now - s.flashAt < 0.9 || s.suspicion >= STARE_AT;
  const ox = 288;
  const oy = 17;
  const aim = hot ? Math.atan2(116 - oy, 104 - ox) : Math.PI * 0.72 + Math.sin(s.now * 0.35) * 0.32;
  const spread = hot ? 0.13 : 0.2;
  const len = 210;
  c.save();
  const g = c.createRadialGradient(ox, oy, 4, ox, oy, len);
  const col = hot ? "255,74,61" : "79,124,255";
  g.addColorStop(0, `rgba(${col},${hot ? 0.22 : 0.14})`);
  g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(ox, oy);
  c.lineTo(ox + Math.cos(aim - spread) * len, oy + Math.sin(aim - spread) * len);
  c.lineTo(ox + Math.cos(aim + spread) * len, oy + Math.sin(aim + spread) * len);
  c.closePath();
  c.fill();
  c.restore();
  // mount and body
  rect(c, 286, 5, 5, 7, "#7d828e");
  rect(c, 286, 5, 1, 7, "#a7acb7");
  rect(c, 278, 11, 22, 11, OUT);
  rect(c, 279, 12, 20, 9, "#c9ccd3");
  rect(c, 279, 12, 20, 1, "#e6e8ec");
  rect(c, 279, 20, 20, 1, "#9a9ea8");
  ell(c, 289, 16.5, 3.5, 3.5, "#14161c");
  ell(c, 289, 16.5, 1.6, 1.6, hot ? "#5a2020" : "#3c4a7a");
  rect(c, 288, 15, 1, 1, "#ffffff");
  const blink = hot ? Math.floor(s.now * 6) % 2 === 0 : Math.floor(s.now * 1.2) % 2 === 0;
  rect(c, 295, 13, 2, 2, hot ? (blink ? "#ff4a3d" : "#7a2a24") : blink ? "#4f7cff" : "#2a3a6a");
}

// ---------------------------------------------------------------- people and furniture
function desk(c: Ctx, x: number, y: number, w: number, d: number) {
  ell(c, x + w / 2, y + d * 1.9, w * 0.55, d * 0.45, "rgba(20,12,8,.28)");
  rect(c, x + 2, y + d, 2, d * 0.9, "#2e2a28");
  rect(c, x + w - 4, y + d, 2, d * 0.9, "#2e2a28");
  rect(c, x + 2, y + d, 1, d * 0.9, "#4a4542");
  rect(c, x, y, w, d, "#a4744a");
  rect(c, x, y, w, 1, "#c08c5c");
  for (let i = 1; i < 3; i++) rect(c, x + 3, y + (d * i) / 3, w - 6, 1, "rgba(120,80,45,.35)");
  rect(c, x, y + d, w, Math.max(1, d * 0.25), "#7b522f");
  rect(c, x, y + d + Math.max(1, d * 0.25) - 1, w, 1, "#5e3d22");
}

type HeadOpts = { hair: string; skin: string; hairHi?: string; ponytail?: boolean; outline?: boolean };

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** A head seen from behind. Turning right shows the right cheek, then the eye and nose. */
function headBack(c: Ctx, cx: number, cy: number, r: number, p: Pose, o: HeadOpts) {
  const yaw = Math.max(-80, Math.min(80, p.yaw)) * (Math.PI / 180);
  const pitch = Math.max(-40, Math.min(40, p.pitch));
  const dy = pitch * 0.12 * (r / 20);
  c.save();
  c.translate(cx, cy + r);
  c.rotate((Math.max(-30, Math.min(30, p.roll)) * Math.PI) / 180);
  c.translate(-cx, -(cy + r));
  const y = cy + dy;
  const side = Math.sign(yaw) || 1;
  const s = Math.abs(Math.sin(yaw));
  const skinShade = shade(o.skin, 0.82);
  // neck, more of it when looking up
  rect(c, cx - r * 0.38, y + r * 0.55, r * 0.76, r * 0.75 - dy * 0.6, skinShade);
  rect(c, cx - r * 0.38, y + r * 0.55, r * 0.76, Math.max(1, r * 0.12), shade(o.skin, 0.66));
  const near = Math.cos(yaw) * r * 0.97;
  if (o.outline) {
    ell(c, cx, y, r + 1, r * 1.06 + 1, OUT);
    ell(c, cx - side * near, y + r * 0.05, r * 0.16 + 1, r * 0.24 + 1, OUT);
    ell(c, cx + side * near, y + r * 0.05, r * 0.16 + 1, r * 0.24 + 1, OUT);
  }
  ell(c, cx - side * near, y + r * 0.05, r * 0.16, r * 0.24, o.skin);
  ell(c, cx + side * near, y + r * 0.05, r * 0.16, r * 0.24, o.skin);
  ell(c, cx, y, r, r * 1.06, o.skin);
  // the face shows on the side the head turns to
  const w = Math.max(0, s - 0.22) * r * 1.25;
  const hx = cx - side * w * 0.5;
  ell(c, hx, y - r * 0.04, r - w * 0.5, r * 1.06, o.hair);
  ell(c, hx, y + r * 0.46, (r - w * 0.5) * 0.92, r * 0.62, o.hair);
  // light from the window, on the left: a highlight up there, shade low right
  const hi = o.hairHi ?? shade(o.hair, 1.7);
  const crown = pitch > 8 ? 1.25 : 1;
  ell(c, hx - r * 0.3, y - r * 0.5, r * 0.34 * crown, r * 0.2 * crown, hi);
  if (r >= 6) {
    ell(c, hx - r * 0.42, y - r * 0.15, r * 0.12, r * 0.3, hi);
    ell(c, hx + r * 0.35, y + r * 0.6, r * 0.42, r * 0.32, shade(o.hair, 0.7));
  }
  if (o.ponytail) {
    ell(c, hx, y + r * 1.0, r * 0.24, r * 0.48, o.hair);
    ell(c, hx - r * 0.06, y + r * 0.85, r * 0.08, r * 0.2, hi);
    rect(c, hx - r * 0.2, y + r * 0.62, r * 0.4, Math.max(1, r * 0.1), "#c2493a");
  }
  if (s > 0.15) ell(c, cx + side * near, y + r * 0.08, r * 0.15, r * 0.24, o.skin);
  if (s > 0.55) {
    const ex = cx + side * (r - r * 0.18);
    rect(c, ex - (side > 0 ? 0 : r * 0.12), y - r * 0.12, r * 0.12, r * 0.08, "#1a1412");
    rect(c, ex - (side > 0 ? 0 : r * 0.12), y - r * 0.24, r * 0.14, Math.max(1, r * 0.04), o.hair);
  }
  if (s > 0.7) {
    const nx = cx + side * r * 0.98;
    rect(c, side > 0 ? nx : nx - r * 0.14, y + r * 0.08, r * 0.14, r * 0.16, o.skin);
  }
  c.restore();
}

function shoulders(c: Ctx, cx: number, top: number, w: number, h: number, shirt = "#e6ebf1", outline = false) {
  if (outline) ell(c, cx, top + h * 0.62, w / 2 + 1, h * 0.62 + 1, OUT);
  ell(c, cx, top + h * 0.62, w / 2, h * 0.62, shade(shirt, 0.84));
  ell(c, cx, top + h * 0.6, w / 2 - 2, h * 0.58, shirt);
  ell(c, cx - w * 0.2, top + h * 0.45, w * 0.18, h * 0.3, shade(shirt, 1.06));
  ell(c, cx + w * 0.26, top + h * 0.75, w * 0.2, h * 0.4, shade(shirt, 0.9));
  rect(c, cx - 1, top + 2, 2, h, shade(shirt, 0.82));
  rect(c, cx - w * 0.12, top + 1, w * 0.24, Math.max(1, h * 0.06), shade(shirt, 0.88));
}

const IDLE: Array<[number, number, number, string, string, string]> = [
  // x, y (head centre), r, hair, skin, shirt
  [42, 73, 4.5, "#1d1a17", "#b98060", "#e6ebf1"],
  [80, 73, 4.5, "#5b3b22", "#e0b08a", "#dfe6ee"],
  [118, 73, 4.5, "#2a2420", "#c58b62", "#e6ebf1"],
  [204, 73, 4.5, "#3a2a1e", "#d69c74", "#e2e8ef"],
  [242, 73, 4.5, "#1d1a17", "#a8714f", "#e6ebf1"],
  [282, 73, 4.5, "#4a3424", "#e3b48c", "#dfe6ee"],
  [26, 87, 7, "#2a2420", "#d69c74", "#e6ebf1"],
  [74, 87, 7, "#1d1a17", "#c58b62", "#e2e8ef"],
  [122, 87, 7, "#3a2a1e", "#b98060", "#e6ebf1"],
  [200, 87, 7, "#5b3b22", "#e0b08a", "#dfe6ee"],
  [248, 87, 7, "#1d1a17", "#c98d66", "#e6ebf1"],
  [296, 87, 7, "#2a2420", "#a8714f", "#e2e8ef"],
];

function classmates(c: Ctx, now: number, row: 0 | 1) {
  IDLE.forEach(([x, y, r, hair, skin, shirt], i) => {
    if ((row === 0) !== r < 6) return;
    const d = row === 0 ? 4 : 6;
    desk(c, x - r * 2.6, y + r * 1.25, r * 5.2, d);
    shoulders(c, x, y + r * 0.6, r * 3.4, r * 1.6, shirt, row === 1);
    // now and then someone stretches or glances around
    const wob = Math.sin(now * 0.7 + i * 1.9) * 8 + (Math.sin(now * 0.23 + i) > 0.92 ? 25 : 0);
    headBack(c, x, y - r * 0.15, r, { yaw: wob, pitch: 14, roll: Math.sin(now * 0.4 + i) * 3 }, { hair, skin, outline: row === 1 });
  });
}

/** The teacher, front view. Reads the paper when calm, stares when suspicious, walks when triggered. */
function teacher(c: Ctx, s: SceneState) {
  const walk = s.caughtFor;
  let x = 160,
    y = 50,
    k = 1;
  if (walk !== null) {
    const u = Math.min(1, walk / 2.2);
    const e = u * u * (3 - 2 * u);
    x = 160 + e * 25;
    y = 50 + e * 24;
    k = 1 + e * 1.3;
  }
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const bob = walk !== null && walk < 2.2 ? Math.round(Math.sin(walk * 14)) : 0;
  c.translate(0, bob);
  // body: cardigan over a blouse
  ell(c, 0, 12, 9, 8, OUT);
  ell(c, 0, 12, 8, 7, "#9c4652");
  ell(c, -3, 10, 3, 4, "#b45a66");
  rect(c, -2, 6, 4, 11, "#efe7d8");
  rect(c, -1, 9, 1, 1, "#8a7a68");
  rect(c, -1, 12, 1, 1, "#8a7a68");
  // head, hair in a bun
  ell(c, 0, 0, 6.5, 7, OUT);
  ell(c, 0, 0, 5.5, 6, "#dfa883");
  ell(c, 2, 2, 2.5, 3, "#c99272");
  ell(c, 0, -4, 6, 3.6, "#3a2a22");
  ell(c, 0, -8.5, 3, 2.6, OUT);
  ell(c, 0, -8.5, 2.6, 2.2, "#3a2a22");
  ell(c, -1, -9, 1, 0.8, "#5a4434");
  rect(c, -6, -4, 2, 6, "#3a2a22");
  rect(c, 4, -4, 2, 6, "#3a2a22");
  const watching = walk !== null || s.stare || s.look >= 1;
  // the newspaper comes down a beat before she looks up: that's your tell
  const lower = watching ? 0 : Math.round(Math.max(0, Math.min(1, s.look)) * 7);
  const lx = watching ? -1 : 0;
  // glasses, and the eyes behind them
  rect(c, -5, -2, 4, 3, "#2a2a2a");
  rect(c, 1, -2, 4, 3, "#2a2a2a");
  rect(c, -4, -1, 2, 1, "#f2efe8");
  rect(c, 2, -1, 2, 1, "#f2efe8");
  rect(c, -1, -1, 2, 1, "#2a2a2a");
  rect(c, -3 + lx, -1, 1, 1, "#1a1412");
  rect(c, 3 + lx, -1, 1, 1, "#1a1412");
  if (watching) {
    rect(c, -5, -3, 4, 1, "#3a2a22"); // eyebrows down
    rect(c, 1, -3, 4, 1, "#3a2a22");
    rect(c, -1.5, 3, 3, 1, "#8a4a40");
  }
  if (!watching) {
    // the newspaper she hides behind
    c.translate(0, lower);
    rect(c, -10, 0, 20, 13, OUT);
    rect(c, -9, 1, 18, 11, "#ece7da");
    rect(c, 0, 1, 1, 11, "#c9c3b3");
    rect(c, -8, 2, 7, 2, "#3a3a3a");
    for (let i = 0; i < 3; i++) rect(c, -8, 5 + i * 2, i % 2 ? 5 : 7, 1, "#a9a395");
    rect(c, 2, 2, 6, 4, "#b9b3a3");
    for (let i = 0; i < 3; i++) rect(c, 2, 7 + i * 2, 6, 1, "#a9a395");
    ell(c, -9, 8, 2, 2, "#dfa883");
    ell(c, 9, 8, 2, 2, "#dfa883");
  }
  c.restore();
  if (walk === null && s.scoldFor < 1.8) {
    // "HEY! STOP TRYING TO LOOK THERE."
    const bx = 178,
      by = 22;
    rect(c, bx - 1, by - 1, 74, 21, OUT);
    rect(c, bx, by, 72, 19, "#fffaf0");
    rect(c, bx - 4, by + 12, 4, 3, "#fffaf0");
    rect(c, bx - 5, by + 12, 1, 3, OUT);
    text(c, "HEY! STOP TRYING", bx + 4, by + 3, "#9b2c0a");
    text(c, "TO LOOK THERE.", bx + 4, by + 11, "#9b2c0a");
  } else if (walk === null && !s.stare && s.look >= 1) {
    text(c, "?", 169, 41, "#ffb03d");
  }
  if (walk === null && s.stare) {
    const loud = s.suspicion >= (STARE_AT + CAUGHT_AT) / 2;
    const blink = Math.floor(s.now * 4) % 2 === 0;
    if (blink || !loud) text(c, loud ? "!!" : "!", 169, 41, "#ff4a3d");
  }
  if (walk !== null && walk > 2.0) {
    const bx = 204,
      by = 40;
    rect(c, bx - 1, by - 1, 66, 15, OUT);
    rect(c, bx, by, 64, 13, "#fffaf0");
    rect(c, bx + 6, by + 13, 4, 3, "#fffaf0");
    rect(c, bx + 5, by + 14, 1, 2, OUT);
    text(c, "CAUGHT YOU.", bx + 4, by + 4, "#9b2c0a");
  }
}

function teacherDesk(c: Ctx, now: number) {
  ell(c, 160, 74, 36, 3, "rgba(20,12,8,.3)");
  rect(c, 127, 59, 66, 15, OUT);
  rect(c, 128, 60, 64, 4, "#a4744a");
  rect(c, 128, 60, 64, 1, "#c08c5c");
  rect(c, 128, 64, 64, 9, "#7b522f");
  for (let i = 0; i < 3; i++) rect(c, 133 + i * 20, 66, 14, 5, "#6e4828");
  rect(c, 132, 57, 12, 3, "#e9e1d2"); // papers
  rect(c, 133, 56, 12, 1, "#f4efe4");
  rect(c, 177, 54, 5, 6, "#4f7cff"); // mug
  rect(c, 182, 56, 1, 2, "#4f7cff");
  rect(c, 177, 54, 5, 1, "#7d9cff");
  for (let i = 0; i < 2; i++) {
    const t = (now * 0.8 + i * 0.5) % 1;
    rect(c, 178 + i * 2 + Math.sin(now * 3 + i) * 1, 52 - t * 6, 1, 1, `rgba(255,255,255,${0.5 * (1 - t)})`);
  }
}

function paper(c: Ctx, x: number, y: number, w: number, h: number, filled: number, dense = false) {
  rect(c, x + 1, y + 1, w, h, "rgba(0,0,0,.22)");
  rect(c, x, y, w, h, "#f4f1e8");
  rect(c, x, y, w, 1, "#ffffff");
  rect(c, x + w - 1, y, 1, h, "#dcd7c8");
  const rows = 10;
  for (let i = 0; i < rows; i++) {
    const ly = y + 2 + i * ((h - 3) / rows);
    rect(c, x + 2, ly, 2, 1, "#b9c3d6");
    const f = Math.max(0, Math.min(1, filled - i));
    if (f > 0) rect(c, x + 5, ly, (w - 7) * f * (dense ? 1 : 0.6 + ((i * 37) % 4) / 10), 1, "#2b4a8a");
    else rect(c, x + 5, ly, w - 7, 1, "#e4e0d4");
  }
}

function arm(c: Ctx, x0: number, y0: number, x1: number, y1: number, width: number, shirt: string) {
  c.save();
  c.lineCap = "round";
  c.strokeStyle = OUT;
  c.lineWidth = width + 2;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  c.strokeStyle = shade(shirt, 0.88);
  c.lineWidth = width;
  c.stroke();
  c.strokeStyle = shirt;
  c.lineWidth = width * 0.45;
  c.beginPath();
  c.moveTo(x0 - 1, y0 - 1);
  c.lineTo(x1 - 1, y1 - 1);
  c.stroke();
  c.restore();
}

export function drawScene(c: Ctx, s: SceneState) {
  c.imageSmoothingEnabled = false;
  room(c, s);
  teacherDesk(c, s.now);
  const walking = s.caughtFor !== null && s.caughtFor >= 0.5;
  if (!walking) teacher(c, s);
  classmates(c, s.now, 0);
  classmates(c, s.now, 1);

  // the topper's desk, to the right, with the full paper facing the aisle
  desk(c, 192, 108, 126, 22);
  paper(c, 200, 110, 34, 18, 10, true);
  if (s.copying) {
    const pulse = 0.6 + 0.4 * Math.sin(s.now * 10);
    c.strokeStyle = `rgba(255,224,120,${pulse})`;
    c.lineWidth = 1;
    c.strokeRect(198.5, 108.5, 37, 21);
  }
  arm(c, 252, 122, 238, 116, 7, "#e6ebf1");
  ell(c, 236, 116, 3, 2.5, "#d69c74");
  shoulders(c, 270, 104, 58, 30, "#e6ebf1", true);
  headBack(
    c,
    270,
    95,
    13,
    { yaw: -12 + Math.sin(s.now * 0.5) * 3, pitch: 18, roll: 0 },
    { hair: "#2a1f1a", skin: "#d69c74", ponytail: true, outline: true },
  );

  // your desk and paper
  desk(c, 44, 110, 134, 24);
  paper(c, 128, 112, 36, 19, s.answered);

  if (s.caughtFor !== null && s.caughtFor >= 0.5) teacher(c, s);

  // you: arms on the desk, pencil in the right hand (unless the phone is out)
  const shirt = "#e6ebf1";
  arm(c, 56, 146, 82, 127, 9, shirt);
  ell(c, 85, 126, 5, 3.5, OUT);
  ell(c, 85, 126, 4, 2.5, "#c98d66");
  if (!s.phoneOut) {
    const wig = s.copying ? Math.sin(s.now * 22) * 1.2 : 0;
    arm(c, 152, 146, 136, 128, 9, shirt);
    ell(c, 134, 127, 5, 3.5, OUT);
    ell(c, 134, 127, 4, 2.5, "#c98d66");
    rect(c, 136 + wig, 121, 1, 7, "#e8c34a");
    rect(c, 136 + wig, 120, 1, 1, "#2a2a2a");
  }
  shoulders(c, 104, 134, 112, 50, shirt, true);
  if (s.phoneOut) {
    // right arm up, phone held beside the head, its screen lighting the hand
    arm(c, 146, 150, 134, 120, 9, shirt);
    c.save();
    c.globalCompositeOperation = "lighter";
    ell(c, 133, 112, 14, 12, "rgba(110,140,255,.18)");
    c.restore();
    rect(c, 127, 103, 12, 18, OUT);
    rect(c, 128, 104, 10, 16, "#26262e");
    rect(c, 129, 105, 8, 13, "#5f7fe6");
    rect(c, 129, 105, 8, 3, "#9db4ff");
    for (let i = 0; i < 3; i++) rect(c, 130, 109 + i * 3, 6 - i, 1, "#dfe7ff");
    ell(c, 133, 121, 4.5, 3.5, OUT);
    ell(c, 133, 121, 3.5, 2.5, "#c98d66");
  }
  headBack(c, 104, 116, 20, s.pose, { hair: "#221c18", skin: "#c98d66", hairHi: "#3d322b", outline: true });

  // light last, so it falls on everyone
  sunlight(c, s.now);
  camera(c, s);

  // vignette, turning red as suspicion climbs
  const g = c.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 200);
  g.addColorStop(0, "rgba(10,8,20,0)");
  g.addColorStop(1, "rgba(10,8,20,.45)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  if (s.suspicion > STARE_AT - 5) {
    const a = Math.min(0.5, ((s.suspicion - (STARE_AT - 5)) / (CAUGHT_AT - STARE_AT + 5)) * 0.5);
    const r = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 200);
    r.addColorStop(0, "rgba(255,40,30,0)");
    r.addColorStop(1, `rgba(255,40,30,${a})`);
    c.fillStyle = r;
    c.fillRect(0, 0, W, H);
  }
}
