// The Tidewatch Cabin — puzzle chain state.
//
// Three locks on the cabin door, three interlocking paths through one room:
//   1 · KEYPAD      The tide gauge on the wall reads 1-5-3-8 top to bottom,
//                   in paint a foot tall. The note in the bottle says the
//                   tide reads backwards, so the code is 8351.
//   2 · SIGNAL DIAL Four signal flags hang across the window in plain sight:
//                   shell, wave, gull, anchor. Turn the dial to each symbol
//                   in that order and press SET.
//   3 · IRON KEY    The toolbox holds a screwdriver; the sea chest's lid is
//                   screwed shut; inside the chest is the iron key.
// The bottle itself is chained to the room too: the crank in the oilskin
// coat pocket works the winch, and the winch hauls the bottle up through
// the floor hatch. Nothing is guessable by brute force alone — every lock
// needs something found elsewhere in the cabin.

export const KEYPAD_CODE = "8351"; // gauge 1-5-3-8, read backwards
export const GAUGE_NUMBERS = ["1", "5", "3", "8"]; // top to bottom, painted huge
export const DIAL_ORDER = ["shell", "wave", "gull", "anchor"]; // the flags, left to right
export const DIAL_SYMBOLS = ["sun", "shell", "wave", "moon", "gull", "star", "anchor", "key"];

export const ITEM_NAMES = {
  "crank": "Crank handle",
  "screwdriver": "Screwdriver",
  "iron-key": "Iron key",
  "note": "Bottle note",
};

export function newGame(now = performance.now()) {
  return {
    startedAt: now,
    escapedAt: null,
    inventory: [],
    selected: null,
    coatSearched: false,
    toolboxOpen: false,
    chestOpen: false,
    bucketUp: false,
    bucketAnimAt: 0,
    locks: { keypad: false, dial: false, key: false },
    keypadEntry: "",
    dialIndex: 0,
    dialProgress: 0,
    message: "Locked in the tidewatch cabin. Three locks on the door — and the tide is coming in.",
    lastProgressAt: now,
    hintsUsed: 0,
    stallHintShown: false,
    shakeAt: 0,
    flashAt: 0,
    flashKind: null, // "good" | "bad" — brief lock-panel flash
  };
}

export function say(game, text) {
  game.message = text;
}

function progress(game) {
  game.lastProgressAt = performance.now();
  game.stallHintShown = false;
}

export function locksOpen(game) {
  return [game.locks.keypad, game.locks.dial, game.locks.key].filter(Boolean).length;
}

function flash(game, kind) {
  game.flashAt = performance.now();
  game.flashKind = kind;
}

export function clickCoat(game) {
  if (!game.coatSearched) {
    game.coatSearched = true;
    game.inventory.push("crank");
    say(game, "In the oilskin's pocket: a heavy crank handle, still greasy.");
    progress(game);
  } else {
    say(game, "The coat pockets hold only lint and a fish hook. Careful.");
  }
}

export function clickToolbox(game) {
  if (!game.toolboxOpen) {
    game.toolboxOpen = true;
    game.inventory.push("screwdriver");
    say(game, "The toolbox clicks open: a screwdriver, a wrench, three bent nails. You take the screwdriver.");
    progress(game);
  } else {
    say(game, "Nothing left in the toolbox but bent nails.");
  }
}

export function clickChest(game) {
  if (game.chestOpen) {
    say(game, "The sea chest is empty now, smelling of tar and old rope.");
    return;
  }
  if (game.selected === "screwdriver") {
    game.chestOpen = true;
    game.inventory.push("iron-key");
    say(game, "Four screws out, lid up. Inside, on a folded chart: a heavy iron key.");
    progress(game);
  } else if (game.inventory.includes("screwdriver")) {
    say(game, "The chest lid is screwed shut. Select the screwdriver, then click the chest.");
  } else {
    say(game, "A sea chest, its lid screwed down tight. You need a tool for those screws.");
  }
}

export function clickWinch(game) {
  if (game.bucketUp) {
    say(game, "The winch bucket hangs empty over the hatch. The sea slaps below.");
    return;
  }
  if (game.selected === "crank") {
    game.bucketUp = true;
    game.bucketAnimAt = performance.now();
    game.inventory = game.inventory.filter((i) => i !== "crank");
    game.selected = null;
    game.inventory.push("note");
    say(game, "The crank bites, the winch groans — up comes a bucket with a corked bottle. The note inside: \"the tide reads backwards.\"");
    progress(game);
  } else if (game.inventory.includes("crank")) {
    say(game, "The winch has a square socket. Select the crank handle, then click the winch.");
  } else {
    say(game, "A winch over the floor hatch. Its square socket wants a crank handle.");
  }
}

export function clickGauge(game) {
  say(game, "The tide gauge, painted a foot tall: 1, 5, 3, 8 from the top mark down. Someone underlined every number.");
}

export function clickFlags(game) {
  say(game, "Signal flags strung across the window: shell, wave, gull, anchor. They hang in that order every morning.");
}

export function clickLogbook(game) {
  const open = locksOpen(game);
  if (open === 0) say(game, "The keeper's log, last line: \"Three locks, three answers — all of them already in this room.\"");
  else if (open === 1) say(game, "The log again: \"One lock is a promise. Two is a pattern. Three is the door.\"");
  else if (open === 2) say(game, "The log's last page is blank except: \"Nearly out. Mind the step.\"");
  else say(game, "The log can wait. The door is open.");
}

export function clickStove(game) {
  say(game, "The stove is cold, the kettle empty. Escape first, tea after.");
}

export function readNote(game) {
  say(game, "The bottle note, in pencil: \"the tide reads backwards.\" Nothing else. It is enough.");
}

export function pressKeypad(game, digit) {
  if (game.locks.keypad || game.escapedAt) return;
  if (digit === "C") { game.keypadEntry = ""; return; }
  if (digit === "back") { game.keypadEntry = game.keypadEntry.slice(0, -1); return; }
  if (game.keypadEntry.length >= 4) return;
  game.keypadEntry += digit;
  if (game.keypadEntry.length === 4) {
    if (game.keypadEntry === KEYPAD_CODE) {
      game.locks.keypad = true;
      flash(game, "good");
      say(game, "Click — the keypad lock releases. The tide did read backwards.");
      progress(game);
      checkEscape(game);
    } else {
      game.shakeAt = performance.now();
      flash(game, "bad");
      say(game, "A harsh buzz. Wrong code. The gauge keeps its numbers to itself.");
      game.keypadEntry = "";
    }
  }
}

export function turnDial(game, dir) {
  if (game.locks.dial || game.escapedAt) return;
  const n = DIAL_SYMBOLS.length;
  game.dialIndex = (game.dialIndex + dir + n) % n;
}

export function confirmDial(game) {
  if (game.locks.dial || game.escapedAt) return;
  const symbol = DIAL_SYMBOLS[game.dialIndex];
  if (symbol === DIAL_ORDER[game.dialProgress]) {
    game.dialProgress += 1;
    if (game.dialProgress === DIAL_ORDER.length) {
      game.locks.dial = true;
      flash(game, "good");
      say(game, "The dial settles with a deep thunk. Second lock open — shell, wave, gull, anchor.");
      progress(game);
      checkEscape(game);
    } else {
      say(game, `The ${symbol} clicks into place. ${game.dialProgress} of 4 — like the flags.`);
      progress(game);
    }
  } else {
    game.dialProgress = 0;
    game.shakeAt = performance.now();
    flash(game, "bad");
    say(game, `The dial spins back to the start. The ${symbol} is not next.`);
  }
}

export function clickKeyLock(game) {
  if (game.locks.key) { say(game, "The iron key already turned this lock."); return; }
  if (game.selected === "iron-key") {
    game.locks.key = true;
    game.inventory = game.inventory.filter((i) => i !== "iron-key");
    game.selected = null;
    flash(game, "good");
    say(game, "The iron key turns like it was cut for this door. Third lock open.");
    progress(game);
    checkEscape(game);
  } else if (game.inventory.includes("iron-key")) {
    say(game, "A heavy iron keyhole. Select the iron key from your inventory, then click here.");
  } else {
    say(game, "A heavy iron keyhole, waiting for its key. Something in this cabin hides it.");
  }
}

export function checkEscape(game) {
  if (locksOpen(game) === 3 && !game.escapedAt) {
    game.escapedAt = performance.now();
    say(game, "All three locks open. The cabin door swings wide onto the morning sea — you are out.");
  }
}

export function nextHint(game) {
  if (!game.coatSearched) return "Hint: the keeper's oilskin coat hangs by the gauge. Check its pockets.";
  if (!game.bucketUp) return "Hint: the crank fits the winch over the floor hatch. Select it, then click the winch.";
  if (!game.locks.keypad) return "Hint: the bottle note says the tide reads backwards. Read the gauge's big numbers bottom-up on the keypad.";
  if (!game.toolboxOpen) return "Hint: the red toolbox under the window has not been opened yet.";
  if (!game.chestOpen) return "Hint: the sea chest lid is screwed shut. Select the screwdriver, then click the chest.";
  if (!game.locks.dial) return "Hint: the signal flags hang shell, wave, gull, anchor. Turn the dial to each in order, pressing SET to confirm.";
  if (!game.locks.key) return "Hint: select the iron key, then click the big keyhole on the door.";
  return "Hint: you are already free.";
}

export function hint(game) {
  game.hintsUsed += 1;
  game.lastProgressAt = performance.now();
  game.stallHintShown = false;
  return nextHint(game);
}
