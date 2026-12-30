# DEAD AIR — The First Night

A first-person horror prototype built with **Java 17** and **jMonkeyEngine 3.6.1**.

## Play on Windows

This is a desktop 3D game, not a browser game. GitHub Pages can show the project website, but it cannot launch the Java game inside the browser.

1. Open the repository's **Actions** tab.
2. Open the latest successful **Build DEAD AIR** run.
3. Under **Artifacts**, download **DEAD-AIR-Windows**.
4. Extract the ZIP file.
5. Double-click `run.bat`.

Java 17 or newer must be installed on the PC. The package includes the game's required libraries.

## Controls

- WASD — move
- Mouse — look
- Left Shift — sprint
- Left Ctrl — toggle crouch
- E — interact with the telephone
- F — toggle flashlight
- Esc — exit

## Current prototype features

- First-person camera and movement
- Procedural gas-station environment
- Low-light scene, moonlight and fog
- Flashlight with a draining battery and HUD percentage
- Basic obstacle collision
- Crouching and a counter hiding spot
- Watcher activation, detection, chase and caught state
- Telephone story interaction

## Development

The repository is built automatically by GitHub Actions using Java 17 and Maven. Each successful main-branch build uploads a downloadable Windows package as a workflow artifact.

The game is an early prototype, not a finished realistic game. Character models, animations, sound design, proper physics, save/load and full mission content are not included yet. Performance depends on the PC's graphics hardware and drivers.
