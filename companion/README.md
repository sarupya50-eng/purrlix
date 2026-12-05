# Purrlix Fabric companion

An original client-side Fabric companion mod for Minecraft Java 1.21.1. Press **Right Shift** to open or close its in-game menu.

## Features implemented

- FPS, CPS, coordinates, ping, compass direction, active-effect count, armor icons, and movement keystrokes HUD widgets.
- Persistent toggles in `config/purrlix.properties`.
- Four-corner HUD placement control in the menu.
- Hold **C** to zoom while the Zoom feature is enabled. The previous FOV is restored when the key is released or the feature is disabled.
- Optional auto-sprint while moving forward, not sneaking, and above the low-hunger threshold.
- Singleplayer and Multiplayer buttons open Minecraft's standard screens.
- Menu does not pause singleplayer.

CPS counts local mouse-button presses. Ping requires a multiplayer player-list entry. Potion Status currently displays the number of active effects, not individual effect icons. HUD positioning is a corner selector rather than freeform drag editing.

## Not included

Motion blur is intentionally omitted. A compatible rendering/post-processing implementation is not part of this companion. This mod does not authenticate accounts, install or launch Minecraft, alter multiplayer/server rules, or bypass ownership/authentication. The Purrlix desktop launcher does not yet install this companion automatically.

## Build and install

Requires JDK 21 and Gradle 8.x. From this folder, run:

```powershell
gradle build
```

The jar is written to `build/libs/`. Copy it to the `mods` folder of a Minecraft 1.21.1 Fabric installation that also includes Fabric API. No compiled jar is committed.
