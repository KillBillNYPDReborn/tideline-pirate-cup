# Tideline — Pirate Cup

A Three.js sailing game with four randomized courses, five pirate ship classes and a flagship battle at each finish. Race solo or play local split-screen on one keyboard.

## Play offline

[Download Tideline.html](https://github.com/KillBillNYPDReborn/tideline-pirate-cup/raw/refs/heads/main/Tideline.html) and open the saved file in a modern browser with WebGL enabled. No installation or server is needed.

| Action | Player 1 | Player 2 |
| --- | --- | --- |
| Sail / slow down | W / S | ↑ / ↓ |
| Steer | A / D | ← / → |
| Boost | Space | Shift |
| Fire (hold for continuous fire) | F | Enter |
| Recover | R | / |

**Esc** pauses the game. **M** toggles audio. Solo mode also supports arrow keys and touch controls.

Sail through the golden gates in order. Clean crossings repair 12 HP, and cannon kills repair 8 HP. Collect cyan crates for speed and orange crates to upgrade your guns for the rest of the race. Sink the flagship to unlock the final gate.

## Build and test

Run these commands from the repository root with Python 3 and Node.js installed:

```sh
python pack.py         # Rebuild the standalone Tideline.html
node chart-check.cjs   # Check course generation and respawns
node shore-test.cjs    # Verify clearances against the rendered terrain
python trial.py        # Generate the browser test page
```

Open `sea-trials.html` in a WebGL browser and keep the tab focused. The test log ends with `COMPLETE` if the solo and split-screen races pass.

## Third-party assets

- Three.js r160 — [MIT license](three.txt)
- Barlow fonts — [SIL Open Font License 1.1](font.txt)

The standalone file includes these license notices.
