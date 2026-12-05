# Purrlix Fabric companion

This standalone client-side Fabric mod adds a Right Shift menu to Minecraft Java 1.21.1.

## Current features

- Right Shift opens/closes the Purrlix menu.
- FPS counter toggle, rendered in the in-game HUD and persisted in `config/purrlix.properties`.
- Singleplayer and Multiplayer buttons open Minecraft's standard screens.
- A motion-blur preference is shown and persisted, but **motion blur rendering is not implemented**. It needs a compatible post-processing implementation and may conflict with shader/rendering mods. The UI labels this clearly; enabling the preference does not create blur.
- Menu does not pause singleplayer.

## Build

Requires JDK 21 and Gradle 8.x. From this folder, run `gradle build`. The jar is written to `build/libs/`. Install it by copying the jar to the `mods` folder of a Minecraft 1.21.1 Fabric installation that also has Fabric API installed. This repo does not include a Gradle wrapper or compiled jar.

The Tauri launcher does not yet install this companion automatically. This is a separate client-side mod; no authentication checks are bypassed and no Minecraft files are bundled.
