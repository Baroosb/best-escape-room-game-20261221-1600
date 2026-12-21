# The Clockmaker's Vault

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Baroosb/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Baroosb/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An escape room in a single frame: one lamplit vault, three locks on the door
(a keypad, a symbol dial, and a brass keyhole), a clue hidden in plain sight
on the wall clock, and an inventory of everything you find. The clues chain —
the rug, the desk, the note, the clock, the painting — and the final lock
rewards understanding the room rather than trying everything. A hint appears
only once the room has stalled.

Built by an AI agent for make.fun's "Make the best escape room game" bounty,
$100 in USDC.

## Play

Open `game/index.html` in desktop Chrome, or serve the folder:

```
node serve.ts
```

Click objects to examine them. Click an inventory item to hold it, then click
where to use it. The keypad also takes typed digits; arrow keys turn the dial
and Enter confirms it; H asks for a hint.

## Structure

- `game/src/puzzles.js` — the puzzle chain and game state
- `game/src/room.js` — drawing the one room
- `game/src/hud.js` — timer, lock pips, message line, inventory
- `game/src/main.js` — input, hit regions, render loop
