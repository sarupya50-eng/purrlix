# Purrlix

Purrlix is a Windows-first desktop launcher project built with Tauri 2, React, TypeScript, and Rust.

## Working in this MVP

- Create and select isolated Minecraft profiles with a selected Minecraft version and Fabric loader label.
- Search Modrinth for Fabric mods and Minecraft resource packs.
- Install the latest compatible Modrinth file into the selected profile, verify its SHA-512 hash, list installed files, and remove them.
- Profile and file metadata are stored under the operating system's application-data directory, not browser local storage.

Modrinth installs use its public API and CDN. The app only accepts HTTPS downloads from `cdn.modrinth.com`, applies file-size limits, stores files under the selected profile, and does not execute downloaded content itself. Mods/resource packs are third-party code/content; review their pages and permissions. Required mod dependencies are detected and installation is stopped with a clear message rather than silently omitting them.

## Not implemented yet

This MVP does **not** authenticate Microsoft accounts, install Minecraft or Fabric, resolve/install required mod dependencies, launch the game, or provide an in-game Right Shift overlay. It is not a cracked launcher and does not bypass Minecraft ownership or authentication. The launcher UI prototype's Play and account flows are intentionally not represented as working features here.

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
