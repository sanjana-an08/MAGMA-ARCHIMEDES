# Magma Archimedes

A 2D HTML5 Canvas volcanic hydro-engineering and fluid simulation game built completely with **HTML5, CSS3, and vanilla JavaScript**—zero external libraries, build steps, or backend required.

## Running Locally

Because **Magma Archimedes** uses standard `<script defer>` and Canvas/Web Audio APIs with no external dependencies, you can run it immediately offline:

1. **Direct Browser Open**: Double-click `index.html` (or open `file:///.../index.html` in Chrome, Edge, Firefox, or Safari).
2. **Optional Local Static Server**:
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```
   Then visit `http://localhost:8080`.

## Controls

| Action | Keyboard | Mouse / Touch |
| :--- | :--- | :--- |
| Move & Climb Ladders | `WASD` or `Arrow Keys` | — |
| Grip / Release Nearby Pump | `E` | Click pump or **GRIP [E]** |
| Aim Pump Elevation | `W` / `S` or `↑` / `↓` (while gripping) | Drag orange spout dot or click **◀ AIM / AIM ▶** |
| Rotate Archimedes Screw | `A` / `D` or `←` / `→` (while gripping) | Drag crank handle, mouse wheel, or hold **↺ CCW / CW ↻** |
| Switch Selected Pump Telemetry | `1`–`4` or `Tab` | Click pump on canvas or click HUD pump pill |
| Pause / Restart Chamber | `Space` / `P` / `Esc` · `R` | Header **Pause** / **Reset** buttons |

## Gameplay & Eight-Chamber Campaign

Deliver required water volumes into elevated stone cisterns using rotate-driven Archimedes screw pumps before timers expire or thermal pressure destabilizes:

1. **Chamber 01 — The First Rotation**: Interactive volcanic tutorial teaching operator movement, pump grip, alignment, correct CW rotation, and basalt vent timing.
2. **Chamber 02 — Split Waterways**: Two independent lanes with opposing `CW`/`CCW` requirements, strict countdown timer, and drifting fog over the far channel.
3. **Chamber 03 — Basalt Vent Hazard**: Expanded lava cavern with three water transfer stations and learnable multi-beat steam vent eruptions that block active pumps.
4. **Chamber 04 — The Vanishing Indicators**: Heavy lava tube fog obscures cistern markers completely during dense waves—rely on directional hints, pump memory, and clearing windows.
5. **Chamber 05 — Triple Pump Network**: Three-station distribution hub with shared finite underground water reserves requiring balanced allocation.
6. **Chamber 06 — Pressure Chamber**: Enclosed vessel balancing high/low thermal pressure (`Safe` equilibrium vs over-rev overpressure rupture) and capped energy regenerated only on glowing **Safe Charge Pads**.
7. **Chamber 07 — The Molten Labyrinth**: Interconnected multi-stage basalt channels where upstream Stage 1 & 2 cisterns unlock downstream routing.
8. **Chamber 08 — The Grand Archimedes**: Four-pump, five-cistern finale culminating in filling the **Grand Master Cistern**, unlocking a celebratory victory animation, total campaign score, and performance rank (`S` / `A` / `B` / `C`).

## Persistent Progress & Features

- **Local Save Data**: Unlocked chambers, completion status, per-chamber high scores, fastest clear times, and preferences are automatically persisted in browser `localStorage` (`magma_archimedes_save_v1`).
- **Procedural Web Audio Engine**: Synthesizes underground volcanic ambience, gear ratchets, water splashes, alignment locks, warning alarms, victory fanfares, and failure rumbles cleanly with a mute toggle in **Settings**.
- **Performance & Accessibility**: Offscreen backdrop & fog-sprite caching for smooth 60 FPS Canvas rendering, configurable particle toggle, live FPS readout, and a **Reduced Motion** option.

## Project Structure

```text
MAGMA ARCHIMEDES/
├── index.html                   # App shell, HUD, loading overlay, menu screens & modals
├── style.css                    # Volcanic theme, responsive layout & HUD styling
├── game.js                      # Complete game engine, 8-level manifest, physics & audio
├── README.md                    # Setup, controls & campaign documentation
└── assets/
    ├── README.md                # Asset notes
    ├── audio/                   # Optional audio assets folder
    └── images/
        └── volcano-emblem.svg   # Vector emblem & favicon
```
