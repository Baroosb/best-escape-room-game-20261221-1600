// The Clockmaker's Vault — HUD: title, timer, lock pips, message, inventory.

import { locksOpen } from "./puzzles.js";

export const ITEM_NAMES = {
  "small-key": "Small iron key",
  "brass-key": "Brass key",
  "note": "Note: \"the clock never lies\"",
};

export function drawItemIcon(ctx, item, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(scale, scale);
  if (item === "note") {
    ctx.fillStyle = "#e5dbc2"; ctx.fillRect(-16, -20, 32, 40);
    ctx.strokeStyle = "#8a7f66"; ctx.lineWidth = 2; ctx.strokeRect(-16, -20, 32, 40);
    ctx.strokeStyle = "#5a5344"; ctx.lineWidth = 2;
    [-10, -2, 6].forEach((y) => { ctx.beginPath(); ctx.moveTo(-10, y); ctx.lineTo(10, y); ctx.stroke(); });
  } else {
    ctx.strokeStyle = item === "brass-key" ? "#e3b959" : "#b9c0cc";
    ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-12, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(24, 13); ctx.stroke();
  }
  ctx.restore();
}

function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function drawHud(ctx, game) {
  ctx.fillStyle = "rgba(10,12,18,.72)"; ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = "#e8dcc0"; ctx.font = "bold 26px Georgia, serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("The Clockmaker's Vault", 24, 29);
  ctx.textAlign = "right"; ctx.font = "bold 24px monospace";
  const elapsed = (game.escapedAt || performance.now()) - game.startedAt;
  ctx.fillText(fmtTime(elapsed), 1256, 29);
  const labels = [["keypad", "KEYPAD"], ["dial", "DIAL"], ["key", "KEY"]];
  labels.forEach(([key, label], i) => {
    const x = 560 + i * 128;
    ctx.fillStyle = game.locks[key] ? "#57d98a" : "#3a3e4c";
    ctx.beginPath(); ctx.arc(x, 28, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = game.locks[key] ? "#0d2b18" : "#9aa3b2";
    ctx.font = "bold 14px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(game.locks[key] ? "✓" : "🔒", x, 29);
    ctx.fillStyle = "#cbbf9f"; ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "left";
    ctx.fillText(label, x + 18, 29);
  });
  ctx.fillStyle = "rgba(10,12,18,.78)"; ctx.fillRect(0, 612, 1280, 44);
  ctx.fillStyle = "#f2e8d2"; ctx.font = "italic 23px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(game.message, 640, 635);
  ctx.fillStyle = "rgba(16,18,26,.94)"; ctx.fillRect(0, 656, 1280, 64);
  ctx.fillStyle = "#9aa3b2"; ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("INVENTORY", 24, 689);
  for (let i = 0; i < 5; i++) {
    const x = 168 + i * 92, y = 664;
    const item = game.inventory[i];
    const held = item && game.selected === item;
    // the held item's slot glows and pulses so it reads at a glance
    const pulse = held ? 0.5 + 0.5 * Math.sin(performance.now() / 280) : 0;
    if (held) {
      ctx.save();
      ctx.shadowColor = `rgba(255,205,110,${(0.45 + pulse * 0.55).toFixed(3)})`;
      ctx.shadowBlur = 10 + pulse * 18;
      ctx.fillStyle = `rgb(${61 + Math.round(pulse * 34)},${52 + Math.round(pulse * 26)},35)`;
      ctx.beginPath(); ctx.roundRect(x, y, 80, 48, 9); ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = "#22242f";
      ctx.beginPath(); ctx.roundRect(x, y, 80, 48, 9); ctx.fill();
    }
    ctx.strokeStyle = held ? "#ffd98c" : "#3a3e4c";
    ctx.lineWidth = held ? 2.5 + pulse * 1.5 : 2;
    ctx.beginPath(); ctx.roundRect(x, y, 80, 48, 9); ctx.stroke();
    if (item) drawItemIcon(ctx, item, x + 40, y + 24, held ? 0.85 + pulse * 0.06 : 0.85);
  }
  if (game.selected) {
    ctx.fillStyle = "#ffd98c"; ctx.font = "italic 19px Georgia, serif"; ctx.textAlign = "left";
    ctx.fillText(`Holding: ${ITEM_NAMES[game.selected]} — click where to use it`, 660, 689);
  }
  const stalled = performance.now() - game.lastProgressAt > 45000 && !game.escapedAt;
  ctx.fillStyle = stalled ? "#6d5326" : "#22242f";
  ctx.beginPath(); ctx.roundRect(1136, 664, 120, 48, 9); ctx.fill();
  ctx.strokeStyle = stalled ? "#ffd98c" : "#3a3e4c"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(1136, 664, 120, 48, 9); ctx.stroke();
  ctx.fillStyle = stalled ? "#ffe9b8" : "#6a7284";
  ctx.font = "bold 19px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("💡 HINT", 1196, 689);
  if (game.escapedAt) drawEscape(ctx, game);
}

function drawEscape(ctx, game) {
  const a = Math.min(0.55, (performance.now() - game.escapedAt) / 1600);
  ctx.fillStyle = `rgba(8,10,14,${a})`; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "#ffe9b8"; ctx.font = "bold 64px Georgia, serif"; ctx.textAlign = "center";
  ctx.shadowColor = "rgba(255,184,77,.7)"; ctx.shadowBlur = 30;
  ctx.fillText("YOU ESCAPED", 640, 300);
  ctx.shadowBlur = 0;
  ctx.font = "28px Georgia, serif"; ctx.fillStyle = "#f2e8d2";
  const secs = Math.round((game.escapedAt - game.startedAt) / 1000);
  ctx.fillText(`Out in ${fmtTime(game.escapedAt - game.startedAt)} · ${game.hintsUsed} hint${game.hintsUsed === 1 ? "" : "s"} used · ${locksOpen(game)}/3 locks`, 640, 356);
  ctx.font = "italic 23px Georgia, serif"; ctx.fillStyle = "#cbbf9f";
  ctx.fillText(secs < 180 ? "The clockmaker would be proud." : "Slow and steady — but out is out.", 640, 402);
  ctx.fillStyle = "#6d5326";
  ctx.beginPath(); ctx.roundRect(540, 448, 200, 54, 12); ctx.fill();
  ctx.fillStyle = "#ffe9b8"; ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("PLAY AGAIN", 640, 476);
}
