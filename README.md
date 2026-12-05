# Purrlix

Purrlix is a Windows-first desktop launcher UI prototype built with Tauri 2, React, TypeScript, and Vite. Its purple-on-black interface includes a dashboard, performance-mod catalog, resource-pack page, settings, a Microsoft-account entry point, and a quick-settings overlay on **Right Shift**.

> **Current status:** this commit creates the desktop app scaffold and interactive UI prototype. It does not yet authenticate Microsoft accounts, download Minecraft/Fabric/mods, install Java, or launch the game. The Play and Microsoft buttons are clearly marked as not connected rather than pretending those security-sensitive flows work. Purrlix does not implement cracked/pirated authentication or access to paid Minecraft accounts; use a valid Microsoft account and the official Minecraft services when those integrations are added.

## Run in development (Windows)

Install Node.js LTS, Rust (stable), and the [Tauri Windows prerequisites](https://v2.tauri.app/start/prerequisites/#windows). Then:

```powershell
npm install
npm run tauri dev
```

## Build the Windows installer

```powershell
npm run tauri build
```

Tauri will place the installer/bundle under `src-tauri/target/release/bundle/`. A real Windows build must be run on Windows (or an appropriately configured Windows build environment); this repository commit does not include a compiled `.exe`.

## UI interactions

- Navigate between Home, Mods, Resource Packs, and Settings in the sidebar.
- Use **Right Shift** to open/close quick settings.
- Change the performance profile, toggle the sample mod catalog, and adjust preferences; UI state is saved in browser local storage.
- The displayed mod entries are a catalog/demo state, not downloaded game files. Check each mod's Minecraft version, loader, dependencies, and project terms before installing it in a real profile. Hotwire is optional and its live mod changes are not guaranteed safe for every mod.

## Project layout

- `src/` — React UI and styles
- `src-tauri/` — Tauri/Rust desktop shell
