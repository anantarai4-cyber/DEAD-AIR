# DEAD AIR — Java 3D starter

This is the first small, asset-free prototype for **DEAD AIR: THE FIRST NIGHT**.
It uses Java 17 and jMonkeyEngine 3.6.1. No Unreal Engine is required.

## Requirements
- Windows 10/11
- Java JDK 17 (not just a JRE)
- Apache Maven
- VS Code with the Extension Pack for Java (recommended)

## Run
Open this folder in VS Code, open a terminal in the project folder, then run:

```powershell
mvn clean compile
mvn exec:java
```

The first run downloads jMonkeyEngine libraries from Maven Central, so internet access is required.

## Controls
- WASD: move
- Mouse: look around
- Left Shift: sprint
- F: toggle flashlight
- Esc: exit

## Current prototype
- First-person camera and movement
- Procedural gas-station blockout
- Low-light scene, moonlight and fog
- Camera-following flashlight with a simple battery drain
- Basic on-screen controls

## Important limitations
This is a starting prototype, not a finished realistic game. It has placeholder geometry, no collision, no enemy AI, no story interactions, and no imported character/environment assets yet. It has not been compiled on your PC. If Maven reports an error, send the complete error text or a screenshot and we can fix it.

## Performance notes
The scene is deliberately simple for an 8 GB RAM computer. Start at 1280x720. Close other applications while building. Realistic visuals will require optimized models, textures, sound and careful lighting.
