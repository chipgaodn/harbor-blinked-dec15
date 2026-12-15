// The Harbor That Blinked — a spot-the-difference hunt across three lantern-lit harbors.
// Click a difference in either picture (or steer the ring with arrow keys and press Enter).
// A find rings both copies in gold; a wrong click shakes the harbor and costs five seconds.
// H spends a hint, R restarts the harbor, N sails to the next one once it is solved.

import { LEVELS, DIFFERENCES, PANEL } from './levels.js';
import { drawHarborScene } from './scene.js';
import { stageShot } from './shots.js';
import { playFindChime, playWrongThud, playHintBell, playHarborSolved, playTimeWarning } from './audio.js';

const W = 1280, H = 720;
const PANEL_X = [36, 654], PANEL_Y = 108;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const frozen = shotName !== null;

const state = {
  level: 0, found: new Set(), mistakes: 0, hintsLeft: 3, hintId: null, hintUntil: 0,
  score: 0, timeLeft: LEVELS[0].time, phase: 'playing', paused: false,
  wrong: [], sparkles: [], shakeUntil: 0, cursor: null, hover: null, lastTickSecond: -1,
  message: 'Click a difference in either picture',
};

function level() { return LEVELS[state.level]; }
function remaining() { return level().diffs.length - state.found.size; }

function startLevel(index, keepScore = true) {
  state.level = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintId = null;
  state.timeLeft = LEVELS[index].time;
  state.phase = 'playing';
  state.paused = false;
  state.wrong = [];
  if (!keepScore) state.score = 0;
  state.message = `${LEVELS[index].name}: find ${LEVELS[index].diffs.length} differences`;
  announce();
}

function announce() {
  statusEl.textContent = `${level().name}. ${state.found.size} found, ${remaining()} remain. ${state.message}`;
}

function applyShot() {
  const s = stageShot(shotName);
  state.level = s.level;
  state.found = new Set(s.found);
  state.timeLeft = s.timeLeft;
  state.score = s.score;
  state.mistakes = s.mistakes;
  state.hintsLeft = s.hintsLeft;
  if (s.hint) { state.hintId = s.hint; state.hintUntil = Infinity; }
  if (s.wrong) state.wrong = [{ ...s.wrong, at: 0 }];
  if (s.cursor) state.cursor = s.cursor;
  state.message = 'Click a difference in either picture';
}

function markAt(panel, x, y, now) {
  if (state.phase !== 'playing' || state.paused) return;
  const hit = level().diffs.find((id) => {
    if (state.found.has(id)) return false;
    const d = DIFFERENCES[id];
    return Math.hypot(x - d.x, y - d.y) <= d.r * level().radius;
  });
  if (hit) {
    state.found.add(hit);
    state.score += 100;
    if (state.hintId === hit) state.hintId = null;
    const d = DIFFERENCES[hit];
    for (const p of [0, 1]) {
      for (let i = 0; i < 14; i++) {
        state.sparkles.push({
          x: PANEL_X[p] + d.x, y: PANEL_Y + d.y,
          vx: Math.cos(i / 14 * Math.PI * 2) * (40 + (i % 4) * 22),
          vy: Math.sin(i / 14 * Math.PI * 2) * (40 + (i % 4) * 22) - 24,
          at: now,
        });
      }
    }
    playFindChime(state.found.size);
    state.message = `Found: ${d.label}!`;
    if (remaining() === 0) {
      const bonus = Math.ceil(state.timeLeft) * 5;
      state.score += bonus;
      state.phase = state.level === LEVELS.length - 1 ? 'won' : 'solved';
      state.message = `Harbor solved! Time bonus +${bonus}`;
      playHarborSolved();
    }
  } else {
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrong.push({ panel, x, y, at: now });
    state.shakeUntil = now + 0.35;
    state.message = 'No difference there — five seconds gone';
    playWrongThud();
  }
  announce();
}

function useHint(now) {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = level().diffs.filter((id) => !state.found.has(id));
  if (!unfound.length) return;
  state.hintsLeft -= 1;
  state.timeLeft = Math.max(0, state.timeLeft - 10);
  state.hintId = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = now + 3.2;
  state.message = 'A hint bell rings over one hiding place (−10s)';
  playHintBell();
  announce();
}

const BUTTONS = [
  { id: 'hint', label: 'Hint (H)', x: 872, y: 636, w: 118, h: 46 },
  { id: 'restart', label: 'Restart (R)', x: 1002, y: 636, w: 132, h: 46 },
  { id: 'next', label: 'Next harbor ▸', x: 1146, y: 636, w: 118, h: 46 },
];

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2, oy = (rect.height - H * scale) / 2;
  return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
}

canvas.addEventListener('pointermove', (event) => { state.hover = toLogical(event); });
canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  const now = performance.now() / 1000;
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.id === 'hint') useHint(now);
      if (b.id === 'restart') startLevel(state.level);
      if (b.id === 'next' && state.phase === 'solved') startLevel(state.level + 1);
      return;
    }
  }
  for (const panel of [0, 1]) {
    const x = p.x - PANEL_X[panel], y = p.y - PANEL_Y;
    if (x >= 0 && x <= PANEL.width && y >= 0 && y <= PANEL.height) {
      state.cursor = { panel, x, y };
      markAt(panel, x, y, now);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const now = performance.now() / 1000;
  const key = event.key.toLowerCase();
  if (!state.cursor) state.cursor = { panel: 0, x: PANEL.width / 2, y: PANEL.height / 2 };
  const step = event.shiftKey ? 6 : 22;
  if (event.key === 'ArrowLeft') state.cursor.x = Math.max(0, state.cursor.x - step);
  else if (event.key === 'ArrowRight') state.cursor.x = Math.min(PANEL.width, state.cursor.x + step);
  else if (event.key === 'ArrowUp') state.cursor.y = Math.max(0, state.cursor.y - step);
  else if (event.key === 'ArrowDown') state.cursor.y = Math.min(PANEL.height, state.cursor.y + step);
  else if (event.key === 'Tab') { state.cursor.panel = 1 - state.cursor.panel; event.preventDefault(); }
  else if (event.key === 'Enter' || event.key === ' ') markAt(state.cursor.panel, state.cursor.x, state.cursor.y, now);
  else if (key === 'h') useHint(now);
  else if (key === 'r') startLevel(state.level);
  else if (key === 'n' && state.phase === 'solved') startLevel(state.level + 1);
  else if (key === 'p') state.paused = !state.paused;
});

function drawMarker(panel, d, now) {
  const x = PANEL_X[panel] + d.x, y = PANEL_Y + d.y;
  const r = Math.max(27, d.r - 3);
  ctx.save();
  ctx.shadowColor = '#ffd94d'; ctx.shadowBlur = 14;
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, y, r + 4.5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6e4a00'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + r * 0.72 - 5, y - r * 0.72);
  ctx.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 4);
  ctx.lineTo(x + r * 0.72 + 5.5, y - r * 0.72 - 4.5);
  ctx.stroke();
}

function drawHud(now) {
  const g = ctx.createLinearGradient(0, 0, 0, 100);
  g.addColorStop(0, '#141c42'); g.addColorStop(1, '#0d1330');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 100);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9be';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('The Harbor That Blinked', 36, 34);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#aebbe8';
  ctx.fillText(`Harbor ${state.level + 1} of ${LEVELS.length} · ${level().name}`, 38, 70);
  // The counter the whole hunt hangs on: found, and how many still hide.
  const pillX = 470, pillW = 340;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.roundRect(pillX, 18, pillW, 64, 32); ctx.fill();
  ctx.fillStyle = '#3a2a00';
  ctx.textAlign = 'center';
  ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText(`${state.found.size} FOUND · ${remaining()} REMAIN`, pillX + pillW / 2, 51);
  // Timer and score, right-aligned; the timer bar drains and reddens.
  const secs = Math.ceil(state.timeLeft);
  ctx.textAlign = 'right';
  ctx.fillStyle = secs <= 20 ? '#ff8a7a' : '#ffe9be';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 1244, 34);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#aebbe8';
  ctx.fillText(`score ${state.score} · mistakes ${state.mistakes} · hints ${state.hintsLeft}`, 1244, 70);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(880, 84, 364, 7, 3.5); ctx.fill();
  ctx.fillStyle = secs <= 20 ? '#ff6a55' : '#2ea8a0';
  ctx.beginPath();
  ctx.roundRect(880, 84, 364 * Math.max(0, state.timeLeft / level().time), 7, 3.5);
  ctx.fill();
  // Progress dots for the three harbors.
  LEVELS.forEach((_, i) => {
    ctx.fillStyle = i < state.level ? '#2ea8a0' : i === state.level ? '#ffd94d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(402 + i * 24, 70, 7, 0, Math.PI * 2); ctx.fill();
  });
}

function drawBottomBar() {
  ctx.fillStyle = '#0d1330'; ctx.fillRect(0, 616, W, H - 616);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9be';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(state.message, 36, 646);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#8fa0d8';
  ctx.fillText('Click either picture · arrows + Enter · Tab switches picture · wrong click −5s · hint −10s', 36, 680);
  for (const b of BUTTONS) {
    const enabled = b.id !== 'next' || state.phase === 'solved';
    ctx.fillStyle = enabled ? '#22306b' : 'rgba(34,48,107,0.4)';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = enabled ? '#ffd94d' : 'rgba(255,217,77,0.3)';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = enabled ? '#ffe9be' : 'rgba(255,233,190,0.4)';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
}

function drawOverlay(title, sub) {
  ctx.fillStyle = 'rgba(8,11,30,0.55)';
  ctx.fillRect(0, 100, W, 516);
  ctx.fillStyle = '#141c42';
  ctx.beginPath(); ctx.roundRect(340, 268, 600, 180, 20); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9be';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(title, W / 2, 326);
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = '#aebbe8';
  ctx.fillText(sub, W / 2, 382);
}

function draw(now) {
  const t = frozen ? 2.4 : now;
  ctx.fillStyle = '#0b1026'; ctx.fillRect(0, 0, W, H);
  const shake = now < state.shakeUntil ? Math.sin(now * 70) * 5 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawHarborScene(ctx, PANEL_X[0], PANEL_Y, level(), () => false, t);
  drawHarborScene(ctx, PANEL_X[1], PANEL_Y, level(), (id) => level().diffs.includes(id), t);
  for (const id of state.found) {
    drawMarker(0, DIFFERENCES[id], now);
    drawMarker(1, DIFFERENCES[id], now);
  }
  if (state.hintId && now < state.hintUntil && !state.found.has(state.hintId)) {
    const d = DIFFERENCES[state.hintId];
    const pulse = 27 + Math.sin(t * 5) * 5;
    for (const panel of [0, 1]) {
      ctx.strokeStyle = '#5ae8e0'; ctx.lineWidth = 3.5;
      ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(PANEL_X[panel] + d.x, PANEL_Y + d.y, pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const w of state.wrong) {
    const age = frozen ? 0.15 : now - w.at;
    if (age > 0.9) continue;
    const x = PANEL_X[w.panel] + w.x, y = PANEL_Y + w.y;
    ctx.strokeStyle = `rgba(255,80,70,${1 - age})`;
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
  }
  state.sparkles = state.sparkles.filter((s) => now - s.at < 0.7);
  for (const s of state.sparkles) {
    const age = now - s.at;
    ctx.fillStyle = `rgba(255,217,77,${1 - age / 0.7})`;
    ctx.beginPath();
    ctx.arc(s.x + s.vx * age, s.y + s.vy * age + 90 * age * age, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.cursor) {
    const x = PANEL_X[state.cursor.panel] + state.cursor.x;
    const y = PANEL_Y + state.cursor.y;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 27, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 27, y);
    ctx.moveTo(x, y - 27); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 27);
    ctx.stroke();
  }
  ctx.restore();
  drawHud(now);
  drawBottomBar();
  if (state.paused) drawOverlay('Paused', 'Press P to keep hunting');
  else if (state.phase === 'solved') drawOverlay(`${level().name} solved!`, `Score ${state.score} — press N for the next harbor`);
  else if (state.phase === 'won') drawOverlay('Every harbor solved!', `Final score ${state.score} — press R to hunt again`);
  else if (state.phase === 'timeout') drawOverlay('The tide came in…', `${remaining()} differences stayed hidden — press R to retry`);
}

let last = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;
  if (!frozen && state.phase === 'playing' && !state.paused) {
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    const secs = Math.ceil(state.timeLeft);
    if (secs <= 10 && secs !== state.lastTickSecond && secs > 0) playTimeWarning();
    state.lastTickSecond = secs;
    if (state.timeLeft <= 0) {
      state.phase = 'timeout';
      state.message = 'Time up — the harbor keeps its secrets';
      announce();
    }
  }
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw(frozen ? 2.4 : now);
  requestAnimationFrame(frame);
}

if (frozen) applyShot();
announce();
requestAnimationFrame(frame);
