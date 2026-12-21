// The Clockmaker's Vault — puzzle chain state.
// Chain: rug hides a small key -> desk drawer holds the brass key and a note
// ("the clock never lies") -> the wall clock reads 7:25, so the keypad code
// is 0725 -> the painting hides moon, star, sun, wave, the order the dial
// must visit -> the brass key turns the third lock -> the door opens.

export const KEYPAD_CODE = "0725";
export const DIAL_ORDER = ["moon", "star", "sun", "wave"];
export const DIAL_SYMBOLS = ["sun", "moon", "wave", "star", "key", "eye", "bell", "leaf"];

export function newGame() {
  return {
    startedAt: performance.now(),
    escapedAt: null,
    inventory: [],
    selected: null,
    rugLifted: false,
    drawerOpen: false,
    paintingMoved: false,
    lampOn: true,
    locks: { keypad: false, dial: false, key: false },
    keypadEntry: "",
    dialIndex: 0,
    dialProgress: 0,
    message: "Locked in the clockmaker's vault. Three locks on the door. Look around.",
    lastProgressAt: performance.now(),
    hintsUsed: 0,
    shakeAt: 0,
  };
}

export function say(game, text) {
  game.message = text;
}

function progress(game) {
  game.lastProgressAt = performance.now();
}

export function locksOpen(game) {
  return [game.locks.keypad, game.locks.dial, game.locks.key].filter(Boolean).length;
}

export function clickRug(game) {
  if (!game.rugLifted) {
    game.rugLifted = true;
    game.inventory.push("small-key");
    say(game, "Under the rug: a small iron key. Someone hid it in plain sight.");
    progress(game);
  } else {
    say(game, "Just dust and floorboards now.");
  }
}

export function clickDesk(game) {
  if (game.drawerOpen) {
    say(game, "The drawer is empty. You took everything.");
    return;
  }
  if (game.selected === "small-key") {
    game.drawerOpen = true;
    game.inventory = game.inventory.filter((i) => i !== "small-key");
    game.selected = null;
    game.inventory.push("brass-key", "note");
    say(game, "The small key turns. Inside: a brass key, and a note — \"the clock never lies.\"");
    progress(game);
  } else if (game.inventory.includes("small-key")) {
    say(game, "The desk drawer is locked. Select the small key, then try again.");
  } else {
    say(game, "A heavy desk. Its drawer is locked tight.");
  }
}

export function clickClock(game) {
  say(game, "The wall clock stopped at 7:25. Its hands have not moved in years — or have they?");
}

export function clickPainting(game) {
  if (!game.paintingMoved) {
    game.paintingMoved = true;
    say(game, "Behind the painting, scratched into the plaster: moon, star, sun, wave.");
    progress(game);
  } else {
    say(game, "Moon, star, sun, wave. The order matters, surely.");
  }
}

export function clickBookshelf(game) {
  say(game, "Ledgers of every clock the maker ever sold. One spine is worn smooth: 7:25, circled twice.");
}

export function clickLamp(game) {
  game.lampOn = !game.lampOn;
  say(game, game.lampOn
    ? "The lamp flares back to life."
    : "In the dark, faint writing glows on the wall: \"three locks, three answers.\"");
}

export function pressKeypad(game, digit) {
  if (game.locks.keypad) return;
  if (digit === "C") { game.keypadEntry = ""; return; }
  if (game.keypadEntry.length >= 4) return;
  game.keypadEntry += digit;
  if (game.keypadEntry.length === 4) {
    if (game.keypadEntry === KEYPAD_CODE) {
      game.locks.keypad = true;
      say(game, "Click. The keypad lock releases — the clock never lied.");
      progress(game);
      checkEscape(game);
    } else {
      game.shakeAt = performance.now();
      say(game, "A harsh buzz. Wrong code. The room keeps its secret.");
      game.keypadEntry = "";
    }
  }
}

export function turnDial(game, dir) {
  if (game.locks.dial) return;
  const n = DIAL_SYMBOLS.length;
  game.dialIndex = (game.dialIndex + dir + n) % n;
}

export function confirmDial(game) {
  if (game.locks.dial) return;
  const symbol = DIAL_SYMBOLS[game.dialIndex];
  if (symbol === DIAL_ORDER[game.dialProgress]) {
    game.dialProgress += 1;
    if (game.dialProgress === DIAL_ORDER.length) {
      game.locks.dial = true;
      say(game, "The dial settles with a deep thunk. Second lock open.");
      progress(game);
      checkEscape(game);
    } else {
      say(game, `The ${symbol} clicks into place. ${game.dialProgress} of 4.`);
      progress(game);
    }
  } else {
    game.dialProgress = 0;
    game.shakeAt = performance.now();
    say(game, "The dial spins back to the start. Wrong symbol.");
  }
}

export function clickKeyLock(game) {
  if (game.locks.key) { say(game, "The brass key already turned this lock."); return; }
  if (game.selected === "brass-key") {
    game.locks.key = true;
    game.inventory = game.inventory.filter((i) => i !== "brass-key");
    game.selected = null;
    say(game, "The brass key turns like it was made for this door. Third lock open.");
    progress(game);
    checkEscape(game);
  } else if (game.inventory.includes("brass-key")) {
    say(game, "A brass keyhole. Select the brass key from your inventory first.");
  } else {
    say(game, "A brass keyhole, waiting for its key.");
  }
}

export function checkEscape(game) {
  if (locksOpen(game) === 3 && !game.escapedAt) {
    game.escapedAt = performance.now();
    say(game, "All three locks open. The vault door swings wide — you are out.");
  }
}

export function hint(game) {
  game.hintsUsed += 1;
  game.lastProgressAt = performance.now();
  if (!game.rugLifted) return "Hint: not everything in this room is where it belongs. Check the floor.";
  if (!game.drawerOpen) return "Hint: the small key fits something wooden.";
  if (!game.locks.keypad) return "Hint: the note said the clock never lies. Read its hands as four digits.";
  if (!game.paintingMoved) return "Hint: art hides things. Move the painting.";
  if (!game.locks.dial) return "Hint: turn the dial to each scratched symbol in order, pressing the centre to confirm.";
  if (!game.locks.key) return "Hint: select the brass key, then click the keyhole.";
  return "Hint: you are already free.";
}
