// state.js — the whole puzzle brain of The Clockmaker's Last Hour.
// Pure logic, no DOM and no canvas: every click in the room lands here as an
// interact() call, so the chain of locks can be unit-tested headlessly.
//
// The chain, in the order the room teaches it:
//   rug -> brass key -> desk drawer -> screwdriver + torn note
//   screwdriver -> painting screws -> chalk hour + fuse
//   clock set to the chalk hour -> chime -> pendulum cupboard -> iron key
//   fuse -> dead keypad wakes -> code read off the leaning book spines
//   rotary dial -> hour, then minute, of that same chalk hour
//   iron key -> keyhole -> all three locks open -> the door

export const KEYPAD_CODE = '7294';        // gilt numerals on the four leaning books
export const CHALK_HOUR = 11;             // chalked behind the painting
export const CHALK_MINUTE = 47;
export const DIAL_SEQUENCE = [CHALK_HOUR, CHALK_MINUTE];
export const HINT_STALL_SECONDS = 45;     // a hint is offered only once the room stalls

export const ITEMS = {
  brassKey:    { name: 'Brass key',   blurb: 'Warm from under the rug. Small, desk-sized.' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat head, worn grip. For screws that hide things.' },
  tornNote:    { name: 'Torn note',   blurb: 'The clockmaker\u2019s hand. Click it in the tray to read.' },
  fuse:        { name: 'Glass fuse',  blurb: 'Intact filament. Something dead wants this.' },
  ironKey:     { name: 'Iron key',    blurb: 'Heavy, cold, door-sized. The last lock\u2019s answer.' },
};

export function createState() {
  return {
    // room facts
    rugLifted: false, drawerOpen: false, paintingLoose: false,
    clockChimed: false, cupboardOpen: false,
    keypadPowered: false, keypadOpen: false,
    dialStep: 0, dialOpen: false, keyholeOpen: false,
    doorOpen: false, won: false, doorSwing: 0,
    // belongings
    inventory: [], selected: null,
    // panels & dials
    panel: null,               // null | 'keypad' | 'dial' | 'clock' | 'note' | 'books' | 'painting'
    keypadEntry: '', keypadShake: 0,
    dialValue: 0,
    clockHour: 6, clockMinute: 30,
    // bookkeeping
    moves: 0, hintsUsed: 0, hintLevel: 0,
    elapsed: 0, lastProgressAt: 0,
    message: 'Rain on the glass. Three locks on the door, and the clock is wrong.',
    messageAt: 0,
  };
}

export const has = (s, item) => s.inventory.includes(item);
export const locksOpen = (s) =>
  (s.keypadOpen ? 1 : 0) + (s.dialOpen ? 1 : 0) + (s.keyholeOpen ? 1 : 0);

function give(s, item) {
  if (!has(s, item)) s.inventory.push(item);
}
function say(s, text, sound = 'click') {
  s.message = text;
  s.messageAt = s.elapsed;
  return { sound, message: text };
}
function progress(s, text, sound = 'unlock') {
  s.lastProgressAt = s.elapsed;
  s.hintLevel = 0;
  return say(s, text, sound);
}

// How far along the chain the player is; drives the escalating hints.
export function progressStage(s) {
  if (s.won) return 9;
  if (locksOpen(s) === 3) return 8;
  if (s.keypadOpen || s.dialOpen || s.keyholeOpen) return 7;
  if (s.cupboardOpen) return 6;
  if (s.paintingLoose) return 5;
  if (s.drawerOpen) return 4;
  if (has(s, 'brassKey')) return 3;
  if (s.rugLifted) return 2;
  return 1;
}

const HINTS = {
  1: ['Something in this room is not lying flat.',
      'The rug\u2019s near corner curls like it is hiding a secret.',
      'Click the curled corner of the rug.'],
  2: ['A key wants a lock its own size.',
      'Brass, small, desk-sized\u2026 the desk drawer has a keyhole.',
      'Select the brass key, then click the desk drawer.'],
  3: ['A key wants a lock its own size.',
      'Brass, small, desk-sized\u2026 the desk drawer has a keyhole.',
      'Select the brass key, then click the desk drawer.'],
  4: ['Read the torn note. Then look for screws.',
      'The note says the hour is hidden where eyes rest. The painting hangs crooked.',
      'Select the screwdriver, then click the painting.'],
  5: ['Chalk behind the painting named an hour. The clock is listening.',
      'Set the grandfather clock to 11:47 and let it chime.',
      'Click the clock face; use + and \u2212 to reach 11:47.'],
  6: ['You hold a fuse and an iron key. The door holds three locks.',
      'The keypad is dead without power; the dial wants the chalk hour twice over.',
      'Fuse into the keypad, code off the book spines, dial to 11 then 47, iron key last.'],
  7: ['Count the locks still shut, and match each to what you know.',
      'Keypad: fuse, then the gilt numerals. Dial: 11, then 47. Keyhole: iron.',
      'Finish the remaining locks, then click the door handle.'],
  8: ['Nothing holds the door now but habit.',
      'Three locks open. One handle.',
      'Click the door.'],
  9: ['You are already out.'],
};

// A hint only once the room has stalled: before that, the room stays quiet.
export function requestHint(s) {
  const stalledFor = s.elapsed - s.lastProgressAt;
  if (!s.won && stalledFor < HINT_STALL_SECONDS) {
    return say(s, `The room is still speaking. A hint will come if you stall (${Math.ceil(HINT_STALL_SECONDS - stalledFor)}s).`, 'soft');
  }
  const ladder = HINTS[progressStage(s)] ?? HINTS[1];
  const text = ladder[Math.min(s.hintLevel, ladder.length - 1)];
  s.hintLevel += 1;
  s.hintsUsed += 1;
  return say(s, `Hint: ${text}`, 'hint');
}

export function selectItem(s, item) {
  if (item === 'tornNote') {
    s.panel = 'note';
    return say(s, 'You unfold the torn note.', 'paper');
  }
  s.selected = s.selected === item ? null : item;
  return say(s, s.selected ? `${ITEMS[item].name} in hand. ${ITEMS[item].blurb}` : 'Hands empty again.', 'soft');
}

// One click on one thing in the room. Returns { sound, message } for the shell.
export function interact(s, hotspot) {
  if (s.won) return say(s, 'Rain, lamplight, and the street beyond. You are out.', 'soft');
  s.moves += 1;
  switch (hotspot) {
    case 'rug':
      if (!s.rugLifted) {
        s.rugLifted = true;
        give(s, 'brassKey');
        return progress(s, 'Under the rug\u2019s curled corner: a brass key, still warm.', 'pickup');
      }
      return say(s, 'Only dust and a key-shaped clean patch under the rug.');
    case 'desk':
      if (s.drawerOpen) return say(s, 'The drawer gapes: pencil stubs, a stopped pocket watch, nothing more.');
      if (s.selected === 'brassKey' || has(s, 'brassKey')) {
        s.drawerOpen = true;
        s.selected = null;
        give(s, 'screwdriver');
        give(s, 'tornNote');
        return progress(s, 'The brass key turns. Inside: a screwdriver and a torn note.', 'drawer');
      }
      return say(s, 'The desk drawer is locked. A small brass keyhole winks at you.', 'locked');
    case 'painting':
      if (s.paintingLoose) { s.panel = 'painting'; return say(s, 'Behind the canvas, chalk and tape.', 'paper'); }
      if (has(s, 'screwdriver')) {
        s.paintingLoose = true;
        s.selected = null;
        give(s, 'fuse');
        s.panel = 'painting';
        return progress(s, 'Four screws sigh out. Behind the painting: chalk writing, and a fuse taped to the wall.', 'screw');
      }
      return say(s, 'A crooked seascape, screwed to the wall at four corners. Someone meant it to stay.', 'locked');
    case 'books':
      s.panel = 'books';
      return say(s, 'Four books lean where the others stand straight. Their spines carry gilt numerals.', 'paper');
    case 'clock':
      s.panel = 'clock';
      return say(s, s.clockChimed
        ? 'The clock keeps 11:47 now, patient as a held breath.'
        : 'The grandfather clock shows the wrong hour, and its pendulum barely swings.');
    case 'cupboard':
      if (!s.cupboardOpen) return say(s, 'The clock\u2019s pendulum cupboard is shut fast. No handle, no keyhole \u2014 only the chime moves it.', 'locked');
      return say(s, 'The cupboard stands open, empty but for a smell of cedar and oil.');
    case 'keypad':
      s.panel = 'keypad';
      return say(s, s.keypadOpen ? 'The keypad lock hangs open, its lamp green.'
        : s.keypadPowered ? 'The keypad hums, waiting for four digits.'
        : 'A four-digit keypad, dark and dead. No power reaches it.');
    case 'dial':
      s.panel = 'dial';
      return say(s, s.dialOpen ? 'The rotary dial rests, its bolt withdrawn.'
        : 'A rotary dial, 0 to 59, like the minute ring of a clock. It wants two numbers, in order.');
    case 'keyhole':
      if (s.keyholeOpen) return say(s, 'The iron key sits turned in the keyhole. That lock is done.');
      if (has(s, 'ironKey')) {
        s.keyholeOpen = true;
        s.selected = null;
        return progress(s, 'The iron key grinds, then gives. One lock down.', 'unlock');
      }
      return say(s, 'A heavy iron keyhole. The brass key is far too small for it.', 'locked');
    case 'door':
      if (locksOpen(s) === 3) {
        s.doorOpen = true;
        s.won = true;
        return progress(s, 'The last bolt sighs back. Cold, clean rain-air \u2014 you are out.', 'door');
      }
      return say(s, `The door holds. ${3 - locksOpen(s)} of its three locks still shut: keypad, dial, keyhole.`, 'locked');
    case 'window':
      return say(s, 'Rain threads the glass. The street below is empty, the hour late.');
    case 'lamp':
      return say(s, 'The lamp burns amber and steady. Its light makes the teal walls look deeper.');
    case 'plant':
      return say(s, 'A fern, thriving on neglect. Nothing hidden in its soil but roots.');
    case 'safe':
      return say(s, 'A squat floor safe, long empty, its door ajar. The clockmaker kept his secrets in time, not steel.');
    default:
      return say(s, 'Nothing answers your touch there.', 'soft');
  }
}

// --- keypad ---------------------------------------------------------------
export function keypadPress(s, key) {
  s.moves += 1;
  if (s.keypadOpen) return say(s, 'Already open. The lamp stays green.', 'soft');
  if (!s.keypadPowered) {
    if (has(s, 'fuse')) {
      s.keypadPowered = true;
      s.inventory = s.inventory.filter((i) => i !== 'fuse');
      s.selected = null;
      return progress(s, 'You seat the glass fuse. The keypad wakes with a soft amber hum.', 'power');
    }
    return say(s, 'Dead keys. It needs power before it needs a code.', 'error');
  }
  if (key === 'C') { s.keypadEntry = ''; return say(s, 'Entry cleared.', 'keypad'); }
  if (!/^[0-9]$/.test(key)) return say(s, 'Four digits, no more.', 'soft');
  s.keypadEntry = (s.keypadEntry + key).slice(0, 4);
  if (s.keypadEntry.length < 4) return say(s, `Keypad: ${s.keypadEntry.padEnd(4, '\u00b7')}`, 'keypad');
  if (s.keypadEntry === KEYPAD_CODE) {
    s.keypadOpen = true;
    return progress(s, 'Four gilt numerals, in spine order. The keypad lock snaps open.', 'unlock');
  }
  s.keypadEntry = '';
  s.keypadShake = 1;
  return say(s, 'A flat buzz. Wrong code \u2014 the books know better.', 'error');
}

// --- rotary dial ------------------------------------------------------------
export function dialTurn(s, delta) {
  s.dialValue = ((s.dialValue + delta) % 60 + 60) % 60;
  return { sound: 'tick', message: s.message };
}
export function dialSet(s) {
  s.moves += 1;
  if (s.dialOpen) return say(s, 'The dial bolt is already withdrawn.', 'soft');
  if (s.dialValue === DIAL_SEQUENCE[s.dialStep]) {
    s.dialStep += 1;
    if (s.dialStep >= DIAL_SEQUENCE.length) {
      s.dialOpen = true;
      return progress(s, 'Hour, then minute \u2014 the dial accepts the chalk time and its bolt slides home.', 'unlock');
    }
    return progress(s, 'A deep clunk inside the door. One number accepted; the dial wants the next.', 'clunk');
  }
  s.dialStep = 0;
  return say(s, 'The dial spins back to nothing. Two numbers, in the order time speaks them.', 'error');
}

// --- grandfather clock --------------------------------------------------------
export function clockAdjust(s, field, delta) {
  s.moves += 1;
  if (field === 'hour') s.clockHour = ((s.clockHour - 1 + delta) % 12 + 12) % 12 + 1;
  else s.clockMinute = ((s.clockMinute + delta) % 60 + 60) % 60;
  if (!s.clockChimed && s.clockHour === CHALK_HOUR && s.clockMinute === CHALK_MINUTE) {
    s.clockChimed = true;
    s.cupboardOpen = true;
    give(s, 'ironKey');
    return progress(s, 'Eleven forty-seven. The clock chimes once, deep as a bell under water \u2014 and its cupboard springs open: an iron key.', 'chime');
  }
  return { sound: 'tick', message: s.message };
}

export const clockFace = (s) =>
  `${s.clockHour}:${String(s.clockMinute).padStart(2, '0')}`;
