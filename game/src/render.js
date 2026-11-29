// render.js — draws the night garden on one canvas: sky, stars, the moon,
// three rings with their home crescents, and the wandering motes of light.
// Everything is drawn in code; there are no image files to load.

const TAU = Math.PI * 2;

// Fixed star field, so every visit (and every screenshot) shows the same sky.
function makeStars(count) {
  let seed = 20261129;
  const next = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    const a = next() * TAU;
    const r = 0.08 + next() * 0.42;
    stars.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, size: 0.8 + next() * 1.8, tw: next() * TAU });
  }
  return stars;
}

const STARS = makeStars(90);
const RING_TINTS = ["#c9a86a", "#8fa8c9", "#a8c9a0"];

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const CX = W / 2;
  const CY = H / 2;

  function sky(dim, time) {
    // Sky darkens with the dim level; stars fade in as the light falls.
    const g = ctx.createRadialGradient(CX, CY * 0.9, 40, CX, CY, W * 0.62);
    const top = 66 - Math.round(dim * 42);
    g.addColorStop(0, `rgb(${top + 6}, ${top - 2}, ${top + 34})`);
    g.addColorStop(1, `rgb(${22 - Math.round(dim * 14)}, ${20 - Math.round(dim * 12)}, ${46 - Math.round(dim * 28)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (const s of STARS) {
      const alpha = (0.12 + dim * 0.75) * (0.65 + 0.35 * Math.sin(time * 0.4 + s.tw));
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = "#e8e2d4";
      ctx.beginPath();
      ctx.arc(CX + s.x * W * 0.5, CY + s.y * H * 0.5, s.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function moon(dim) {
    const mx = CX + W * 0.33;
    const my = CY - H * 0.33;
    const mr = 30 - dim * 4;
    ctx.save();
    ctx.globalAlpha = 0.95 - dim * 0.35;
    ctx.fillStyle = "#efe6c8";
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = (0.25 - dim * 0.1);
    ctx.fillStyle = "#c9bd9a";
    ctx.beginPath();
    ctx.arc(mx - 9, my - 5, 7, 0, TAU);
    ctx.arc(mx + 8, my + 9, 5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function ringPath(ring, dim, selected) {
    const r = ring.radius * W * 0.5;
    ctx.save();
    ctx.strokeStyle = RING_TINTS[ring.index] || "#c9a86a";
    ctx.globalAlpha = (selected ? 0.95 : 0.62) - dim * 0.18;
    ctx.lineWidth = selected ? 7 : 5;
    ctx.beginPath();
    ctx.arc(CX, CY, r, 0, TAU);
    ctx.stroke();
    // Faint tick marks, so the turn of the ring is easy to follow.
    ctx.globalAlpha = 0.28 - dim * 0.08;
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * TAU;
      ctx.beginPath();
      ctx.moveTo(CX + Math.cos(a) * (r - 8), CY + Math.sin(a) * (r - 8));
      ctx.lineTo(CX + Math.cos(a) * (r + 8), CY + Math.sin(a) * (r + 8));
      ctx.stroke();
    }
    ctx.restore();
  }

  function crescent(angle, radius, dim, settled) {
    const x = CX + Math.cos(angle) * radius;
    const y = CY + Math.sin(angle) * radius;
    ctx.save();
    // The home crescent: a soft open arc, glowing a little when its light is home.
    ctx.globalAlpha = settled ? 0.95 : 0.55 - dim * 0.1;
    ctx.strokeStyle = settled ? "#ffe9a8" : "#d8cfb2";
    ctx.lineWidth = settled ? 6 : 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x, y, 26, angle - 1.1, angle + 1.1);
    ctx.stroke();
    if (settled) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = "#ffe9a8";
      ctx.beginPath();
      ctx.arc(x, y, 34, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function mote(m, angle, radius, dim, time) {
    const x = CX + Math.cos(angle) * radius;
    const y = CY + Math.sin(angle) * radius;
    const glow = m.settled ? 1 : 0.55 + 0.25 * Math.sin(time * 1.2 + m.id * 1.7);
    const size = m.settled ? 11 : 9;
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, glow - dim * 0.15);
    ctx.fillStyle = m.settled ? "#ffe9a8" : "#f4d97a";
    ctx.shadowColor = "#ffe9a8";
    ctx.shadowBlur = m.settled ? 26 : 16;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.9 - dim * 0.2;
    ctx.fillStyle = "#fffbe8";
    ctx.beginPath();
    ctx.arc(x, y, size * 0.45, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  return {
    draw(puzzle, dim, time) {
      ctx.clearRect(0, 0, W, H);
      sky(dim, time);
      moon(dim);
      puzzle.rings.forEach((ring, i) => {
        ring.index = i;
        ringPath(ring, dim, puzzle.selectedRing === i);
      });
      // Home crescents first, then motes, so a settled light sits inside its crescent.
      for (const m of puzzle.motes) {
        const r = puzzle.rings[m.ring].radius * W * 0.5;
        crescent(m.homeAngle, r, dim, m.settled);
      }
      for (const m of puzzle.motes) {
        const r = puzzle.rings[m.ring].radius * W * 0.5;
        const angle = m.settled ? m.homeAngle : puzzle.moteAngle(m);
        mote(m, angle, r, dim, time);
      }
      // A soft centre: the sleeping moon-flower the rings turn around.
      ctx.save();
      ctx.globalAlpha = 0.8 - dim * 0.3;
      ctx.fillStyle = "#e9c46a";
      for (let p = 0; p < 6; p += 1) {
        const a = (p / 6) * TAU + time * 0.02;
        ctx.beginPath();
        ctx.ellipse(CX + Math.cos(a) * 16, CY + Math.sin(a) * 16, 14, 7, a, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = "#fff3cf";
      ctx.beginPath();
      ctx.arc(CX, CY, 10, 0, TAU);
      ctx.fill();
      ctx.restore();
    },
    // Which ring, if any, lies under a point on the canvas (for drag-to-turn).
    ringAt(px, py) {
      const dx = px - CX;
      const dy = py - CY;
      const dist = Math.sqrt(dx * dx + dy * dy) / (W * 0.5);
      let best = -1;
      let bestGap = 0.09;
      for (let i = 0; i < 3; i += 1) {
        // radii are fixed in puzzle.js: 0.46 / 0.33 / 0.20
        const r = [0.46, 0.33, 0.20][i];
        const gap = Math.abs(dist - r);
        if (gap < bestGap) { bestGap = gap; best = i; }
      }
      return best;
    },
    center() { return { x: CX, y: CY }; },
  };
}
