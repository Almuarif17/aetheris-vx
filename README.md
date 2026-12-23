# Aetheris VX v2.5.0 — Flagship 3D Media & Sonic Engine for Windows 11 (x64)

![Aetheris VX Icon](assets/icon-256.png)

**Aetheris VX** is a flagship desktop video and music player for **Windows 11 Pro (x64)** with mobile-style gestures, auto-detected/multi-track subtitles, a transparent `1x–5x` speed dial, a persistent **3D Sonic Music Core**, 18 theme presets, Command Palette (`Ctrl+K`), Scene Bookmarks, Sleep Timer, Share/Send sheet with Wi-Fi QR beam, and delta updates. The v2.5.0 release builds directly on the v2.4.1 performance pass with single-source-of-truth version syncing (`npm run sync-version`), zero-lag X/Y subtitle drag & two-finger pinch resize, reliable folder/episode resume, multi-part highlight grid previews, flicker-free hover-expanding sidebar, fixed click-ready Music Stage with hideable queue, and left-mounted 3D tilting owner medallion with live GitHub repository & release auto-sync.

---

## ✨ Key Features

### 🎬 Cinema Video Stage
* **Auto-Detected Embedded Subtitles:** Automatically discovers and extracts internal subtitle tracks inside `.mp4`, `.m4v`, `.mov` (via built-in zero-dependency pure-Node parser) and `.mkv`, `.webm`, `.ts`, `.avi` (via FFmpeg/FFprobe), plus auto-loads companion `.srt`, `.vtt`, `.ass`/`.ssa`, `.smi`, `.sub`, `.sbv`, `.mpl`, and `.txt` files.
* **Advanced Multi-Subtitle Studio:** Opens expanded by default with 5 one-click presets (*Cinema Crisp*, *Streaming Classic*, *Gold Bold*, *Neon Cyber*, *Minimal Clean*), font family/size/weight, primary/dual-sub/outline/backdrop colors, backdrop opacity, outline thickness, shadow, alignment, line spacing, sync offset, drift speed factor (`0.90x–1.10x`), and X/Y reset. Drag captions directly anywhere in X+Y with one finger and pinch with two fingers (with live size/position pill feedback and `#gesture-surface` handoff) to resize with zero lag.
* **Scene Bookmarks (`Shift+B`) & Working Sleep Timer:** Save, jump to, delete, or export timestamped `.txt` scene bookmarks per video, plus Off / 15m / 30m / 60m / End-of-Episode sleep timer with live HUD countdown pill.
* **Transparent `1x → 5x` Hold-Scroll Speed Dial:** Click and hold on the video to reveal a crystal-clear transparent speed ladder starting at `1.0x` in the center — slide or scroll upward to ramp seamlessly through `2x`, `3x`, `4x`, and `5x`, then release to snap back.
* **Pure Full-Window Cinema View:** App titlebar hides automatically during playback; crisp centered movie title lives inside the auto-hiding Top HUD. Click the very top or very bottom edge (`14%`) to reveal overlays without pausing or seeking.
* **Smart Auto-Halt on Overlays & Minimize:** Opening any drawer, subtitle selector, modal, or minimizing the window silently halts video playback and automatically resumes the moment the overlay clears (without flashing Pause).
* **Mobile-Style PC Gestures:** Single-click center Play/Pause, double-click left/right `±10s` with multi-tap stacking, horizontal drag scrub, vertical left/right drag for Brightness (`10–150%`) & **200% Software Volume Boost**, `Ctrl+Wheel` / pinch Zoom (`50–400%`) & drag-to-pan.
* **Minimal Floating PiP (`P`):** Strictly 4 hover controls (*Expand*, *Close*, *Play/Pause*, *Mute*) + 3px progress hairline in a frameless always-on-top window.
* **HW / HW+ / SW Decoding + Custom Codec:** GPU hardware decoding, hybrid 200% Web Audio DSP, and optional `ffmpeg.exe` bridge for AVI/FLV/WMV and AC3/EAC3/DTS. Native audio bypass stays active at ≤100% volume with flat EQ to reduce A/V stutter.
* **Folder & Series Mode:** Click any folder to browse or **Play All in Folder** with natural episode ordering (`Ep 1 → Ep 2 → Ep 10`); auto-next remembers the last watched episode and its resume time per folder. Press `N` for next episode and `Backspace` anywhere in the app to go back.

### 🎵 Dedicated 3D Sonic Music Core
* **Persistent Native-Class Audio:** Dedicated audio bus that keeps playing when you browse your library or minimize Windows — only stops when manually paused or replaced by another playing item.
* **360° Radial Audio-Reactive Visualizer:** Rotating 3D crystalline disc surrounded by a live 64-ray Web Audio FFT spectrum ring, plus a slide-out **Side Music Queue Drawer**.
* **Smooth Fade-In & Fade-Out:** Configurable `0.6s–2.0s` Web Audio gain ramps on Play, Pause, and Track Change.
* **Windows 11 System Media Controls:** Integrates with the Windows 11 Notification / Quick Settings media bar, Lock Screen, and headset media keys via the Media Session API.
* **Broad Format Support (40+ extensions):** MP4, MKV, WebM, AVI, MOV, WMV, FLV, M4V, 3GP, TS, M2TS, MPG, OGV, VOB, DivX, MP3, FLAC, WAV, AAC, M4A, OGG, OPUS, WMA, AIFF, ALAC, APE, MKA, AC3, DTS.

### 🎨 18 Magical Themes, Smart File Tools & Performance
* **Themes (`T`):** *Obsidian Forge*, *AMOLED Pure Black*, *Dark Slate Pro*, *Cryo Frost*, *Adaptive System*, *Aether Prism*, *Solaris Gold*, *Emerald Cybercore*, plus 10 additional vibrant single/dual-tone themes.
* **Zoomable Grid & List (`60%–165%`):** Each section saves its own view & sort. Auto-extracted covers + sequential muted motion previews through **one shared decoder slot** (prevents GPU decoder starvation); large libraries render 36 items at a time.
* **Large Library Performance:** Progressive 36-card windowing, per-section sorting/view preferences, batched async scanner, cached HTTP byte-range metadata, and non-blocking subtitle inspection.
* **Privacy Vault disclosure:** `.avxv` uses reversible header obfuscation, **not cryptographic encryption**; do not use it for sensitive/confidential data. Moving to the Vault renames/cloaks the file on disk; opening it through Aetheris VX prompts for the app Vault password.
* **Detached video multitasking:** Two-finger swipe up creates a separately playing movable mini-overlay. Browse the library or start another item; drag the corner handle to resize (limited to 55% screen). Return to full stage when ready.
* **Editable & Auto-Swapping Keyboard Shortcuts:** 22 industry-standard hotkeys with live key recording and automatic conflict swapping (*Settings → Keyboard Controls*).
* **Privacy Cloak Vault (4-Digit PIN)**, **Kids Lock (3D Sparks + 4-Corner Clockwise Unlock)**, **A-B Repeat Loop**, **Lossless PNG Screenshots**, **Sleep Timer**, **Network Streamer**, and **Wi-Fi QR File Transfer**.
* **Vault safety note:** `.avxv` currently uses reversible header obfuscation to discourage casual previews; it is **not cryptographic encryption** and must not be used for sensitive/confidential data.

---

## 🛠 Development & Building the Windows 11 x64 Installer

### Prerequisites
* Node.js `v20+` (tested on `v22.x`)

### Install Dependencies
```bash
npm install
```

### Run Live Browser Preview (Fast UI Testing)
```bash
npm run preview
# Opens on http://localhost:4173
```

### Run Electron Desktop App Locally
```bash
npm start
```

### Build Windows 11 x64 Setup Installer + Delta Blockmap
```bash
npm run build:win
```
Outputs inside `dist/`:
1. `Aetheris-VX-Setup-<version>-Win11-x64.exe` — Full Windows NSIS Setup Wizard (Desktop & Start Menu shortcuts, Uninstaller, File Associations).
2. `Aetheris-VX-Setup-<version>-Win11-x64.exe.blockmap` — Differential chunk index for 2–5 MB delta updates.
3. `latest.yml` — Release manifest read by `electron-updater`.

---

## 🔄 Publishing Incremental Delta Updates
See [`RELEASE-GUIDE.md`](RELEASE-GUIDE.md) for the step-by-step workflow to publish tagged releases. GitHub Actions builds the Windows setup, `.blockmap`, and `latest.yml`; installed clients use differential updates rather than requiring a manual full-installer download.

---

## 📄 License
Copyright © 2026 Aetheris Labs.
