# Aetheris VX — Next-Gen 3D Media & Sonic Engine for Windows 11 (x64)

![Aetheris VX Icon](assets/icon-256.png)

**Aetheris VX** is a flagship commercial-grade desktop video and music player engineered for **Windows 11 Pro (x64)** — bringing mobile MX-style touch & mouse gestures, auto-detected embedded subtitles, an ultra-transparent `1x–5x` hold-scroll speed dial, a dedicated persistent **3D Sonic Music Core** with fade-in/fade-out and Windows Lock-Screen controls, 5 sculpted 3D hard-surface themes, and **incremental delta auto-updates (2–5 MB)**.

---

## ✨ Key Features

### 🎬 Cinema Video Stage
* **Auto-Detected Embedded Subtitles:** Automatically discovers and extracts internal subtitle tracks inside `.mp4`, `.m4v`, `.mov` (via built-in zero-dependency pure-Node parser) and `.mkv`, `.webm`, `.ts`, `.avi` (via FFmpeg/FFprobe), plus auto-loads companion `.srt`, `.vtt`, `.ass`/`.ssa`, `.smi`, `.sub`, `.sbv`, `.mpl`, and `.txt` files.
* **Advanced Subtitle Studio:** Font family, size, weight, text color, outline border color & thickness, drop shadow, background color & opacity, Left/Center/Right alignment, vertical drag positioning, wheel scaling, sync offset (`−10s` to `+10s`), and speed factor (`0.90x–1.10x`).
* **Transparent `1x → 5x` Hold-Scroll Speed Dial:** Click and hold on the video to reveal a crystal-clear transparent speed ladder starting at `1.0x` in the center — slide or scroll upward to ramp seamlessly through `2x`, `3x`, `4x`, and `5x`, then release to snap back.
* **Pure Full-Window Cinema View:** App titlebar hides automatically during playback; crisp centered movie title lives inside the auto-hiding Top HUD. Click the very top or very bottom edge (`14%`) to reveal overlays without pausing or seeking.
* **Smart Auto-Halt on Overlays & Minimize:** Opening any drawer, subtitle selector, modal, or minimizing the window silently halts video playback and automatically resumes the moment the overlay clears (without flashing Pause).
* **Mobile-Style PC Gestures:** Single-click center Play/Pause, double-click left/right `±10s` with multi-tap stacking, horizontal drag scrub, vertical left/right drag for Brightness (`10–150%`) & **200% Software Volume Boost**, `Ctrl+Wheel` / pinch Zoom (`50–400%`) & drag-to-pan.
* **Minimal Floating PiP (`P`):** Strictly 4 hover controls (*Expand*, *Close*, *Play/Pause*, *Mute*) + 3px progress hairline in a frameless always-on-top window.
* **HW / HW+ / SW Decoding + Custom Codec:** GPU hardware decoding, hybrid 200% Web Audio DSP, and optional `ffmpeg.exe` Custom Codec bridge for AVI/FLV/WMV and AC3/EAC3/DTS surround tracks.
* **Folder & Series Mode:** Click any folder to browse or **Play All in Folder** with natural episode ordering (`Ep 1 → Ep 2 → Ep 10`); press `N` for next episode and `Backspace` anywhere in the app to go back.

### 🎵 Dedicated 3D Sonic Music Core
* **Persistent Native-Class Audio:** Dedicated audio bus that keeps playing when you browse your library or minimize Windows — only stops when manually paused or replaced by another playing item.
* **360° Radial Audio-Reactive Visualizer:** Rotating 3D crystalline disc surrounded by a live 64-ray Web Audio FFT spectrum ring, plus a slide-out **Side Music Queue Drawer**.
* **Smooth Fade-In & Fade-Out:** Configurable `0.6s–2.0s` Web Audio gain ramps on Play, Pause, and Track Change.
* **Windows 11 System Media Controls:** Integrates with the Windows 11 Notification / Quick Settings media bar, Lock Screen, and headset media keys via the Media Session API.
* **Broad Format Support (40+ extensions):** MP4, MKV, WebM, AVI, MOV, WMV, FLV, M4V, 3GP, TS, M2TS, MPG, OGV, VOB, DivX, MP3, FLAC, WAV, AAC, M4A, OGG, OPUS, WMA, AIFF, ALAC, APE, MKA, AC3, DTS.

### 🎨 5 Magical 3D Hard-Surface Themes & Power Tools
* **Themes (`T`):** *Obsidian Forge*, *Aether Prism*, *Solaris Gold*, *Emerald Cybercore*, *Cryo Frost*.
* **Zoomable Grid & List (`60%–165%`):** Auto-extracted cover frames + live muted motion previews on visible Grid cards.
* **Editable & Auto-Swapping Keyboard Shortcuts:** 22 industry-standard hotkeys with live key recording and automatic conflict swapping (*Settings → Keyboard Controls*).
* **Privacy Vault (4-Digit PIN)**, **Kids Lock (3D Sparks + 4-Corner Clockwise Unlock)**, **A-B Repeat Loop**, **Lossless PNG Screenshots**, **Sleep Timer**, **Network Streamer**, and **Wi-Fi QR File Transfer**.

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
See [`RELEASE-GUIDE.md`](RELEASE-GUIDE.md) for the exact step-by-step workflow to push v2.1.x+ updates to GitHub Releases so installed clients update over the air in ~2–5 MB.

---

## 📄 License
Copyright © 2026 Aetheris Labs.
