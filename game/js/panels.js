// panels.js — everything drawn over the room: the HUD strip, the inventory
// tray with its found-item icons, the message line, hover tooltips, the
// zoom panels (keypad, rotary dial, clock face, torn note, leaning books,
// chalk behind the painting) and the win card. Button geometry lives here
// too, so what is drawn is exactly what main.js hit-tests.

import { HUD_BUTTONS, HUD_H, TRAY_Y, VIEW_H, VIEW_W, slotRect } from './input.js';
import { ITEMS, clockFace, locksOpen } from './state.js';
import { PALETTE, drawClockFace, label, roundRect } from './room.js';

export const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

// ------------------------------------------------------------------ HUD ----
export function drawHud(ctx, s, muted) {
  ctx.fillStyle = '#08181f';
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = 'rgba(238,194,94,0.35)';
  ctx.fillRect(0, HUD_H - 2, VIEW_W, 2);
  label(ctx, 'THE CLOCKMAKER\u2019S LAST HOUR', 18, HUD_H / 2,
    { size: 19, color: PALETTE.cream, align: 'left', weight: 700, spacing: 1 });
  label(ctx, `Time ${formatTime(s.elapsed)}   moves ${s.moves}   hints ${s.hintsUsed}`,
    430, HUD_H / 2, { size: 15, color: 'rgba(242,227,194,0.85)', align: 'left' });
  // three lock pips, so progress reads at a glance
  const locks = [['KEYPAD', s.keypadOpen], ['DIAL', s.dialOpen], ['KEY', s.keyholeOpen]];
  locks.forEach(([name, open], i) => {
    const x = 700 + i * 82;
    ctx.fillStyle = open ? PALETTE.green : 'rgba(242,227,194,0.28)';
    ctx.beginPath(); ctx.arc(x, HUD_H / 2, 7, 0, Math.PI * 2); ctx.fill();
    label(ctx, name, x + 12, HUD_H / 2, { size: 12, align: 'left', weight: 700,
      color: open ? PALETTE.green : 'rgba(242,227,194,0.6)' });
  });
  for (const b of HUD_BUTTONS) {
    ctx.fillStyle = '#12303a';
    roundRect(ctx, b.x, b.y, b.w, b.h, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(238,194,94,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    label(ctx, b.id === 'mute' && muted ? 'Muted (M)' : b.label, b.x + b.w / 2, b.y + b.h / 2,
      { size: 13, color: PALETTE.cream });
  }
}

// ------------------------------------------------------------- inventory ---
function drawItemIcon(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  if (item === 'brassKey' || item === 'ironKey') {
    const metal = item === 'brassKey' ? PALETTE.brassBright : '#9aa7ad';
    ctx.strokeStyle = metal; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-13, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 9); ctx.moveTo(24, 0); ctx.lineTo(24, 12); ctx.stroke();
  } else if (item === 'screwdriver') {
    ctx.rotate(-0.6);
    ctx.fillStyle = '#a8433a';
    roundRect(ctx, -26, -7, 26, 14, 6); ctx.fill();
    ctx.strokeStyle = '#c8d2d8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(31, 0); ctx.stroke();
  } else if (item === 'tornNote') {
    ctx.rotate(-0.08);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(-16, -20); ctx.lineTo(16, -20); ctx.lineTo(16, 12); ctx.lineTo(8, 20);
    ctx.lineTo(0, 12); ctx.lineTo(-8, 20); ctx.lineTo(-16, 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(74,58,34,0.75)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-10, -11 + i * 8); ctx.lineTo(10 - (i % 2) * 6, -11 + i * 8); ctx.stroke();
    }
  } else if (item === 'fuse') {
    ctx.rotate(-0.5);
    ctx.fillStyle = 'rgba(190,220,235,0.35)';
    roundRect(ctx, -14, -8, 28, 16, 7); ctx.fill();
    ctx.strokeStyle = '#c8d2d8'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = PALETTE.amber; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(0, -7, 14, 0); ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-20, -6, 6, 12); ctx.fillRect(14, -6, 6, 12);
  }
  ctx.restore();
}

export function drawTray(ctx, s) {
  const g = ctx.createLinearGradient(0, TRAY_Y, 0, VIEW_H);
  g.addColorStop(0, '#2e1c0c'); g.addColorStop(1, '#1c1106');
  ctx.fillStyle = g;
  ctx.fillRect(0, TRAY_Y, VIEW_W, VIEW_H - TRAY_Y);
  ctx.fillStyle = 'rgba(238,194,94,0.4)';
  ctx.fillRect(0, TRAY_Y, VIEW_W, 2);
  label(ctx, 'INVENTORY', 16, TRAY_Y + 24, { size: 13, align: 'left', weight: 700, spacing: 2, color: PALETTE.brassBright });
  label(ctx, s.selected ? `${ITEMS[s.selected].name} in hand — click where it belongs`
    : 'click a thing to examine · click an item, then its lock',
    16, TRAY_Y + 50, { size: 12.5, align: 'left', color: 'rgba(242,227,194,0.72)' });
  if (s.inventory.length === 0) {
    for (let i = 0; i < 5; i++) {
      const r = slotRect(i, 5);
      ctx.strokeStyle = 'rgba(242,227,194,0.18)';
      ctx.setLineDash([5, 5]);
      roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
      ctx.setLineDash([]);
    }
    label(ctx, 'empty pockets — the room is keeping everything, for now',
      VIEW_W / 2, TRAY_Y + 44, { size: 15, color: 'rgba(242,227,194,0.55)' });
    return;
  }
  s.inventory.forEach((item, i) => {
    const r = slotRect(i, s.inventory.length);
    const chosen = s.selected === item;
    ctx.fillStyle = chosen ? '#4a3410' : '#241708';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = chosen ? PALETTE.brassBright : 'rgba(238,194,94,0.45)';
    ctx.lineWidth = chosen ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    drawItemIcon(ctx, item, r.x + 34, r.y + 30);
    label(ctx, ITEMS[item].name, r.x + 62, r.y + 24,
      { size: 15, align: 'left', weight: 700, color: PALETTE.cream });
    label(ctx, item === 'tornNote' ? 'click to read' : chosen ? 'in hand' : 'click to hold',
      r.x + 62, r.y + 46, { size: 12, align: 'left', color: 'rgba(242,227,194,0.65)' });
  });
}

// ---------------------------------------------------- message & tooltip ----
export function drawMessage(ctx, s) {
  const text = s.message;
  ctx.font = '600 16.5px Georgia, serif';
  const w = Math.min(1060, ctx.measureText(text).width + 44);
  const x = (VIEW_W - w) / 2, y = TRAY_Y - 42;
  ctx.fillStyle = 'rgba(6,18,24,0.88)';
  roundRect(ctx, x, y, w, 34, 17); ctx.fill();
  ctx.strokeStyle = 'rgba(238,194,94,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  label(ctx, text, VIEW_W / 2, y + 17, { size: 16.5, color: PALETTE.cream });
}
export function drawTooltip(ctx, text, mouse) {
  if (!text || !mouse) return;
  ctx.font = '600 14px Georgia, serif';
  const w = ctx.measureText(text).width + 24;
  const x = Math.min(Math.max(8, mouse.x + 16), VIEW_W - w - 8);
  const y = Math.max(HUD_H + 8, mouse.y - 40);
  ctx.fillStyle = 'rgba(6,18,24,0.92)';
  roundRect(ctx, x, y, w, 28, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(238,194,94,0.7)'; ctx.lineWidth = 1.5; ctx.stroke();
  label(ctx, text, x + w / 2, y + 14, { size: 14, color: PALETTE.cream });
}

// ------------------------------------------------------------ zoom cards ---
const CARD = { x: 380, y: 86, w: 520, h: 512 };
function drawCard(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(3,10,14,0.62)';
  ctx.fillRect(0, HUD_H, VIEW_W, TRAY_Y - HUD_H);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, CARD.x + 8, CARD.y + 10, CARD.w, CARD.h, 18); ctx.fill();
  const g = ctx.createLinearGradient(CARD.x, CARD.y, CARD.x, CARD.y + CARD.h);
  g.addColorStop(0, '#173b46'); g.addColorStop(1, '#0d2831');
  ctx.fillStyle = g;
  roundRect(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 18); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.5; ctx.stroke();
  label(ctx, title, CARD.x + CARD.w / 2, CARD.y + 36, { size: 25, weight: 700, spacing: 1 });
  if (subtitle) label(ctx, subtitle, CARD.x + CARD.w / 2, CARD.y + 66,
    { size: 15, color: 'rgba(242,227,194,0.8)' });
  // close button
  const c = closeRect();
  ctx.fillStyle = '#12303a';
  roundRect(ctx, c.x, c.y, c.w, c.h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(238,194,94,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  label(ctx, '✕ Esc', c.x + c.w / 2, c.y + c.h / 2, { size: 14 });
}
const closeRect = () => ({ x: CARD.x + CARD.w - 86, y: CARD.y + 16, w: 70, h: 32 });

function drawButton(ctx, b, { primary = false, disabled = false } = {}) {
  ctx.fillStyle = disabled ? '#1c2c33' : primary ? '#7a5518' : '#1d424e';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = disabled ? 'rgba(242,227,194,0.2)' : 'rgba(238,194,94,0.75)';
  ctx.lineWidth = 1.8; ctx.stroke();
  label(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2,
    { size: b.size ?? 19, weight: 700, color: disabled ? 'rgba(242,227,194,0.4)' : PALETTE.cream });
}

// Button geometry per panel — the single source main.js hit-tests against.
export function panelButtons(s) {
  if (s.won) return [{ id: 'restart', x: 540, y: 452, w: 200, h: 52, label: 'Play again (R)' }];
  if (!s.panel) return [];
  const buttons = [{ id: 'close', ...closeRect(), label: '✕ Esc' }];
  const cx = CARD.x + CARD.w / 2;
  if (s.panel === 'keypad') {
    if (!s.keypadPowered && !s.keypadOpen) {
      buttons.push({ id: 'kp-fuse', x: cx - 150, y: CARD.y + 330, w: 300, h: 58,
        label: s.inventory.includes('fuse') ? 'Seat the glass fuse' : 'No fuse — it stays dead' });
    } else if (!s.keypadOpen) {
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
      keys.forEach((key, i) => {
        buttons.push({ id: `kp-${key === '⌫' ? 'C' : key}`,
          x: cx - 150 + (i % 3) * 104, y: CARD.y + 196 + Math.floor(i / 3) * 72,
          w: 92, h: 60, label: key });
      });
    }
  }
  if (s.panel === 'dial' && !s.dialOpen) {
    [['dial--5', '−5'], ['dial--1', '−1'], ['dial-+1', '+1'], ['dial-+5', '+5']].forEach(([id, text], i) => {
      buttons.push({ id, x: cx - 196 + i * 100, y: CARD.y + 392, w: 88, h: 52, label: text });
    });
    buttons.push({ id: 'dial-set', x: cx - 110, y: CARD.y + 456, w: 220, h: 48, label: 'SET — commit number' });
  }
  if (s.panel === 'clock') {
    buttons.push(
      { id: 'clock-h-', x: cx - 210, y: CARD.y + 404, w: 96, h: 50, label: 'Hour −' },
      { id: 'clock-h+', x: cx - 104, y: CARD.y + 404, w: 96, h: 50, label: 'Hour +' },
      { id: 'clock-m-', x: cx + 8, y: CARD.y + 404, w: 96, h: 50, label: 'Min −' },
      { id: 'clock-m+', x: cx + 114, y: CARD.y + 404, w: 96, h: 50, label: 'Min +' },
    );
  }
  return buttons;
}

function drawKeypadPanel(ctx, s) {
  drawCard(ctx, 'KEYPAD LOCK', s.keypadOpen ? 'open — the lamp stays green'
    : s.keypadPowered ? 'four digits, in the order the spines lean'
    : 'dark and dead: no power reaches it');
  const cx = CARD.x + CARD.w / 2;
  // display
  ctx.fillStyle = '#08181f';
  roundRect(ctx, cx - 150, CARD.y + 96, 300, 64, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(238,194,94,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  const shown = s.keypadOpen ? 'OPEN' : !s.keypadPowered ? '· · · ·'
    : (s.keypadEntry + '····').slice(0, 4).split('').join(' ');
  label(ctx, shown, cx, CARD.y + 128, { size: 34, weight: 700, spacing: 4,
    color: s.keypadOpen ? PALETTE.green : s.keypadPowered ? PALETTE.amber : 'rgba(242,227,194,0.4)' });
  // status lamp
  ctx.fillStyle = s.keypadOpen ? PALETTE.green : s.keypadPowered ? PALETTE.amber : '#5a4a3a';
  ctx.beginPath(); ctx.arc(cx - 178, CARD.y + 128, 9, 0, Math.PI * 2); ctx.fill();
  if (!s.keypadPowered && !s.keypadOpen) {
    // the empty fuse slot, waiting
    ctx.strokeStyle = 'rgba(238,194,94,0.8)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2;
    roundRect(ctx, cx - 90, CARD.y + 210, 180, 74, 12); ctx.stroke(); ctx.setLineDash([]);
    drawItemIcon(ctx, 'fuse', cx, CARD.y + 240);
    label(ctx, 'empty fuse slot', cx, CARD.y + 268, { size: 14, color: 'rgba(242,227,194,0.75)' });
    for (const b of panelButtons(s).slice(1)) drawButton(ctx, b, { primary: s.inventory.includes('fuse') });
    label(ctx, 'a fuse, taped somewhere eyes rest longest…', cx, CARD.y + 440,
      { size: 15, color: 'rgba(242,227,194,0.7)' });
  } else if (!s.keypadOpen) {
    for (const b of panelButtons(s).slice(1)) drawButton(ctx, b);
    label(ctx, 'or type the digits — Backspace clears', cx, CARD.y + 492,
      { size: 14, color: 'rgba(242,227,194,0.65)' });
  } else {
    label(ctx, '✓ bolt withdrawn', cx, CARD.y + 300, { size: 30, color: PALETTE.green, weight: 700 });
    label(ctx, `${locksOpen(s)} of 3 locks open`, cx, CARD.y + 352, { size: 17 });
  }
}

function drawDialPanel(ctx, s) {
  drawCard(ctx, 'ROTARY DIAL LOCK', s.dialOpen ? 'open — hour, then minute, accepted'
    : `two numbers, in the order time speaks them (${s.dialStep === 0 ? 'first' : 'second'} number)`);
  const cx = CARD.x + CARD.w / 2, cy = CARD.y + 238, r = 128;
  ctx.fillStyle = '#0a1c24';
  ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    ctx.strokeStyle = big ? PALETTE.cream : 'rgba(242,227,194,0.4)';
    ctx.lineWidth = big ? 3 : 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * (r - (big ? 18 : 10)), cy - Math.cos(a) * (r - (big ? 18 : 10)));
    ctx.lineTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r);
    ctx.stroke();
    if (big) label(ctx, String(i), cx + Math.sin(a) * (r - 38), cy - Math.cos(a) * (r - 38),
      { size: 17, weight: 700, color: 'rgba(242,227,194,0.9)' });
  }
  const a = (s.dialValue / 60) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * (r - 24), cy - Math.cos(a) * (r - 24)); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();
  label(ctx, String(s.dialValue), cx, cy + 44, { size: 30, weight: 700, color: PALETTE.brassBright });
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = s.dialOpen || s.dialStep > i ? PALETTE.green : 'rgba(242,227,194,0.3)';
    ctx.beginPath(); ctx.arc(cx - 16 + i * 32, CARD.y + 100, 8, 0, Math.PI * 2); ctx.fill();
  }
  if (s.dialOpen) {
    label(ctx, '✓ bolt withdrawn', cx, CARD.y + 430, { size: 28, color: PALETTE.green, weight: 700 });
  } else {
    for (const b of panelButtons(s).slice(1)) drawButton(ctx, b, { primary: b.id === 'dial-set' });
    label(ctx, '← → turn (Shift = 5) · Enter sets', cx, CARD.y + 500 - 24,
      { size: 13, color: 'rgba(242,227,194,0.6)' });
  }
}

function drawClockPanel(ctx, s) {
  drawCard(ctx, 'GRANDFATHER CLOCK', s.clockChimed
    ? 'it chimed once, and the cupboard sprang open'
    : 'its hands are yours to move — the room remembers an hour');
  const cx = CARD.x + CARD.w / 2;
  drawClockFace(ctx, cx, CARD.y + 232, 126, s.clockHour, s.clockMinute);
  label(ctx, clockFace(s), cx, CARD.y + 378, { size: 30, weight: 700, color: PALETTE.brassBright });
  for (const b of panelButtons(s).slice(1)) drawButton(ctx, b);
  label(ctx, '↑ ↓ hour · ← → minute (Shift = 5)', cx, CARD.y + 484,
    { size: 14, color: 'rgba(242,227,194,0.65)' });
}

function drawNotePanel(ctx) {
  drawCard(ctx, 'THE TORN NOTE', 'the clockmaker\u2019s hand, hurried');
  const cx = CARD.x + CARD.w / 2;
  ctx.save();
  ctx.translate(cx, CARD.y + 300); ctx.rotate(-0.02);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-190, -168); ctx.lineTo(190, -168); ctx.lineTo(190, 128);
  ctx.lineTo(120, 168); ctx.lineTo(40, 132); ctx.lineTo(-40, 168); ctx.lineTo(-120, 132); ctx.lineTo(-190, 160);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(122,90,36,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  const lines = [
    'If you are reading this, the door',
    'has done its trick again.',
    '',
    'I hid the hour where your eyes',
    'rest longest, screwed flat',
    'behind the sea.',
    '',
    'The spines that lean remember',
    'the code. Set me right, and I',
    'will chime you the iron.',
    '',
    '— E. Vane, clockmaker',
  ];
  lines.forEach((line, i) => label(ctx, line, 0, -128 + i * 27,
    { size: 20, color: '#3d2c16', weight: i === lines.length - 1 ? 700 : 500 }));
  ctx.restore();
}

function drawBooksPanel(ctx) {
  drawCard(ctx, 'THE LEANING BOOKS', 'four spines lean where the others stand straight');
  const cx = CARD.x + CARD.w / 2;
  const numerals = ['7', '2', '9', '4'];
  const tones = ['#8a6a30', '#74582a', '#8a6a30', '#6b5226'];
  // plain neighbours
  const neighbours = ['#2e4a5a', '#6b3a2e', '#54683a', '#4a2e4e', '#33524a', '#7a5a2e'];
  neighbours.forEach((tone, i) => {
    const x = CARD.x + 46 + i * 34 + (i > 2 ? 232 : 0);
    ctx.fillStyle = tone;
    ctx.fillRect(x, CARD.y + 150 + (i % 3) * 8, 30, 240 - (i % 3) * 8);
  });
  numerals.forEach((numeral, i) => {
    ctx.save();
    ctx.translate(cx - 96 + i * 64, CARD.y + 392);
    ctx.rotate(-0.09);
    ctx.fillStyle = tones[i];
    ctx.fillRect(-28, -268, 56, 268);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(-28, -268, 56, 7); ctx.fillRect(-28, -26, 56, 5);
    label(ctx, numeral, 0, -150, { size: 72, weight: 700, color: '#ffe9a8' });
    label(ctx, ['TIDES', 'GEARS', 'BELLS', 'HOURS'][i], 0, -70,
      { size: 13, weight: 700, spacing: 2, color: 'rgba(255,233,168,0.85)' });
    ctx.restore();
  });
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(CARD.x + 36, CARD.y + 392, CARD.w - 72, 12);
  label(ctx, 'gilt numerals, left to right — a code hiding in plain sight',
    cx, CARD.y + 452, { size: 17, color: PALETTE.brassBright });
  label(ctx, 'the keypad wants power first, then these four', cx, CARD.y + 482,
    { size: 15, color: 'rgba(242,227,194,0.75)' });
}

function drawPaintingPanel(ctx) {
  drawCard(ctx, 'BEHIND THE PAINTING', 'chalk on the wall, and the ghost of taped glass');
  const cx = CARD.x + CARD.w / 2;
  ctx.fillStyle = '#1d4a55';
  roundRect(ctx, cx - 200, CARD.y + 110, 400, 280, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(242,227,194,0.4)'; ctx.setLineDash([7, 6]); ctx.lineWidth = 2;
  ctx.strokeRect(cx - 182, CARD.y + 128, 364, 244); ctx.setLineDash([]);
  label(ctx, '11:47', cx - 60, CARD.y + 200, { size: 84, weight: 700, color: 'rgba(245,240,220,0.95)' });
  label(ctx, 'when the hands agree,', cx - 60, CARD.y + 272, { size: 22, color: 'rgba(245,240,220,0.8)' });
  label(ctx, 'the cupboard speaks', cx - 60, CARD.y + 304, { size: 22, color: 'rgba(245,240,220,0.8)' });
  // tape marks where the fuse waited
  ctx.save();
  ctx.translate(cx + 128, CARD.y + 210); ctx.rotate(0.5);
  ctx.fillStyle = 'rgba(232,220,192,0.5)';
  ctx.fillRect(-34, -10, 68, 20);
  ctx.restore();
  ctx.strokeStyle = 'rgba(242,227,194,0.5)'; ctx.setLineDash([4, 4]);
  roundRect(ctx, cx + 96, CARD.y + 238, 64, 30, 8); ctx.stroke(); ctx.setLineDash([]);
  label(ctx, 'fuse was taped here', cx + 128, CARD.y + 292, { size: 13, color: 'rgba(242,227,194,0.7)' });
  label(ctx, 'set the grandfather clock to the chalk hour', cx, CARD.y + 446,
    { size: 17, color: PALETTE.brassBright });
  label(ctx, 'and listen for one deep chime', cx, CARD.y + 476,
    { size: 15, color: 'rgba(242,227,194,0.75)' });
}

export function drawPanel(ctx, s) {
  if (!s.panel) return;
  if (s.panel === 'keypad') drawKeypadPanel(ctx, s);
  else if (s.panel === 'dial') drawDialPanel(ctx, s);
  else if (s.panel === 'clock') drawClockPanel(ctx, s);
  else if (s.panel === 'note') drawNotePanel(ctx);
  else if (s.panel === 'books') drawBooksPanel(ctx);
  else if (s.panel === 'painting') drawPaintingPanel(ctx);
}

// ------------------------------------------------------------------ win ----
export function drawWin(ctx, s) {
  ctx.fillStyle = 'rgba(3,10,14,0.45)';
  ctx.fillRect(0, HUD_H, VIEW_W, TRAY_Y - HUD_H);
  const card = { x: 400, y: 150, w: 480, h: 380 };
  const g = ctx.createLinearGradient(card.x, card.y, card.x, card.y + card.h);
  g.addColorStop(0, '#1d4a55'); g.addColorStop(1, '#0d2831');
  ctx.fillStyle = g;
  roundRect(ctx, card.x, card.y, card.w, card.h, 20); ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 3; ctx.stroke();
  const cx = card.x + card.w / 2;
  label(ctx, 'OUT — BEFORE THE LAST HOUR', cx, card.y + 58, { size: 25, weight: 700, spacing: 1 });
  label(ctx, 'Three locks, one chalk hour, and the rain lets you go.', cx, card.y + 96,
    { size: 16, color: 'rgba(242,227,194,0.85)' });
  const stats = [
    ['Time', formatTime(s.elapsed)],
    ['Moves', String(s.moves)],
    ['Hints', String(s.hintsUsed)],
  ];
  stats.forEach(([name, value], i) => {
    const x = cx - 140 + i * 140;
    label(ctx, value, x, card.y + 168, { size: 36, weight: 700, color: PALETTE.brassBright });
    label(ctx, name.toUpperCase(), x, card.y + 202, { size: 13, spacing: 2, color: 'rgba(242,227,194,0.7)' });
  });
  const verdict = s.hintsUsed === 0 ? 'No hints. The clockmaker would nod, once.'
    : s.hintsUsed <= 2 ? 'A nudge or two — the room respects that.'
    : 'Out is out. The locks keep no grudges.';
  label(ctx, verdict, cx, card.y + 258, { size: 17 });
  for (const b of panelButtons(s)) drawButton(ctx, { ...b, size: 19 }, { primary: true });
}
