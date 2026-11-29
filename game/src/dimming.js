// dimming.js — the garden dims one gentle step per settled light, never in a jump.
// Dim level is the settled share of all motes, eased toward its target so the
// light falls slowly and smoothly, exactly as the sound softens beside it.

export function createDimming(onLevel) {
  let level = 0;        // current dim, 0 = bright dusk, 1 = deep night
  let target = 0;       // settled share
  return {
    get level() { return level; },
    get target() { return target; },
    // Called whenever a mote settles: the next step down in light.
    setSettled(settledCount, total) {
      target = Math.max(0, Math.min(1, settledCount / total));
    },
    update(dt) {
      const before = level;
      // Ease: about a second and a half per step, no sudden jump.
      level += (target - level) * Math.min(1, dt * 0.8);
      if (Math.abs(target - level) < 0.001) level = target;
      if (level !== before && onLevel) onLevel(level);
      return level;
    },
    // Plain words for the progress line, so the player feels the night deepen.
    describe(settledCount, total) {
      if (settledCount === 0) return "the garden is still bright";
      if (settledCount < total / 2) return "dusk is gathering";
      if (settledCount < total) return "the night is deepening, the sound softening";
      return "every light is home — the garden is dark and quiet";
    },
  };
}
