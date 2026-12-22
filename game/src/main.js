// The Tidewatch Cabin — input, hit regions, render loop, shot scenes.
// Played with mouse and keyboard: click objects, hold an inventory item and
// click where to use it, type the keypad code, turn the dial with arrow
// keys and confirm with Enter, H for a hint, R to play again.

import {
  newGame, say, clickCoat, clickToolbox, clickChest, clickWinch, clickGauge,
  clickFlags, clickLogbook, clickStove, readNote, pressKeypad, turnDial,
  confirmDial, clickKeyLock, hint, nextHint, locksOpen,
} from "./puzzles.js";
import { drawRoom, REGIONS, KEYPAD_BUTTONS, W, H } from "./room.js";
import { drawHud, drawWinOverlay, HINT_BUTTON, AGAIN_BUTTON, inventorySlot, SLOT_COUNT } from "./hud.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

let game = newGame();
let hoverId = null;
let shotElapsedMs = null;

// ---- deterministic screenshot scenes (?shot=1..4) ----
// Shot 1 is the cover: a mid-game frame, so the inventory is already full,
// one lock is open, and both clues (flags, gauge) read at a glance.
function applyShot(n) {
  const now = performance.now();
  game = newGame(now);
  game.coatSearched = true;
  game.toolboxOpen = true;
  game.chestOpen = true;
  game.bucketUp = true;
  game.bucketAnimAt = now - 5000;
  game.inventory = ["screwdriver", "note", "iron-key"];
  game.locks.keypad = true;
  game.dialIndex = 1; // shell under the pointer
  if (n === 1) {
    game.selected = "iron-key";
    say(game, "Keypad open — the tide did read backwards. Two locks to go, and the iron key is in hand.");
    shotElapsedMs = 134_000;
  } else if (n === 2) {
    game.dialProgress = 2;
    game.dialIndex = 4; // gull next, like the flags
    say(game, "Shell… wave… The dial is following the signal flags. Gull is next.");
    shotElapsedMs = 182_000;
  } else if (n === 3) {
    game.locks.dial = true;
    game.dialProgress = 4;
    game.dialIndex = 6; // anchor, the last flag
    game.selected = "iron-key";
    say(game, "Two locks open. One heavy iron keyhole left — and the key is already in your hand.");
    shotElapsedMs = 227_000;
  } else if (n === 4) {
    game.locks.dial = true;
    game.locks.key = true;
    game.dialProgress = 4;
    game.dialIndex = 6;
    game.inventory = ["screwdriver", "note"];
    game.escapedAt = now;
    say(game, "All three locks open. The cabin door swings wide onto the morning sea — you are out.");
    shotElapsedMs = 252_000;
  }
  game.startedAt = now - shotElapsedMs;
  game.lastProgressAt = now;
}
if (shot && ["1", "2", "3", "4"].includes(shot)) applyShot(Number(shot));

// ---- tiny sound (created on first interaction; silent in shots) ----
let audio = null;
function beep(freq, dur = 0.09, type = "sine", gain = 0.05) {
  if (shot) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}
function feedback(before) {
  const opened = locksOpen(game) - before;
  if (game.escapedAt && opened > 0) { beep(660, 0.16); setTimeout(() => beep(880, 0.22), 130); }
  else if (opened > 0) beep(740, 0.14, "triangle", 0.07);
  else if (performance.now() - game.shakeAt < 60) beep(140, 0.16, "sawtooth", 0.04);
  else beep(440, 0.05, "sine", 0.025);
}

// ---- input ----
const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

const REGION_ACTIONS = {
  flags: clickFlags,
  gauge: clickGauge,
  coat: clickCoat,
  logbook: clickLogbook,
  stove: clickStove,
  winch: clickWinch,
  chest: clickChest,
  toolbox: clickToolbox,
  keyhole: clickKeyLock,
};

function handleClick(x, y) {
  const before = locksOpen(game);
  if (game.escapedAt) {
    if (inRect(x, y, AGAIN_BUTTON)) restart();
    return;
  }
  if (inRect(x, y, HINT_BUTTON)) { say(game, hint(game)); feedback(before); return; }
  for (let i = 0; i < SLOT_COUNT; i++) {
    if (inRect(x, y, inventorySlot(i))) {
      const item = game.inventory[i];
      if (!item) return;
      if (item === "note" && game.selected === "note") readNote(game);
      else game.selected = game.selected === item ? null : item;
      feedback(before);
      return;
    }
  }
  for (const b of KEYPAD_BUTTONS) {
    if (inRect(x, y, b)) { pressKeypad(game, b.digit); feedback(before); return; }
  }
  if (inRect(x, y, REGIONS.dialSet)) { confirmDial(game); feedback(before); return; }
  if (inRect(x, y, REGIONS.dialLeft)) { turnDial(game, -1); feedback(before); return; }
  if (inRect(x, y, REGIONS.dialRight)) { turnDial(game, 1); feedback(before); return; }
  for (const [id, action] of Object.entries(REGION_ACTIONS)) {
    if (inRect(x, y, REGIONS[id])) { action(game); feedback(before); return; }
  }
}

canvas.addEventListener("click", (event) => {
  const { x, y } = canvasPos(event);
  handleClick(x, y);
});

canvas.addEventListener("mousemove", (event) => {
  const { x, y } = canvasPos(event);
  hoverId = null;
  let pointer = false;
  if (game.escapedAt) {
    pointer = inRect(x, y, AGAIN_BUTTON);
  } else {
    if (inRect(x, y, HINT_BUTTON)) pointer = true;
    for (let i = 0; i < SLOT_COUNT; i++) {
      if (game.inventory[i] && inRect(x, y, inventorySlot(i))) pointer = true;
    }
    for (const b of KEYPAD_BUTTONS) if (inRect(x, y, b)) pointer = true;
    for (const id of ["dialSet", "dialLeft", "dialRight"]) {
      if (inRect(x, y, REGIONS[id])) pointer = true;
    }
    for (const id of Object.keys(REGION_ACTIONS)) {
      if (inRect(x, y, REGIONS[id])) { hoverId = id; pointer = true; }
    }
  }
  canvas.style.cursor = pointer ? "pointer" : "default";
});

function restart() {
  game = newGame();
  shotElapsedMs = null;
}

window.addEventListener("keydown", (event) => {
  const before = locksOpen(game);
  const key = event.key;
  if (game.escapedAt) {
    if (key === "r" || key === "R" || key === "Enter") restart();
    return;
  }
  if (/^[0-9]$/.test(key)) pressKeypad(game, key);
  else if (key === "Backspace") { pressKeypad(game, "back"); event.preventDefault(); }
  else if (key === "ArrowLeft") { turnDial(game, -1); event.preventDefault(); }
  else if (key === "ArrowRight") { turnDial(game, 1); event.preventDefault(); }
  else if (key === "Enter" || key === " ") { confirmDial(game); event.preventDefault(); }
  else if (key === "h" || key === "H") say(game, hint(game));
  else if (key === "Escape") game.selected = null;
  else if (key === "r" || key === "R") { restart(); return; }
  else return;
  feedback(before);
});

// ---- render loop ----
const STALL_MS = 45_000;
function frame(now) {
  const elapsed = shotElapsedMs ?? ((game.escapedAt ?? now) - game.startedAt);
  const t = shot ? 2.4 : now / 1000; // fixed phase keeps shots deterministic
  const stall = !shot && !game.escapedAt && now - game.lastProgressAt > STALL_MS;
  if (stall && !game.stallHintShown) {
    // the room helps once it has clearly stalled; pressing H counts, this does not
    game.stallHintShown = true;
    say(game, nextHint(game));
  }
  drawRoom(ctx, game, t, hoverId);
  drawHud(ctx, game, elapsed, stall);
  if (game.escapedAt) drawWinOverlay(ctx, game, elapsed);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// exposed for automated playtests (read-only state snapshot)
window.__tidewatch = () => ({
  locks: { ...game.locks },
  locksOpen: locksOpen(game),
  inventory: [...game.inventory],
  selected: game.selected,
  dialIndex: game.dialIndex,
  dialProgress: game.dialProgress,
  keypadEntry: game.keypadEntry,
  escaped: Boolean(game.escapedAt),
  message: game.message,
});
