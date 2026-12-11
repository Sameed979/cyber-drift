# Cyber Drift: Neon Dodge & Alien Bosses

A retro-futuristic neon space shooter built with HTML5 Canvas and Web Audio, packaged as an offline-capable **Progressive Web App (PWA)**.

## Play & Install

- **Live Web App:** Open the GitHub Pages URL (`https://sameed979.github.io/cyber-drift/`) in your browser.
- **Android (Chrome):** Tap **Download Game** (or **Install App (Home Screen)**) on the start screen, or open **⋮ → Install app** to add the Cyber Drift icon to your home screen.
- **iPhone / iPad (Safari):** Tap **Share (`□↑`) → Add to Home Screen → Add**.
- **Desktop:** Click **Download Game** to install as a standalone app (when served over HTTPS/`localhost`) or download a self-contained `cyber-drift.html` copy.

## Features

- **4-Phase Combat Cycle:** Progress through 20-second Minion Skirmishes, Wave 1 & Wave 2 squadrons (Scouts, Strikers, Bruisers, and Laser Strafers), and Boss battles.
- **4 Distinct Alien Bosses:** Dreadnought X-9 (Hex Deflector Shield), Quantum Wraith (Phase Warp), Inferno Colossus (Thermal Barrier), and Hyperion Matrix (Orbiting Drones).
- **10 Dynamic Space Sectors:** Transition through Deep Nebula, Asteroid Belt, Binary Solar Forge, Cyber Pulsar, Supernova Remnant, Event Horizon Abyss, Cryo-Comet Field, Galactic Core, Dark Matter Rift, and Omega Dyson Matrix.
- **12 Roguelite Abilities (3 Tiers Each):** Unlock Spread Cannons, Hyper-Overclock, Plasma Piercing, Aegis Hull Matrix, Cosmic Magnet, Kinetic Barrier Gen, Warp Thrusters, EMP Burst Core, Orbital Drones, Blast Ammo, Chrono Matrix, and Hyper-Crit Core.
- **VIX Store & Hangar:** Collect VIX crystals in-game to unlock and equip 6 ships and 6 thruster styles.
- **Synthwave Audio Engine:** 5 synthesized dark-synth soundtracks with independent Master, Music, and SFX volume controls.
- **Offline PWA Support:** Includes `manifest.json`, `sw.js` service worker caching, and app icons (`192x192`, `512x512`, and maskable `512x512`).

## Controls

- **Mobile / Touch:** Touch and drag in the lower half of the screen to steer and fire.
- **Keyboard:** `WASD` or `Arrow Keys` to steer, `Space` or `Z` to fire (toggleable Auto-Fire in Settings), `P` or `Esc` to pause, and `M` to cycle music tracks.

## Project Files

```text
cyber-drift/
├── index.html
├── manifest.json
├── sw.js
├── icon-192.png
├── icon-512.png
├── icon-maskable-512.png
└── README.md
```

## Updating Your GitHub Repo

Place `README.md` inside your `cyber-drift-pwa` folder and push it:

```bash
git add README.md
git commit -m "Add README.md"
git push
```
