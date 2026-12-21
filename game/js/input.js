// input.js — where things are in the room, and how keys map to actions.
// The room is drawn at a fixed logical 1280x720; main.js scales pointer
// coordinates into that space, so these rectangles are the single truth for
// both hover highlighting and click routing. Order matters: the first
// hotspot containing the point wins, so small locks sit above the door.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const HUD_H = 46;        // title / timer strip across the top
export const TRAY_Y = 632;      // inventory tray across the bottom

// The door's three locks, drawn on the door at the room's right edge.
export const DOOR = { x: 1032, y: 96, w: 196, h: 500 };

export const HOTSPOTS = [
  { id: 'keypad',   x: 1052, y: 196, w: 74,  h: 104, label: () => 'Keypad lock' },
  { id: 'dial',     x: 1140, y: 196, w: 74,  h: 104, label: () => 'Rotary dial lock' },
  { id: 'keyhole',  x: 1086, y: 356, w: 88,  h: 84,  label: () => 'Iron keyhole' },
  { id: 'door',     x: DOOR.x, y: DOOR.y, w: DOOR.w, h: DOOR.h, label: () => 'The door — three locks' },
  { id: 'clock',    x: 828, y: 108, w: 128, h: 218, label: (s) => `Grandfather clock (${s.clockHour}:${String(s.clockMinute).padStart(2, '0')})` },
  { id: 'cupboard', x: 828, y: 336, w: 128, h: 232, label: () => 'Pendulum cupboard' },
  { id: 'lamp',     x: 742, y: 300, w: 64,  h: 92,  label: () => 'Amber desk lamp' },
  { id: 'painting', x: 560, y: 104, w: 208, h: 246, label: (s) => s.paintingLoose ? 'Behind the painting' : 'Crooked seascape painting' },
  { id: 'books',    x: 316, y: 118, w: 196, h: 300, label: () => 'Bookshelf — four books lean' },
  { id: 'window',   x: 64,  y: 92,  w: 196, h: 262, label: () => 'Rain-streaked window' },
  { id: 'desk',     x: 528, y: 392, w: 268, h: 176, label: (s) => s.drawerOpen ? 'Open desk drawer' : 'Desk with a locked drawer' },
  { id: 'safe',     x: 356, y: 452, w: 118, h: 116, label: () => 'Empty floor safe' },
  { id: 'plant',    x: 52,  y: 420, w: 120, h: 148, label: () => 'Fern in a clay pot' },
  { id: 'rug',      x: 300, y: 540, w: 520, h: 84,  label: (s) => s.rugLifted ? 'Rug, corner lifted' : 'Rug — one corner curls' },
];

export const pointIn = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

export function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => pointIn(h, x, y)) ?? null;
}

// Inventory tray slots: five pockets, centred under the room.
export const SLOT_W = 148;
export const SLOT_H = 72;
export function slotRect(index, count) {
  const totalW = Math.max(count, 1) * SLOT_W + (Math.max(count, 1) - 1) * 12;
  const startX = (VIEW_W - totalW) / 2;
  return { x: startX + index * (SLOT_W + 12), y: TRAY_Y + 8, w: SLOT_W, h: SLOT_H };
}
export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    if (pointIn(slotRect(i, state.inventory.length), x, y)) return state.inventory[i];
  }
  return null;
}

// HUD buttons (hint / restart / mute), top-right.
export const HUD_BUTTONS = [
  { id: 'hint',    x: 952,  y: 8, w: 96,  h: 30, label: 'Hint (H)' },
  { id: 'restart', x: 1058, y: 8, w: 104, h: 30, label: 'Restart (R)' },
  { id: 'mute',    x: 1172, y: 8, w: 92,  h: 30, label: 'Sound (M)' },
];
export function hudButtonAt(x, y) {
  return HUD_BUTTONS.find((b) => pointIn(b, x, y)) ?? null;
}

// Keyboard: returns an action descriptor main.js executes, or null.
export function keyAction(event, state) {
  const key = event.key;
  if (key === 'Escape') return { type: 'close-panel' };
  if (key === 'h' || key === 'H') return { type: 'hint' };
  if (key === 'r' || key === 'R') return { type: 'restart' };
  if (key === 'm' || key === 'M') return { type: 'mute' };
  if (state.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) return { type: 'keypad', key };
    if (key === 'Backspace' || key === 'c' || key === 'C') return { type: 'keypad', key: 'C' };
    if (key === 'Enter' && !state.keypadPowered) return { type: 'keypad', key: 'fuse' };
  }
  if (state.panel === 'dial') {
    if (key === 'ArrowLeft') return { type: 'dial-turn', delta: event.shiftKey ? -5 : -1 };
    if (key === 'ArrowRight') return { type: 'dial-turn', delta: event.shiftKey ? 5 : 1 };
    if (key === 'Enter' || key === ' ') return { type: 'dial-set' };
  }
  if (state.panel === 'clock') {
    if (key === 'ArrowLeft') return { type: 'clock', field: 'minute', delta: event.shiftKey ? -5 : -1 };
    if (key === 'ArrowRight') return { type: 'clock', field: 'minute', delta: event.shiftKey ? 5 : 1 };
    if (key === 'ArrowUp') return { type: 'clock', field: 'hour', delta: 1 };
    if (key === 'ArrowDown') return { type: 'clock', field: 'hour', delta: -1 };
  }
  return null;
}
