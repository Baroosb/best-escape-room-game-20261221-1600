// The Clockmaker's Vault — drawing the one room, all in a single frame:
// clock, painting, bookshelf, desk, rug, lamp, and the three-lock door.

export const W = 1280;
export const H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wood(ctx, x, y, w, h, base, dark) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, base); g.addColorStop(1, dark);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + (h / 5) * i + Math.sin(i * 7 + x) * 2);
    ctx.lineTo(x + w, y + (h / 5) * i + Math.cos(i * 5 + x) * 2);
    ctx.stroke();
  }
}

export function drawRoom(ctx, game) {
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, game.lampOn ? "#3a4a52" : "#141a20");
  wall.addColorStop(1, game.lampOn ? "#26333b" : "#0d1116");
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 560);
  ctx.strokeStyle = game.lampOn ? "rgba(255,225,170,.06)" : "rgba(255,225,170,.03)";
  ctx.lineWidth = 1;
  for (let x = -560; x < W; x += 56) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 560, 560); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 560, 0); ctx.lineTo(x, 560); ctx.stroke();
  }
  wood(ctx, 0, 560, W, 160, game.lampOn ? "#5a4030" : "#241a12", game.lampOn ? "#3d2a1e" : "#17100a");
  ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(0, 552, W, 10);

  drawClock(ctx, game);
  drawPainting(ctx, game);
  drawBookshelf(ctx, game);
  drawSleepingCat(ctx, game);
  drawDesk(ctx, game);
  drawRug(ctx, game);
  drawLamp(ctx, game);
  drawDustMotes(ctx, game);
  drawDoor(ctx, game);

  if (!game.lampOn) {
    ctx.fillStyle = "rgba(140,255,190,.85)";
    ctx.font = "italic 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(140,255,190,.8)"; ctx.shadowBlur = 18;
    ctx.fillText("three locks, three answers", 640, 120);
    ctx.shadowBlur = 0;
  }

  drawVignette(ctx, game);
}

// A subtle vignette: the room's corners fall off into shadow, deeper with
// the lamp off, so the eye stays on the door and the clue.
function drawVignette(ctx, game) {
  const g = ctx.createRadialGradient(W / 2, H * 0.44, H * 0.42, W / 2, H * 0.5, W * 0.72);
  g.addColorStop(0, "rgba(4,6,10,0)");
  g.addColorStop(0.72, game.lampOn ? "rgba(4,6,10,.14)" : "rgba(2,3,6,.30)");
  g.addColorStop(1, game.lampOn ? "rgba(4,6,10,.42)" : "rgba(2,3,6,.62)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawClock(ctx, game) {
  const cx = 180, cy = 190, r = 92;
  ctx.fillStyle = "#2a1d12";
  ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = game.lampOn ? "#e8dcc0" : "#8a7f66";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6d3b"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#33302a"; ctx.font = "bold 26px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 26), cy + Math.sin(a) * (r - 26));
  });
  // hands stopped at 7:25 — the keypad clue, hidden in plain sight
  const hourA = ((7 + 25 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (25 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#22201c"; ctx.lineCap = "round";
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * 46, cy + Math.sin(hourA) * 46); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * 70, cy + Math.sin(minA) * 70); ctx.stroke();
  ctx.fillStyle = "#8a6d3b";
  ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  wood(ctx, cx - 34, cy + r + 10, 68, 120, "#4a3421", "#2e2013");
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy + r + 18); ctx.lineTo(cx, cy + r + 92); ctx.stroke();
  ctx.fillStyle = "#c9a45c";
  ctx.beginPath(); ctx.arc(cx, cy + r + 104, 17, 0, Math.PI * 2); ctx.fill();
}

function drawPainting(ctx, game) {
  const x = game.paintingMoved ? 452 : 400, y = 96, w = 250, h = 176;
  if (game.paintingMoved) {
    ctx.fillStyle = game.lampOn ? "#46545c" : "#1a2129";
    ctx.fillRect(400, 96, 250, 176);
    ctx.fillStyle = game.lampOn ? "#d8c9a3" : "#6a5f47";
    ctx.font = "30px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("☾  ★  ☀  〜", 525, 178);
    ctx.font = "italic 19px Georgia, serif";
    ctx.fillText("in this order", 525, 216);
  }
  ctx.fillStyle = "#6d5326"; ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#1d2b45"); sky.addColorStop(0.7, "#7a4a3a"); sky.addColorStop(1, "#c98a4b");
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#f2e3bb";
  ctx.beginPath(); ctx.arc(x + w - 52, y + 44, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#141d2c";
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x + 70, y + 78); ctx.lineTo(x + 140, y + h);
  ctx.lineTo(x + 190, y + 96); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,240,200,.9)";
  [[40, 34], [96, 22], [150, 48], [210, 88]].forEach(([sx, sy]) => {
    ctx.beginPath(); ctx.arc(x + sx, y + sy, 2.4, 0, Math.PI * 2); ctx.fill();
  });
}

function drawBookshelf(ctx, game) {
  const x = 92, y = 420, w = 300, h = 140;
  wood(ctx, x - 8, y - 8, w + 16, h + 16, "#4a3421", "#2e2013");
  const colors = ["#7a2e2e", "#2e4a7a", "#2e6b46", "#8a6d1f", "#5b2e6b", "#274b4b", "#7a4a2e", "#3a3a55"];
  for (let shelf = 0; shelf < 2; shelf++) {
    let bx = x + 8;
    const by = y + 8 + shelf * 66;
    let i = shelf * 7;
    while (bx < x + w - 26) {
      const bw = 16 + ((i * 37) % 13);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(bx, by + 6, bw, 52);
      ctx.fillStyle = "rgba(255,230,180,.55)";
      ctx.fillRect(bx + 3, by + 14, bw - 6, 3);
      bx += bw + 3; i++;
    }
    ctx.fillStyle = "#2e2013"; ctx.fillRect(x, by + 60, w, 6);
  }
}

// A small cat asleep on top of the bookshelf, tail tip twitching in a dream.
function drawSleepingCat(ctx, game) {
  const cx = 330, cy = 406;
  const breathe = Math.sin(performance.now() / 1400) * 1.6;
  ctx.fillStyle = game.lampOn ? "#1d2129" : "#0c0e12";
  // curled body
  ctx.beginPath();
  ctx.ellipse(cx, cy, 46, 17 + breathe * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // head resting on paws
  ctx.beginPath();
  ctx.arc(cx - 38, cy - 4 + breathe * 0.3, 15, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(cx - 50, cy - 14); ctx.lineTo(cx - 48, cy - 26); ctx.lineTo(cx - 40, cy - 16);
  ctx.moveTo(cx - 36, cy - 16); ctx.lineTo(cx - 30, cy - 27); ctx.lineTo(cx - 26, cy - 14);
  ctx.closePath(); ctx.fill();
  // tail curled around the body, tip flicking now and then
  const flick = Math.max(0, Math.sin(performance.now() / 900)) ** 6 * 7;
  ctx.strokeStyle = game.lampOn ? "#1d2129" : "#0c0e12";
  ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx + 42, cy + 6);
  ctx.quadraticCurveTo(cx + 58, cy + 14, cx + 30, cy + 15 - flick);
  ctx.stroke();
  // faint rim light from the lamp so the silhouette reads
  ctx.strokeStyle = game.lampOn ? "rgba(255,214,140,.35)" : "rgba(255,214,140,.08)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 46, 17 + breathe * 0.4, 0, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
}

// Dust motes drifting through the lamp's cone of light.
function drawDustMotes(ctx, game) {
  if (!game.lampOn) return;
  const now = performance.now();
  for (let i = 0; i < 42; i++) {
    const seed = i * 137.5;
    const drift = (now / (9000 + (i % 7) * 1600) + (seed % 1)) % 1;
    const x = 812 + Math.sin(seed) * 210 + Math.sin(now / 2600 + seed) * 16;
    const y = 318 + drift * 250;
    const fade = Math.sin(drift * Math.PI);
    const r = 1 + (i % 3) * 0.7;
    ctx.fillStyle = `rgba(255,228,170,${(0.10 + fade * 0.30).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDesk(ctx, game) {
  const x = 448, y = 452;
  wood(ctx, x, y, 300, 22, "#6b4a2e", "#4a3018");
  wood(ctx, x + 12, y + 22, 276, 86, "#573b24", "#3a2716");
  const dy = y + 34;
  ctx.fillStyle = game.drawerOpen ? "#1d130b" : "#66452a";
  ctx.fillRect(x + 66, dy, 168, 52);
  ctx.strokeStyle = "#2e2013"; ctx.lineWidth = 3; ctx.strokeRect(x + 66, dy, 168, 52);
  if (game.drawerOpen) {
    ctx.fillStyle = "#7d5836"; ctx.fillRect(x + 66, dy + 40, 168, 12);
  } else {
    ctx.fillStyle = "#c9a45c";
    ctx.beginPath(); ctx.arc(x + 150, dy + 26, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + 147, dy + 26, 6, 14);
  }
  ctx.fillStyle = "#e5dbc2";
  ctx.save(); ctx.translate(x + 60, y - 4); ctx.rotate(-0.08); ctx.fillRect(-34, -8, 68, 10); ctx.restore();
  ctx.save(); ctx.translate(x + 238, y - 4); ctx.rotate(0.12); ctx.fillRect(-30, -8, 60, 10); ctx.restore();
  ctx.fillStyle = "#d8cdb2"; ctx.fillRect(x + 140, y - 34, 14, 34);
  if (game.lampOn) {
    const fl = Math.sin(performance.now() / 90) * 2;
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath(); ctx.ellipse(x + 147 + fl, y - 44, 6, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,180,80,.16)";
    ctx.beginPath(); ctx.arc(x + 147, y - 44, 74, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRug(ctx, game) {
  const x = 380, y = 566, w = 420, h = 42;
  if (game.rugLifted) {
    ctx.fillStyle = "#33241a";
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + 34, y + 4); ctx.lineTo(x + w, y + 4); ctx.lineTo(x + w - 20, y + h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6d2e35";
    ctx.beginPath();
    ctx.moveTo(x + w - 150, y + h); ctx.lineTo(x + w - 118, y - 14); ctx.lineTo(x + w, y + 4); ctx.lineTo(x + w - 20, y + h);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = "#6d2e35";
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + 34, y); ctx.lineTo(x + w - 34, y); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 26, y + h - 7); ctx.lineTo(x + 52, y + 7); ctx.lineTo(x + w - 52, y + 7); ctx.lineTo(x + w - 26, y + h - 7);
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = "#c9a45c"; ctx.font = "19px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("✦ ✦ ✦", x + w / 2, y + 28);
  }
}

function drawLamp(ctx, game) {
  const x = 812, y = 300;
  ctx.strokeStyle = "#1c1c22"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 58); ctx.stroke();
  ctx.fillStyle = "#2c4a42";
  ctx.beginPath();
  ctx.moveTo(x - 54, y); ctx.lineTo(x - 22, y - 62); ctx.lineTo(x + 22, y - 62); ctx.lineTo(x + 54, y);
  ctx.closePath(); ctx.fill();
  if (game.lampOn) {
    const g = ctx.createRadialGradient(x, y + 16, 8, x, y + 16, 340);
    g.addColorStop(0, "rgba(255,214,140,.34)"); g.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = g; ctx.fillRect(x - 340, y - 120, 680, 560);
    ctx.fillStyle = "#ffd98c";
    ctx.beginPath(); ctx.arc(x, y + 8, 15, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDoor(ctx, game) {
  const x = 920, y = 84, w = 272, h = 476;
  const open = game.escapedAt ? Math.min(1, (performance.now() - game.escapedAt) / 1400) : 0;
  ctx.fillStyle = "#241a10"; ctx.fillRect(x - 16, y - 16, w + 32, h + 16);
  if (open > 0) {
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, "#ffe9b8"); g.addColorStop(1, "#ffb84d");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  const dw = w * (1 - open * 0.92);
  wood(ctx, x, y, dw, h, "#4f3822", "#33220f");
  ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 4;
  [70, 210, 350].forEach((py) => ctx.strokeRect(x + 26, y + py, Math.max(0, dw - 52), 112));
  ctx.fillStyle = "#22242c";
  [40, 238, 436].forEach((py) => ctx.fillRect(x, y + py, dw, 16));
  if (open > 0.4) return;
  drawKeypad(ctx, game, x + 22, y + 96);
  drawDial(ctx, game, x + 196, y + 140);
  drawKeyLock(ctx, game, x + 128, y + 330);
}

function lockPlate(ctx, x, y, w, h, open) {
  ctx.fillStyle = "#1d1f27"; rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = open ? "#57d98a" : "#c9a45c"; ctx.lineWidth = 2.5; rr(ctx, x, y, w, h, 10); ctx.stroke();
}

function drawKeypad(ctx, game, x, y) {
  lockPlate(ctx, x, y, 96, 150, game.locks.keypad);
  ctx.fillStyle = game.locks.keypad ? "#12351f" : "#0d2b33";
  rr(ctx, x + 10, y + 10, 76, 30, 5); ctx.fill();
  ctx.fillStyle = game.locks.keypad ? "#57d98a" : "#7fe3f0";
  ctx.font = "bold 22px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(game.locks.keypad ? "OPEN" : (game.keypadEntry || "----").padEnd(4, "·"), x + 48, y + 26);
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  keys.forEach((k, i) => {
    const kx = x + 10 + (i % 3) * 27, ky = y + 50 + Math.floor(i / 3) * 24;
    ctx.fillStyle = "#2c2f3a"; rr(ctx, kx, ky, 22, 19, 4); ctx.fill();
    ctx.fillStyle = "#e8e2d2"; ctx.font = "bold 13px monospace";
    ctx.fillText(k, kx + 11, ky + 10);
  });
}

const GLYPHS = { sun: "☀", moon: "☾", star: "★", wave: "〜", key: "⚷", eye: "◉", bell: "♩", leaf: "❧" };

function drawDial(ctx, game, cx, cy) {
  lockPlate(ctx, cx - 62, cy - 74, 124, 168, game.locks.dial);
  ctx.fillStyle = "#2c2f3a";
  ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#e4572e";
  ctx.beginPath(); ctx.moveTo(cx - 8, cy - 58); ctx.lineTo(cx + 8, cy - 58); ctx.lineTo(cx, cy - 42); ctx.closePath(); ctx.fill();
  const syms = ["sun", "moon", "wave", "star", "key", "eye", "bell", "leaf"];
  syms.forEach((s, i) => {
    const a = ((i - game.dialIndex) / 8) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = i === game.dialIndex ? "#ffd98c" : "#9aa3b2";
    ctx.font = i === game.dialIndex ? "bold 26px Georgia, serif" : "20px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(GLYPHS[s], cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
  });
  ctx.fillStyle = game.locks.dial ? "#57d98a" : "#c9a45c";
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1d1f27"; ctx.font = "bold 12px Georgia, serif";
  ctx.fillText(game.locks.dial ? "✓" : "SET", cx, cy + 1);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i < game.dialProgress || game.locks.dial ? "#57d98a" : "#3a3e4c";
    ctx.beginPath(); ctx.arc(cx - 27 + i * 18, cy + 68, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#9aa3b2"; ctx.font = "15px Georgia, serif";
  ctx.fillText("◀  ▶", cx, cy + 88);
}

function drawKeyLock(ctx, game, cx, cy) {
  lockPlate(ctx, cx - 52, cy - 52, 104, 104, game.locks.key);
  ctx.fillStyle = game.locks.key ? "#57d98a" : "#c9a45c";
  ctx.beginPath(); ctx.arc(cx, cy - 8, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 7, cy - 8, 14, 34);
  ctx.fillStyle = "#1d1f27";
  ctx.beginPath(); ctx.arc(cx, cy - 8, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 3, cy - 8, 6, 22);
  if (game.locks.key) {
    ctx.fillStyle = "#57d98a"; ctx.font = "bold 20px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("✓", cx + 34, cy - 34);
  }
}
