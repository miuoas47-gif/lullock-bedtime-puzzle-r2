[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/miuoas47-gif/lullock-bedtime-puzzle-r2/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/miuoas47-gif/lullock-bedtime-puzzle-r2/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — a bedtime puzzle that dims you to sleep

A calm wind-down for a tired adult. One session, one slow puzzle: a night
garden of three interlocking rings, each carrying wandering lights. Turn a
ring gently — drag it, or use the arrow keys — and guide each light into its
home crescent. Every light that settles dims the garden one step and softens
its low synthesised hum one step. When all nine lights are home, the garden
is dark and quiet, and a short breathing cue closes the night: breathe in for
4 seconds, out for 6, three slow breaths, then goodnight.

There is no score, no timer, no fail state, and no fast action.

## How to play

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome, for example:

```sh
cd game && python3 -m http.server 8000
```

Then open <http://localhost:8000/index.html>. Drag a ring to turn it, or
press ← → to turn the chosen ring (↑ ↓ or 1–3 choose a ring). Sound starts on
your first gesture; it is synthesised in code, with no audio files and no
network.
