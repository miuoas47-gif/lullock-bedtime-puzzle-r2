// main.js — wires the night garden together: puzzle, dimming, sound, breathing,
// rendering, and input (drag a ring, or arrow keys to turn the chosen ring).
// ?shot=start|dusk|breathing jumps straight to a session state for screenshots;
// playing without a parameter is always the full session from the beginning.

import { createPuzzle, TOTAL_MOTES, norm } from "./puzzle.js";
import { createDimming } from "./dimming.js";
import { createBreathing } from "./breathing.js";
import { createSound } from "./sound.js";
import { createRenderer } from "./render.js";

const canvas = document.getElementById("canvas");
const guide = document.getElementById("guide");
const progress = document.getElementById("progress");
const breathBox = document.getElementById("breath");
const breathWord = document.getElementById("breath-word");
const breathCount = document.getElementById("breath-count");
const halo = document.getElementById("halo");
const goodnight = document.getElementById("goodnight");

const puzzle = createPuzzle();
const renderer = createRenderer(canvas);
const sound = createSound();
const breathing = createBreathing(() => syncBreathText());
const dimming = createDimming((level) => {
  document.body.classList.toggle("night", level > 0.55);
  sound.setDim(level);
});

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

// Screenshot states: deterministic jumps, normal play untouched.
if (shot === "dusk") {
  puzzle.settleMany(6);
  dimming.setSettled(6, TOTAL_MOTES);
  dimming.update(10);
} else if (shot === "breathing") {
  puzzle.settleMany(TOTAL_MOTES);
  dimming.setSettled(TOTAL_MOTES, TOTAL_MOTES);
  dimming.update(10);
  breathing.start();
  breathing.update(2.0); // mid-breath-in: halo half grown, words visible
} else if (shot === "start") {
  // Bright opening, nothing settled: the default state, named for clarity.
}

function syncProgress() {
  const n = puzzle.settledCount;
  progress.textContent = `lights home: ${n} of ${TOTAL_MOTES} · ${dimming.describe(n, TOTAL_MOTES)}`;
  if (n === TOTAL_MOTES) {
    guide.textContent = "Every light is home. Rest now — breathe with the halo.";
  } else if (n >= 6) {
    guide.textContent = "Almost there. Turn the last ring slowly; the night is nearly here.";
  } else if (n >= 3) {
    guide.textContent = "The garden is dimming. Keep turning gently — each light home softens the sound.";
  }
}

function syncBreathText() {
  if (breathing.done) {
    breathBox.classList.add("hidden");
    goodnight.classList.remove("hidden");
    guide.textContent = "Goodnight. The garden will keep the dark for you.";
    progress.textContent = `lights home: ${TOTAL_MOTES} of ${TOTAL_MOTES} · the garden is dark and quiet`;
    return;
  }
  if (breathing.active) {
    breathBox.classList.remove("hidden");
    breathWord.textContent = breathing.word();
    breathCount.textContent = breathing.countText();
  }
}

function onSettled(newly) {
  for (const mote of newly) {
    void mote;
    sound.chime();
  }
  dimming.setSettled(puzzle.settledCount, TOTAL_MOTES);
  syncProgress();
  if (puzzle.complete && !breathing.active && !breathing.done) {
    // A breath of stillness before the cue begins.
    window.setTimeout(() => breathing.start(), 1600);
  }
}

// --- Input: drag a ring to turn it, arrow keys for fine turns. ---

let dragRing = -1;
let lastPointerAngle = 0;

function pointerAngle(event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  const c = renderer.center();
  return { angle: Math.atan2(y - c.y, x - c.x), x, y };
}

canvas.addEventListener("pointerdown", (event) => {
  sound.start();
  const p = pointerAngle(event);
  const ring = renderer.ringAt(p.x, p.y);
  if (ring >= 0) {
    dragRing = ring;
    puzzle.selectedRing = ring;
    lastPointerAngle = p.angle;
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointermove", (event) => {
  if (dragRing < 0) return;
  const p = pointerAngle(event);
  const delta = norm(p.angle - lastPointerAngle);
  lastPointerAngle = p.angle;
  // Drag turns the ring directly but gently: the easing in puzzle.update keeps it slow.
  puzzle.nudgeRing(dragRing, delta * 0.9);
  onSettled(puzzle.settleCheck());
});

function endDrag() { dragRing = -1; }
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    sound.start();
    const step = event.key === "ArrowLeft" ? -0.09 : 0.09;
    puzzle.nudgeRing(puzzle.selectedRing, step);
    onSettled(puzzle.settleCheck());
  } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    puzzle.selectedRing = (puzzle.selectedRing + (event.key === "ArrowUp" ? 2 : 1)) % 3;
  } else if (event.key >= "1" && event.key <= "3") {
    puzzle.selectedRing = Number(event.key) - 1;
  }
});

// --- Loop: slow easing, dimming, breathing, drawing. ---

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  puzzle.update(dt);
  dimming.update(dt);
  breathing.update(dt);
  if (breathing.active) {
    breathWord.textContent = breathing.word();
    breathCount.textContent = breathing.countText();
    halo.style.transform = `scale(${breathing.scale.toFixed(3)})`;
    if (breathing.done) syncBreathText();
  }
  renderer.draw(puzzle, dimming.level, now / 1000);
  window.requestAnimationFrame(frame);
}

syncProgress();
syncBreathText();
window.requestAnimationFrame(frame);
