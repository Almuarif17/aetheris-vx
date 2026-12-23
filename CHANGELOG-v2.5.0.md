# What Changed: v2.4.1 → v2.5.0

**Aetheris VX v2.5.0** builds directly on the v2.4.1 performance-follow-up patch, upgrading the subtitle studio, episode/folder resume, motion previews, Music Stage, sidebar, owner profile, sharing workflow, and adding Command Palette, Bookmarks, and Sleep Timer.

## New Features & Upgrades in v2.5.0

- **Advanced Subtitle Studio + Presets:** Opens expanded by default (remembers open/closed state) with 5 one-click presets (*Cinema Crisp*, *Streaming Classic*, *Gold Bold*, *Neon Cyber*, *Minimal Clean*), Horizontal X & Vertical Y sliders, Backdrop Opacity, Dual-Sub Secondary Color, Speed Factor (`0.90x–1.10x`), Reset Position, and Reset Style.
- **Flagship Share & Send Modal:** Added to both the Selection Bar and Info Modal (single/multi-file & Preview support) with System Share (Web Share API), Wi-Fi QR Beam (direct targeted links in desktop app), Copy Actual File Object (Windows PowerShell `Set-Clipboard -LiteralPath`), Copy Location Path, Copy Metadata Summary, Email Draft (`mailto:`), Show in Explorer, and Download / Export `.txt` manifest.
- **Command Palette (`Ctrl+K`):** Instant fuzzy search & jump across videos, music, folders, themes, GitHub repos, and player/app actions.
- **Continue Watching Banner & Folder Resume Badges:** One-click *Resume* or *Next Ep* on library views with progress bar and remaining time.
- **Scene Bookmarks (`Shift+B`) & Working Sleep Timer:** Per-video timestamped bookmarks with notes and `.txt` export, plus Off / 15m / 30m / 60m / End-of-Ep sleep timer with live HUD countdown pill.
- **Single-Source-of-Truth Version Sync:** Added `scripts/sync-version.js` syncing `package.json` across `build/installer.nsi` (`-DAPP_VERSION`), `src/renderer/index.html`, `src/main.js` (`app:meta`), and `src/preview-server.js` (`/api/app-meta`), plus a live GitHub latest-release comparison badge.

## Improvements Over v2.4.1

- **Subtitles — Zero-Lag Direct Touch/Drag:** Upgraded direct manipulation from basic drag/pinch to synchronous GPU compositor updates (`translate3d` / `scale`) with zero transition lag or release jump, invisible touch halo (`#subtitle-box::before`), global window pointer tracking, live `#sub-gesture-pill`, automatic drawer slider sync, and `#gesture-surface` handoff so two-finger pinch near captions resizes subtitles instead of zooming video.
- **More Reliable Resume Persistence:** Added synchronous `flushPersistState()` / `state:save-sync` IPC so closing right after auto-next doesn't lose state; saves `resumeMap` every **3 seconds** (plus pause, seek, close, episode switch, and unload); fixed `data-play-folder` and `btn-play-folder-all` to resume `lastPlayedByFolder[folder]` with a *From Start* option; added `naturalCompare` sorting to `fabPlayContext`.
- **Multi-Part Grid Previews:** Previews now cycle across 3 highlight points (`12%`, `45%`, `74%`) after `loadedmetadata`, hover immediately previews even in `auto` mode, and progressive chunk loading calls `observeNewPreviewCards` without interrupting active previews.
- **Sonic Music Stage & Queue Fixes:** Fixed uncancellable `AetherisAudio.fadeOut()` `setTimeout` race (`fadeState` counter + `ctx.state === 'running'` guard), enforced `-webkit-app-region: no-drag !important` across `#music-stage`, balanced 3-column deck grid, made backdrop opaque with mirrored 360° radial FFT spectrum ring, and added a persistent hide/collapse toggle (`>`) on `#music-queue-drawer` (`pointer-events: none; visibility: hidden` when collapsed).
- **Flicker-Free Hover-Expanding Sidebar:** Fixed-width `#sidebar-slot` (`238px` / `64px`) with JS-debounced opaque `.hover-expanded` overlay; clicking Collapse suppresses hover-expand until pointer leaves and stays synced with the Settings toggle.
- **About Owner Profile Rebuilt:** Moved the 3D portrait/hoodie medallion to the **left** side of the hero card with instant directional tilt (`rotateY ±36°` / `rotateX ±34°`, moving glare, click to flip 180°). Removed the 20-repo cap, added persistent `githubRepoCache`, *Sync Now*, live search filter, real clickable links (plus `mailto:` support in `main.js`), and a 6-repo offline fallback.
- **UI & Performance Polish:** Removed duplicate `#hud-top` CSS and heavy `backdrop-filter: blur(22px)` on `#hud-bottom`; softened button hover lift (`translateY(-1px)`); cancelled hold timer on `pointermove > 10px` / `pointercancel`; repositioned `#toast-rack`, `#sleep-pill`, and `#video-status-badge` during playback so overlays never collide with controls.

## Unchanged From v2.4.1

- All v2.4.1 performance foundations remain active (shared preview decoder, progressive chunk rendering, bounded async scanning, worker-thread MP4 subtitle parser, binary-search cues, lazy Web Audio DSP, and selectable Windows ANGLE backend).
- **Security Note (`.avxv` Vault):** Still uses reversible 64 KB header obfuscation, **not cryptographic encryption** — do not use it for sensitive files.

## Release Process

- The tag-triggered workflow in `.github/workflows/release-win.yml` builds the Windows installer, `.blockmap`, and `latest.yml` for releases.
- v2.5.0 was published under tag `v2.5.0`; see the [GitHub release](https://github.com/Almuarif17/aetheris-vx/releases/tag/v2.5.0).

## Verification Summary

- Verified with `node --check` on changed JavaScript modules, `node scripts/sync-version.js` (`v2.5.0 • already in sync`), and package/lockfile consistency checks.
- The release workflow built and published the Windows installer, `.blockmap`, and `latest.yml` successfully.
