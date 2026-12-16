# Aetheris VX — Maintainer & Release Handover Guide

## 1. Repository File Layout (What to Commit to Git)

Commit these files/folders to your GitHub repository (do **NOT** commit `node_modules/` or `dist/` — `.gitignore` already excludes them):

```text
aetheris-vx/
├── .gitignore
├── README.md
├── RELEASE-GUIDE.md
├── package.json                  # App metadata, version, dependencies, build scripts
├── package-lock.json             # Locked dependency tree
├── assets/
│   ├── icon.ico                  # Windows 11 .exe & Desktop Shortcut icon
│   ├── icon-256.png              # App UI & Media Session artwork icon
│   └── icon.png                  # Master high-res 3D source icon
├── build/
│   └── installer.nsi             # NSIS Modern UI 2 Windows Setup Wizard script
├── demo/
│   ├── Aetheris_3D_Showcase_1080p.mp4   # Demo video WITH embedded mov_text subtitle
│   ├── Aetheris_3D_Showcase_1080p.jpg   # Demo cover image
│   ├── Aetheris_3D_Showcase_1080p.srt   # Reference SRT subtitle
│   ├── Prism_Nebula_Motion.mp4          # Demo Episode 02
│   ├── Solaris_Calibration_HDR.mp4      # Demo Episode 03
│   ├── Midnight_Plasma_Pulse.mp3        # Demo Sonic Music Track 01
│   └── Astral_Prism_Drift.mp3           # Demo Sonic Music Track 02
├── scripts/
│   └── build-win-installer.js    # Builds win-unpacked + NSIS Setup .exe + .blockmap + latest.yml
└── src/
    ├── main.js                   # Electron Main Process (HTTP streaming, FS, LAN QR, Updater)
    ├── preload.js                # Secure contextBridge IPC API
    ├── embedded-subs.js          # FFmpeg/FFprobe + Pure-Node MP4 embedded subtitle extractor
    ├── preview-server.js         # Standalone browser preview server (dev only)
    └── renderer/
        ├── index.html            # Library, Cinema Stage, 3D Sonic Music Stage, PiP, Drawers
        ├── styles.css            # 5 Magical 3D Themes & Flagship Sculpted UI
        ├── icons.js              # Custom vector SVG icon system
        ├── app.js                # Core app controller, Music Sonic Core, Keybindings, Auto-Halt
        ├── gestures.js           # Transparent 1x–5x hold-scroll dial & MX PC/touch gestures
        ├── audio-engine.js       # Web Audio 10-band EQ, 200% boost, Fade-In/Out, 360° Visualizer
        ├── subtitles.js          # 8+ format subtitle parser (SRT, VTT, ASS/SSA, SMI, SUB, SBV...)
        └── qr.js                 # Zero-dependency SVG QR generator for Wi-Fi Transfer
```

## 2. Where to Upload Compiled Binaries (GitHub Releases — NOT Git Commits!)

Never commit `.exe` installers into Git source commits. Instead:
1. Create a **GitHub Release** (e.g. tag `v2.1.0`) in your **public releases repo** (recommended if main code repo is Private).
2. Attach these **3 files** from `dist/` as Release Assets:
   * `Aetheris-VX-Setup-2.1.0-Win11-x64.exe`
   * `Aetheris-VX-Setup-2.1.0-Win11-x64.exe.blockmap`
   * `latest.yml`
3. Your live update feed URL is:
   `https://github.com/<YOUR-USERNAME>/<YOUR-RELEASES-REPO>/releases/latest/download/`

## 3. Pushing Future Updates (2–5 MB Delta Patches)

1. Bump `"version"` in `package.json` AND `!define APP_VERSION` in `build/installer.nsi` (e.g. `2.1.1` or `2.2.0`).
2. Run `npm run build:win`.
3. Create a new GitHub Release with the new tag and upload all 3 generated files from `dist/`.
4. Existing users click **Settings → Delta Software Updates → Check for Delta Update** — `electron-updater` compares the `.blockmap` files, downloads only the changed 2–5 MB chunks, and installs seamlessly over their app without losing settings, keybindings, or Privacy Vault data!
