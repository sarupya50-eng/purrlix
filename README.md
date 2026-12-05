# Purrlix

Purrlix is a Windows-first desktop launcher project built with Tauri 2, React, TypeScript, and Rust.

## Launcher MVP

- Create/select isolated Minecraft profiles and choose a Minecraft version with a Fabric loader label.
- Search Modrinth for compatible Fabric mods and resource packs; verify downloads with SHA-512 before saving and manage profile-local files.
- The desktop UI is a Purrlix-branded, compact dark client-style interface. Third-party projects should be reviewed for compatibility, dependencies, and license.

## Fabric companion

The optional client-side Fabric source project is in `companion/` (Minecraft 1.21.1, Java 21). Right Shift opens the in-game menu. Implemented options include FPS, CPS, coordinates, ping, compass, keystrokes, armor icons, active-effect count, zoom (hold C), auto-sprint, and four-corner HUD placement. Preferences persist in the Minecraft config directory.

Motion blur is not included. Potion Status currently shows the active-effect count, and HUD layout offers corner placement rather than freeform dragging. The Tauri launcher does not yet install the companion automatically. No compiled mod jar is committed.

Microsoft sign-in, Minecraft/Fabric installation, game launch, and automatic mod dependency installation are not implemented. Purrlix does not bypass Microsoft authentication or Minecraft ownership checks.

## Development on Windows

Install Node.js LTS, Rust stable, and the [Tauri Windows prerequisites](https://v2.tauri.app/start/prerequisites/#windows), then run:

```powershell
npm.cmd install
npm.cmd run tauri dev
```

Build a Windows installer with:

```powershell
npm.cmd run tauri build
```

To build the Fabric companion, install JDK 21 and Gradle 8.x, then run `gradle build` from `companion/`. The desktop installer is generated under `src-tauri/target/release/bundle/`. No compiled installer is included.
