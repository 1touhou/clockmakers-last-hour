// room.js — paints the one room: teal wallpaper, rain on the window, the
// leaning books with their gilt numerals, the grandfather clock, the crooked
// painting, the desk, and the door with its three locks (keypad, rotary
// dial, iron keyhole). Everything is canvas shapes and gradients; the only
// animation is rain, the pendulum, and the lamp's breathing glow.

import { DOOR, HOTSPOTS, HUD_H, TRAY_Y, VIEW_W } from './input.js';

export const PALETTE = {
  wallTop: '#17404a', wallLow: '#0c2731', wainscot: '#0a2029',
  floor: '#3a2718', floorDark: '#2a1b10',
  wood: '#5a3d22', woodDark: '#3d2812', woodLight: '#7a5630',
  brass: '#c9963c', brassBright: '#eec25e', amber: '#e8a33d',
  cream: '#f2e3c2', ink: '#10181c', tealGlow: '#2e6b74',
  red: '#d95f4b', green: '#7fc76a',
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fill(ctx, color, x, y, w, h) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function vGrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}
export function label(ctx, text, x, y, { size = 13, color = PALETTE.cream, align = 'center', weight = 600, spacing = 0 } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(text, x, y);
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

// ---------------------------------------------------------------- shell ----
function drawShell(ctx, t) {
  vGrad(ctx, 0, HUD_H, VIEW_W, TRAY_Y - HUD_H, [[0, PALETTE.wallTop], [0.72, PALETTE.wallLow], [1, '#081a21']]);
  // wallpaper diamonds, barely there
  ctx.save();
  ctx.strokeStyle = 'rgba(242,227,194,0.055)';
  ctx.lineWidth = 1;
  for (let x = -40; x < VIEW_W + 40; x += 46) {
    for (let y = HUD_H + 10; y < 500; y += 46) {
      ctx.beginPath();
      ctx.moveTo(x, y + 12); ctx.lineTo(x + 12, y); ctx.lineTo(x + 24, y + 12); ctx.lineTo(x + 12, y + 24);
      ctx.closePath(); ctx.stroke();
    }
  }
  ctx.restore();
  fill(ctx, '#0d2c36', 0, HUD_H, VIEW_W, 14);                       // crown moulding
  fill(ctx, 'rgba(238,194,94,0.25)', 0, HUD_H + 14, VIEW_W, 2);
  fill(ctx, PALETTE.wainscot, 0, 452, VIEW_W, 52);                  // wainscot band
  fill(ctx, 'rgba(238,194,94,0.16)', 0, 452, VIEW_W, 2);
  for (let x = 26; x < VIEW_W; x += 92) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.strokeRect(x, 460, 68, 36);
  }
  // floorboards running away from the viewer
  vGrad(ctx, 0, 504, VIEW_W, TRAY_Y - 504, [[0, '#4a3018'], [1, PALETTE.floorDark]]);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    const xTop = i * 96 - 60;
    ctx.beginPath(); ctx.moveTo(xTop, 504); ctx.lineTo(xTop + (xTop - 640) * 0.35, TRAY_Y); ctx.stroke();
  }
  for (const y of [528, 560, 600]) {
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // lamp glow washing the desk corner
  const flicker = 0.92 + 0.08 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
  const glow = ctx.createRadialGradient(774, 330, 10, 774, 330, 430);
  glow.addColorStop(0, `rgba(255,190,90,${0.34 * flicker})`);
  glow.addColorStop(0.5, `rgba(232,163,61,${0.13 * flicker})`);
  glow.addColorStop(1, 'rgba(232,163,61,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(330, HUD_H, 900, TRAY_Y - HUD_H);
}

// --------------------------------------------------------------- window ----
function drawWindow(ctx, t) {
  const { x, y, w, h } = { x: 64, y: 92, w: 196, h: 262 };
  fill(ctx, PALETTE.woodDark, x - 10, y - 10, w + 20, h + 20);
  vGrad(ctx, x, y, w, h, [[0, '#0d2438'], [0.6, '#123246'], [1, '#0a1c2a']]);
  // moon behind cloud
  const moon = ctx.createRadialGradient(x + 142, y + 58, 4, x + 142, y + 58, 46);
  moon.addColorStop(0, 'rgba(242,227,194,0.95)');
  moon.addColorStop(0.35, 'rgba(242,227,194,0.35)');
  moon.addColorStop(1, 'rgba(242,227,194,0)');
  ctx.fillStyle = moon; ctx.fillRect(x + 90, y + 6, 104, 104);
  ctx.fillStyle = '#e9dcc0';
  ctx.beginPath(); ctx.arc(x + 142, y + 58, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(13,36,56,0.55)';
  ctx.beginPath(); ctx.ellipse(x + 128, y + 66, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
  // rooftops across the street
  ctx.fillStyle = '#071521';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 196); ctx.lineTo(x + 52, y + 172); ctx.lineTo(x + 104, y + 196);
  ctx.lineTo(x + 104, y + 210); ctx.lineTo(x + 150, y + 186); ctx.lineTo(x + w, y + 208); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(238,194,94,0.85)';
  for (const [wx, wy] of [[26, 216], [70, 228], [126, 222], [164, 234]]) ctx.fillRect(x + wx, y + wy, 7, 10);
  // rain, two speeds, clipped to the glass
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = 'rgba(190,220,235,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) {
    const rx = x + ((i * 53) % w);
    const ry = y + ((i * 97 + t * (260 + (i % 5) * 60)) % (h + 30)) - 15;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 15); ctx.stroke();
  }
  ctx.restore();
  // frame + muntins
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 7; ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  fill(ctx, PALETTE.woodLight, x - 16, y + h + 8, w + 32, 10);      // sill
  // curtains
  for (const side of [0, 1]) {
    const cx = side ? x + w - 6 : x + 6;
    ctx.fillStyle = '#4a2430';
    ctx.beginPath();
    ctx.moveTo(cx - 20, y - 16); ctx.lineTo(cx + 20, y - 16);
    ctx.quadraticCurveTo(cx + (side ? 16 : -16), y + 130, cx + (side ? 22 : -22), y + h + 6);
    ctx.lineTo(cx + (side ? -6 : 6), y + h + 6);
    ctx.quadraticCurveTo(cx + (side ? -12 : 12), y + 120, cx - 20, y - 16);
    ctx.fill();
  }
  fill(ctx, PALETTE.brass, x - 26, y - 22, w + 52, 6);              // curtain rod
}

// ------------------------------------------------------------ bookshelf ----
const SPINE_COLORS = ['#6b3a2e', '#2e4a5a', '#54683a', '#7a5a2e', '#4a2e4e', '#33524a', '#8a4a34', '#3a4a6b'];
function bookRow(ctx, x, y, w, seed, giltAt = -1) {
  let bx = x;
  let i = 0;
  while (bx < x + w - 16) {
    const bw = 15 + ((seed * 7 + i * 11) % 10);
    const bh = 58 + ((seed * 13 + i * 17) % 22);
    if (i === giltAt) {
      // the four leaning books, gilt numerals in plain sight: 7 2 9 4
      const numerals = ['7', '2', '9', '4'];
      const tones = ['#8a6a30', '#74582a', '#8a6a30', '#6b5226'];
      for (let k = 0; k < 4; k++) {
        ctx.save();
        ctx.translate(bx + 11, y);
        ctx.rotate(-0.1);
        fill(ctx, tones[k], -11, -86, 22, 86);
        fill(ctx, PALETTE.brassBright, -11, -86, 22, 4);
        fill(ctx, PALETTE.brassBright, -11, -8, 22, 3);
        label(ctx, numerals[k], 0, -46, { size: 26, color: '#ffe9a8', weight: 700 });
        ctx.restore();
        bx += 24;
      }
      i += 4;
      continue;
    }
    fill(ctx, SPINE_COLORS[(seed + i) % SPINE_COLORS.length], bx, y - bh, bw, bh);
    fill(ctx, 'rgba(242,227,194,0.35)', bx + 2, y - bh + 7, bw - 4, 2);
    fill(ctx, 'rgba(0,0,0,0.3)', bx + bw - 3, y - bh, 3, bh);
    bx += bw + 2;
    i += 1;
  }
}
function drawBookshelf(ctx) {
  const { x, y, w, h } = { x: 316, y: 118, w: 196, h: 300 };
  fill(ctx, 'rgba(0,0,0,0.35)', x + 8, y + 10, w, h);
  vGrad(ctx, x, y, w, h, [[0, '#4a3018'], [1, '#33200e']]);
  ctx.strokeStyle = PALETTE.woodLight; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  const shelves = [y + 96, y + 196, y + 292];
  bookRow(ctx, x + 14, shelves[0], w - 28, 3);
  bookRow(ctx, x + 14, shelves[1], w - 28, 5, 2);                  // gilt row, eye height
  bookRow(ctx, x + 14, shelves[2], w - 90, 8);
  // a small hourglass keeps the bottom shelf company
  const hx = x + w - 44, hy = shelves[2];
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(hx - 13, hy - 52); ctx.lineTo(hx + 13, hy - 52); ctx.lineTo(hx + 4, hy - 26);
  ctx.lineTo(hx + 13, hy); ctx.lineTo(hx - 13, hy); ctx.lineTo(hx - 4, hy - 26); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#e8c97a';
  ctx.beginPath(); ctx.moveTo(hx - 8, hy - 4); ctx.lineTo(hx + 8, hy - 4); ctx.lineTo(hx, hy - 22); ctx.closePath(); ctx.fill();
  for (const sy of shelves) fill(ctx, PALETTE.woodLight, x + 6, sy, w - 12, 7);
}

// ------------------------------------------------------------- painting ----
function drawPainting(ctx, s) {
  const { x, y, w, h } = { x: 560, y: 104, w: 208, h: 150 };
  if (s.paintingLoose) {
    // the pale rectangle and chalk the screws were hiding
    fill(ctx, '#1d4a55', x + 4, y + 4, w - 8, h - 8);
    ctx.strokeStyle = 'rgba(242,227,194,0.4)'; ctx.setLineDash([5, 5]);
    ctx.strokeRect(x + 10, y + 10, w - 20, h - 20); ctx.setLineDash([]);
    label(ctx, '11:47', x + 52, y + 42, { size: 34, color: 'rgba(245,240,220,0.92)', weight: 700 });
    label(ctx, 'when the hands agree,', x + 58, y + 74, { size: 14, color: 'rgba(245,240,220,0.75)' });
    label(ctx, 'the cupboard speaks', x + 58, y + 92, { size: 14, color: 'rgba(245,240,220,0.75)' });
  }
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(s.paintingLoose ? -0.1 : 0.022);
  if (s.paintingLoose) ctx.translate(6, 106);
  ctx.translate(-w / 2, -h / 2);
  fill(ctx, 'rgba(0,0,0,0.4)', 6, 8, w, h);
  vGrad(ctx, 0, 0, w, h, [[0, '#a87f34'], [0.5, '#c9963c'], [1, '#7a5a24']]);   // gilt frame
  vGrad(ctx, 12, 12, w - 24, h - 24, [[0, '#274b5e'], [0.55, '#3d6b74'], [0.56, '#17323e'], [1, '#0f2833']]);
  ctx.fillStyle = '#e9dcc0';
  ctx.beginPath(); ctx.arc(w - 52, 40, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(242,227,194,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    const wy = 92 + i * 7;
    ctx.moveTo(20 + (i % 3) * 26, wy);
    ctx.quadraticCurveTo(52 + (i % 3) * 26, wy - 5, 84 + (i % 3) * 26, wy);
    ctx.stroke();
  }
  // a little ship, sailing out of the frame's weather
  ctx.fillStyle = '#0a1c26';
  ctx.beginPath(); ctx.moveTo(58, 88); ctx.lineTo(104, 88); ctx.lineTo(94, 100); ctx.lineTo(66, 100); ctx.closePath(); ctx.fill();
  ctx.fillRect(79, 52, 3, 36);
  ctx.beginPath(); ctx.moveTo(82, 54); ctx.lineTo(82, 84); ctx.lineTo(102, 84); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(79, 58); ctx.lineTo(79, 84); ctx.lineTo(62, 84); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- clock ----
export function drawClockFace(ctx, cx, cy, r, hour, minute, { numerals = true } = {}) {
  const face = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
  face.addColorStop(0, '#f7ecd2'); face.addColorStop(1, '#d9c49a');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = Math.max(3, r * 0.07); ctx.stroke();
  const roman = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    ctx.strokeStyle = '#4a3a22'; ctx.lineWidth = big ? 3 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * r * (big ? 0.82 : 0.88), cy - Math.cos(a) * r * (big ? 0.82 : 0.88));
    ctx.lineTo(cx + Math.sin(a) * r * 0.94, cy - Math.cos(a) * r * 0.94);
    ctx.stroke();
    if (numerals && big) {
      label(ctx, roman[i / 5], cx + Math.sin(a) * r * 0.68, cy - Math.cos(a) * r * 0.68,
        { size: Math.max(11, r * 0.2), color: '#4a3a22', weight: 700 });
    }
  }
  const hourA = (((hour % 12) + minute / 60) / 12) * Math.PI * 2;
  const minA = (minute / 60) * Math.PI * 2;
  ctx.strokeStyle = '#2a2013'; ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(4, r * 0.09);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hourA) * r * 0.5, cy - Math.cos(hourA) * r * 0.5); ctx.stroke();
  ctx.lineWidth = Math.max(3, r * 0.06);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(minA) * r * 0.76, cy - Math.cos(minA) * r * 0.76); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(cx, cy, Math.max(4, r * 0.09), 0, Math.PI * 2); ctx.fill();
}
function drawGrandfatherClock(ctx, s, t) {
  const x = 828, y = 108, w = 128;
  fill(ctx, 'rgba(0,0,0,0.4)', x + 8, y + 12, w, 452);
  vGrad(ctx, x, y, w, 460, [[0, '#54381c'], [0.5, '#422a12'], [1, '#2e1c0a']]);
  ctx.strokeStyle = PALETTE.woodLight; ctx.lineWidth = 2.5; ctx.strokeRect(x + 3, y + 3, w - 6, 454);
  // arched hood with finials
  ctx.fillStyle = '#54381c';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 26, w / 2, Math.PI, 0); ctx.fill();
  for (const fx of [x + 8, x + w / 2, x + w - 8]) {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(fx, y - 4, 6, 0, Math.PI * 2); ctx.fill();
  }
  drawClockFace(ctx, x + w / 2, y + 92, 52, s.clockHour, s.clockMinute);
  label(ctx, s.clockChimed ? '11:47 — it chimed' : 'the hour is wrong', x + w / 2, y + 166,
    { size: 13, color: s.clockChimed ? PALETTE.brassBright : 'rgba(242,227,194,0.72)' });
  // pendulum cupboard
  const cy = y + 228, ch = 196;
  fill(ctx, '#160d04', x + 16, cy, w - 32, ch);
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 16, cy, w - 32, ch); ctx.clip();
  const swing = Math.sin(t * (s.clockChimed ? 2.4 : 1.1)) * (s.clockChimed ? 0.34 : 0.12);
  const px = x + w / 2 + Math.sin(swing) * 118;
  const py = cy + 8 + Math.cos(swing) * 118;
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, cy + 8); ctx.lineTo(px, py); ctx.stroke();
  const bob = ctx.createRadialGradient(px - 6, py - 6, 3, px, py, 24);
  bob.addColorStop(0, '#ffe9a8'); bob.addColorStop(1, '#9a742c');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(px, py, 21, 0, Math.PI * 2); ctx.fill();
  // hanging weights
  for (const wx of [x + 32, x + w - 32]) {
    ctx.strokeStyle = 'rgba(201,150,60,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(wx, cy); ctx.lineTo(wx, cy + 92); ctx.stroke();
    fill(ctx, '#6b5226', wx - 6, cy + 92, 12, 34);
  }
  if (s.cupboardOpen) label(ctx, 'cupboard open', x + w / 2, cy + ch - 18, { size: 13, color: PALETTE.brassBright });
  ctx.restore();
  ctx.strokeStyle = s.cupboardOpen ? PALETTE.brassBright : PALETTE.woodLight;
  ctx.lineWidth = 3; ctx.strokeRect(x + 16, cy, w - 32, ch);
  if (s.cupboardOpen) {  // door swung ajar
    ctx.fillStyle = 'rgba(84,56,28,0.92)';
    ctx.beginPath();
    ctx.moveTo(x + 16, cy); ctx.lineTo(x - 22, cy + 22); ctx.lineTo(x - 22, cy + ch - 22); ctx.lineTo(x + 16, cy + ch);
    ctx.closePath(); ctx.fill();
  }
  fill(ctx, PALETTE.woodDark, x - 6, y + 452, w + 12, 16);
}

// ------------------------------------------------------- desk, lamp, safe --
function drawDesk(ctx, s, t) {
  const x = 528, y = 392, w = 268;
  fill(ctx, 'rgba(0,0,0,0.35)', x + 6, 556, w, 14);
  vGrad(ctx, x, y + 54, w, 18, [[0, PALETTE.woodLight], [1, PALETTE.wood]]);   // desktop
  fill(ctx, PALETTE.woodDark, x + 12, y + 72, 16, 96);
  fill(ctx, PALETTE.woodDark, x + w - 28, y + 72, 16, 96);
  // drawer bank
  vGrad(ctx, x + 44, y + 72, 180, 84, [[0, '#4a3018'], [1, '#33200e']]);
  ctx.strokeStyle = PALETTE.woodLight; ctx.lineWidth = 2;
  ctx.strokeRect(x + 54, y + 82, 160, 64);
  if (s.drawerOpen) {
    // the drawer slid toward the viewer, its treasures taken
    ctx.fillStyle = '#6b4a26';
    ctx.beginPath();
    ctx.moveTo(x + 54, y + 146); ctx.lineTo(x + 214, y + 146); ctx.lineTo(x + 238, y + 184); ctx.lineTo(x + 30, y + 184);
    ctx.closePath(); ctx.fill();
    fill(ctx, '#8a6a48', x + 44, y + 150, 180, 22);
    fill(ctx, '#5a3d22', x + 30, y + 172, 208, 14);
    label(ctx, 'drawer open — empty now', x + 134, y + 161, { size: 13, color: '#2a1b0c', weight: 700 });
  } else {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(x + 134, y + 106, 9, 0, Math.PI * 2); ctx.fill();
    fill(ctx, PALETTE.ink, x + 131, y + 102, 6, 12);
    label(ctx, 'locked drawer', x + 134, y + 132, { size: 13, color: 'rgba(242,227,194,0.75)' });
  }
  // papers, ink, a stopped pocket watch on the desktop
  ctx.save();
  ctx.translate(x + 74, y + 44); ctx.rotate(-0.06);
  fill(ctx, '#e8dcc0', -42, -12, 84, 24);
  ctx.strokeStyle = 'rgba(74,58,34,0.6)';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-34, -5 + i * 7); ctx.lineTo(30 - i * 12, -5 + i * 7); ctx.stroke(); }
  ctx.restore();
  fill(ctx, '#1c2a33', x + 140, y + 30, 16, 24);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x + 196, y + 42, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 196, y + 42); ctx.lineTo(x + 196, y + 33);
  ctx.moveTo(x + 196, y + 42); ctx.lineTo(x + 203, y + 46); ctx.stroke();
  // the amber lamp
  const lx = 774;
  fill(ctx, PALETTE.woodDark, lx - 20, y + 48, 40, 8);
  fill(ctx, PALETTE.brass, lx - 3, y - 34, 6, 84);
  const shade = ctx.createLinearGradient(lx, y - 92, lx, y - 34);
  shade.addColorStop(0, '#f0b95e'); shade.addColorStop(1, '#c97e2c');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(lx - 20, y - 92); ctx.lineTo(lx + 20, y - 92); ctx.lineTo(lx + 34, y - 34); ctx.lineTo(lx - 34, y - 34);
  ctx.closePath(); ctx.fill();
  const bulb = ctx.createRadialGradient(lx, y - 40, 2, lx, y - 40, 34);
  bulb.addColorStop(0, `rgba(255,230,170,${0.85 + 0.1 * Math.sin(t * 7.3)})`);
  bulb.addColorStop(1, 'rgba(255,230,170,0)');
  ctx.fillStyle = bulb; ctx.fillRect(lx - 36, y - 76, 72, 72);
}
function drawSafeAndPlant(ctx) {
  const x = 356, y = 452;
  fill(ctx, 'rgba(0,0,0,0.4)', x + 6, y + 108, 118, 12);
  vGrad(ctx, x, y, 118, 116, [[0, '#2c3a40'], [1, '#182227']]);
  ctx.strokeStyle = '#46565e'; ctx.lineWidth = 3; ctx.strokeRect(x + 4, y + 4, 110, 108);
  fill(ctx, '#0b1215', x + 16, y + 16, 62, 84);                       // empty mouth
  ctx.fillStyle = '#33434b';                                          // door ajar
  ctx.beginPath();
  ctx.moveTo(x + 78, y + 16); ctx.lineTo(x + 112, y + 30); ctx.lineTo(x + 112, y + 92); ctx.lineTo(x + 78, y + 100);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x + 95, y + 60, 13, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + 95 + Math.cos(a) * 9, y + 60 + Math.sin(a) * 9);
    ctx.lineTo(x + 95 + Math.cos(a) * 13, y + 60 + Math.sin(a) * 13);
    ctx.stroke();
  }
  label(ctx, 'empty safe', x + 47, y + 58, { size: 12, color: 'rgba(242,227,194,0.55)' });
  // fern
  const px = 112, py = 520;
  ctx.strokeStyle = '#3f6b46'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 74 - Math.abs(i - 4) * 8;
    ctx.beginPath();
    ctx.moveTo(px, py - 28);
    ctx.quadraticCurveTo(px + Math.cos(a) * len * 0.6, py - 28 + Math.sin(a) * len * 0.8,
      px + Math.cos(a) * len, py - 28 + Math.sin(a) * len + 26);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a4630';
  ctx.beginPath(); ctx.moveTo(px - 34, py - 30); ctx.lineTo(px + 34, py - 30);
  ctx.lineTo(px + 24, py + 34); ctx.lineTo(px - 24, py + 34); ctx.closePath(); ctx.fill();
  fill(ctx, '#8f563c', px - 38, py - 40, 76, 12);
}

// ------------------------------------------------------------------ rug ----
function drawRug(ctx, s, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(348, 542); ctx.lineTo(772, 542); ctx.lineTo(820, 624); ctx.lineTo(300, 624);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 542, 0, 624);
  g.addColorStop(0, '#5e2a30'); g.addColorStop(1, '#471e24');
  ctx.fillStyle = g; ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(238,194,94,0.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(330, 552, 460, 62);
  ctx.strokeStyle = 'rgba(242,227,194,0.35)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const cx = 386 + i * 58, cy = 583;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20); ctx.lineTo(cx + 24, cy); ctx.lineTo(cx, cy + 20); ctx.lineTo(cx - 24, cy);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  if (s.rugLifted) {
    // folded-back corner and the clean, key-shaped patch
    ctx.fillStyle = '#6e343c';
    ctx.beginPath(); ctx.moveTo(772, 542); ctx.lineTo(820, 624); ctx.lineTo(716, 624); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6a48';
    ctx.beginPath(); ctx.moveTo(772, 542); ctx.lineTo(788, 590); ctx.lineTo(716, 624); ctx.closePath(); ctx.fill();
    label(ctx, 'brass key was here', 742, 606, { size: 12, color: 'rgba(242,227,194,0.85)' });
  } else {
    // one corner curls, and something glints beneath it
    ctx.fillStyle = '#7a3a42';
    ctx.beginPath(); ctx.moveTo(820, 624); ctx.lineTo(756, 624); ctx.lineTo(820, 566); ctx.closePath(); ctx.fill();
    const glint = 0.55 + 0.45 * Math.sin(t * 3.2);
    ctx.fillStyle = `rgba(255,233,168,${glint})`;
    ctx.beginPath(); ctx.arc(798, 606, 4.5, 0, Math.PI * 2); ctx.fill();
    label(ctx, 'a corner curls…', 726, 610, { size: 13, color: 'rgba(242,227,194,0.9)' });
  }
}

// ----------------------------------------------------------------- door ----
function lockPlate(ctx, x, y, w, h, title, open) {
  fill(ctx, 'rgba(0,0,0,0.45)', x + 3, y + 4, w, h);
  vGrad(ctx, x, y, w, h, [[0, '#2c3a40'], [1, '#1a262c']]);
  ctx.strokeStyle = open ? PALETTE.green : PALETTE.brass;
  ctx.lineWidth = 2.5;
  roundRect(ctx, x, y, w, h, 8); ctx.stroke();
  label(ctx, title, x + w / 2, y + 15, { size: 13, color: open ? PALETTE.green : PALETTE.brassBright, weight: 700, spacing: 1 });
  label(ctx, open ? 'OPEN' : 'LOCKED', x + w / 2, y + h - 9,
    { size: 10, color: open ? PALETTE.green : 'rgba(242,227,194,0.65)', weight: 700, spacing: 2 });
}
function drawDoor(ctx, s) {
  const { x, y, w, h } = DOOR;
  fill(ctx, PALETTE.woodDark, x - 14, y - 14, w + 28, h + 14);        // frame
  if (s.doorOpen) {
    // lamplight from the hall beyond, door swung wide
    const hall = ctx.createLinearGradient(x, y, x + w, y + h);
    hall.addColorStop(0, '#f7dfae'); hall.addColorStop(0.6, '#e8b96a'); hall.addColorStop(1, '#b97e34');
    ctx.fillStyle = hall; ctx.fillRect(x, y, w, h);
    // a lamplit hall: arched window, hanging lamp, boards running away
    ctx.fillStyle = 'rgba(90,61,34,0.9)';
    ctx.beginPath();
    ctx.moveTo(x + 62, y + 300); ctx.lineTo(x + 62, y + 150);
    ctx.quadraticCurveTo(x + w / 2, y + 92, x + w - 62, y + 150);
    ctx.lineTo(x + w - 62, y + 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7dfae';
    ctx.beginPath();
    ctx.moveTo(x + 72, y + 292); ctx.lineTo(x + 72, y + 156);
    ctx.quadraticCurveTo(x + w / 2, y + 106, x + w - 72, y + 156);
    ctx.lineTo(x + w - 72, y + 292); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,61,34,0.8)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 112); ctx.lineTo(x + w / 2, y + 292); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 72, y + 214); ctx.lineTo(x + w - 72, y + 214); ctx.stroke();
    const hallLamp = ctx.createRadialGradient(x + w / 2, y + 352, 4, x + w / 2, y + 352, 90);
    hallLamp.addColorStop(0, 'rgba(255,240,200,0.95)'); hallLamp.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = hallLamp; ctx.fillRect(x, y + 262, w, 180);
    ctx.fillStyle = '#5a3d22';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 352, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,61,34,0.75)'; ctx.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 24 + i * 38, y + h); ctx.lineTo(x + 66 + i * 16, y + 404); ctx.stroke();
    }
    const spill = ctx.createRadialGradient(x + w / 2, y + h, 10, x + w / 2, y + h, 340);
    spill.addColorStop(0, 'rgba(255,214,140,0.4)'); spill.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = spill; ctx.fillRect(x - 220, y + 180, 560, 452);
    label(ctx, 'the way out', x + w / 2, y + 84, { size: 22, color: '#5a3d22', weight: 700 });
    return;
  }
  vGrad(ctx, x, y, w, h, [[0, '#4e3418'], [0.5, '#3f2a12'], [1, '#2e1c0a']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * (w / 4), y); ctx.lineTo(x + i * (w / 4), y + h); ctx.stroke(); }
  ctx.strokeStyle = PALETTE.woodLight; ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 14, y + 16, w - 28, 62);
  label(ctx, 'THREE LOCKS', x + w / 2, y + 38, { size: 17, color: PALETTE.cream, weight: 700, spacing: 2 });
  label(ctx, 'keypad · dial · key', x + w / 2, y + 60, { size: 13, color: 'rgba(242,227,194,0.75)' });

  // lock 1 — keypad
  lockPlate(ctx, 1052, 196, 74, 104, 'KEYPAD', s.keypadOpen);
  const lampColor = s.keypadOpen ? PALETTE.green : s.keypadPowered ? PALETTE.amber : '#5a4a3a';
  ctx.fillStyle = lampColor;
  ctx.beginPath(); ctx.arc(1089, 232, 6, 0, Math.PI * 2); ctx.fill();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    fill(ctx, s.keypadPowered || s.keypadOpen ? '#46565e' : '#26333a', 1066 + c * 17, 242 + r * 13, 13, 10);
  }

  // lock 2 — rotary dial
  lockPlate(ctx, 1140, 196, 74, 104, 'DIAL', s.dialOpen);
  const dcx = 1177, dcy = 252;
  ctx.fillStyle = '#10181c';
  ctx.beginPath(); ctx.arc(dcx, dcy, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2.5; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = 'rgba(242,227,194,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dcx + Math.sin(a) * 20, dcy - Math.cos(a) * 20);
    ctx.lineTo(dcx + Math.sin(a) * 25, dcy - Math.cos(a) * 25);
    ctx.stroke();
  }
  const da = (s.dialValue / 60) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(dcx, dcy); ctx.lineTo(dcx + Math.sin(da) * 19, dcy - Math.cos(da) * 19); ctx.stroke();
  for (let i = 0; i < 2; i++) {                                        // sequence pips
    ctx.fillStyle = s.dialOpen || s.dialStep > i ? PALETTE.green : 'rgba(242,227,194,0.35)';
    ctx.beginPath(); ctx.arc(dcx - 9 + i * 18, 284, 4, 0, Math.PI * 2); ctx.fill();
  }

  // lock 3 — iron keyhole
  lockPlate(ctx, 1086, 356, 88, 84, 'IRON KEY', s.keyholeOpen);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(1130, 392, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(1130, 388, 6, 0, Math.PI * 2); ctx.fill();
  fill(ctx, PALETTE.ink, 1126, 388, 8, 16);
  if (s.keyholeOpen) label(ctx, 'key turned', 1130, 424, { size: 11, color: PALETTE.green });

  // handle + bolts
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 26, 478); ctx.lineTo(x + 66, 478); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(x + 24, 478, 9, 0, Math.PI * 2); ctx.fill();
  const bolts = [s.keypadOpen, s.dialOpen, s.keyholeOpen];
  bolts.forEach((open, i) => {
    fill(ctx, open ? PALETTE.green : '#6b4a3a', x + w - 12, 248 + i * 92, open ? 4 : 12, 16);
  });
  label(ctx, bolts.every(Boolean) ? 'click the handle — go' : 'the door will not budge yet',
    x + w / 2, y + h - 26, { size: 13, color: 'rgba(242,227,194,0.8)' });
}

// ----------------------------------------------------------------- room ----
export function drawRoom(ctx, s, t, hoverId) {
  drawShell(ctx, t);
  drawWindow(ctx, t);
  drawBookshelf(ctx);
  drawPainting(ctx, s);
  drawGrandfatherClock(ctx, s, t);
  drawSafeAndPlant(ctx);
  drawRug(ctx, s, t);
  drawDesk(ctx, s, t);
  drawDoor(ctx, s);
  // unease at the edges
  const vig = ctx.createRadialGradient(640, 340, 380, 640, 340, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2,10,14,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, HUD_H, VIEW_W, TRAY_Y - HUD_H);
  if (hoverId && !s.panel && !s.won) {
    const h = HOTSPOTS.find((spot) => spot.id === hoverId);
    if (h) {
      ctx.strokeStyle = 'rgba(238,194,94,0.9)';
      ctx.lineWidth = 2.5;
      roundRect(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 10);
      ctx.stroke();
      ctx.fillStyle = 'rgba(238,194,94,0.08)';
      roundRect(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 10);
      ctx.fill();
    }
  }
}
