// The Tidewatch Cabin — drawing the one room.
// Single frame, everything readable at a glance: the signal flags across the
// window (shell, wave, gull, anchor), the tide gauge's foot-tall numbers
// (1-5-3-8), and the cabin door carrying three big labelled locks —
// 1 KEYPAD, 2 SIGNAL DIAL, 3 IRON KEY. Hit regions live here beside the
// drawing so what you see is exactly what you can click.

import { DIAL_SYMBOLS, GAUGE_NUMBERS } from "./puzzles.js";

export const W = 1280;
export const H = 720;

// ---- layout (single source of truth for draw + click) ----
export const DOOR = { x: 938, y: 72, w: 310, h: 488 };
export const KEYPAD_PANEL = { x: 956, y: 104, w: 130, h: 244 };
export const DIAL_PANEL = { x: 1098, y: 104, w: 132, h: 244 };
export const KEY_PANEL = { x: 1018, y: 366, w: 150, h: 168 };
export const DIAL_CENTER = { x: 1164, y: 212, r: 50 };
export const KEYHOLE_CENTER = { x: 1093, y: 462 };

export const REGIONS = {
  flags:   { x: 56,  y: 86,  w: 380, h: 252 },
  gauge:   { x: 468, y: 84,  w: 156, h: 306 },
  coat:    { x: 646, y: 92,  w: 116, h: 262 },
  logbook: { x: 296, y: 378, w: 178, h: 74 },
  stove:   { x: 484, y: 404, w: 104, h: 118 },
  winch:   { x: 632, y: 372, w: 150, h: 188 },
  chest:   { x: 60,  y: 424, w: 216, h: 106 },
  toolbox: { x: 300, y: 466, w: 128, h: 64 },
  keyhole: { x: KEY_PANEL.x, y: KEY_PANEL.y, w: KEY_PANEL.w, h: KEY_PANEL.h },
  dialSet: { x: DIAL_CENTER.x - 24, y: DIAL_CENTER.y - 24, w: 48, h: 48 },
  dialLeft:  { x: DIAL_PANEL.x + 8,  y: 302, w: 54, h: 36 },
  dialRight: { x: DIAL_PANEL.x + 70, y: 302, w: 54, h: 36 },
};

const KEYPAD_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "back"];
export const KEYPAD_BUTTONS = KEYPAD_DIGITS.map((digit, i) => ({
  digit,
  x: KEYPAD_PANEL.x + 8 + (i % 3) * 40,
  y: 192 + Math.floor(i / 3) * 40,
  w: 34,
  h: 34,
}));

// ---- small helpers ----
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, r, fill, stroke) {
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, align = "center", weight = "700", font = "Georgia, 'Times New Roman', serif") {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

// ---- symbol icons (flags + dial share these) ----
export function drawSymbol(ctx, name, cx, cy, s, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.11);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (name === "wave") {
    for (const dy of [-0.28, 0.22]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = cx - s + (2 * s * i) / 24;
        const py = cy + dy * s + Math.sin((i / 24) * Math.PI * 2) * s * 0.22;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (name === "shell") {
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.55, s * 0.95, Math.PI, 0);
    ctx.closePath();
    ctx.stroke();
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.55);
      ctx.lineTo(cx + Math.cos(a) * s * 0.95, cy + s * 0.55 + Math.sin(a) * s * 0.95);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.55, s * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === "gull") {
    ctx.beginPath();
    ctx.arc(cx - s * 0.5, cy + s * 0.1, s * 0.52, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + s * 0.5, cy + s * 0.1, s * 0.52, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.42, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === "anchor") {
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.72, s * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.46);
    ctx.lineTo(cx, cy + s * 0.78);
    ctx.moveTo(cx - s * 0.55, cy - s * 0.12);
    ctx.lineTo(cx + s * 0.55, cy - s * 0.12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.05, s * 0.78, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
    for (const dir of [-1, 1]) {
      const ax = cx + dir * s * 0.74, ay = cy + s * 0.48;
      ctx.beginPath();
      ctx.moveTo(ax, ay - s * 0.34);
      ctx.lineTo(ax - dir * s * 0.3, ay + s * 0.12);
      ctx.lineTo(ax + dir * s * 0.12, ay + s * 0.14);
      ctx.closePath();
      ctx.fill();
    }
  } else if (name === "sun") {
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.45, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * s * 0.62, cy + Math.sin(a) * s * 0.62);
      ctx.lineTo(cx + Math.cos(a) * s * 0.95, cy + Math.sin(a) * s * 0.95);
      ctx.stroke();
    }
  } else if (name === "moon") {
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.8, Math.PI * 0.32, Math.PI * 1.68);
    ctx.arc(cx + s * 0.42, cy, s * 0.64, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (name === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 === 0 ? s * 0.95 : s * 0.42;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (name === "key") {
    ctx.beginPath();
    ctx.arc(cx - s * 0.42, cy, s * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.05, cy);
    ctx.lineTo(cx + s * 0.9, cy);
    ctx.moveTo(cx + s * 0.55, cy);
    ctx.lineTo(cx + s * 0.55, cy + s * 0.42);
    ctx.moveTo(cx + s * 0.9, cy);
    ctx.lineTo(cx + s * 0.9, cy + s * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- inventory item icons ----
export function drawItemIcon(ctx, item, cx, cy, s) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (item === "iron-key") {
    drawSymbol(ctx, "key", cx, cy, s, "#e8c96a");
  } else if (item === "crank") {
    ctx.strokeStyle = "#c9d4d8";
    ctx.lineWidth = s * 0.22;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.8, cy + s * 0.7);
    ctx.lineTo(cx - s * 0.8, cy - s * 0.1);
    ctx.lineTo(cx + s * 0.5, cy - s * 0.1);
    ctx.lineTo(cx + s * 0.5, cy - s * 0.75);
    ctx.stroke();
    ctx.fillStyle = "#8a5a33";
    rr(ctx, cx + s * 0.32, cy - s * 1.0, s * 0.36, s * 0.55, s * 0.12);
    ctx.fill();
    ctx.fillStyle = "#5b6b70";
    ctx.beginPath();
    ctx.arc(cx - s * 0.8, cy + s * 0.7, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === "screwdriver") {
    ctx.strokeStyle = "#c9d4d8";
    ctx.lineWidth = s * 0.18;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.15, cy + s * 0.15);
    ctx.lineTo(cx + s * 0.85, cy - s * 0.85);
    ctx.stroke();
    ctx.strokeStyle = "#d64541";
    ctx.lineWidth = s * 0.42;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.8, cy + s * 0.8);
    ctx.lineTo(cx - s * 0.15, cy + s * 0.15);
    ctx.stroke();
  } else if (item === "note") {
    ctx.fillStyle = "#f3e5c3";
    rr(ctx, cx - s * 0.62, cy - s * 0.85, s * 1.24, s * 1.7, s * 0.1);
    ctx.fill();
    ctx.strokeStyle = "#b09a68";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "#7a6a45";
    ctx.lineWidth = s * 0.09;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.4, cy - s * 0.42 + i * s * 0.42);
      ctx.lineTo(cx + s * 0.4, cy - s * 0.42 + i * s * 0.42);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---- the room ----
export function drawRoom(ctx, game, t, hoverId) {
  // wall planks
  const wall = ctx.createLinearGradient(0, 56, 0, 560);
  wall.addColorStop(0, "#20514c");
  wall.addColorStop(1, "#14332f");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 56, W, 504);
  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 2;
  for (let x = 32; x < W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 56); ctx.lineTo(x, 500); ctx.stroke();
  }
  // wainscot + floor
  ctx.fillStyle = "#0f2724";
  ctx.fillRect(0, 486, W, 16);
  const floor = ctx.createLinearGradient(0, 502, 0, 562);
  floor.addColorStop(0, "#7a5433");
  floor.addColorStop(1, "#54381f");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 502, W, 60);
  ctx.strokeStyle = "rgba(0,0,0,0.3)";
  for (let x = 0; x < W; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 502); ctx.lineTo(x - 26, 562); ctx.stroke();
  }

  drawWindowAndFlags(ctx, t);
  drawGauge(ctx);
  drawCoat(ctx, game);
  drawShelf(ctx);
  drawLamp(ctx, t);
  drawLogbookTable(ctx);
  drawStove(ctx, t);
  drawWinch(ctx, game, t);
  drawChest(ctx, game);
  drawToolbox(ctx, game);
  drawDoor(ctx, game, t);

  if (hoverId && REGIONS[hoverId] && !game.escapedAt) {
    const r = REGIONS[hoverId];
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14);
    ctx.strokeStyle = "rgba(255,214,120,0.85)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawWindowAndFlags(ctx, t) {
  const r = REGIONS.flags;
  // frame + dawn sea
  panel(ctx, r, "#0d2b33", "#8a5a33");
  const sky = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, "#f7c873");
  sky.addColorStop(0.45, "#f2e3b3");
  sky.addColorStop(0.52, "#7fc4bd");
  sky.addColorStop(1, "#2e7f86");
  ctx.save();
  rr(ctx, r.x + 10, r.y + 10, r.w - 20, r.h - 20, 8);
  ctx.clip();
  ctx.fillStyle = sky;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // sun + sea sparkle
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.arc(r.x + 292, r.y + 118, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const y = r.y + 150 + i * 14;
    const off = Math.sin(t * 1.4 + i * 1.7) * 8;
    ctx.beginPath();
    ctx.moveTo(r.x + 30 + off + (i % 3) * 40, y);
    ctx.lineTo(r.x + 110 + off + (i % 3) * 40, y);
    ctx.moveTo(r.x + 210 - off, y + 4);
    ctx.lineTo(r.x + 320 - off, y + 4);
    ctx.stroke();
  }
  // distant headland + lighthouse silhouette
  ctx.fillStyle = "#31565e";
  ctx.beginPath();
  ctx.moveTo(r.x + 10, r.y + 140);
  ctx.lineTo(r.x + 120, r.y + 108);
  ctx.lineTo(r.x + 196, r.y + 140);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(r.x + 138, r.y + 66, 14, 48);
  ctx.fillStyle = "#e4572e";
  ctx.fillRect(r.x + 138, r.y + 80, 14, 9);
  ctx.fillRect(r.x + 138, r.y + 97, 14, 9);
  ctx.restore();
  // mullions
  ctx.fillStyle = "#8a5a33";
  ctx.fillRect(r.x + r.w / 2 - 4, r.y + 8, 8, r.h - 16);
  ctx.fillRect(r.x + 8, r.y + r.h / 2 - 4, r.w - 16, 8);

  // signal flags on a sagging rope — the dial clue, in plain sight
  const flags = [
    { symbol: "shell", bg: "#e4572e", fg: "#fff6e5" },
    { symbol: "wave", bg: "#177e89", fg: "#eafcff" },
    { symbol: "gull", bg: "#f6ead2", fg: "#173f4d" },
    { symbol: "anchor", bg: "#f2b134", fg: "#4a2f0b" },
  ];
  ctx.strokeStyle = "#3a2a18";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r.x + 14, r.y + 26);
  ctx.quadraticCurveTo(r.x + r.w / 2, r.y + 52, r.x + r.w - 14, r.y + 26);
  ctx.stroke();
  flags.forEach((f, i) => {
    const fx = r.x + 34 + i * 88;
    const fy = r.y + 30 + Math.sin((i / 3) * Math.PI) * 12;
    const sway = Math.sin(t * 1.8 + i * 1.3) * 2;
    ctx.save();
    ctx.translate(fx + 36, fy);
    ctx.rotate(sway * 0.01);
    rr(ctx, -36, 0, 72, 58, 6);
    ctx.fillStyle = f.bg;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.stroke();
    drawSymbol(ctx, f.symbol, 0, 30, 19, f.fg);
    ctx.restore();
  });
  // plaque naming the order, so the clue reads even in a thumbnail
  panel(ctx, { x: r.x + 62, y: r.y + r.h + 8, w: 256, h: 26 }, "#f6ead2", "#8a5a33");
  text(ctx, "SHELL · WAVE · GULL · ANCHOR", r.x + r.w / 2, r.y + r.h + 22, 15, "#173f4d");
}

function drawGauge(ctx) {
  const r = REGIONS.gauge;
  panel(ctx, r, "#f6ead2", "#8a5a33");
  text(ctx, "TIDE GAUGE", r.x + r.w / 2, r.y + 24, 19, "#173f4d");
  ctx.fillStyle = "#177e89";
  ctx.fillRect(r.x + 14, r.y + 40, r.w - 28, 4);
  GAUGE_NUMBERS.forEach((n, i) => {
    const y = r.y + 84 + i * 58;
    // waterline ticks
    ctx.strokeStyle = "#177e89";
    ctx.lineWidth = 4;
    for (const dx of [16, 30]) {
      ctx.beginPath();
      ctx.moveTo(r.x + dx, y);
      ctx.lineTo(r.x + dx + 16, y);
      ctx.moveTo(r.x + r.w - dx - 16, y);
      ctx.lineTo(r.x + r.w - dx, y);
      ctx.stroke();
    }
    text(ctx, n, r.x + r.w / 2, y + 2, 56, "#173f4d", "center", "900");
    if (i < 3) {
      ctx.strokeStyle = "rgba(23,63,77,0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.x + 18, y + 29);
      ctx.lineTo(r.x + r.w - 18, y + 29);
      ctx.stroke();
    }
  });
}

function drawCoat(ctx, game) {
  const r = REGIONS.coat;
  // hook + hanger
  ctx.strokeStyle = "#c9a227";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(r.x + r.w / 2, r.y + 14, 10, Math.PI, Math.PI * 2.4);
  ctx.stroke();
  // oilskin coat
  const cx = r.x + r.w / 2;
  ctx.fillStyle = "#e9b10c";
  ctx.beginPath();
  ctx.moveTo(cx - 26, r.y + 30);
  ctx.lineTo(cx + 26, r.y + 30);
  ctx.lineTo(cx + 44, r.y + 96);
  ctx.lineTo(cx + 52, r.y + 238);
  ctx.lineTo(cx - 52, r.y + 238);
  ctx.lineTo(cx - 44, r.y + 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(90,60,0,0.55)";
  ctx.lineWidth = 3;
  ctx.stroke();
  // sleeves
  ctx.fillStyle = "#d69f06";
  rr(ctx, cx - 62, r.y + 44, 24, 128, 11); ctx.fill();
  rr(ctx, cx + 38, r.y + 44, 24, 128, 11); ctx.fill();
  // collar, placket, buttons
  ctx.fillStyle = "#c78f04";
  ctx.beginPath();
  ctx.moveTo(cx - 24, r.y + 30); ctx.lineTo(cx, r.y + 66); ctx.lineTo(cx + 24, r.y + 30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,60,0,0.6)";
  ctx.beginPath(); ctx.moveTo(cx, r.y + 66); ctx.lineTo(cx, r.y + 238); ctx.stroke();
  ctx.fillStyle = "#5b4300";
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(cx + 12, r.y + 92 + i * 38, 4, 0, Math.PI * 2); ctx.fill();
  }
  // pocket (bulging until searched)
  rr(ctx, cx - 42, r.y + 168, 38, 44, 6);
  ctx.fillStyle = game.coatSearched ? "#d69f06" : "#f2c230";
  ctx.fill();
  ctx.strokeStyle = "rgba(90,60,0,0.7)";
  ctx.stroke();
  if (!game.coatSearched) {
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath(); ctx.arc(cx - 23, r.y + 168, 7, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, "OILSKIN", cx, r.y + 254, 13, "rgba(246,234,210,0.85)");
}

function drawShelf(ctx) {
  // shelf with jars + radio, between coat and door
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(788, 292, 128, 10);
  ctx.fillRect(788, 420, 128, 10);
  const jarCols = ["#7fc4bd", "#f2b134", "#e4572e"];
  jarCols.forEach((c, i) => {
    rr(ctx, 798 + i * 40, 252, 30, 40, 6);
    ctx.fillStyle = c; ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(798 + i * 40, 252, 30, 8);
  });
  // radio
  panel(ctx, { x: 798, y: 366, w: 108, h: 54 }, "#8a5a33", "#54381f");
  ctx.fillStyle = "#f6ead2";
  ctx.beginPath(); ctx.arc(830, 393, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#54381f"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#173f4d";
  ctx.beginPath(); ctx.arc(878, 384, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(878, 406, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9d4d8"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(896, 366); ctx.lineTo(922, 306); ctx.stroke();
}

function drawLamp(ctx, t) {
  const sway = Math.sin(t * 0.9) * 6;
  const x = 852 + sway;
  ctx.strokeStyle = "#0d1f1d";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(852, 56); ctx.lineTo(x, 138); ctx.stroke();
  const glow = ctx.createRadialGradient(x, 168, 8, x, 168, 190);
  glow.addColorStop(0, "rgba(255,214,120,0.34)");
  glow.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 200, 40, 400, 380);
  ctx.fillStyle = "#177e89";
  ctx.beginPath();
  ctx.moveTo(x - 42, 166); ctx.lineTo(x + 42, 166); ctx.lineTo(x + 18, 132); ctx.lineTo(x - 18, 132);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe3a1";
  ctx.beginPath(); ctx.arc(x, 172, 13, 0, Math.PI * 2); ctx.fill();
}

function drawLogbookTable(ctx) {
  const r = REGIONS.logbook;
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(r.x, r.y + 40, r.w, 12);
  ctx.fillRect(r.x + 12, r.y + 52, 10, 62);
  ctx.fillRect(r.x + r.w - 22, r.y + 52, 10, 62);
  // open logbook
  ctx.fillStyle = "#f6ead2";
  ctx.beginPath();
  ctx.moveTo(r.x + 34, r.y + 40);
  ctx.quadraticCurveTo(r.x + 62, r.y + 22, r.x + 89, r.y + 34);
  ctx.quadraticCurveTo(r.x + 116, r.y + 22, r.x + 144, r.y + 40);
  ctx.lineTo(r.x + 144, r.y + 46);
  ctx.quadraticCurveTo(r.x + 116, r.y + 30, r.x + 89, r.y + 42);
  ctx.quadraticCurveTo(r.x + 62, r.y + 30, r.x + 34, r.y + 46);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#b09a68"; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(122,106,69,0.8)";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 44, r.y + 34 + i * 5);
    ctx.lineTo(r.x + 80, r.y + 30 + i * 5);
    ctx.moveTo(r.x + 98, r.y + 30 + i * 5);
    ctx.lineTo(r.x + 134, r.y + 34 + i * 5);
    ctx.stroke();
  }
  text(ctx, "LOGBOOK", r.x + r.w / 2, r.y + 8, 13, "rgba(246,234,210,0.85)");
}

function drawStove(ctx, t) {
  const r = REGIONS.stove;
  panel(ctx, { x: r.x + 8, y: r.y + 26, w: 88, h: 92 }, "#26343a", "#0d1f1d");
  ctx.fillStyle = "#26343a";
  ctx.fillRect(r.x + 62, r.y - 8, 18, 36); // flue
  // firebox glow
  const flicker = 0.75 + Math.sin(t * 7) * 0.12 + Math.sin(t * 13) * 0.06;
  ctx.fillStyle = `rgba(228,87,46,${flicker})`;
  rr(ctx, r.x + 28, r.y + 58, 48, 40, 8); ctx.fill();
  ctx.fillStyle = "#f2b134";
  ctx.beginPath();
  ctx.moveTo(r.x + 38, r.y + 96);
  ctx.quadraticCurveTo(r.x + 52, r.y + 62, r.x + 58, r.y + 82);
  ctx.quadraticCurveTo(r.x + 64, r.y + 64, r.x + 68, r.y + 96);
  ctx.closePath(); ctx.fill();
  // kettle
  ctx.fillStyle = "#9fb6bc";
  rr(ctx, r.x + 24, r.y + 2, 44, 26, 8); ctx.fill();
  ctx.strokeStyle = "#9fb6bc"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(r.x + 46, r.y + 4, 16, Math.PI, 0); ctx.stroke();
}

function drawWinch(ctx, game, t) {
  const r = REGIONS.winch;
  // hatch in the floor
  ctx.fillStyle = "#0d2b33";
  ctx.beginPath();
  ctx.moveTo(r.x + 6, 556); ctx.lineTo(r.x + 26, 512); ctx.lineTo(r.x + 140, 512); ctx.lineTo(r.x + 150, 556);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 4; ctx.stroke();
  // posts + drum
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(r.x + 14, r.y + 18, 12, 124);
  ctx.fillRect(r.x + 124, r.y + 18, 12, 124);
  ctx.fillRect(r.x + 6, r.y + 8, 138, 12);
  const drumX = r.x + 75, drumY = r.y + 52;
  ctx.fillStyle = "#8a5a33";
  ctx.beginPath(); ctx.arc(drumX, drumY, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#54381f"; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 3;
  for (const rad of [22, 15]) {
    ctx.beginPath(); ctx.arc(drumX, drumY, rad, 0, Math.PI * 2); ctx.stroke();
  }
  // square socket (or the crank, once fitted)
  if (game.bucketUp) {
    ctx.strokeStyle = "#c9d4d8"; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(drumX, drumY); ctx.lineTo(drumX + 40, drumY - 26); ctx.lineTo(drumX + 40, drumY - 52);
    ctx.stroke();
    ctx.fillStyle = "#8a5a33";
    rr(ctx, drumX + 31, drumY - 66, 18, 26, 6); ctx.fill();
  } else {
    ctx.fillStyle = "#0d1f1d";
    ctx.fillRect(drumX - 9, drumY - 9, 18, 18);
  }
  // rope + bucket (rises with a short animation when hauled up)
  let lift = 0;
  if (game.bucketUp) {
    const k = Math.min(1, (performance.now() - game.bucketAnimAt) / 900);
    lift = (1 - Math.pow(1 - k, 3)) * 74;
  }
  const bucketY = 500 - lift;
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(drumX, drumY + 28); ctx.lineTo(drumX, bucketY - 16); ctx.stroke();
  ctx.fillStyle = "#5b6b70";
  ctx.beginPath();
  ctx.moveTo(drumX - 30, bucketY - 16);
  ctx.lineTo(drumX + 30, bucketY - 16);
  ctx.lineTo(drumX + 22, bucketY + 30);
  ctx.lineTo(drumX - 22, bucketY + 30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#33414a"; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "#9fb6bc";
  ctx.beginPath(); ctx.arc(drumX, bucketY - 16, 30, Math.PI, 0); ctx.stroke();
  if (game.bucketUp) {
    // the corked bottle, now emptied of its note
    ctx.fillStyle = "#2e7f5b";
    rr(ctx, drumX - 9, bucketY - 44, 18, 30, 6); ctx.fill();
    ctx.fillRect(drumX - 4, bucketY - 56, 8, 14);
    ctx.fillStyle = "#c9a86a";
    ctx.fillRect(drumX - 5, bucketY - 60, 10, 7);
  }
  text(ctx, "WINCH", r.x + 38, r.y + 15, 12, "#f6ead2");
}

function drawChest(ctx, game) {
  const r = REGIONS.chest;
  // body
  panel(ctx, { x: r.x, y: r.y + 34, w: r.w, h: r.h - 34 }, "#7a4a26", "#4a2c14");
  ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 6, r.y + 34 + i * 24);
    ctx.lineTo(r.x + r.w - 6, r.y + 34 + i * 24);
    ctx.stroke();
  }
  // iron bands
  ctx.fillStyle = "#33414a";
  ctx.fillRect(r.x + 26, r.y + 30, 14, r.h - 30);
  ctx.fillRect(r.x + r.w - 40, r.y + 30, 14, r.h - 30);
  if (game.chestOpen) {
    // lid thrown back, dark interior, chart inside
    ctx.save();
    ctx.translate(r.x + 8, r.y + 36);
    ctx.rotate(-1.12);
    panel(ctx, { x: 0, y: -30, w: r.w - 16, h: 34 }, "#8a5a33", "#4a2c14");
    ctx.restore();
    ctx.fillStyle = "#2a1a0c";
    ctx.fillRect(r.x + 10, r.y + 30, r.w - 20, 16);
    ctx.fillStyle = "#f6ead2";
    rr(ctx, r.x + 66, r.y + 26, 84, 18, 4); ctx.fill();
  } else {
    // screwed-shut lid: four bright screw heads
    panel(ctx, { x: r.x - 4, y: r.y + 8, w: r.w + 8, h: 34 }, "#8a5a33", "#4a2c14");
    for (const sx of [r.x + 18, r.x + 70, r.x + r.w - 70, r.x + r.w - 18]) {
      ctx.fillStyle = "#d7e3e8";
      ctx.beginPath(); ctx.arc(sx, r.y + 25, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#5b6b70"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx - 4, r.y + 25); ctx.lineTo(sx + 4, r.y + 25);
      ctx.stroke();
    }
  }
  // hasp
  ctx.fillStyle = "#c9a227";
  rr(ctx, r.x + r.w / 2 - 13, r.y + 36, 26, 30, 5); ctx.fill();
  text(ctx, "SEA CHEST", r.x + r.w / 2, r.y + r.h - 12, 13, "rgba(246,234,210,0.9)");
}

function drawToolbox(ctx, game) {
  const r = REGIONS.toolbox;
  panel(ctx, { x: r.x, y: r.y + 18, w: r.w, h: r.h - 18 }, "#c0392b", "#7c241a");
  if (game.toolboxOpen) {
    ctx.save();
    ctx.translate(r.x + 6, r.y + 20);
    ctx.rotate(-1.25);
    panel(ctx, { x: 0, y: -16, w: r.w - 12, h: 18 }, "#d64541", "#7c241a");
    ctx.restore();
    ctx.fillStyle = "#5e1a12";
    ctx.fillRect(r.x + 8, r.y + 16, r.w - 16, 10);
  } else {
    panel(ctx, { x: r.x - 3, y: r.y + 6, w: r.w + 6, h: 20 }, "#d64541", "#7c241a");
    ctx.strokeStyle = "#7c241a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 8, 20, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = "#f2b134";
    rr(ctx, r.x + r.w / 2 - 10, r.y + 22, 20, 16, 4); ctx.fill();
  }
  text(ctx, "TOOLBOX", r.x + r.w / 2, r.y + r.h - 11, 12, "rgba(255,246,229,0.95)");
}

// ---- the door and its three locks ----
function drawDoor(ctx, game, t) {
  const d = DOOR;
  // frame
  panel(ctx, { x: d.x - 8, y: d.y - 8, w: d.w + 16, h: d.h + 8 }, "#54381f", "#2e1d0e");

  if (game.escapedAt) {
    // open doorway onto the morning sea
    const sky = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
    sky.addColorStop(0, "#f7c873");
    sky.addColorStop(0.5, "#f2e3b3");
    sky.addColorStop(0.56, "#7fc4bd");
    sky.addColorStop(1, "#2e7f86");
    ctx.fillStyle = sky;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 240, 52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const y = d.y + 300 + i * 30;
      const off = Math.sin(t * 1.6 + i * 1.9) * 12;
      ctx.beginPath();
      ctx.moveTo(d.x + 30 + off, y); ctx.lineTo(d.x + 140 + off, y);
      ctx.moveTo(d.x + 180 - off, y + 8); ctx.lineTo(d.x + 285 - off, y + 8);
      ctx.stroke();
    }
    // the door itself, swung in against the left jamb
    ctx.fillStyle = "#1d3a4d";
    ctx.beginPath();
    ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + 44, d.y + 26);
    ctx.lineTo(d.x + 44, d.y + d.h - 26); ctx.lineTo(d.x, d.y + d.h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#0d2231"; ctx.lineWidth = 3; ctx.stroke();
    return;
  }

  // door slab: deep navy planks
  const slab = ctx.createLinearGradient(d.x, 0, d.x + d.w, 0);
  slab.addColorStop(0, "#22455e");
  slab.addColorStop(0.5, "#1d3a4d");
  slab.addColorStop(1, "#17303f");
  ctx.fillStyle = slab;
  ctx.fillRect(d.x, d.y, d.w, d.h);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
  for (let x = d.x + 52; x < d.x + d.w; x += 52) {
    ctx.beginPath(); ctx.moveTo(x, d.y); ctx.lineTo(x, d.y + d.h); ctx.stroke();
  }
  text(ctx, "CABIN DOOR", d.x + d.w / 2, d.y + 17, 17, "#f6ead2");

  const shake = performance.now() - game.shakeAt < 320
    ? Math.sin((performance.now() - game.shakeAt) * 0.09) * 5 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawKeypadLock(ctx, game);
  drawDialLock(ctx, game);
  drawKeyLock(ctx, game);
  ctx.restore();
}

function lockHeader(ctx, panelRect, label, open) {
  text(ctx, label, panelRect.x + panelRect.w / 2, panelRect.y + 17, 16, "#173f4d");
  // status lamp
  ctx.fillStyle = open ? "#2ecc71" : "#e4572e";
  ctx.beginPath();
  ctx.arc(panelRect.x + panelRect.w - 16, panelRect.y + 17, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2; ctx.stroke();
}

function flashTint(ctx, game, panelRect) {
  const age = performance.now() - game.flashAt;
  if (age < 420 && game.flashKind) {
    ctx.fillStyle = game.flashKind === "good"
      ? `rgba(46,204,113,${0.28 * (1 - age / 420)})`
      : `rgba(228,87,46,${0.28 * (1 - age / 420)})`;
    rr(ctx, panelRect.x, panelRect.y, panelRect.w, panelRect.h, 12);
    ctx.fill();
  }
}

function drawKeypadLock(ctx, game) {
  const p = KEYPAD_PANEL;
  panel(ctx, p, "#f6ead2", "#8a5a33");
  lockHeader(ctx, p, "1 · KEYPAD", game.locks.keypad);
  // display
  panel(ctx, { x: p.x + 12, y: p.y + 34, w: p.w - 24, h: 38 }, "#0d2b33", "#173f4d");
  const shown = game.locks.keypad
    ? "8351 ✓"
    : (game.keypadEntry.padEnd(4, "–").split("").join(" "));
  text(ctx, shown, p.x + p.w / 2, p.y + 54, 24, game.locks.keypad ? "#2ecc71" : "#7fe7dc",
    "center", "700", "ui-monospace, Menlo, monospace");
  for (const b of KEYPAD_BUTTONS) {
    panel(ctx, b, game.locks.keypad ? "#b8c4c2" : "#177e89", "#0d4a52");
    text(ctx, b.digit === "back" ? "⌫" : b.digit, b.x + b.w / 2, b.y + b.h / 2 + 1, 19, "#ffffff");
  }
  flashTint(ctx, game, p);
}

function drawDialLock(ctx, game) {
  const p = DIAL_PANEL;
  const c = DIAL_CENTER;
  panel(ctx, p, "#f6ead2", "#8a5a33");
  lockHeader(ctx, p, "2 · DIAL", game.locks.dial);
  // pointer at top
  ctx.fillStyle = "#e4572e";
  ctx.beginPath();
  ctx.moveTo(c.x - 10, c.y - c.r - 16);
  ctx.lineTo(c.x + 10, c.y - c.r - 16);
  ctx.lineTo(c.x, c.y - c.r - 2);
  ctx.closePath(); ctx.fill();
  // dial face
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 4; ctx.stroke();
  DIAL_SYMBOLS.forEach((symbol, i) => {
    // current symbol sits at the top, under the pointer
    const steps = (i - game.dialIndex + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length;
    const a = -Math.PI / 2 + (steps / DIAL_SYMBOLS.length) * Math.PI * 2;
    const sx = c.x + Math.cos(a) * (c.r - 17);
    const sy = c.y + Math.sin(a) * (c.r - 17);
    const isCurrent = steps === 0;
    if (isCurrent) {
      ctx.fillStyle = game.locks.dial ? "#d5f5e3" : "#fdebd0";
      ctx.beginPath(); ctx.arc(sx, sy, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = game.locks.dial ? "#2ecc71" : "#e4572e";
      ctx.lineWidth = 3; ctx.stroke();
    }
    drawSymbol(ctx, symbol, sx, sy, isCurrent ? 11 : 9, isCurrent ? "#173f4d" : "#7a8b90");
  });
  // SET button in the middle
  ctx.fillStyle = game.locks.dial ? "#2ecc71" : "#e4572e";
  ctx.beginPath(); ctx.arc(c.x, c.y, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, game.locks.dial ? "✓" : "SET", c.x, c.y + 1, game.locks.dial ? 22 : 14, "#ffffff");
  // progress dots
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < game.dialProgress || game.locks.dial ? "#2ecc71" : "#cbbfa5";
    ctx.beginPath();
    ctx.arc(c.x - 33 + i * 22, 284, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 2; ctx.stroke();
  }
  // turn arrows
  for (const [rect, glyph] of [[REGIONS.dialLeft, "◀"], [REGIONS.dialRight, "▶"]]) {
    panel(ctx, rect, game.locks.dial ? "#b8c4c2" : "#177e89", "#0d4a52");
    text(ctx, glyph, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 18, "#ffffff");
  }
  flashTint(ctx, game, p);
}

function drawKeyLock(ctx, game) {
  const p = KEY_PANEL;
  panel(ctx, p, "#f6ead2", "#8a5a33");
  lockHeader(ctx, p, "3 · IRON KEY", game.locks.key);
  const c = KEYHOLE_CENTER;
  // brass escutcheon
  ctx.fillStyle = "#c9a227";
  ctx.beginPath(); ctx.arc(c.x, c.y - 18, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6d14"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#e8c96a";
  ctx.beginPath(); ctx.arc(c.x, c.y - 18, 26, 0, Math.PI * 2); ctx.fill();
  // keyhole
  ctx.fillStyle = game.locks.key ? "#2e7f5b" : "#1a1206";
  ctx.beginPath(); ctx.arc(c.x, c.y - 26, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(c.x - 8, c.y - 20);
  ctx.lineTo(c.x + 8, c.y - 20);
  ctx.lineTo(c.x + 12, c.y + 22);
  ctx.lineTo(c.x - 12, c.y + 22);
  ctx.closePath(); ctx.fill();
  if (game.selected === "iron-key" && !game.locks.key) {
    // pulsing invitation when the key is in hand
    const pulse = 0.5 + Math.sin(performance.now() * 0.006) * 0.5;
    ctx.strokeStyle = `rgba(228,87,46,${0.35 + pulse * 0.55})`;
    ctx.lineWidth = 4;
    rr(ctx, p.x - 5, p.y - 5, p.w + 10, p.h + 10, 14);
    ctx.stroke();
  }
  text(ctx, game.locks.key ? "UNLOCKED" : "KEYHOLE", c.x, p.y + p.h - 18, 14,
    game.locks.key ? "#1e8449" : "#7a6a45");
  flashTint(ctx, game, p);
}
