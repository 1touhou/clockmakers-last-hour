// main.js — the shell: canvas sizing, the animation loop, and routing
// pointer and keyboard events into state.js transitions, answering each
// with the sound audio.js synthesizes for it. Rendering is room.js (the
// room) plus panels.js (HUD, tray, zooms); ?shot= scenes come from shots.js.

import { isMuted, playSound, toggleMute } from './audio.js';
import { VIEW_H, VIEW_W, hotspotAt, hudButtonAt, keyAction, pointIn, slotAt } from './input.js';
import { drawHud, drawMessage, drawPanel, drawTooltip, drawTray, drawWin, panelButtons } from './panels.js';
import { drawRoom } from './room.js';
import { stageShot } from './shots.js';
import {
  clockAdjust, createState, dialSet, dialTurn, interact, keypadPress,
  requestHint, selectItem,
} from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createState();
const shotName = new URLSearchParams(location.search).get('shot');
const shot = shotName ? stageShot(state, shotName) : null;

let mouse = shot?.mouse ?? null;
let hoverId = shot?.hoverId ?? null;
let hoverLabel = null;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
}
window.addEventListener('resize', resize);
resize();

// The logical 1280x720 room, letterboxed into whatever window it gets.
function viewTransform() {
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  return {
    scale,
    ox: (canvas.width - VIEW_W * scale) / 2,
    oy: (canvas.height - VIEW_H * scale) / 2,
  };
}
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  const { scale, ox, oy } = viewTransform();
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}

function apply(result) {
  if (result?.sound) playSound(result.sound);
}

function doRestart() {
  const keepMuted = isMuted();
  state = createState();
  if (keepMuted !== isMuted()) toggleMute();
  playSound('paper');
}

function panelButtonAction(id) {
  if (id === 'close') { state.panel = null; playSound('soft'); return; }
  if (id === 'restart') { doRestart(); return; }
  if (id.startsWith('kp-')) apply(keypadPress(state, id.slice(3) === 'fuse' ? 'fuse' : id.slice(3)));
  else if (id.startsWith('dial-')) {
    if (id === 'dial-set') apply(dialSet(state));
    else apply(dialTurn(state, Number(id.slice(5))));
  } else if (id.startsWith('clock-')) {
    const field = id[6] === 'h' ? 'hour' : 'minute';
    apply(clockAdjust(state, field, id.endsWith('+') ? 1 : -1));
  }
}

canvas.addEventListener('pointermove', (event) => {
  if (shot) return;
  mouse = toLogical(event);
  hoverLabel = null;
  hoverId = null;
  const button = panelButtons(state).find((b) => pointIn(b, mouse.x, mouse.y));
  const hud = hudButtonAt(mouse.x, mouse.y);
  const item = slotAt(state, mouse.x, mouse.y);
  const spot = !state.panel && !state.won ? hotspotAt(mouse.x, mouse.y) : null;
  if (button) hoverLabel = button.label;
  else if (hud) hoverLabel = hud.label;
  else if (item) hoverLabel = item === 'tornNote' ? 'Torn note — click to read' : 'Click to hold, then click its lock';
  else if (spot) { hoverId = spot.id; hoverLabel = spot.label(state); }
  canvas.style.cursor = button || hud || item || spot ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  if (shot) return;
  const { x, y } = toLogical(event);
  const hud = hudButtonAt(x, y);
  if (hud) {
    if (hud.id === 'hint') apply(requestHint(state));
    else if (hud.id === 'restart') doRestart();
    else if (hud.id === 'mute') { toggleMute(); playSound('soft'); }
    return;
  }
  const button = panelButtons(state).find((b) => pointIn(b, x, y));
  if (button) { panelButtonAction(button.id); return; }
  if (state.panel) { state.panel = null; playSound('soft'); return; }  // click the dim to step back
  const item = slotAt(state, x, y);
  if (item) { apply(selectItem(state, item)); return; }
  const spot = hotspotAt(x, y);
  if (spot) apply(interact(state, spot.id));
});

window.addEventListener('keydown', (event) => {
  if (shot) return;
  const action = keyAction(event, state);
  if (!action) return;
  event.preventDefault();
  if (action.type === 'close-panel') { state.panel = null; playSound('soft'); }
  else if (action.type === 'hint') apply(requestHint(state));
  else if (action.type === 'restart') doRestart();
  else if (action.type === 'mute') { toggleMute(); playSound('soft'); }
  else if (action.type === 'keypad') apply(keypadPress(state, action.key));
  else if (action.type === 'dial-turn') apply(dialTurn(state, action.delta));
  else if (action.type === 'dial-set') apply(dialSet(state));
  else if (action.type === 'clock') apply(clockAdjust(state, action.field, action.delta));
});

let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.1, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!shot && !state.won) state.elapsed += dt;
  if (state.keypadShake > 0) state.keypadShake = Math.max(0, state.keypadShake - dt * 2.4);
  const t = shot ? shot.t : stamp / 1000;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#06141a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const { scale, ox, oy } = viewTransform();
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, VIEW_W, VIEW_H);
  ctx.clip();
  drawRoom(ctx, state, t, hoverId);
  drawPanel(ctx, state);
  if (state.won) drawWin(ctx, state);
  drawHud(ctx, state, isMuted());
  drawTray(ctx, state);
  drawMessage(ctx, state);
  if (!shot) drawTooltip(ctx, hoverLabel, mouse);
  else if (hoverLabel) drawTooltip(ctx, hoverLabel, mouse);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for headless checks; harmless in play.
window.__clockmaker = { get state() { return state; } };
