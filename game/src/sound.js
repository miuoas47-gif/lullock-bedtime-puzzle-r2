// sound.js — a soft synthesised hum, made in code, no audio files.
// Two low sine tones a fifth apart, plus a faint shimmer; the master gain
// follows the dim level, so the sound quiets exactly as the light falls.
// Audio starts only on the player's first gesture, as browsers require.

export function createSound() {
  let ctx = null;
  let master = null;
  let started = false;
  let level = 0; // dim level, 0 bright .. 1 deep night

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      const tones = [
        { freq: 110.0, gain: 0.05 },   // low A, the garden's root hum
        { freq: 164.81, gain: 0.028 }, // a fifth above, soft
        { freq: 220.0, gain: 0.012 },  // a faint octave shimmer
      ];
      for (const t of tones) {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = t.freq;
        const g = ctx.createGain();
        g.gain.value = t.gain;
        osc.connect(g);
        g.connect(master);
        osc.start();
      }
      // A very slow tremolo, so the hum breathes instead of sitting flat.
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.008;
      lfo.connect(lfoGain);
      lfoGain.connect(master.gain);
      lfo.start();
      return true;
    } catch (err) {
      ctx = null;
      return false;
    }
  }

  function applyGain() {
    if (!ctx || !master) return;
    // Bright opening: gentle; deep night: barely a whisper. Smooth ramp, no jumps.
    const target = started ? 0.9 * (1 - level * 0.78) : 0;
    master.gain.setTargetAtTime(target, ctx.currentTime, 1.5);
  }

  return {
    // Call from the first pointer or key gesture.
    start() {
      if (!ensure()) return;
      if (ctx.state === "suspended") ctx.resume();
      started = true;
      applyGain();
    },
    // Follows the dim level from dimming.js.
    setDim(dimLevel) {
      level = dimLevel;
      applyGain();
    },
    // A soft chime when a light settles home: one fading sine, never startling.
    chime() {
      if (!ctx || !started) return;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 523.25;
      const g = ctx.createGain();
      const now = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.12 * (1 - level * 0.6), now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    },
    get active() { return started; },
  };
}
