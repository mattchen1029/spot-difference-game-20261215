// Tiny WebAudio sound kit for Double Take: soft chimes for a find, a low
// buzz for a miss, a little arpeggio for clearing a scene. Everything is
// synthesised, so the game ships no audio files and makes no requests.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + at;
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function sfxFind(streak = 1) {
  const base = 660 + Math.min(streak, 6) * 60;
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  tone(base * 2, 0.14, 0.36, 'triangle', 0.1);
}
export function sfxMiss() {
  tone(160, 0, 0.22, 'sawtooth', 0.07);
  tone(120, 0.05, 0.26, 'sawtooth', 0.06);
}
export function sfxHint() { tone(1180, 0, 0.18, 'triangle', 0.12); tone(1560, 0.09, 0.24, 'triangle', 0.1); }
export function sfxTick() { tone(980, 0, 0.07, 'square', 0.045); }
export function sfxClear() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.16));
}
export function sfxLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.14));
}
export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
