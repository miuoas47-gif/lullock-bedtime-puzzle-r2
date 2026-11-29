// puzzle.js — the slow rotating night-garden puzzle: three rings, nine wandering motes.
// A mote settles when its ring is turned so the mote rests inside its home crescent.
// No score, no timer, no fail state: turning is the whole game.

export const TOTAL_MOTES = 9;
export const SNAP_DEGREES = 9;

const TAU = Math.PI * 2;

function norm(angle) {
  let a = angle % TAU;
  if (a > Math.PI) a -= TAU;
  if (a < -Math.PI) a += TAU;
  return a;
}

// Home crescents sit at fixed garden angles (radians, 0 = east, clockwise positive
// in screen space because canvas y grows downward).
const HOMES = [
  { ring: 0, angle: -1.15, label: "moth-light" },
  { ring: 0, angle: 0.75, label: "moth-light" },
  { ring: 0, angle: 2.45, label: "moth-light" },
  { ring: 1, angle: -2.35, label: "firefly" },
  { ring: 1, angle: -0.35, label: "firefly" },
  { ring: 1, angle: 1.85, label: "firefly" },
  { ring: 2, angle: -1.85, label: "dew-drop" },
  { ring: 2, angle: 0.15, label: "dew-drop" },
  { ring: 2, angle: 2.95, label: "dew-drop" },
];

// Motes start scattered, each at a fixed offset on its ring.
const START_OFFSETS = [0.5, 2.2, 4.1, 1.1, 2.9, 4.9, 0.2, 2.6, 4.4];

export function createPuzzle() {
  const rings = [
    { radius: 0.46, angle: 0.35, target: 0.35, speed: 0.045, name: "outer ring" },
    { radius: 0.33, angle: -0.5, target: -0.5, speed: 0.055, name: "middle ring" },
    { radius: 0.20, angle: 0.9, target: 0.9, speed: 0.065, name: "inner ring" },
  ];
  const motes = HOMES.map((home, i) => ({
    id: i,
    ring: home.ring,
    homeAngle: home.angle,
    label: home.label,
    offset: START_OFFSETS[i],
    settled: false,
    settleGlow: 0,
  }));
  return {
    rings,
    motes,
    selectedRing: 0,
    settledCount: 0,
    complete: false,
    // Slow easing toward the target angle: the piece never snaps or spins fast.
    update(dt) {
      for (const ring of rings) {
        const diff = norm(ring.target - ring.angle);
        ring.angle += diff * Math.min(1, dt * 3.2);
        if (Math.abs(diff) < 0.0004) ring.angle = ring.target;
      }
      for (const mote of motes) {
        if (mote.settled && mote.settleGlow < 1) mote.settleGlow = Math.min(1, mote.settleGlow + dt * 0.5);
      }
    },
    // Turn a ring by a gentle step (keyboard) or an absolute delta (drag).
    nudgeRing(index, delta) {
      const ring = rings[index];
      ring.target = norm(ring.target + delta);
    },
    setRingAngle(index, angle) {
      rings[index].target = norm(angle);
      rings[index].angle = norm(angle);
    },
    // A mote's current garden angle: ring angle plus its offset on the ring.
    moteAngle(mote) {
      return norm(rings[mote.ring].angle + mote.offset);
    },
    // Try to settle any mote whose light now rests inside its home crescent.
    // Returns the motes that settled on this call.
    settleCheck() {
      const settled = [];
      for (const mote of motes) {
        if (mote.settled) continue;
        const gap = Math.abs(norm(this.moteAngle(mote) - mote.homeAngle));
        if (gap < (SNAP_DEGREES * Math.PI) / 180) {
          mote.settled = true;
          mote.settleGlow = 0;
          // Lock the ring so the settled light stays home while the rest turn.
          rings[mote.ring].target = rings[mote.ring].angle;
          settled.push(mote);
          this.settledCount += 1;
        }
      }
      if (this.settledCount === TOTAL_MOTES) this.complete = true;
      return settled;
    },
    // For screenshot states: place a given number of motes home at once.
    settleMany(count) {
      let n = 0;
      for (const mote of motes) {
        if (n >= count) break;
        if (!mote.settled) {
          mote.settled = true;
          mote.settleGlow = 1;
          this.settledCount += 1;
          n += 1;
        }
      }
      if (this.settledCount === TOTAL_MOTES) this.complete = true;
    },
  };
}

export { norm };
