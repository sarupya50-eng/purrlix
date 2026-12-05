# Purrlix

Purrlix is a Windows-first desktop launcher project built with Tauri 2, React, TypeScript, and Rust.

## Working in this MVP

- Create and select isolated Minecraft profiles with a selected Minecraft version and Fabric loader label.
- Search Modrinth for Fabric mods and Minecraft resource packs.
- Install the latest compatible Modrinth file into the selected profile, verify its SHA-512 hash, list installed files, and remove them.
- Profile and file metadata are stored under the operating system's application-data directory, not browser local storage.
- An optional Fabric companion project lives in `companion/`: it adds a Right Shift in-game menu, a functional FPS HUD toggle, and buttons to open vanilla Singleplayer/Multiplayer screens.

Modrinth installs use its public API and CDN. The app only accepts HTTPS downloads from `cdn.modrinth.com`, applies file-size limits, stores files under the selected profile, and does not execute downloaded content itself. Mods/resource packs are third-party code/content; review their pages and permissions. Required mod dependencies are detected and installation is stopped with a clear message rather than silently omitting them.

## Companion mod status

The Fabric companion is currently a source project for Minecraft 1.21.1 / Java 21; it is not built or automatically installed by the launcher yet. Build it from `companion/` with JDK 21 and Gradle 8.x. The FPS HUD toggle works in the companion. Motion blur appears as a clearly marked saved preference only—the rendering effect is not implemented. Microsoft sign-in, Minecraft/Fabric installation, game launch, and an in-game HUD editor are not implemented. The companion does not bypass Microsoft authentication or Minecraft ownership checks.

## Development on Windows

Install Node.js LTS, Rust stable, and the [Tauri Windows prerequisites](https://v2.tauri.app/start/prerequisites/#windows), then run:

```powershell
npm install
npm run tauri dev
```

Build a Windows installer with:

```powershell
npm run tauri build
```

The installer is generated under `src-tauri/target/release/bundle/`. A Windows build must be run on Windows (or an appropriately configured Windows environment). No compiled installer is included in this repository.

## Safety and compatibility

Select the exact Minecraft version before searching/installing. Modrinth compatibility filters are applied to searches and version selection. The loader is currently Fabric for mods; resource packs are filtered by game version. Review each project's license, authorship, dependencies, and compatibility before use. Purrlix does not bundle third-party mod files.
