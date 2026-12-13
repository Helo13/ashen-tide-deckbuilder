// Tiny WebAudio synth: card snaps, hits, coins, bells. No audio files, no network.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* audio is decoration; never break the game for it */ }
}

export const sfx = {
  card: () => tone(620, 0.07, 'triangle', 0.06, 880),
  attack: () => { tone(180, 0.14, 'sawtooth', 0.07, 70); tone(90, 0.18, 'square', 0.05, 50, 0.02); },
  block: () => tone(240, 0.12, 'triangle', 0.08, 180),
  hurt: () => tone(140, 0.2, 'sawtooth', 0.09, 80),
  coin: () => { tone(1180, 0.08, 'square', 0.04); tone(1560, 0.14, 'square', 0.04, null, 0.07); },
  potion: () => tone(420, 0.2, 'sine', 0.07, 760),
  relic: () => { tone(784, 0.25, 'sine', 0.08); tone(1046, 0.35, 'sine', 0.08, null, 0.12); },
  bell: () => { tone(523, 0.9, 'sine', 0.1); tone(784, 0.7, 'sine', 0.05, null, 0.02); tone(1046, 0.5, 'sine', 0.03, null, 0.04); },
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, null, i * 0.13)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.09, null, i * 0.18)),
  click: () => tone(500, 0.05, 'triangle', 0.05, 640),
  turn: () => tone(340, 0.1, 'triangle', 0.06, 460),
};
