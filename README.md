# DEAD AIR — The First Night

A lightweight first-person horror prototype built with **Java 17** and **jMonkeyEngine 3.6.1**. No Unreal Engine is required.

## Requirements
- Windows 10/11
- Java JDK 17
- Apache Maven
- VS Code (Java Extension Pack recommended)

## Run
Open this repository folder in VS Code, open Terminal in the project directory, then run:

```powershell
mvn clean compile
mvn exec:java
```

The first run downloads the jMonkeyEngine libraries from Maven Central, so internet access is required.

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

## Performance
The scene uses simple placeholder geometry, 1280x720 resolution, no anti-aliasing and a 60 FPS cap to keep the workload modest on an 8 GB RAM PC. Actual performance also depends on the graphics card and drivers.

This is still an early prototype, not a finished realistic game. Character models, animations, sound design, proper physics, save/load and full mission content are not included yet. It has not been tested on your PC. If Maven reports an error, send the complete error text or a screenshot.
