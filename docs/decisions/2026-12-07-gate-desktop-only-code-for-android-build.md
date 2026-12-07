---
date: 2026-12-07
title: "Gate desktop-only code out of the Android build"
---

# 2026-12-07 — Gate desktop-only code out of the Android build

- **Context:** `tauri android build` with `--features mobile` failed: the voice-input plugin, `rfd` file dialogs, the local core client and desktop window APIs do not compile for Android, and the desktop capability files reference plugins (e.g. `updater`) that mobile does not include.
- **Decision:** Make those crates target-specific desktop dependencies, cfg-gate their call sites with mobile stubs, and limit the desktop capability files to `linux`/`macOS`/`windows`. Build with `-f mobile -- --no-default-features`; release builds on constrained runners use thin/off LTO to avoid OOM.
- **Consequences:** An arm64 APK builds, but voice input, native file dialogs and the local core are unavailable on Android. The 2%Ai+ fork adds `.github/workflows/android-apk.yml` (a new top-level folder, outside upstream's AGENTS.md rule 6) to build and sign the APK.
- **Owner:** `team`
- **Links:** `src-tauri/Cargo.toml`, `src-tauri/capabilities/`, `src-tauri/src/core/filesystem/commands.rs`
