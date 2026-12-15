// Double Take — a spot-the-difference hunt across four hand-painted scenes.
// Click either picture to mark a difference: a numbered ring lands on both
// panels at once. Wrong clicks cost five seconds, hints pulse a shrinking
// ring around a remaining difference, and a streak multiplier rewards fast
// consecutive finds. Keyboard hunters move a crosshair with the arrow keys
// and mark with Enter; the mirror cursor always shows where you are aiming
// in the twin picture.
import { SCENES, W, H } from './scenes.js';
import { paintScene } from './paint.js';
import { sfxFind, sfxMiss, sfxHint, sfxTick, sfxClear, sfxLose, toggleMute, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const left = $('left'), right = $('right');
const lctx = left.getContext('2d'), rctx = right.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const state = {
  scene: 0,
  found: new Set(),
  score: 0,
  streak: 1,
  lastFindAt: 0,
  timeLeft: 0,
  hints: 3,
  mistakes: 0,
  playing: false,
  paused: false,
  cleared: new Set(),
  hover: null,          // {x, y, side} in picture space
  crosshair: { x: W / 2, y: H / 2, on: false },
  marks: [],            // {diff, at} in find order
  misses: [],           // {x, y, side, at}
  hintMark: null,       // {diff, at}
  sparks: [],           // celebration particles
  startedAt: 0,
};

function scene() { return SCENES[state.scene]; }
function changedSet() { return new Set(scene().diffs.map((d) => d.id)); }

function toast(msg, bad = false) {
  const t = $('toast');
  t.textContent = msg;
  t.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.className = ''; }, 2100);
}

function fmt(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function refreshHud() {
  const s = scene(), total = s.diffs.length, found = state.found.size;
  $('sceneName').textContent = `${s.tag} — ${s.name}`;
  $('remain').textContent = total - found;
  $('remain').parentElement.classList.toggle('last-one', total - found === 1 && state.playing);
  $('foundCount').textContent = `${found} / ${total}`;
  $('clock').textContent = fmt(state.timeLeft);
  $('clock').parentElement.classList.toggle('danger', state.playing && state.timeLeft <= 20);
  $('score').textContent = state.score;
  $('streak').textContent = `×${state.streak}`;
  $('hints').textContent = state.hints;
  $('hintBtn').disabled = state.hints <= 0 || !state.playing;
  const prog = $('progress');
  prog.innerHTML = '';
  s.diffs.forEach((d) => {
    const pip = document.createElement('div');
    pip.className = 'pip' + (state.found.has(d.id) ? ' on' : '');
    prog.appendChild(pip);
  });
  document.querySelectorAll('#levels button').forEach((b, i) => {
    b.classList.toggle('on', i === state.scene);
    b.querySelector('.done').textContent = state.cleared.has(i) ? ' ✓' : '';
  });
}

function buildLevelBar() {
  const nav = $('levels');
  SCENES.forEach((s, i) => {
    const b = document.createElement('button');
    b.innerHTML = `${i + 1}. ${s.name}<span class="done"></span>`;
    b.title = s.blurb;
    b.addEventListener('click', () => startScene(i, true));
    nav.appendChild(b);
  });
}

function showOverlay(html) {
  const o = $('overlay');
  o.innerHTML = html ? `<div class="card">${html}</div>` : '';
  o.classList.toggle('show', !!html);
  const primary = o.querySelector('.primary');
  if (primary) primary.focus();
}

function startScene(i, announce = false) {
  state.scene = i;
  state.found = new Set();
  state.marks = [];
  state.misses = [];
  state.sparks = [];
  state.hintMark = null;
  state.hints = 3;
  state.mistakes = 0;
  state.streak = 1;
  state.timeLeft = scene().seconds;
  state.playing = true;
  state.paused = false;
  state.startedAt = performance.now();
  $('pauseBtn').textContent = '⏸';
  showOverlay('');
  if (announce) toast(`${scene().name} — find ${scene().diffs.length} differences!`);
  refreshHud();
}

function stars() {
  if (state.mistakes === 0 && state.hints === 3) return '★★★';
  if (state.mistakes <= 3) return '★★☆';
  return '★☆☆';
}

function sceneCleared() {
  state.playing = false;
  state.cleared.add(state.scene);
  const bonus = Math.ceil(state.timeLeft) * 5;
  state.score += bonus;
  sfxClear();
  burst(W / 2, H / 2, 90);
  refreshHud();
  const last = state.scene === SCENES.length - 1;
  const allDone = state.cleared.size === SCENES.length;
  showOverlay(`
    <div class="stars">${stars()}</div>
    <h2>${allDone ? '🏆 Master of Double Takes!' : 'Scene cleared!'}</h2>
    <p class="big">+${bonus} time bonus · Score ${state.score}</p>
    <p>${allDone
      ? 'Every scene solved. Your eyes miss nothing — play again and chase a flawless run.'
      : `You found all ${scene().diffs.length} differences in ${scene().name} with ${fmt(state.timeLeft)} to spare.`}</p>
    ${last || allDone
      ? '<button class="primary" id="ovNext">↻ Play from scene 1</button>'
      : `<button class="primary" id="ovNext">Next scene: ${SCENES[state.scene + 1].name} →</button>`}
    <button id="ovReplay">Replay this scene</button>`);
  $('ovNext').addEventListener('click', () => startScene(allDone || last ? 0 : state.scene + 1, true));
  $('ovReplay').addEventListener('click', () => startScene(state.scene, true));
}

function timeUp() {
  state.playing = false;
  sfxLose();
  const leftCount = scene().diffs.length - state.found.size;
  showOverlay(`
    <h2>⏰ Time's up!</h2>
    <p class="big">${leftCount} difference${leftCount === 1 ? '' : 's'} still hiding</p>
    <p>The unfound ones are ringed in pink on both pictures — study them, then hunt again.</p>
    <button class="primary" id="ovRetry">↻ Try ${scene().name} again</button>`);
  $('ovRetry').addEventListener('click', () => startScene(state.scene, true));
  refreshHud();
}

function burst(x, y, n) {
  const cols = ['#ffd166', '#ff8fa3', '#06d6a0', '#8ecae6', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 260;
    state.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, at: performance.now(), col: cols[i % cols.length] });
  }
}

function markAt(x, y, side) {
  if (!state.playing || state.paused) return;
  const now = performance.now();
  const hit = scene().diffs.find((d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    state.marks.push({ diff: hit, at: now });
    state.streak = now - state.lastFindAt < 9000 && state.lastFindAt ? Math.min(5, state.streak + 1) : 1;
    state.lastFindAt = now;
    const gained = 100 * state.streak;
    state.score += gained;
    if (state.hintMark && state.hintMark.diff.id === hit.id) state.hintMark = null;
    sfxFind(state.streak);
    burst(hit.x, hit.y, 14);
    const remain = scene().diffs.length - state.found.size;
    toast(remain ? `✓ ${hit.label}  +${gained} · ${remain} left` : `✓ ${hit.label}  +${gained}`);
    refreshHud();
    if (remain === 0) setTimeout(sceneCleared, 650);
  } else {
    const already = scene().diffs.find((d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) { toast('Already found that one!'); return; }
    state.mistakes += 1;
    state.streak = 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.misses.push({ x, y, side, at: now });
    sfxMiss();
    toast('✗ Nothing changed there — −5 seconds', true);
    refreshHud();
    if (state.timeLeft <= 0) timeUp();
  }
}

function useHint() {
  if (!state.playing || state.paused || state.hints <= 0) return;
  const remaining = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hintMark = { diff: remaining[Math.floor(Math.random() * remaining.length)], at: performance.now() };
  sfxHint();
  toast('💡 Watch the shrinking ring… (−40)');
  refreshHud();
}

function togglePause() {
  if (!state.playing) return;
  state.paused = !state.paused;
  $('pauseBtn').textContent = state.paused ? '▶' : '⏸';
  showOverlay(state.paused
    ? '<h2>⏸ Paused</h2><p>The pictures are waiting. No peeking at the clock.</p><button class="primary" id="ovResume">Resume hunt</button>'
    : '');
  if (state.paused) $('ovResume').addEventListener('click', togglePause);
}

/* ---------------- drawing overlays on each panel ---------------- */
function ring(c, x, y, r, stroke, width, dash) {
  c.save();
  c.strokeStyle = stroke; c.lineWidth = width;
  if (dash) c.setLineDash(dash);
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 4;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.restore();
}

function drawPanel(c, side, now) {
  paintScene(c, scene().id, side === 'right' ? changedSet() : new Set());
  // found markers: numbered rings on BOTH panels
  state.marks.forEach((m, i) => {
    const age = (now - m.at) / 1000;
    const pop = age < 0.35 ? 1 + Math.sin(age / 0.35 * Math.PI) * 0.35 : 1;
    const r = Math.max(26, m.diff.r * 0.72) * pop;
    ring(c, m.diff.x, m.diff.y, r, '#ffffff', 7);
    ring(c, m.diff.x, m.diff.y, r, '#06d6a0', 4);
    c.fillStyle = '#06d6a0';
    c.beginPath(); c.arc(m.diff.x + r * 0.72, m.diff.y - r * 0.72, 13, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#07332a'; c.font = '800 14px "Trebuchet MS", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(i + 1), m.diff.x + r * 0.72, m.diff.y - r * 0.72 + 1);
  });
  // reveal unfound after time up
  if (!state.playing && state.found.size && state.found.size < scene().diffs.length && state.timeLeft <= 0) {
    scene().diffs.filter((d) => !state.found.has(d.id)).forEach((d) => {
      ring(c, d.x, d.y, Math.max(26, d.r * 0.72), '#ff5d8f', 4, [8, 6]);
    });
  }
  // hint ring shrinks onto its difference
  if (state.hintMark) {
    const age = (now - state.hintMark.at) / 1000;
    if (age > 2.8) state.hintMark = null;
    else {
      const d = state.hintMark.diff;
      const r = 108 - Math.min(1, age / 1.7) * (108 - Math.max(30, d.r * 0.8));
      ring(c, d.x, d.y, r, 'rgba(255,209,102,.95)', 4, [12, 8]);
      ring(c, d.x, d.y, r * 0.55, 'rgba(255,209,102,.55)', 3, [6, 8]);
    }
  }
  // wrong-click crosses fade out
  state.misses = state.misses.filter((m) => now - m.at < 900);
  state.misses.filter((m) => m.side === side).forEach((m) => {
    const a = 1 - (now - m.at) / 900;
    c.save(); c.globalAlpha = a; c.strokeStyle = '#ff3355'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(m.x - 15, m.y - 15); c.lineTo(m.x + 15, m.y + 15);
    c.moveTo(m.x + 15, m.y - 15); c.lineTo(m.x - 15, m.y + 15);
    c.stroke(); c.restore();
  });
  // mirror cursor: ghost ring in the twin, solid ring where you aim
  const aim = state.crosshair.on ? state.crosshair : state.hover;
  if (aim && state.playing && !state.paused) {
    const mine = state.crosshair.on || state.hover.side === side;
    ring(c, aim.x, aim.y, 24, mine ? 'rgba(255,255,255,.95)' : 'rgba(255,209,102,.9)', mine ? 3 : 3.5, mine ? null : [7, 6]);
    c.fillStyle = mine ? '#fff' : '#ffd166';
    c.beginPath(); c.arc(aim.x, aim.y, 3, 0, 7); c.fill();
  }
  // celebration sparks (drawn on both panels, they live in picture space)
  state.sparks = state.sparks.filter((p) => now - p.at < 1100);
  state.sparks.forEach((p) => {
    const t = (now - p.at) / 1000;
    const x = p.x + p.vx * t, y = p.y + p.vy * t + 260 * t * t;
    c.save(); c.globalAlpha = Math.max(0, 1 - t / 1.1); c.fillStyle = p.col;
    c.beginPath(); c.arc(x, y, 4.5 - t * 2.5, 0, 7); c.fill(); c.restore();
  });
}

let lastTick = performance.now();
let lastWholeSec = -1;
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.playing && !state.paused && !SHOT) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== lastWholeSec) {
      lastWholeSec = whole;
      if (whole <= 10 && whole > 0) sfxTick();
      refreshHud();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeUp(); }
  }
  drawPanel(lctx, 'left', now);
  drawPanel(rctx, 'right', now);
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */
function toPicture(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) / rect.width * W,
    y: (ev.clientY - rect.top) / rect.height * H,
  };
}
[[left, 'left'], [right, 'right']].forEach(([canvas, side]) => {
  canvas.addEventListener('pointermove', (ev) => {
    const p = toPicture(canvas, ev);
    state.hover = { ...p, side };
    state.crosshair.on = false;
  });
  canvas.addEventListener('pointerleave', () => { if (state.hover && state.hover.side === side) state.hover = null; });
  canvas.addEventListener('pointerdown', (ev) => {
    const p = toPicture(canvas, ev);
    markAt(p.x, p.y, side);
  });
});

$('hintBtn').addEventListener('click', useHint);
$('pauseBtn').addEventListener('click', togglePause);
$('restartBtn').addEventListener('click', () => startScene(state.scene, true));
$('soundBtn').addEventListener('click', () => { $('soundBtn').textContent = toggleMute() ? '🔇' : '🔊'; });

document.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p') togglePause();
  else if (k === 'r') startScene(state.scene, true);
  else if (k === 'm') $('soundBtn').click();
  else if (k >= '1' && k <= '4') startScene(Number(k) - 1, true);
  else if (k.startsWith('arrow')) {
    ev.preventDefault();
    state.crosshair.on = true;
    const step = ev.shiftKey ? 42 : 14;
    if (k === 'arrowleft') state.crosshair.x = Math.max(8, state.crosshair.x - step);
    if (k === 'arrowright') state.crosshair.x = Math.min(W - 8, state.crosshair.x + step);
    if (k === 'arrowup') state.crosshair.y = Math.max(8, state.crosshair.y - step);
    if (k === 'arrowdown') state.crosshair.y = Math.min(H - 8, state.crosshair.y + step);
  } else if ((k === 'enter' || k === ' ') && state.crosshair.on) {
    ev.preventDefault();
    markAt(state.crosshair.x, state.crosshair.y, 'left');
  }
});

/* ---------------- screenshot staging (?shot=…) ----------------
   Each shot plays the real game forward: it starts a scene and marks real
   differences through markAt, so the frame is exactly what a player sees. */
function stageShot(name) {
  const plan = {
    play: { scene: 0, find: [0, 3, 4], hint: true, score: 0, time: 96 },
    harbor: { scene: 1, find: [0, 1, 4, 7], hint: false, score: 1250, time: 71 },
    bookshop: { scene: 2, find: [1, 2, 6, 8], hint: true, score: 2600, time: 54 },
    festival: { scene: 3, find: [0, 1, 2, 5, 8], hint: false, score: 4100, time: 38 },
  }[name] || { scene: 0, find: [0, 3, 4], hint: true, score: 0, time: 96 };
  startScene(plan.scene);
  state.score = plan.score;
  plan.find.forEach((idx, i) => {
    const d = scene().diffs[idx];
    state.lastFindAt = performance.now() - 20000; // keep streak honest in shots
    markAt(d.x, d.y, i % 2 ? 'right' : 'left');
  });
  state.timeLeft = plan.time;
  state.hover = { x: 420, y: 300, side: 'left' };
  // Settle the find animations so the staged frame reads cleanly: rings at
  // rest, sparks spent, the hint ring part-way through its shrink.
  state.marks.forEach((m) => { m.at -= 2000; });
  state.sparks = [];
  if (plan.hint) { useHint(); state.hintMark.at -= 850; }
  toast(`✓ ${scene().diffs[plan.find[plan.find.length - 1]].label} · ${scene().diffs.length - plan.find.length} left`);
  refreshHud();
}

buildLevelBar();
if (SHOT) {
  stageShot(SHOT);
} else {
  startScene(0);
  state.playing = false;
  showOverlay(`
    <h2>👀 Double Take</h2>
    <p class="big">Two pictures. A handful of sneaky changes.</p>
    <p>Click either picture where something differs — the ring lands on both.
    Wrong clicks cost 5 seconds. Four scenes, 34 differences, one pair of sharp eyes.</p>
    <button class="primary" id="ovStart">▶ Start hunting</button>`);
  $('ovStart').addEventListener('click', () => startScene(0, true));
  refreshHud();
}
requestAnimationFrame(frame);
