// Synthesized WebAudio effects — no audio files.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const g = a.createGain(); g.gain.value = gain;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}
export const sfx = {
  draw: () => noise(0.08, 0.05),
  play: () => { tone(520, 0.12, 'triangle', 0.1, 760); noise(0.06, 0.04); },
  hit: () => { tone(160, 0.16, 'square', 0.1, 70); noise(0.12, 0.12); },
  hurt: () => tone(220, 0.22, 'sawtooth', 0.09, 110),
  block: () => tone(340, 0.14, 'triangle', 0.12, 300),
  blight: () => tone(300, 0.3, 'sine', 0.1, 140),
  death: () => { tone(400, 0.4, 'triangle', 0.12, 60); noise(0.3, 0.08); },
  coin: () => { tone(980, 0.09, 'sine', 0.1); tone(1320, 0.14, 'sine', 0.1, null, 0.07); },
  heal: () => { tone(523, 0.18, 'sine', 0.09); tone(784, 0.24, 'sine', 0.09, null, 0.1); },
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.12, null, i * 0.13)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.11, null, i * 0.18)),
  click: () => tone(700, 0.05, 'sine', 0.05),
  turn: () => tone(440, 0.1, 'triangle', 0.07, 560),
};
