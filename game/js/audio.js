// audio.js — every sound is synthesized with WebAudio oscillators and
// filtered noise. No audio files, no network: clicks with weight, a keypad
// beep, the clock's one deep chime, rain-soft error buzzes.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export const isMuted = () => muted;

// One oscillator note with a soft attack and a natural decay.
function tone(freq, { at = 0, dur = 0.15, type = 'sine', gain = 0.12, slideTo = null } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A short burst of filtered noise: paper, screws, a drawer sliding.
function noise({ at = 0, dur = 0.2, gain = 0.06, cutoff = 1200 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

const SOUNDS = {
  click:  () => tone(620, { dur: 0.06, type: 'triangle', gain: 0.07 }),
  soft:   () => tone(440, { dur: 0.07, type: 'sine', gain: 0.04 }),
  tick:   () => tone(1500, { dur: 0.03, type: 'square', gain: 0.025 }),
  keypad: () => tone(880, { dur: 0.09, type: 'sine', gain: 0.08 }),
  paper:  () => noise({ dur: 0.28, gain: 0.05, cutoff: 2600 }),
  screw:  () => { noise({ dur: 0.5, gain: 0.05, cutoff: 3000 }); tone(220, { at: 0.45, dur: 0.12, type: 'triangle', gain: 0.06 }); },
  drawer: () => { noise({ dur: 0.45, gain: 0.07, cutoff: 700 }); tone(180, { at: 0.4, dur: 0.15, type: 'triangle', gain: 0.08 }); },
  pickup: () => { tone(740, { dur: 0.1, type: 'triangle', gain: 0.09 }); tone(1108, { at: 0.09, dur: 0.16, type: 'triangle', gain: 0.09 }); },
  power:  () => tone(196, { dur: 0.5, type: 'sawtooth', gain: 0.035, slideTo: 392 }),
  clunk:  () => { tone(110, { dur: 0.22, type: 'sine', gain: 0.16 }); noise({ dur: 0.1, gain: 0.06, cutoff: 500 }); },
  unlock: () => { tone(330, { dur: 0.12, type: 'square', gain: 0.05 }); tone(523, { at: 0.1, dur: 0.14, type: 'square', gain: 0.05 }); tone(784, { at: 0.22, dur: 0.3, type: 'triangle', gain: 0.1 }); },
  locked: () => { tone(140, { dur: 0.14, type: 'square', gain: 0.06 }); tone(120, { at: 0.13, dur: 0.18, type: 'square', gain: 0.06 }); },
  error:  () => tone(160, { dur: 0.32, type: 'sawtooth', gain: 0.06, slideTo: 110 }),
  hint:   () => { tone(988, { dur: 0.14, type: 'sine', gain: 0.07 }); tone(1319, { at: 0.13, dur: 0.24, type: 'sine', gain: 0.07 }); },
  chime:  () => {
    // One bell, struck once: fundamental plus two fading partials.
    tone(174, { dur: 2.4, type: 'sine', gain: 0.2 });
    tone(349, { dur: 1.7, type: 'sine', gain: 0.09 });
    tone(523, { dur: 1.1, type: 'sine', gain: 0.045 });
    tone(784, { at: 0.02, dur: 0.7, type: 'sine', gain: 0.02 });
  },
  door:   () => {
    tone(90, { dur: 1.1, type: 'sawtooth', gain: 0.05, slideTo: 150 });
    noise({ dur: 0.9, gain: 0.04, cutoff: 900 });
    tone(523, { at: 0.7, dur: 0.5, type: 'triangle', gain: 0.09 });
    tone(659, { at: 0.95, dur: 0.6, type: 'triangle', gain: 0.09 });
    tone(784, { at: 1.2, dur: 1.0, type: 'triangle', gain: 0.1 });
  },
};

export function playSound(name) {
  const fn = SOUNDS[name] ?? SOUNDS.click;
  try { fn(); } catch { /* audio is decoration; never break the game for it */ }
}
