// The Clockmaker's Vault — input, hit regions, and the render loop.

import { drawRoom, W, H } from "./room.js";
import { drawHud } from "./hud.js";
import {
  newGame, say, clickRug, clickDesk, clickClock, clickPainting, clickBookshelf,
  clickLamp, pressKeypad, turnDial, confirmDial, clickKeyLock, hint,
} from "./puzzles.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let game = newGame();

// Deterministic screenshot scenes (?shot=1..4): real renders of this same
// code at four moments of the escape, for the entry's screenshots.
const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  game.startedAt = performance.now() - 64000;
  if (shot >= "2") {
    game.rugLifted = true; game.drawerOpen = true; game.paintingMoved = true;
    game.inventory = ["brass-key", "note"]; game.selected = "brass-key";
    game.locks.keypad = true; game.dialProgress = 2;
    say(game, "Keypad open. The dial wants moon, star, sun, wave — two down.");
  }
  if (shot >= "3") {
    game.locks.dial = true; game.dialProgress = 4;
    say(game, "Two locks open. Only the brass keyhole remains.");
  }
  if (shot >= "4") {
    game.locks.key = true; game.inventory = ["note"]; game.selected = null;
    game.escapedAt = performance.now() - 2000;
    say(game, "All three locks open. The vault door swings wide — you are out.");
  }
}

const inRect = (x, y, rx, ry, rw, rh) => x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

function handleClick(x, y) {
  if (game.escapedAt) {
    if (inRect(x, y, 540, 448, 200, 54)) game = newGame();
    return;
  }
  for (let i = 0; i < game.inventory.length; i++) {
    if (inRect(x, y, 168 + i * 92, 664, 80, 48)) {
      const item = game.inventory[i];
      if (item === "note") { say(game, "The note reads: \"the clock never lies.\""); return; }
      game.selected = game.selected === item ? null : item;
      return;
    }
  }
  if (inRect(x, y, 1136, 664, 120, 48)) { say(game, hint(game)); return; }
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  for (let i = 0; i < keys.length; i++) {
    const kx = 920 + 22 + 10 + (i % 3) * 27, ky = 84 + 96 + 50 + Math.floor(i / 3) * 24;
    if (inRect(x, y, kx, ky, 22, 19)) {
      pressKeypad(game, keys[i] === "⌫" ? "C" : keys[i]);
      return;
    }
  }
  if (inCircle(x, y, 1116, 224, 16)) { confirmDial(game); return; }
  if (inCircle(x, y, 1116, 224, 52)) { turnDial(game, x < 1116 ? -1 : 1); return; }
  if (inRect(x, y, 996, 362, 104, 104)) { clickKeyLock(game); return; }
  if (inCircle(x, y, 180, 190, 106)) { clickClock(game); return; }
  if (inRect(x, y, 390, 86, 322, 196)) { clickPainting(game); return; }
  if (inRect(x, y, 84, 412, 316, 156)) { clickBookshelf(game); return; }
  if (inRect(x, y, 448, 418, 300, 142)) { clickDesk(game); return; }
  if (inRect(x, y, 380, 566, 420, 42)) { clickRug(game); return; }
  if (inRect(x, y, 748, 226, 128, 90)) { clickLamp(game); return; }
  if (inRect(x, y, 920, 84, 272, 476)) {
    say(game, "Three locks: a keypad, a symbol dial, and a brass keyhole. All three must open.");
    return;
  }
  say(game, "Nothing there but wallpaper and dust.");
}

canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  handleClick((e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height));
});

addEventListener("keydown", (e) => {
  if (/^[0-9]$/.test(e.key)) pressKeypad(game, e.key);
  if (e.key === "ArrowLeft") turnDial(game, -1);
  if (e.key === "ArrowRight") turnDial(game, 1);
  if (e.key === "Enter") confirmDial(game);
  if (e.key.toLowerCase() === "h") say(game, hint(game));
});

function frame() {
  ctx.save();
  const shakeAge = performance.now() - game.shakeAt;
  if (game.shakeAt && shakeAge < 320) {
    ctx.translate(Math.sin(shakeAge / 22) * 5 * (1 - shakeAge / 320), 0);
  }
  drawRoom(ctx, game);
  ctx.restore();
  drawHud(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
