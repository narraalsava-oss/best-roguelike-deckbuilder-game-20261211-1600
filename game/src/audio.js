// audio.js — gamelan-flavoured WebAudio synth: gong, kendang hit, card
// snap, coin and heal. No audio files, everything is oscillators + noise.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}
export const sfx = {
  card() { tone(520, 0.08, 'triangle', 0.08, 760); },
  hit() { tone(160, 0.14, 'square', 0.10, 70); tone(90, 0.2, 'sine', 0.14, 50); },
  block() { tone(300, 0.1, 'triangle', 0.09, 220); },
  coin() { tone(1180, 0.09, 'sine', 0.08); setTimeout(() => tone(1560, 0.12, 'sine', 0.08), 60); },
  heal() { tone(440, 0.25, 'sine', 0.08, 660); },
  lakon() { tone(196, 0.7, 'sine', 0.16); tone(392, 0.5, 'sine', 0.08); tone(587, 0.4, 'triangle', 0.06); },
  gong() { tone(98, 1.4, 'sine', 0.2); tone(147, 1.1, 'sine', 0.1); tone(294, 0.8, 'triangle', 0.05); },
  hurt() { tone(220, 0.18, 'sawtooth', 0.07, 110); },
  turn() { tone(392, 0.1, 'triangle', 0.07); },
};
