// breathing.js — the closing cue: slow breaths, 4 seconds in, 6 seconds out.
// Three breaths, then a gentle goodnight. The halo grows as you breathe in
// and settles as you breathe out; nothing flashes, nothing hurries.

export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 3;

export function createBreathing(onPhase) {
  let active = false;
  let done = false;
  let breath = 0;        // breaths finished
  let phase = "in";      // "in" | "out"
  let phaseTime = 0;     // seconds inside the current phase
  let scale = 1;         // halo scale, 1 resting .. 1.9 full

  function emit() {
    if (onPhase) onPhase({ active, done, breath, phase, scale });
  }

  return {
    get active() { return active; },
    get done() { return done; },
    get scale() { return scale; },
    get phase() { return phase; },
    get breath() { return breath; },
    start() {
      if (active || done) return;
      active = true;
      breath = 0;
      phase = "in";
      phaseTime = 0;
      scale = 1;
      emit();
    },
    update(dt) {
      if (!active || done) return;
      phaseTime += dt;
      const span = phase === "in" ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
      const p = Math.min(1, phaseTime / span);
      // Smooth ease in and out: the halo never jumps.
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * p);
      scale = phase === "in" ? 1 + 0.9 * eased : 1.9 - 0.9 * eased;
      if (phaseTime >= span) {
        phaseTime = 0;
        if (phase === "in") {
          phase = "out";
        } else {
          breath += 1;
          if (breath >= BREATH_COUNT) {
            active = false;
            done = true;
            scale = 1;
          } else {
            phase = "in";
          }
        }
        emit();
      }
    },
    // Words for the cue, paced to the breath itself.
    word() {
      if (done) return "";
      return phase === "in" ? "breathe in…" : "breathe out…";
    },
    countText() {
      if (done) return "";
      return `breath ${Math.min(breath + 1, BREATH_COUNT)} of ${BREATH_COUNT} — slow, all the way down`;
    },
  };
}
