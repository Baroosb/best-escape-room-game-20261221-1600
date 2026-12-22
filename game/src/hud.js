// The Tidewatch Cabin — HUD: title, lock pips, timer, message line,
// inventory bar, hint button, and the escaped overlay.

import { ITEM_NAMES, locksOpen } from "./puzzles.js";
import { drawItemIcon, W } from "./room.js";

export const HINT_BUTTON = { x: 1104, y: 630, w: 148, h: 64 };
export const AGAIN_BUTTON = { x: W / 2 - 110, y: 452, w: 220, h: 56 };
export const SLOT_COUNT = 5;
export const inventorySlot = (i) => ({ x: 196 + i * 108, y: 626, w: 96, h: 82 });

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = "center", weight = "700", style = "") {
  ctx.font = `${style} ${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function drawHud(ctx, game, elapsedMs, stall) {
  // top bar
  ctx.fillStyle = "#0d2231";
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = "#177e89";
  ctx.fillRect(0, 56, W, 3);
  text(ctx, "⚓ The Tidewatch Cabin", 24, 29, 26, "#f6ead2", "left");

  // lock pips, labelled like the door panels
  const pips = [
    ["1 KEYPAD", game.locks.keypad],
    ["2 DIAL", game.locks.dial],
    ["3 IRON KEY", game.locks.key],
  ];
  pips.forEach(([label, open], i) => {
    const x = 512 + i * 148;
    rr(ctx, x, 12, 136, 34, 17);
    ctx.fillStyle = open ? "#14532d" : "#1d3a4d";
    ctx.fill();
    ctx.strokeStyle = open ? "#2ecc71" : "#3d6076";
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, `${open ? "✓" : "🔒"} ${label}`, x + 68, 30, 15, open ? "#7bf1a8" : "#cfe3ea");
  });

  text(ctx, formatTime(elapsedMs), W - 42, 29, 28, "#f6ead2", "right", "700");
  if (game.hintsUsed > 0) {
    text(ctx, `${game.hintsUsed} hint${game.hintsUsed === 1 ? "" : "s"}`, W - 42, 50, 12, "#9fb6bc", "right", "400");
  }

  // message bar
  ctx.fillStyle = "#0d2231";
  ctx.fillRect(0, 562, W, 52);
  ctx.fillStyle = "#177e89";
  ctx.fillRect(0, 562, W, 3);
  drawMessage(ctx, game.message);

  // inventory bar
  ctx.fillStyle = "#0a1a26";
  ctx.fillRect(0, 614, W, 106);
  text(ctx, "INVENTORY", 24, 668, 17, "#9fb6bc", "left");
  text(ctx, "click an item to hold it", 24, 692, 12, "#5f7d8c", "left", "400", "italic");
  for (let i = 0; i < SLOT_COUNT; i++) {
    const slot = inventorySlot(i);
    const item = game.inventory[i];
    const selected = item && game.selected === item;
    rr(ctx, slot.x, slot.y, slot.w, slot.h, 12);
    ctx.fillStyle = selected ? "#3d2f0b" : "#142c3d";
    ctx.fill();
    ctx.strokeStyle = selected ? "#f2b134" : "#2c4a5e";
    ctx.lineWidth = selected ? 4 : 2;
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, slot.x + slot.w / 2, slot.y + 32, 21);
      text(ctx, ITEM_NAMES[item], slot.x + slot.w / 2, slot.y + 66, 13,
        selected ? "#ffd678" : "#cfe3ea");
      if (selected) text(ctx, "IN HAND", slot.x + slot.w / 2, slot.y + 12, 10, "#f2b134");
    }
  }

  // hint button (pulses once the room has stalled)
  const b = HINT_BUTTON;
  const pulse = stall ? 0.5 + Math.sin(performance.now() * 0.007) * 0.5 : 0;
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fillStyle = stall ? `rgb(${90 + pulse * 60}, ${64 + pulse * 40}, 12)` : "#142c3d";
  ctx.fill();
  ctx.strokeStyle = stall ? "#f2b134" : "#2c4a5e";
  ctx.lineWidth = stall ? 4 : 2;
  ctx.stroke();
  text(ctx, "💡 HINT  (H)", b.x + b.w / 2, b.y + b.h / 2 + 1, 19,
    stall ? "#ffd678" : "#cfe3ea");

  // locks counter beside the slots
  text(ctx, `${locksOpen(game)} / 3 locks open`, 760, 668, 17, "#9fb6bc", "left");
  text(ctx, "keys 0–9 · ←/→ dial · Enter SET", 760, 692, 12, "#5f7d8c", "left", "400", "italic");
}

function drawMessage(ctx, message) {
  ctx.font = "italic 400 20px Georgia, 'Times New Roman', serif";
  const maxWidth = W - 120;
  if (ctx.measureText(message).width <= maxWidth) {
    text(ctx, message, W / 2, 589, 20, "#f6ead2", "center", "400", "italic");
    return;
  }
  // wrap onto two lines at a word boundary near the middle
  const words = message.split(" ");
  let line1 = "";
  let i = 0;
  while (i < words.length && ctx.measureText(`${line1} ${words[i]}`).width < maxWidth * 0.62) {
    line1 = line1 ? `${line1} ${words[i]}` : words[i];
    i++;
  }
  const line2 = words.slice(i).join(" ");
  text(ctx, line1, W / 2, 578, 18, "#f6ead2", "center", "400", "italic");
  text(ctx, line2, W / 2, 600, 18, "#f6ead2", "center", "400", "italic");
}

export function drawWinOverlay(ctx, game, elapsedMs) {
  ctx.fillStyle = "rgba(6, 18, 26, 0.55)";
  ctx.fillRect(0, 56, W, 506);
  const card = { x: W / 2 - 300, y: 196, w: 600, h: 340 };
  rr(ctx, card.x, card.y, card.w, card.h, 22);
  ctx.fillStyle = "rgba(13, 34, 49, 0.94)";
  ctx.fill();
  ctx.strokeStyle = "#f2b134";
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, "⚓  YOU ESCAPED!  ⚓", W / 2, card.y + 62, 46, "#ffd678");
  text(ctx, "Three locks, three answers — all of them were in the room.", W / 2, card.y + 112, 19,
    "#f6ead2", "center", "400", "italic");
  text(ctx, `Time  ${formatTime(elapsedMs)}`, W / 2, card.y + 162, 26, "#7fe7dc");
  text(ctx, game.hintsUsed === 0
    ? "No hints used. The keeper would approve."
    : `${game.hintsUsed} hint${game.hintsUsed === 1 ? "" : "s"} used — still counts.`,
    W / 2, card.y + 200, 18, "#cfe3ea", "center", "400");
  const b = AGAIN_BUTTON;
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fillStyle = "#177e89";
  ctx.fill();
  ctx.strokeStyle = "#7fe7dc";
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, "↻  PLAY AGAIN  (R)", b.x + b.w / 2, b.y + b.h / 2 + 1, 19, "#ffffff");
}
