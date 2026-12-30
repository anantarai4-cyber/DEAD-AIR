# DEAD AIR — Nine Mission Browser Campaign

**When the world goes silent, something starts calling your name.**

A first-person psychological survival-horror game set in Blackridge, Pennsylvania. The browser edition is built with vanilla HTML, CSS and JavaScript; it uses a lightweight procedural ray-casting renderer and has no external engine or asset downloads.

## Play

https://anantarai4-cyber.github.io/DEAD-AIR/

Open the link in a modern desktop or mobile browser. On PC, click **Begin Night** and use keyboard/mouse. On phones/tablets, use the left joystick to move, drag the right side to look, and use the on-screen action buttons. Add the page to your home screen where your browser offers installation.

## Campaign

1. **The Last Call** — Blackridge Gas Station
2. **The Empty House** — Ashwood Street
3. **The Silent District** — Old Town
4. **The Underground** — Service Tunnels
5. **The Hospital** — St. Agnes
6. **The Man in the Control Room** — Emergency Dispatch
7. **The Hunting Ground** — Pine Forest
8. **Project Echo** — Research Facility
9. **Dead Air** — Signal Core

Collect evidence, solve mission objectives, avoid the pursuer and decide the fate of Project Echo. The finale has three outcomes; collecting more evidence reveals the fuller truth.

## Controls

| Key | Action |
|---|---|
| W A S D | Move |
| Mouse | Look |
| Shift | Sprint (uses stamina and makes noise) |
| C | Crouch (helps avoid detection) |
| E | Interact |
| F | Toggle flashlight |
| H | Use medkit |
| Tab | Inventory |
| Esc | Pause / resume |

### Mobile controls

- Left virtual joystick: move and strafe.
- Drag the right side of the screen: look around.
- On-screen buttons: interact, flashlight, crouch, sprint and medkit.
- Supports portrait menus and landscape gameplay; landscape is recommended.

## Features

- Nine connected story missions with mission-specific locations, objectives and dialogue.
- Enemy pursuit with line-of-sight, sound awareness, patrol and damage.
- Collectible keys, fuses, evidence, medkits and flashlight batteries.
- Flashlight battery, stamina, health, stealth and impact feedback.
- Procedural atmosphere: fog-like depth falloff, vignette, grain, wet-floor highlights, flashlight shafts, dust and rim-lit enemy silhouette.
- Browser checkpoint save after each completed mission, with Continue from the title screen.
- Responsive PC, tablet and phone layouts with dedicated touch controls.

## Technical notes

This is an intentionally lightweight browser game. Its pseudo-3D renderer uses procedural geometry and screen-space lighting approximations; it is not a full polygonal 3D engine with true PBR, ray-traced reflections or physically simulated volumetrics. No Java, VS Code, external launcher or engine installation is needed to play the browser edition.

## Development checks

GitHub Actions runs JavaScript syntax validation and verifies the browser entry files on every push. runs JavaScript syntax validation and verifies the browser entry files on every push.


## Experimental Three.js preview

Mission 1 is also available as a separate Three.js gas-station preview on GitHub Pages: https://anantarai4-cyber.github.io/DEAD-AIR/three-preview.html. This is an isolated preview route; the default campaign page remains on the existing renderer until the new version is approved. The preview uses the Three.js MIT-licensed runtime from jsDelivr and procedurally generated game assets. See [CREDITS.md](CREDITS.md) for details.
