// Tiny WebAudio harbour: a plucked chime for a find, a low thud for a wrong click, a soft
// bell for a hint, and a little arpeggio when a harbor is solved. No audio files, no network.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playFindChime(foundCount) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98];
  const base = scale[Math.min(foundCount - 1, scale.length - 1)];
  tone(base, 0, 0.5, 'triangle', 0.2);
  tone(base * 2, 0.02, 0.35, 'sine', 0.07);
}

export function playWrongThud() {
  tone(130, 0, 0.22, 'sine', 0.22);
  tone(98, 0.03, 0.28, 'triangle', 0.14);
}

export function playHintBell() {
  tone(1567.98, 0, 0.7, 'sine', 0.1);
  tone(2093, 0.12, 0.6, 'sine', 0.06);
}

export function playHarborSolved() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.13, 0.7, 'triangle', 0.18));
}

export function playTimeWarning() {
  tone(880, 0, 0.12, 'square', 0.05);
}
