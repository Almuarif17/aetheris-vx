# Aetheris VX v2.5.0 — Changelog & Push Guide

Built on top of the v2.4.1 performance-followup patch applied over `Almuarif17/aetheris-vx` (`ee26144`, v2.4.0).

## What's New & Fixed in v2.5.0

1. **Subtitles — Advanced Panel Always Ready + Presets**
   - Advanced Subtitle Styling drawer now opens expanded by default and remembers open/closed state.
   - Added 5 one-click presets (*Cinema Crisp*, *Streaming Classic*, *Gold Bold*, *Neon Cyber*, *Minimal Clean*), Horizontal X + Vertical Y sliders, Backdrop Opacity, Dual-Sub Secondary Color, Speed Factor (`0.90x–1.10x`), Reset Position, and Reset Style.
2. **Subtitles — Zero-Lag Direct X+Y Drag & Two-Finger Pinch Resize**
   - Direct synchronous GPU compositor updates (`translate3d` / `scale`) with zero transition lag and zero jump on release.
   - Generous invisible touch halo (`#subtitle-box::before`), global window pointer tracking, live `#sub-gesture-pill` feedback, automatic drawer slider sync, and `#gesture-surface` handoff so a second finger landing near captions pinches subtitles instead of zooming the video.
3. **Reliable Episode & Folder Resume**
   - Added synchronous `flushPersistState()` / `state:save-sync` IPC so closing right after advancing never drops the last watched episode or timestamp.
   - `resumeMap` now saves every **3 seconds** (plus immediately on pause, seeked, close, episode switch, and window unload).
   - Fixed folder quick-play (`data-play-folder`) and `btn-play-folder-all` to resume `lastPlayedByFolder[folder]` (instead of always restarting Ep 1), with a *From Start* button when resuming past Ep 1.
   - Added `naturalCompare` sorting to `fabPlayContext`.
4. **Multi-Part Live Motion Grid Previews**
   - Previews now jump across 3 highlight points (`12%`, `45%`, `74%` of duration) after `loadedmetadata` so episodes show real moving scenes immediately.
   - Hovering any card immediately previews that card even in `auto` mode; progressive chunk loading calls `observeNewPreviewCards` without interrupting active previews.
5. **Music Stage — Click Reliability & Hideable Queue**
   - Fixed uncancellable `AetherisAudio.fadeOut()` `setTimeout` race with a per-element generation counter (`fadeState`) and `ctx.state === 'running'` guard.
   - Enforced `-webkit-app-region: no-drag !important` across `#music-stage, #music-stage *` and balanced 3-column console deck grid.
   - Opaque Music Stage backdrop and mirrored 360° radial FFT spectrum ring.
   - Dedicated hide/collapse button (`>`) inside `#music-queue-drawer`, persistent `musicQueueOpen` state, and `pointer-events: none; visibility: hidden` when collapsed.
6. **Flicker-Free Hover-Expanding Sidebar**
   - Replaced jumping `position: absolute` `:hover` rule with a fixed-width `#sidebar-slot` (`238px` / `64px`) and JS-debounced `.hover-expanded` overlay.
   - Clicking Collapse suppresses hover expansion immediately until pointer leaves, keeping the Settings toggle fully synced.
   - Solid opaque overlay backing prevents background text bleed-through.
7. **About Owner Profile — Left Medallion, Live Tilt, Version Auto-Sync & Clickable GitHub Repos**
   - Moved the 3D portrait/hoodie medallion to the **LEFT** side of the hero card (keeping all existing profile items intact).
   - Replaced the slow `0.72s` hover transition with instantaneous directional tilt (side → `rotateY ±36°`, top/bottom → `rotateX ±34°` with moving specular glare; click → smooth 180° flip).
   - Single-source-of-truth version syncing from `package.json` via `scripts/sync-version.js`, `scripts/build-win-installer.js` (`-DAPP_VERSION`), `src/main.js` (`app:meta`), and `src/preview-server.js` (`/api/app-meta`), plus live GitHub latest release comparison badge.
   - Live GitHub repo auto-sync with no 20-repo cap, persistent `appState.githubRepoCache`, *Sync Now* button, live search filter, real clickable `<a>` links (with `mailto:` enabled in `main.js`), and real 6-repo offline fallback.
8. **Flagship Share & Send Modal**
   - Exposed **Share / Send** in both the Selection Bar and Info Modal (works for single/multiple files and in Preview).
   - Actions: System Share (Web Share API), Beam via Wi-Fi QR (direct targeted download links for selected files in desktop app), Copy Actual File Object (Windows PowerShell `Set-Clipboard -LiteralPath`), Copy Location Path, Copy Metadata Summary, Email Draft (`mailto:`), Show in Explorer, and Download / Export `.txt` manifest.
9. **Performance & Hover Polish**
   - Removed duplicate `#hud-top` CSS block and heavy video-layer `backdrop-filter: blur(22px)` on `#hud-bottom`.
   - Softened button hover lift (`translateY(-1px)`) for reliable first-click hits; cancelled click-hold timer on `pointermove > 10px` / `pointercancel`.
   - Kept `.avxv` privacy-cloak security disclosure (reversible header obfuscation, not cryptographic encryption).
   - Adjusted `#toast-rack`, `#sleep-pill`, and `#video-status-badge` positioning during active playback so overlays never collide with playback controls.
10. **Smart Upgrades (Mandatory)**
    - **Command Palette (`Ctrl+K`)**: Fuzzy instant jump across videos, music, folders, themes, GitHub repos, and player/app actions.
    - **Continue Watching Smart Banner & Folder Resume Badges**: One-click *Resume* or *Next Ep* right on the library views with progress bar and remaining time.
    - **Scene Bookmarks (`Shift+B`) & Working Sleep Timer**: Timestamped bookmarks with notes and `.txt` export, plus Off / 15m / 30m / 60m / End-of-Ep sleep timer wired to `pState.sleep*`.

## Verification Summary
- All JS modules pass `node --check` and `node scripts/sync-version.js`.
- Verified live preview server (`npm run preview`) with Playwright Chromium at `1366×840`: 22/23 checks passed (only external `api.github.com` HTTP 403 rate-limit inside sandbox network; zero JS errors, zero page errors).
- Visual inspection of screenshots confirmed clean layout across Home/Folders, Hover-Expanded Sidebar, About Owner (left medallion + repos), Music Stage (opaque backdrop, mirrored ring, no-drag, collapsible queue), Advanced Subtitle Studio, Share & Send modal, Command Palette, and Bookmarks/Sleep Timer.

## How to Push to `github.com/Almuarif17/aetheris-vx`
1. Extract `aetheris-vx-v2.5.0-repo-patch.zip` into the root of your local clone of `Almuarif17/aetheris-vx` (overwriting updated files) — or extract `aetheris-vx-v2.5.0-full-source.zip` for the complete standalone repo source.
2. Review changes with `git status && git diff --stat`.
3. Commit and push:
   ```bash
   git add .
   git commit -m "feat: Aetheris VX v2.5.0 — subtitle studio/touch pinch, folder resume, multi-part previews, music stage & queue fixes, hover sidebar, left 3D medallion, GitHub/version sync, Share/Send, Ctrl+K palette, bookmarks & sleep timer"
   git push origin main
   ```
4. Tag and push to trigger GitHub Actions Windows installer release (`release-win.yml`):
   ```bash
   git tag v2.5.0
   git push origin v2.5.0
   ```
   (The workflow automatically runs `npm ci`, installs NSIS, builds `Aetheris-VX-Setup-2.5.0-Win11-x64.exe` with `-DAPP_VERSION=2.5.0`, `.blockmap`, and `latest.yml` for delta auto-updates.)
