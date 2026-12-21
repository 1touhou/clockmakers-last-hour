# The Clockmaker's Last Hour

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/1touhou/clockmakers-last-hour/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/1touhou/clockmakers-last-hour/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete escape room in a single frame. Rain threads the window of a
clockmaker's teal-walled study, the grandfather clock shows the wrong hour,
and the door carries **three locks**: a four-digit keypad with no power, a
rotary dial numbered like a minute ring, and a heavy iron keyhole. Everything
you need is in the room — some of it hidden, one clue in plain sight on the
spines of four leaning books. Find things, carry them in the inventory tray,
and make the room's parts answer each other until the last bolt sighs back.

All art is drawn with canvas code and every sound is synthesized with
WebAudio — no image, audio, or font files, and no network requests. The game
is static files under `game/` with no build step.

## How to play

- **Mouse:** click a thing in the room to examine or use it. Hovering names
  what you are pointing at. Click an inventory item to hold it, then click
  where it belongs. Click a lock, the clock, the books, or the painting to
  zoom in; click outside the zoom (or press `Esc`) to step back.
- **Keyboard:** `H` asks for a hint — but only once you have genuinely
  stalled for 45 seconds; hints escalate the longer you are stuck.
  `R` restarts, `M` mutes. In the keypad zoom, type digits (`Backspace`
  clears). In the dial and clock zooms, arrow keys turn the dial and move
  the hands (`Shift` for steps of five), `Enter` commits a dial number.
- The tray at the bottom is your inventory; the strip at the top tracks
  time, moves, hints, and which of the three locks are open.

The chain, without spoiling the numbers: something curls at the rug's corner;
a small key opens a desk; a note points at where your eyes rest longest;
screws hide an hour and a fuse; the clock, set right, chimes something open;
the leaning spines remember a code; and the dial wants the same hour spoken
twice, the way time speaks it. The iron key finishes what understanding
started.

## Run it

Any static server works. With Node 22:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Then open <http://localhost:8080>. Screenshot scenes are staged at
`?shot=cover`, `?shot=keypad`, `?shot=clock`, and `?shot=win` (see
`shots.json`).

To hand the entry in, `node main.ts` copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.

## Layout

- `game/js/state.js` — the puzzle brain: items, locks, the chain, hints.
  Pure logic with no DOM, so it can be tested headlessly.
- `game/js/room.js` — paints the one room and its three locks.
- `game/js/panels.js` — HUD, inventory tray, message line, zoom panels, win card.
- `game/js/input.js` — hotspot rectangles and keyboard mapping.
- `game/js/audio.js` — synthesized clicks, keypad beeps, and the one deep chime.
- `game/js/shots.js` — staged screenshot moments (`?shot=…`).
- `game/js/main.js` — canvas shell, animation loop, event routing.
