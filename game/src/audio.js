// audio.js — a tiny synthesized soundscape: no audio files, just an
// oscillator, a filter and restraint. A soft pad chord drifts under the
// flight, the scan answers with a rising chirp, and a discovery lands with
// a small bell arpeggio. All tones are generated here, in code, so the
// game's music is as original as its art.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.16;
  master.connect(ctx.destination);
  startPad();
  return ctx;
}

// Two detuned triangles through a slow filter sweep: the sound of a large,
// patient room. The chord is this game's own — root, fifth, major seventh.
function startPad() {
  const notes = [110, 164.81, 220, 277.18];
  for (const freq of notes) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    osc.start();
    lfo.start();
  }
}

function blip(freqFrom, freqTo, seconds, type = 'sine', volume = 0.22) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(freqTo, ctx.currentTime + seconds);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

export function soundScan() {
  blip(520, 1180, 0.28, 'sine', 0.2);
}

export function soundDiscovery() {
  if (!ctx) return;
  [523.25, 659.25, 783.99].forEach((f, i) => {
    setTimeout(() => blip(f, f, 0.34, 'sine', 0.2), i * 90);
  });
}

export function soundDock() {
  blip(300, 210, 0.22, 'triangle', 0.2);
}

export function soundScrape() {
  blip(140, 70, 0.18, 'sawtooth', 0.12);
}
