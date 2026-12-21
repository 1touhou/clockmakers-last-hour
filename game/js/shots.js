// shots.js — stages real game states for the four screenshots, reached with
// ?shot=cover|keypad|clock|win. Each scene is the game itself mid-play:
// same state object, same renderer, just a saved moment in the chain.
//   cover  — mid-game room: rug lifted, drawer and painting open, four
//            found items in the tray, three locks and the gilt clue visible
//   keypad — the powered keypad zoom, two digits of the spine code entered
//   clock  — the grandfather clock zoom, hands closing on the chalk hour
//   win    — door swung open, all three locks green, the escape card

function midGame(s) {
  s.rugLifted = true;
  s.drawerOpen = true;
  s.paintingLoose = true;
  s.inventory = ['brassKey', 'screwdriver', 'tornNote', 'fuse'];
}

export function stageShot(s, name) {
  if (name === 'cover') {
    midGame(s);
    s.elapsed = 187; s.moves = 14; s.hintsUsed = 0;
    s.selected = 'fuse';
    s.message = 'Chalk behind the painting: 11:47 — and a fuse.';
    return { t: 2.35, hoverId: 'keypad', mouse: { x: 1090, y: 250 } };
  }
  if (name === 'keypad') {
    midGame(s);
    s.keypadPowered = true;
    s.inventory = s.inventory.filter((i) => i !== 'fuse');
    s.inventory.push('ironKey');
    s.clockHour = 11; s.clockMinute = 47;
    s.clockChimed = true; s.cupboardOpen = true;
    s.panel = 'keypad';
    s.keypadEntry = '72';
    s.elapsed = 342; s.moves = 31; s.hintsUsed = 1;
    s.message = 'Keypad: 7 2 · · — the leaning spines remember the rest.';
    return { t: 2.35, hoverId: null, mouse: null };
  }
  if (name === 'clock') {
    midGame(s);
    s.clockHour = 11; s.clockMinute = 42;
    s.panel = 'clock';
    s.elapsed = 264; s.moves = 23; s.hintsUsed = 0;
    s.message = 'Eleven forty-two. Five minutes from the chalk hour — and the chime.';
    return { t: 2.35, hoverId: null, mouse: null };
  }
  if (name === 'win') {
    midGame(s);
    s.inventory = s.inventory.filter((i) => i !== 'fuse');
    s.inventory.push('ironKey');
    s.clockHour = 11; s.clockMinute = 47;
    s.clockChimed = true; s.cupboardOpen = true;
    s.keypadPowered = true; s.keypadOpen = true;
    s.dialStep = 2; s.dialValue = 47; s.dialOpen = true;
    s.keyholeOpen = true;
    s.doorOpen = true; s.won = true;
    s.elapsed = 486; s.moves = 47; s.hintsUsed = 1;
    s.message = 'The last bolt sighs back. Cold, clean rain-air — you are out.';
    return { t: 2.35, hoverId: null, mouse: null };
  }
  return null;
}
