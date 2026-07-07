# Retro Game Hub

A tiny static website with three classic games, built with plain HTML, CSS, and JavaScript — no build step, no dependencies.

- **Tetris** — full piece rotation, ghost piece, line clears, levels, next-piece preview
- **Space Invaders** — moving alien grid, waves, lives, shooting
- **Tic-Tac-Toe** — 2-player mode or vs a simple computer opponent
- **Shattered Vale** — a short text-based RPG: pick a class, make multiple-choice story decisions, and fight simple turn-based battles

## Files

```
game-hub/
├── index.html       # landing page linking to all 3 games
├── style.css         # shared styling
├── tetris.html
├── tetris.js
├── invaders.html
├── invaders.js
├── tictactoe.html
├── tictactoe.js
├── rpg.html
├── rpg.css          # extra styling for the text RPG panel
├── rpg.js
└── README.md
```

## Running locally

Just open `index.html` in a browser. No server or build tools required.

(Optional, for a local dev server: `python3 -m http.server` from this folder, then visit `http://localhost:8000`.)

## Uploading to GitHub

1. Create a new repository on GitHub (no README/license needed, or skip that step).
2. From this folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: retro game hub"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. To make it playable online with **GitHub Pages**:
   - Go to your repo → **Settings** → **Pages**
   - Under "Build and deployment", set Source to **Deploy from a branch**
   - Choose branch `main`, folder `/ (root)`, then Save
   - Your site will be live at `https://<your-username>.github.io/<your-repo>/`

## Controls

**Tetris:** ← → move, ↓ soft drop, ↑/X rotate clockwise, Z rotate counter-clockwise, Space hard drop, P pause, R restart after game over

**Space Invaders:** ← → move, Space fire, P pause, R restart after game over

**Tic-Tac-Toe:** click a cell to play; toggle 2-player / vs-computer mode above the board

**Shattered Vale (text RPG):** everything is click-based — choose a class, then click a multiple-choice option to move the story forward or take an action in combat (Attack / Special / Potion / Flee)
