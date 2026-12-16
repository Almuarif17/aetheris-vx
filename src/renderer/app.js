// Aetheris VX v2.1.0 — Flagship Commercial Media & Sonic Core Controller
(() => {
  const desktop = window.aetherisDesktop || null;
  const isDesktop = Boolean(desktop && desktop.isDesktop);
  const I = window.VXIcons || {};

  const ico = (name, cls = '') => `<span class="vx-ico ${cls}">${I[name] || ''}</span>`;
  const hydrateIcons = (root = document) => {
    root.querySelectorAll('[data-icon]').forEach(el => {
      const k = el.getAttribute('data-icon');
      if (I[k]) el.innerHTML = I[k];
    });
  };
  const naturalCompare = (a, b) => String(a || '').localeCompare(String(b || ''), undefined, { numeric: true, sensitivity: 'base' });

  const THEMES = [
    { id: 'obsidian-forge',    name: 'Obsidian Forge',    desc: 'Machined Carbon & Electric Sapphire', grad: 'linear-gradient(135deg,#0f172a,#00e5ff,#8b5cf6)' },
    { id: 'aether-prism',      name: 'Aether Prism',      desc: 'Astral Glass & Holographic Amethyst', grad: 'linear-gradient(135deg,#190e35,#f472ff,#22d3ee)' },
    { id: 'solaris-gold',      name: 'Solaris Gold',      desc: 'Brushed Titanium & Liquid Amber',     grad: 'linear-gradient(135deg,#1d160d,#ffc247,#ff6b2b)' },
    { id: 'emerald-cybercore', name: 'Emerald Cybercore', desc: 'Stealth Alloy & Matrix Jade',         grad: 'linear-gradient(135deg,#07130f,#10f5a0,#00c4ff)' },
    { id: 'cryo-frost',        name: 'Cryo Frost',        desc: 'Sculpted Ceramic & Glacier Ice',      grad: 'linear-gradient(135deg,#eef5fc,#0070f3,#6d28d9)' }
  ];

  const ASPECT_MODES = [
    { id: 'fit', label: 'Fit', fit: 'contain', ratio: null },
    { id: 'crop', label: 'Crop', fit: 'cover', ratio: null },
    { id: 'stretch', label: 'Stretch', fit: 'fill', ratio: null },
    { id: '16:9', label: '16:9', fit: 'fill', ratio: 16 / 9 },
    { id: '4:3', label: '4:3', fit: 'fill', ratio: 4 / 3 },
    { id: '21:9', label: '21:9', fit: 'fill', ratio: 21 / 9 },
    { id: 'orig', label: '100%', fit: 'none', ratio: null }
  ];

  const DECODERS = ['HW', 'HW+', 'SW'];

  const DEFAULT_KEYBINDINGS = {
    playPause:   { key: 'Space',        label: 'Play / Pause',               cat: 'Playback' },
    seekBack:    { key: 'ArrowLeft',    label: 'Seek Backward (−10s)',       cat: 'Playback' },
    seekFwd:     { key: 'ArrowRight',   label: 'Seek Forward (+10s)',        cat: 'Playback' },
    volUp:       { key: 'ArrowUp',      label: 'Volume Up (+5% / 200%)',     cat: 'Audio' },
    volDown:     { key: 'ArrowDown',    label: 'Volume Down (−5%)',          cat: 'Audio' },
    mute:        { key: 'KeyM',         label: 'Mute / Unmute',              cat: 'Audio' },
    speedDown:   { key: 'BracketLeft',  label: 'Playback Speed Slower',      cat: 'Playback' },
    speedUp:     { key: 'BracketRight', label: 'Playback Speed Faster',      cat: 'Playback' },
    fullscreen:  { key: 'KeyF',         label: 'Toggle Fullscreen',          cat: 'Display' },
    pip:         { key: 'KeyP',         label: 'Toggle Minimal Floating PiP',cat: 'Display' },
    aspect:      { key: 'KeyA',         label: 'Cycle Aspect Ratio',         cat: 'Display' },
    zoomReset:   { key: 'KeyZ',         label: 'Reset Zoom & Pan (100%)',    cat: 'Display' },
    rotate:      { key: 'KeyR',         label: 'Rotate Video 90°',           cat: 'Display' },
    subtitles:   { key: 'KeyS',         label: 'Open Subtitle Studio',       cat: 'Studio' },
    equalizer:   { key: 'KeyE',         label: 'Open 10-Band Audio EQ',      cat: 'Studio' },
    abLoop:      { key: 'KeyL',         label: 'Set / Clear A-B Repeat Loop',cat: 'Playback' },
    kidsLock:    { key: 'KeyK',         label: 'Activate Kids Lock',         cat: 'Security' },
    screenshot:  { key: 'KeyC',         label: 'Capture Lossless Screenshot',cat: 'Studio' },
    nextTrack:   { key: 'KeyN',         label: 'Next Episode / Track',       cat: 'Playback' },
    prevTrack:   { key: 'KeyB',         label: 'Previous Episode / Track',   cat: 'Playback' },
    toggleHud:   { key: 'KeyH',         label: 'Show / Hide Player Overlay', cat: 'Display' },
    cycleTheme:  { key: 'KeyT',         label: 'Cycle Magical 3D Theme',     cat: 'Interface' }
  };

  function formatKeyCode(code) {
    if (!code) return 'Unbound';
    if (code === 'Space') return 'SPACE';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    return ({ ArrowLeft: '← LEFT', ArrowRight: '→ RIGHT', ArrowUp: '↑ UP', ArrowDown: '↓ DOWN', BracketLeft: '[', BracketRight: ']', Comma: ',', Period: '.' })[code] || code.toUpperCase();
  }

  const DEFAULT_STATE = {
    theme: 'obsidian-forge',
    viewMode: 'grid',
    libraryZoom: 100,
    gridPreviewMode: 'auto',
    sortBy: 'name',
    folders: [],
    resumeMap: {},
    watchedMap: {},
    favorites: [],
    history: [],
    streamHistory: [
      { title: 'Big Buck Bunny (MP4 Sample)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
      { title: 'Sintel Trailer (MP4 Sample)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' }
    ],
    vaultPin: '',
    vaultIds: [],
    decoder: 'HW+',
    customCodecPath: '',
    updateFeedUrl: '',
    eqPreset: 'Cinema 3D',
    eqEnabled: true,
    eqBands: [4, 5, 3, 1, -1, 0, 2, 4, 5, 4],
    nightMode: false,
    musicFade: true,
    musicFadeSec: 1.0,
    gestures: {
      tapAction: 'play',
      holdToSpeed: true,
      doubleTapSeek: 10,
      hudAutoHideSec: 3
    },
    subStyle: {
      enabled: true,
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      size: 24,
      weight: 700,
      color: '#ffffff',
      outlineColor: '#000000',
      outlineWidth: 2,
      shadow: true,
      bgColor: '#040812',
      bgOpacity: 0.58,
      align: 'center',
      bottomPct: 12,
      lineHeight: 1.38,
      italic: false,
      offsetSec: 0,
      speedFactor: 1.0
    },
    kidsLockMode: 'corners',
    keybindings: Object.fromEntries(Object.entries(DEFAULT_KEYBINDINGS).map(([k, v]) => [k, v.key]))
  };

  let appState = structuredClone(DEFAULT_STATE);
  let mediaLibrary = [];
  let coverCache = new Map();
  let previewObserver = null;
  let activeView = 'folders';
  let navHistory = []; // Stack for Backspace navigation!
  let activeSettingsTab = 'appearance';
  let activeFolderFilter = null;
  let searchQuery = '';
  let vaultUnlocked = false;
  let codecStatus = { available: false, path: '' };
  let recordingAction = null;
  let updateState = { state: 'idle', message: 'Link your GitHub Releases or HTTPS URL to receive 2–5 MB delta updates.' };

  // Video Cinema State
  let currentItem = null;
  let currentQueue = [];
  let currentQueueIndex = -1;
  let playerOpen = false;
  let bgVideoAudioActive = false;
  let miniPiPActive = false;
  let drawerOpen = false;
  let drawerTab = 'eq';
  let hudTimer = null;
  let gaugeTimer = null;

  // Smart Overlay / Minimize Auto-Halt State (pauses silently without activating manual pause!)
  let overlayHaltReasons = new Set();
  let wasPlayingBeforeHalt = false;

  // Dedicated Persistent Music Sonic Core State
  let musicStageOpen = false;
  let musicQueue = [];
  let musicIndex = -1;
  let currentMusicItem = null;
  let musicShuffle = false;
  let musicRepeat = 'all'; // off | all | one

  const pState = {
    volume: 100, lastNonZeroVol: 100, brightness: 100, contrast: 100, saturate: 100,
    blueShield: false, zoom: 1.0, panX: 0, panY: 0, rotate: 0, flipH: false, flipV: false,
    aspectIdx: 0, baseRate: 1.0, holdActive: false, preservePitch: true,
    abA: null, abB: null, sleepEndMs: 0, sleepEndOfVideo: false, sleepInterval: null,
    locked: false, cornerStep: 1,
    subCues: [], subTrackId: 'none', subTrackName: 'None', availableSubs: []
  };

  const $ = (id) => document.getElementById(id);
  const videoEl = $('video-el');
  const musicEl = $('music-el');
  const playerStage = $('player-stage');
  const musicStage = $('music-stage');
  const mainStage = $('main-stage');
  const subtitleBox = $('subtitle-box');
  const subtitleLayer = $('subtitle-layer');
  const playerDrawer = $('player-drawer');

  if (!isDesktop) {
    $('brand-icon-img').src = '/assets/icon-256.png';
    $('env-badge').textContent = 'LIVE STUDIO PREVIEW • v2.1';
  }
  hydrateIcons(document);

  // ---- HELPERS ----
  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    const s = Math.floor(sec), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    const p = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`;
  }
  function fmtSize(b) {
    if (!b) return '—';
    const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0, v = b;
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    return `${v.toFixed(i >= 2 ? 1 : 0)} ${u[i]}`;
  }
  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function hexToRgba(hex, alpha) {
    const h = (hex || '#040812').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16) || 0;
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }
  function toast(msg, ms = 2400) {
    const rack = $('toast-rack');
    const el = document.createElement('div');
    el.className = 'toast-msg'; el.textContent = msg;
    rack.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; el.style.transition = 'all 0.24s ease'; setTimeout(() => el.remove(), 250); }, ms);
  }
  function getThemeAccentPair() {
    const cs = getComputedStyle(document.documentElement);
    return [cs.getPropertyValue('--shard-a').trim() || '#00e5ff', cs.getPropertyValue('--shard-b').trim() || '#8b5cf6'];
  }

  // ---- SILENT AUTO-HALT ON OVERLAYS & MINIMIZE (VIDEO ONLY — NEVER HALTS MUSIC!) ----
  function beginVideoHalt(reason) {
    if (!playerOpen || bgVideoAudioActive) return;
    if (overlayHaltReasons.size === 0) {
      wasPlayingBeforeHalt = !videoEl.paused;
      if (wasPlayingBeforeHalt) videoEl.pause();
    }
    overlayHaltReasons.add(reason);
  }

  function endVideoHalt(reason) {
    overlayHaltReasons.delete(reason);
    if (!playerOpen || bgVideoAudioActive) { overlayHaltReasons.clear(); wasPlayingBeforeHalt = false; return; }
    if (overlayHaltReasons.size === 0 && wasPlayingBeforeHalt) {
      wasPlayingBeforeHalt = false;
      videoEl.play().catch(() => {});
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) beginVideoHalt('minimized');
    else endVideoHalt('minimized');
  });

  // ---- WINDOWS 11 SYSTEM MEDIA TRANSPORT CONTROLS (LOCK SCREEN / NOTIFICATION BAR) ----
  function updateSystemMediaSession(item, kind) {
    if (!('mediaSession' in navigator) || !item) return;
    try {
      const iconUrl = isDesktop ? '../../assets/icon-256.png' : '/assets/icon-256.png';
      navigator.mediaSession.metadata = new MediaMetadata({
        title: item.title || item.name,
        artist: item.artist || (kind === 'audio' ? item.folderName : 'Aetheris VX Cinema'),
        album: item.album || 'Aetheris VX v2.1',
        artwork: [{ src: item.thumbUrl || iconUrl, sizes: '256x256', type: 'image/png' }]
      });
      navigator.mediaSession.setActionHandler('play', () => kind === 'audio' ? toggleMusicPlay(true) : toggleVideoPlay(true));
      navigator.mediaSession.setActionHandler('pause', () => kind === 'audio' ? toggleMusicPlay(false) : toggleVideoPlay(false));
      navigator.mediaSession.setActionHandler('previoustrack', () => kind === 'audio' ? playPrevMusic() : playPrevVideo());
      navigator.mediaSession.setActionHandler('nexttrack', () => kind === 'audio' ? playNextMusic() : playNextVideo());
      navigator.mediaSession.setActionHandler('seekbackward', () => {
        const el = kind === 'audio' ? musicEl : videoEl;
        el.currentTime = Math.max(0, el.currentTime - 10);
      });
      navigator.mediaSession.setActionHandler('seekforward', () => {
        const el = kind === 'audio' ? musicEl : videoEl;
        if (isFinite(el.duration)) el.currentTime = Math.min(el.duration, el.currentTime + 10);
      });
      navigator.mediaSession.setActionHandler('seekto', (d) => {
        const el = kind === 'audio' ? musicEl : videoEl;
        if (d.seekTime != null && isFinite(el.duration)) el.currentTime = d.seekTime;
      });
    } catch {}
  }

  function syncMediaPositionState(el) {
    if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
    if (!el || !isFinite(el.duration) || el.duration <= 0) return;
    try {
      navigator.mediaSession.playbackState = el.paused ? 'paused' : 'playing';
      navigator.mediaSession.setPositionState({ duration: el.duration, playbackRate: el.playbackRate || 1, position: Math.min(el.duration, el.currentTime || 0) });
    } catch {}
  }

  // ---- ZOOMABLE GRID & LIST ----
  function applyLibraryZoom(val) {
    const z = Math.max(60, Math.min(165, Math.round(Number(val) || 100)));
    appState.libraryZoom = z;
    const f = z / 100;
    document.documentElement.style.setProperty('--grid-min', `${Math.round(255 * f)}px`);
    document.documentElement.style.setProperty('--list-thumb', `${Math.round(148 * f)}px`);
    document.documentElement.style.setProperty('--list-font', `${(13.5 * (0.86 + f * 0.14)).toFixed(1)}px`);
    if ($('lib-zoom-slider')) $('lib-zoom-slider').value = String(z);
    if ($('lib-zoom-pct')) $('lib-zoom-pct').textContent = `${z}%`;
    persistState();
  }

  // ---- EFFICIENT COVER-FRAME THUMBNAILER ----
  const thumbQueue = [];
  let thumbBusy = false;
  function enqueueCoverExtraction(item) {
    if (item.kind !== 'video' || item.thumbUrl || coverCache.has(item.id)) return;
    const src = item.previewUrl || item.url;
    if (!src || thumbQueue.some(q => q.id === item.id)) return;
    thumbQueue.push({ id: item.id, src });
    processThumbQueue();
  }
  function processThumbQueue() {
    if (thumbBusy || !thumbQueue.length) return;
    thumbBusy = true;
    const job = thumbQueue.shift();
    const v = document.createElement('video');
    v.muted = true; v.crossOrigin = 'anonymous'; v.preload = 'metadata'; v.src = job.src;
    const cleanup = () => { v.removeAttribute('src'); v.load(); thumbBusy = false; setTimeout(processThumbQueue, 35); };
    const failTimer = setTimeout(cleanup, 3500);
    v.onloadeddata = () => { try { v.currentTime = isFinite(v.duration) && v.duration > 2 ? Math.min(3, v.duration * 0.25) : 0.2; } catch { cleanup(); } };
    v.onseeked = () => {
      clearTimeout(failTimer);
      try {
        const cv = document.createElement('canvas'); cv.width = 420;
        cv.height = Math.max(160, Math.round((v.videoHeight / Math.max(1, v.videoWidth)) * 420) || 236);
        cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
        const url = cv.toDataURL('image/jpeg', 0.74);
        coverCache.set(job.id, url);
        const img = mainStage.querySelector(`.media-card[data-play-id="${CSS.escape(job.id)}"] img.cover-img`);
        if (img) { img.src = url; img.classList.remove('hidden'); img.parentElement.querySelector('.media-thumb-fallback')?.classList.add('hidden'); }
      } catch {}
      cleanup();
    };
    v.onerror = () => { clearTimeout(failTimer); cleanup(); };
  }

  // ---- EFFICIENT LIVE GRID PREVIEWS (CAPPED AT MAX 4 CONCURRENT FOR SPEED!) ----
  const activePreviewCards = new Set();
  function setupLiveGridPreviews(container) {
    if (previewObserver) { previewObserver.disconnect(); previewObserver = null; }
    activePreviewCards.clear();
    const mode = appState.gridPreviewMode || 'auto';
    const cards = container.querySelectorAll('.media-card[data-preview-url]');
    if (mode === 'static') return;

    const startCard = (card) => {
      if (playerOpen || musicStageOpen) return;
      if (activePreviewCards.size >= 4 && !activePreviewCards.has(card)) return;
      const vid = card.querySelector('video.preview-vid');
      if (!vid) return;
      if (!vid.src) vid.src = card.dataset.previewUrl;
      vid.currentTime = 0; vid.muted = true;
      activePreviewCards.add(card);
      vid.play().then(() => card.classList.add('previewing')).catch(() => activePreviewCards.delete(card));
      vid.ontimeupdate = () => { if (vid.currentTime >= 5) vid.currentTime = 0; };
    };
    const stopCard = (card) => {
      activePreviewCards.delete(card);
      card.classList.remove('previewing');
      const vid = card.querySelector('video.preview-vid');
      if (vid) { vid.pause(); vid.ontimeupdate = null; }
    };

    if (mode === 'hover') {
      cards.forEach(c => { c.addEventListener('pointerenter', () => startCard(c)); c.addEventListener('pointerleave', () => stopCard(c)); });
      return;
    }
    previewObserver = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting && !playerOpen && !musicStageOpen) startCard(e.target); else stopCard(e.target); }
    }, { root: mainStage, threshold: 0.3 });
    cards.forEach(c => previewObserver.observe(c));
  }
  function pauseAllGridPreviews() {
    activePreviewCards.forEach(c => { c.classList.remove('previewing'); const v = c.querySelector('video.preview-vid'); if (v) v.pause(); });
    activePreviewCards.clear();
  }

  // ---- PERSISTENCE ----
  async function loadPersistedState() {
    let loaded = {};
    try { loaded = isDesktop ? ((await desktop.loadState()) || {}) : JSON.parse(localStorage.getItem('aetheris_vx_state_v21') || '{}'); } catch {}
    appState = {
      ...structuredClone(DEFAULT_STATE), ...loaded,
      gestures: { ...DEFAULT_STATE.gestures, ...(loaded.gestures || {}) },
      subStyle: { ...DEFAULT_STATE.subStyle, ...(loaded.subStyle || {}) },
      keybindings: { ...DEFAULT_STATE.keybindings, ...(loaded.keybindings || {}) }
    };
    applyTheme(appState.theme, false);
    applyLibraryZoom(appState.libraryZoom);
    AetherisAudio.setBands(appState.eqBands);
    AetherisAudio.setEqEnabled(appState.eqEnabled);
    AetherisAudio.setNightMode(appState.nightMode);
    $('btn-decoder-cycle').textContent = appState.decoder || 'HW+';
    $('btn-music-fade').textContent = appState.musicFade ? 'Fade: ON' : 'Fade: OFF';
    $('btn-music-fade').classList.toggle('active', appState.musicFade);
    applySubtitleStyle();
  }

  let saveDebounce = null;
  function persistState() {
    clearTimeout(saveDebounce);
    saveDebounce = setTimeout(() => {
      if (isDesktop) desktop.saveState(appState).catch(() => {});
      else { try { localStorage.setItem('aetheris_vx_state_v21', JSON.stringify(appState)); } catch {} }
    }, 350);
  }

  function applyTheme(themeId, notify = true) {
    const valid = THEMES.find(t => t.id === themeId) || THEMES[0];
    appState.theme = valid.id;
    document.documentElement.setAttribute('data-theme', valid.id);
    document.querySelectorAll('.theme-orb').forEach(btn => btn.classList.toggle('active', btn.dataset.themePick === valid.id));
    persistState();
    if (notify) toast(`Theme: ${valid.name}`);
    if (activeView === 'settings' && activeSettingsTab === 'appearance') renderView();
  }
  function cycleTheme() { applyTheme(THEMES[(THEMES.findIndex(t => t.id === appState.theme) + 1) % THEMES.length].id, true); }

  // ---- EFFICIENT AMBIENT 3D SHARD CANVAS (AUTO-SLEEPS DURING PLAYBACK OR WHEN HIDDEN) ----
  function startAmbientCanvas() {
    const canvas = $('ambient-canvas');
    const c = canvas.getContext('2d');
    let w = 0, h = 0;
    const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const shards = Array.from({ length: 16 }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
      size: 16 + Math.random() * 40, angle: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.006, sides: Math.random() > 0.5 ? 3 : 6
    }));
    let frameSkip = 0;
    function tick() {
      requestAnimationFrame(tick);
      if (document.hidden || playerOpen || musicStageOpen) return;
      if (++frameSkip % 2 !== 0) return; // Smooth 30fps background = half GPU usage!
      c.clearRect(0, 0, w, h);
      const [colA, colB] = getThemeAccentPair();
      const g1 = c.createRadialGradient(w * 0.16, h * 0.18, 10, w * 0.16, h * 0.18, w * 0.48);
      g1.addColorStop(0, colA + '1c'); g1.addColorStop(1, 'transparent'); c.fillStyle = g1; c.fillRect(0, 0, w, h);
      const g2 = c.createRadialGradient(w * 0.86, h * 0.82, 10, w * 0.86, h * 0.82, w * 0.46);
      g2.addColorStop(0, colB + '1a'); g2.addColorStop(1, 'transparent'); c.fillStyle = g2; c.fillRect(0, 0, w, h);
      for (const s of shards) {
        s.x += s.vx * 2; s.y += s.vy * 2; s.angle += s.spin * 2;
        if (s.x < -70) s.x = w + 70; if (s.x > w + 70) s.x = -70;
        if (s.y < -70) s.y = h + 70; if (s.y > h + 70) s.y = -70;
        c.save(); c.translate(s.x, s.y); c.rotate(s.angle); c.beginPath();
        for (let i = 0; i < s.sides; i++) {
          const a = (i / s.sides) * 6.283;
          if (i === 0) c.moveTo(Math.cos(a) * s.size, Math.sin(a) * s.size);
          else c.lineTo(Math.cos(a) * s.size, Math.sin(a) * s.size);
        }
        c.closePath(); c.strokeStyle = (s.sides === 3 ? colA : colB) + '3c'; c.lineWidth = 1.2;
        c.fillStyle = (s.sides === 3 ? colA : colB) + '0d'; c.fill(); c.stroke(); c.restore();
      }
    }
    tick();
  }

  // ---- NAVIGATION WITH GLOBAL BACKSPACE HISTORY ----
  function navigateTo(view, folder = null, pushHist = true) {
    if (pushHist && (view !== activeView || folder !== activeFolderFilter)) {
      navHistory.push({ view: activeView, folder: activeFolderFilter });
      if (navHistory.length > 25) navHistory.shift();
    }
    activeView = view;
    activeFolderFilter = folder;
    renderView();
  }

  function goBack() {
    if ($('modal-backdrop').classList.contains('open')) {
      $('modal-backdrop').classList.remove('open');
      endVideoHalt('modal');
      return;
    }
    if (playerOpen) {
      if (miniPiPActive) { exitMiniPiP(); return; }
      if (drawerOpen) { closeDrawer(); return; }
      closeVideoPlayer(false);
      return;
    }
    if (musicStageOpen) {
      closeMusicStage(); // Music KEEPS PLAYING in background!
      return;
    }
    if (activeFolderFilter) {
      activeFolderFilter = null;
      renderView();
      return;
    }
    if (navHistory.length) {
      const prev = navHistory.pop();
      activeView = prev.view;
      activeFolderFilter = prev.folder;
      renderView();
    } else if (activeView !== 'folders') {
      activeView = 'folders';
      activeFolderFilter = null;
      renderView();
    }
  }

  // ---- LIBRARY INITIALIZATION ----
  async function initLibrary() {
    mediaLibrary = [];
    if (isDesktop) {
      const ver = await desktop.getAppVersion();
      $('env-badge').textContent = `PRO ENGINE • v${ver} x64`;
      codecStatus = await desktop.probeCodecStatus(appState.customCodecPath);
      desktop.onUpdateStatus((p) => { updateState = p; toast(p.message, 3200); if (activeView === 'settings' && activeSettingsTab === 'updates') renderView(); });

      const drives = await desktop.getSystemDrives();
      if (drives?.length) {
        $('drives-section').classList.remove('hidden');
        $('drives-list').innerHTML = drives.map(d => `<button class="nav-item drive-btn" data-drive="${esc(d.path)}">${ico('drive')} ${esc(d.name)}</button>`).join('');
        $('drives-list').querySelectorAll('.drive-btn').forEach(b => b.onclick = () => addAndScanFolders([b.dataset.drive]));
      }
      if (!appState.folders.length) {
        appState.folders = (await desktop.getDefaultFolders()).map(d => d.path);
        persistState();
      }
      const demos = await desktop.getDemoMediaList();
      if (demos?.length) mediaLibrary.push(...demos);
      const scanned = await desktop.scanFolders(appState.folders);
      for (const item of scanned) { if (!mediaLibrary.some(m => m.path === item.path)) mediaLibrary.push(item); }

      const initFiles = await desktop.getInitialFiles();
      if (initFiles?.length) openExternalFilePaths(initFiles);
      desktop.onOpenFile((fp) => openExternalFilePaths([fp]));
    } else {
      mediaLibrary.push(
        { id: 'demo-Aetheris_3D_Showcase_1080p.mp4', name: 'Aetheris_3D_Showcase_1080p.mp4', title: 'Aetheris 3D Showcase (Embedded Subtitles)', url: '/demo/Aetheris_3D_Showcase_1080p.mp4', previewUrl: '/demo/Aetheris_3D_Showcase_1080p.mp4', thumbUrl: '/demo/Aetheris_3D_Showcase_1080p.jpg', folder: 'Aetheris Showcase', folderName: 'Aetheris Showcase', ext: 'MP4', kind: 'video', size: 5120000, mtime: Date.now(), duration: 24, resolution: '1080p', isDemo: true },
        { id: 'demo-Prism_Nebula_Motion.mp4', name: 'Prism_Nebula_Motion.mp4', title: 'Prism Nebula Motion — Episode 02', url: '/demo/Prism_Nebula_Motion.mp4', previewUrl: '/demo/Prism_Nebula_Motion.mp4', folder: 'Aetheris Showcase', folderName: 'Aetheris Showcase', ext: 'MP4', kind: 'video', size: 1880000, mtime: Date.now() - 3600000, duration: 14, resolution: 'HD', isDemo: true },
        { id: 'demo-Solaris_Calibration_HDR.mp4', name: 'Solaris_Calibration_HDR.mp4', title: 'Solaris Calibration HDR — Episode 03', url: '/demo/Solaris_Calibration_HDR.mp4', previewUrl: '/demo/Solaris_Calibration_HDR.mp4', folder: 'Aetheris Showcase', folderName: 'Aetheris Showcase', ext: 'MP4', kind: 'video', size: 1850000, mtime: Date.now() - 7200000, duration: 14, resolution: 'HD', isDemo: true },
        { id: 'demo-Midnight_Plasma_Pulse.mp3', name: 'Midnight_Plasma_Pulse.mp3', title: 'Midnight Plasma Pulse', artist: 'Aetheris Sonic Core', album: 'Obsidian Sessions', url: '/demo/Midnight_Plasma_Pulse.mp3', folder: 'Aetheris Sonic Sessions', folderName: 'Aetheris Sonic Sessions', ext: 'MP3', kind: 'audio', size: 866000, mtime: Date.now(), duration: 36, resolution: 'MP3 192k', isDemo: true },
        { id: 'demo-Astral_Prism_Drift.mp3', name: 'Astral_Prism_Drift.mp3', title: 'Astral Prism Drift', artist: 'Aetheris Sonic Core', album: 'Obsidian Sessions', url: '/demo/Astral_Prism_Drift.mp3', folder: 'Aetheris Sonic Sessions', folderName: 'Aetheris Sonic Sessions', ext: 'MP3', kind: 'audio', size: 770000, mtime: Date.now() - 1000, duration: 32, resolution: 'MP3 192k', isDemo: true }
      );
      fetch('/api/exe-info').then(r => r.json()).then(info => {
        if (info?.exists) {
          $('installer-card').classList.remove('hidden');
          $('exe-meta-text').textContent = `v${info.version} Setup Installer (${fmtSize(info.size)}) • Desktop Shortcut & Delta Updates`;
          $('exe-download-link').href = info.downloadUrl;
          $('exe-download-link').download = info.name;
        }
      }).catch(() => {});
    }
    updateSidebarCounts();
    renderView();
  }

  async function addAndScanFolders(paths) {
    if (!paths?.length) return;
    for (const p of paths) { if (!appState.folders.includes(p)) appState.folders.push(p); }
    persistState();
    if (isDesktop) {
      toast('Scanning media folders...');
      const scanned = await desktop.scanFolders(appState.folders);
      mediaLibrary = [...mediaLibrary.filter(m => m.isDemo), ...scanned];
      updateSidebarCounts(); renderView(); toast(`Synced ${mediaLibrary.length} media items`);
    }
  }

  function openExternalFilePaths(paths) {
    if (!paths?.length) return;
    const added = [];
    for (const fp of paths) {
      let existing = mediaLibrary.find(m => m.path === fp);
      if (!existing) {
        const name = fp.split(/[\\/]/).pop() || fp;
        const ext = (name.split('.').pop() || 'MP4').toUpperCase();
        const isAudio = ['MP3','FLAC','WAV','AAC','M4A','OGG','OPUS','WMA','AIFF','ALAC','APE','MKA'].includes(ext);
        existing = { id: 'ext-' + btoa(unescape(encodeURIComponent(fp))).slice(0, 20), name, title: name.replace(/\.[^.]+$/, ''), path: fp, folder: fp.slice(0, fp.length - name.length - 1) || 'Opened Files', folderName: 'Opened Files', ext, kind: isAudio ? 'audio' : 'video', size: 0, mtime: Date.now() };
        mediaLibrary.unshift(existing);
      }
      added.push(existing);
    }
    updateSidebarCounts(); renderView();
    if (added[0]) launchMediaItem(added[0], added);
  }

  function ingestBrowserFiles(fileList) {
    const items = [], subFiles = [];
    for (const file of fileList) {
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (['srt','vtt','ass','ssa','smi','sub','sbv','mpl','txt'].includes(ext)) { subFiles.push(file); continue; }
      if (isDesktop) { const fp = desktop.getPathForFile(file); if (fp) { openExternalFilePaths([fp]); continue; } }
      const isAudio = file.type.startsWith('audio/') || ['mp3','flac','wav','aac','m4a','ogg','opus','wma','aiff'].includes(ext);
      const blobUrl = URL.createObjectURL(file);
      const item = { id: 'local-' + file.name + '-' + file.size, name: file.name, title: file.name.replace(/\.[^.]+$/, ''), url: blobUrl, previewUrl: blobUrl, folder: 'Dropped Media', folderName: 'Dropped Media', ext: ext.toUpperCase() || 'MEDIA', kind: isAudio ? 'audio' : 'video', size: file.size, mtime: file.lastModified || Date.now() };
      if (!mediaLibrary.some(m => m.id === item.id)) mediaLibrary.unshift(item);
      items.push(item);
    }
    if (subFiles.length && currentItem) {
      const r = new FileReader(); r.onload = () => loadSubtitleText(String(r.result || ''), subFiles[0].name, 'ext-' + Date.now()); r.readAsText(subFiles[0]);
    }
    if (items.length) { updateSidebarCounts(); renderView(); launchMediaItem(items[0], items); }
  }

  // Smart Dispatcher: Videos -> Cinema Video Stage, Audio -> Dedicated Persistent 3D Sonic Music Stage!
  function launchMediaItem(item, queue = []) {
    if (!item) return;
    if (item.kind === 'audio') {
      const q = queue.length ? queue.filter(x => x.kind === 'audio') : getVisibleMedia(false).filter(x => x.kind === 'audio');
      openMusicWithItem(item, q.length ? q : [item]);
    } else {
      // Starting a video automatically fades out/pauses any playing music (standard logic!)
      if (!musicEl.paused) AetherisAudio.fadeOut(musicEl, 0.35);
      const folderQueue = queue.length ? queue.filter(x => x.kind === 'video') : mediaLibrary.filter(x => x.folder === item.folder && x.kind === 'video').sort((a, b) => naturalCompare(a.name, b.name));
      openVideoPlayerWithItem(item, folderQueue.length ? folderQueue : [item]);
    }
  }

  function getVisibleMedia(includeVault = false) {
    return mediaLibrary.filter(m => includeVault ? appState.vaultIds.includes(m.id) : !appState.vaultIds.includes(m.id));
  }

  function updateSidebarCounts() {
    const pub = getVisibleMedia(false);
    $('cnt-folders').textContent = new Set(pub.map(m => m.folderName)).size;
    $('cnt-videos').textContent = pub.filter(m => m.kind === 'video').length;
    $('cnt-audio').textContent = pub.filter(m => m.kind === 'audio').length;
    $('cnt-vault').textContent = appState.vaultIds.length;
  }

  function bindCardTilt(container) {
    container.querySelectorAll('.media-card').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        if (appState.viewMode === 'list') return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(950px) rotateX(${((0.5 - py) * 9).toFixed(2)}deg) rotateY(${((px - 0.5) * 11).toFixed(2)}deg) translateY(-4px)`;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // ---- LIBRARY RENDERING ----
  function renderMediaCards(items, inVaultView = false) {
    let list = [...items];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(m => m.title.toLowerCase().includes(q) || m.folderName.toLowerCase().includes(q) || m.ext.toLowerCase().includes(q));
    }
    list.sort((a, b) => {
      if (appState.sortBy === 'size') return (b.size || 0) - (a.size || 0);
      if (appState.sortBy === 'mtime') return (b.mtime || 0) - (a.mtime || 0);
      return naturalCompare(a.title, b.title);
    });

    if (!list.length) {
      return `<div class="panel-card hard-3d" style="text-align:center;padding:44px 24px">
        <div style="color:var(--accent-1);margin-bottom:10px">${ico('video', 'lg')}</div>
        <h3 style="margin:0 0 6px">No Media Found</h3>
        <p style="color:var(--text-dim);font-size:13px;margin:0 0 18px">Drag & drop videos or music here, or open files from disk.</p>
        <button class="vx-btn primary" onclick="window.__vxOpenPicker()">${ico('openFile', 'sm')} Open Media</button>
      </div>`;
    }

    const cards = list.map(item => {
      const res = appState.resumeMap[item.id];
      const pct = res && res.duration > 0 ? Math.min(100, (res.time / res.duration) * 100) : 0;
      const isNew = !appState.watchedMap[item.id];
      const isFav = appState.favorites.includes(item.id);
      const durText = res?.duration ? fmtTime(res.duration) : (item.duration ? fmtTime(item.duration) : item.ext);
      const coverSrc = item.thumbUrl || coverCache.get(item.id) || '';
      const previewSrc = item.kind === 'video' ? (item.previewUrl || item.url || '') : '';
      if (item.kind === 'video' && !coverSrc) enqueueCoverExtraction(item);

      return `<div class="media-card" data-play-id="${esc(item.id)}" ${previewSrc ? `data-preview-url="${esc(previewSrc)}"` : ''}>
        <div class="card-sheen"></div>
        <div class="media-thumb">
          <img class="cover-img ${coverSrc ? '' : 'hidden'}" src="${esc(coverSrc)}" alt="" loading="lazy" />
          <div class="media-thumb-fallback ${coverSrc ? 'hidden' : ''}">
            ${ico(item.kind === 'audio' ? 'music' : 'video', 'lg')}
            <span class="mono" style="font-size:11px;font-weight:700;letter-spacing:0.14em">${esc(item.ext)}</span>
          </div>
          ${previewSrc ? `<video class="preview-vid" muted playsinline preload="none"></video><span class="live-preview-pill"><span class="live-dot"></span>PREVIEW</span>` : ''}
          <div class="play-orb">${ico('play', 'lg')}</div>
          <div class="thumb-badges">
            <span class="badge-chip mono">${esc(item.resolution || item.ext)}</span>
            ${isNew ? '<span class="badge-chip new-tag">NEW</span>' : ''}
          </div>
          <span class="thumb-duration mono">${esc(durText)}</span>
          ${pct > 1 ? `<div class="resume-track"><div class="resume-fill" style="width:${pct.toFixed(1)}%"></div></div>` : ''}
        </div>
        <div class="media-meta">
          <div class="media-title" title="${esc(item.name)}">${esc(item.title)}</div>
          <div class="media-subrow">
            <span>${esc(item.artist || item.folderName)}</span>
            <span class="mono">${fmtSize(item.size)}</span>
          </div>
          <div class="card-actions" onclick="event.stopPropagation()">
            <button class="card-mini-btn" data-act="fav" data-id="${esc(item.id)}">${ico(isFav ? 'starFill' : 'star', 'sm')} Fav</button>
            <button class="card-mini-btn" data-act="vault" data-id="${esc(item.id)}">${ico(inVaultView ? 'unlock' : 'lock', 'sm')} ${inVaultView ? 'Restore' : 'Vault'}</button>
            <button class="card-mini-btn" data-act="info" data-id="${esc(item.id)}">${ico('info', 'sm')} Info</button>
          </div>
        </div>
      </div>`;
    }).join('');

    return `<div class="media-grid ${appState.viewMode === 'list' ? 'list-mode' : ''}">${cards}</div>`;
  }

  function renderToolbar(title, subtitle, extraButtons = '') {
    return `<div class="stage-header">
      <div class="stage-title-wrap"><h1>${title}</h1><p>${subtitle}</p></div>
      <div class="toolbar-row">
        <div class="zoom-capsule" title="Zoom Grid & List Size (or Ctrl + Wheel)">
          <button class="vx-btn sq sm" id="btn-zoom-out" style="width:24px;height:24px;border:none;box-shadow:none">${ico('zoomOut', 'sm')}</button>
          <input type="range" id="lib-zoom-slider" min="60" max="165" step="5" value="${appState.libraryZoom}" />
          <button class="vx-btn sq sm" id="btn-zoom-in" style="width:24px;height:24px;border:none;box-shadow:none">${ico('zoomIn', 'sm')}</button>
          <span class="zoom-pct mono" id="lib-zoom-pct">${appState.libraryZoom}%</span>
        </div>
        <input class="recessed-input" id="lib-search" placeholder="Search..." value="${esc(searchQuery)}" style="width:175px" />
        <select class="recessed-select" id="lib-sort">
          <option value="name" ${appState.sortBy === 'name' ? 'selected' : ''}>Sort: Name</option>
          <option value="mtime" ${appState.sortBy === 'mtime' ? 'selected' : ''}>Sort: Date</option>
          <option value="size" ${appState.sortBy === 'size' ? 'selected' : ''}>Sort: Size</option>
        </select>
        <button class="vx-btn sm" id="btn-toggle-layout">${appState.viewMode === 'grid' ? ico('list', 'sm') + ' List' : ico('grid', 'sm') + ' Grid'}</button>
        ${extraButtons}
      </div>
    </div>`;
  }

  function renderView() {
    document.querySelectorAll('#sidebar .nav-item[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === activeView));

    if (activeView === 'folders') {
      const pub = getVisibleMedia(false);
      const folderMap = new Map();
      for (const m of pub) {
        if (!folderMap.has(m.folder)) folderMap.set(m.folder, { name: m.folderName, path: m.folder, items: [] });
        folderMap.get(m.folder).items.push(m);
      }
      const addBtn = isDesktop
        ? `<button class="vx-btn primary sm" id="btn-add-folder">${ico('openFile', 'sm')} Add Folder</button>`
        : `<button class="vx-btn primary sm" id="btn-web-add">${ico('openFile', 'sm')} Add Media</button>`;

      // INSIDE A SELECTED FOLDER (FIXED Back to Folders + Play All Series in Folder!)
      if (activeFolderFilter && folderMap.has(activeFolderFilter)) {
        const f = folderMap.get(activeFolderFilter);
        const sortedItems = [...f.items].sort((a, b) => naturalCompare(a.name, b.name));
        mainStage.innerHTML =
          renderToolbar(
            esc(f.name),
            `Folder Queue (${sortedItems.length} item${sortedItems.length === 1 ? '' : 's'}) • Press [N] during playback for next episode • Press [Backspace] to go back`,
            `<button class="vx-btn sm" id="btn-back-folders">${ico('back', 'sm')} All Folders</button>
             <button class="vx-btn primary sm" id="btn-play-folder-all">${ico('play', 'sm')} Play All in Folder</button>`
          ) + renderMediaCards(sortedItems);

        $('btn-back-folders').onclick = () => { activeFolderFilter = null; renderView(); };
        $('btn-play-folder-all').onclick = () => sortedItems[0] && launchMediaItem(sortedItems[0], sortedItems);
        bindCommonLibraryEvents(sortedItems);
        return;
      }

      activeFolderFilter = null;
      const featured = pub.find(m => m.kind === 'video') || pub[0];
      const heroHtml = featured ? `
        <div class="hero-cinema-card">
          <div class="hero-info">
            <span class="hero-eyebrow"><span class="live-dot"></span> AETHERIS VX 2.1 • EMBEDDED SUBS & 5X SPEED DIAL</span>
            <h2 class="hero-title">${esc(featured.title)}</h2>
            <div class="hero-meta-row mono">
              <span>AUTO EMBEDDED SUBS</span> • <span>HOLD & SCROLL 1x–5x</span> • <span>3D SONIC MUSIC</span>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">
              <button class="vx-btn primary" id="btn-hero-play">${ico('play', 'sm')} Launch Cinema Stage</button>
              <button class="vx-btn" id="btn-hero-music">${ico('music', 'sm')} Launch Sonic Music</button>
            </div>
          </div>
          <div class="hero-preview-box" id="hero-preview-click">
            <video src="${esc(featured.previewUrl || featured.url || '')}" muted autoplay loop playsinline></video>
          </div>
        </div>` : '';

      const folderCards = [...folderMap.values()].map(f => `
        <div class="folder-card hard-3d" data-open-folder="${esc(f.path)}">
          <div class="folder-3d-icon">${ico('folder', 'lg')}</div>
          <div style="min-width:0;flex:1">
            <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.name)}</div>
            <div class="mono" style="font-size:11px;color:var(--text-dim);margin-top:3px">${f.items.length} file${f.items.length === 1 ? '' : 's'}</div>
          </div>
          <button class="vx-btn sm sq primary" data-play-folder="${esc(f.path)}" title="Play All in Folder (Series Mode)" onclick="event.stopPropagation()">${ico('play', 'sm')}</button>
        </div>`).join('');

      mainStage.innerHTML =
        renderToolbar('Media Folders', 'Select any folder to browse or play its episodes in sequence • Backspace goes back anywhere', addBtn) +
        heroHtml +
        (folderCards ? `<div class="folder-grid">${folderCards}</div>` : '') +
        renderMediaCards(pub);

      mainStage.querySelectorAll('[data-open-folder]').forEach(el => {
        el.onclick = () => navigateTo('folders', el.dataset.openFolder, true);
      });
      mainStage.querySelectorAll('[data-play-folder]').forEach(btn => {
        btn.onclick = () => {
          const f = folderMap.get(btn.dataset.playFolder);
          if (f && f.items.length) {
            const sorted = [...f.items].sort((a, b) => naturalCompare(a.name, b.name));
            launchMediaItem(sorted[0], sorted);
          }
        };
      });
      $('btn-hero-play')?.addEventListener('click', () => featured && launchMediaItem(featured, pub.filter(x => x.folder === featured.folder)));
      $('hero-preview-click')?.addEventListener('click', () => featured && launchMediaItem(featured, pub.filter(x => x.folder === featured.folder)));
      $('btn-hero-music')?.addEventListener('click', () => {
        const tracks = pub.filter(m => m.kind === 'audio');
        if (tracks.length) openMusicWithItem(tracks[0], tracks);
        else navigateTo('audio');
      });
      bindCommonLibraryEvents(pub);
      return;
    }

    if (activeView === 'videos') {
      const vids = getVisibleMedia(false).filter(m => m.kind === 'video');
      mainStage.innerHTML = renderToolbar('All Videos', `${vids.length} video file(s) • Embedded subtitle auto-detection active`) + renderMediaCards(vids);
      bindCommonLibraryEvents(vids);
      return;
    }

    if (activeView === 'audio') {
      const aud = getVisibleMedia(false).filter(m => m.kind === 'audio');
      const launchBtn = aud.length ? `<button class="vx-btn primary sm" id="btn-play-all-music">${ico('music', 'sm')} Launch Sonic Core (${aud.length})</button>` : '';
      mainStage.innerHTML =
        renderToolbar('Music & Sonic Core', `${aud.length} track(s) • Smooth Fade-In/Out • Lock-Screen Controls • Plays persistently in background`, launchBtn) +
        renderMediaCards(aud);
      $('btn-play-all-music')?.addEventListener('click', () => openMusicWithItem(aud[0], aud));
      bindCommonLibraryEvents(aud);
      return;
    }

    if (activeView === 'playlists') {
      const favItems = getVisibleMedia(false).filter(m => appState.favorites.includes(m.id));
      const histItems = appState.history.map(id => mediaLibrary.find(m => m.id === id)).filter(Boolean);
      mainStage.innerHTML =
        renderToolbar('Favorites & History', 'Resume instantly from last watched timestamp') +
        `<h3 style="margin:4px 0 12px;font-size:14px;color:var(--accent-1)">Favorites (${favItems.length})</h3>` + renderMediaCards(favItems) +
        `<h3 style="margin:24px 0 12px;font-size:14px;color:var(--accent-1)">Recently Played (${histItems.length})</h3>` + renderMediaCards(histItems);
      bindCommonLibraryEvents([...favItems, ...histItems]);
      return;
    }

    if (activeView === 'stream') {
      const histHtml = appState.streamHistory.map((s, i) => `
        <div class="setting-row"><div style="min-width:0"><div class="setting-label">${esc(s.title)}</div><div class="setting-desc mono" style="word-break:break-all">${esc(s.url)}</div></div>
        <div style="display:flex;gap:6px"><button class="vx-btn primary sm" data-play-stream="${i}">${ico('play', 'sm')} Stream</button><button class="vx-btn danger sm sq" data-del-stream="${i}">${ico('close', 'sm')}</button></div></div>`).join('');
      mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Network Stream</h1><p>Direct HTTP/HTTPS stream playback</p></div></div>
        <div class="panel-card hard-3d"><div style="display:flex;gap:10px;flex-wrap:wrap">
          <input class="recessed-input" id="stream-url-input" placeholder="https://example.com/video.mp4" style="flex:1;min-width:260px" />
          <input class="recessed-input" id="stream-title-input" placeholder="Title (Optional)" style="width:200px" />
          <button class="vx-btn primary" id="btn-play-stream-url">${ico('play', 'sm')} Play</button>
        </div></div>
        <div class="panel-card hard-3d"><h3 style="margin:0 0 8px;font-size:14px;color:var(--accent-1)">Saved Streams</h3>${histHtml || '<p style="color:var(--text-dim)">None yet.</p>'}</div>`;
      $('btn-play-stream-url').onclick = () => {
        const url = $('stream-url-input').value.trim(); if (!url) return toast('Enter a valid URL');
        const title = $('stream-title-input').value.trim() || url.split('/').pop().split('?')[0] || 'Network Stream';
        appState.streamHistory.unshift({ title, url }); appState.streamHistory = appState.streamHistory.slice(0, 15); persistState();
        openVideoPlayerWithItem({ id: 'stream-' + Date.now(), name: title, title, url, folder: 'Network Stream', folderName: 'Network Stream', ext: 'STREAM', kind: 'video', size: 0 }, []);
      };
      mainStage.querySelectorAll('[data-play-stream]').forEach(b => b.onclick = () => { const s = appState.streamHistory[Number(b.dataset.playStream)]; if (s) openVideoPlayerWithItem({ id: 'stream-' + b.dataset.playStream, name: s.title, title: s.title, url: s.url, folder: 'Network Stream', folderName: 'Network Stream', ext: 'STREAM', kind: 'video', size: 0 }, []); });
      mainStage.querySelectorAll('[data-del-stream]').forEach(b => b.onclick = () => { appState.streamHistory.splice(Number(b.dataset.delStream), 1); persistState(); renderView(); });
      return;
    }

    if (activeView === 'vault') { renderVaultView(); return; }
    if (activeView === 'transfer') { renderLanTransferView(); return; }
    if (activeView === 'settings') { renderSettingsView(); return; }
  }

  function renderVaultView() {
    if (!vaultUnlocked) {
      const hasPin = Boolean(appState.vaultPin);
      mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Privacy Vault</h1><p>PIN-protected private media storage</p></div></div>
        <div class="panel-card hard-3d" style="max-width:400px;margin:24px auto;text-align:center">
          <div style="color:var(--accent-1);margin-bottom:8px">${ico('shield', 'lg')}</div>
          <h2 style="margin:0 0 6px;font-size:18px">${hasPin ? 'Enter 4-Digit Vault PIN' : 'Create 4-Digit Vault PIN'}</h2>
          <div class="pin-dots" id="pin-dots"><div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div></div>
          <div class="pin-pad" id="pin-pad">${[1,2,3,4,5,6,7,8,9,'C',0,'⌫'].map(k => `<button class="vx-btn mono" data-pin-key="${k}" style="height:48px;font-size:16px">${k}</button>`).join('')}</div>
        </div>`;
      let entered = '';
      const upd = () => $('pin-dots').querySelectorAll('.pin-dot').forEach((d, i) => d.classList.toggle('filled', i < entered.length));
      $('pin-pad').querySelectorAll('[data-pin-key]').forEach(btn => btn.onclick = () => {
        const k = btn.dataset.pinKey;
        if (k === 'C') entered = ''; else if (k === '⌫') entered = entered.slice(0, -1); else if (entered.length < 4) entered += k;
        upd();
        if (entered.length === 4) {
          if (!appState.vaultPin) { appState.vaultPin = entered; persistState(); vaultUnlocked = true; toast('Vault PIN created'); renderView(); }
          else if (entered === appState.vaultPin) { vaultUnlocked = true; toast('Vault unlocked'); renderView(); }
          else { toast('Incorrect PIN'); entered = ''; upd(); }
        }
      });
    } else {
      const hiddenItems = getVisibleMedia(true);
      mainStage.innerHTML = renderToolbar('Privacy Vault (Unlocked)', `${hiddenItems.length} hidden item(s)`,
        `<button class="vx-btn danger sm" id="btn-lock-vault">${ico('lock', 'sm')} Lock</button><button class="vx-btn sm" id="btn-reset-pin">Reset PIN</button>`) + renderMediaCards(hiddenItems, true);
      $('btn-lock-vault').onclick = () => { vaultUnlocked = false; renderView(); };
      $('btn-reset-pin').onclick = () => { appState.vaultPin = ''; vaultUnlocked = false; persistState(); renderView(); };
      bindCommonLibraryEvents(hiddenItems);
    }
  }

  async function renderLanTransferView() {
    let status = { active: false, url: 'http://192.168.1.42:54890', folder: 'Downloads/Aetheris_Transfers', uploaded: [] };
    if (isDesktop) status = await desktop.getLanStatus();
    const qrHtml = status.active || !isDesktop ? AetherisQR.toSvg(status.url, 184) : '<div style="width:184px;height:184px;display:grid;place-items:center;border-radius:12px;background:var(--surface-well);border:1px dashed var(--border-hard);color:var(--text-dim);font-size:12px;text-align:center;padding:12px">Start server for QR code</div>';
    mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Wi-Fi LAN File Transfer</h1><p>Zero-cable phone-to-PC transfer over local Wi-Fi</p></div></div>
      <div class="panel-grid-2">
        <div class="panel-card hard-3d" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px">
          <div style="padding:12px;border-radius:16px;background:var(--surface-well);border:1px solid var(--border-strong);box-shadow:0 0 24px var(--glow-1)">${qrHtml}</div>
          <div class="mono" style="font-size:13.5px;font-weight:700;color:var(--accent-1)">${status.active ? esc(status.url) : (isDesktop ? 'Offline' : 'Desktop App Preview')}</div>
          ${isDesktop ? (status.active ? `<button class="vx-btn danger" id="btn-lan-stop">Stop Server</button>` : `<button class="vx-btn primary" id="btn-lan-start">Start Wi-Fi Server</button>`) : `<span class="badge-chip">Windows 11 Installed App</span>`}
        </div>
        <div class="panel-card hard-3d"><h3 style="margin:0 0 10px;font-size:14px;color:var(--accent-1)">Destination Folder</h3><p class="mono" style="font-size:11.5px;color:var(--text-dim)">${esc(status.folder)}</p></div>
      </div>`;
    $('btn-lan-start')?.addEventListener('click', async () => { await desktop.startLanShare(); toast('Wi-Fi Drop Server LIVE'); renderLanTransferView(); });
    $('btn-lan-stop')?.addEventListener('click', async () => { await desktop.stopLanShare(); renderLanTransferView(); });
  }

  function renderSettingsView() {
    recordingAction = null;
    const tabs = [
      { id: 'appearance', label: 'Appearance & Grid', icon: 'grid' },
      { id: 'keys',       label: 'Keyboard Controls (Editable)', icon: 'keyboard' },
      { id: 'gestures',   label: 'Gestures, Overlay & Fade', icon: 'sliders' },
      { id: 'decoder',    label: 'Decoder & Codec', icon: 'video' },
      { id: 'updates',    label: 'Delta Software Updates', icon: 'update' }
    ];
    const tabBar = `<div class="settings-tabs-bar">${tabs.map(t => `<button class="vx-btn sm ${activeSettingsTab === t.id ? 'primary' : ''}" data-stab="${t.id}">${ico(t.icon, 'sm')} ${t.label}</button>`).join('')}</div>`;
    let bodyHtml = '';

    if (activeSettingsTab === 'appearance') {
      bodyHtml = `
        <div class="panel-card hard-3d">
          <h3 style="margin:0 0 4px;font-size:15px;color:var(--accent-1)">5 Next-Gen 3D Hard-Surface Themes</h3>
          <div class="theme-cards-grid">${THEMES.map(t => `<div class="theme-showcase-card ${appState.theme === t.id ? 'active' : ''}" data-pick-theme="${t.id}"><div class="theme-swatch-bar" style="background:${t.grad}"></div><div style="font-weight:700;font-size:13.5px">${t.name}</div><div style="font-size:11px;color:var(--text-dim);margin-top:3px">${t.desc}</div></div>`).join('')}</div>
        </div>
        <div class="panel-card hard-3d">
          <div class="setting-row"><div><div class="setting-label">Grid Live Video Preview Mode</div><div class="setting-desc">Auto-play visible cards (max 4 concurrent for speed), hover only, or static cover</div></div>
            <select class="recessed-select" id="set-preview-mode"><option value="auto" ${appState.gridPreviewMode === 'auto' ? 'selected' : ''}>Auto-Play Visible Cards</option><option value="hover" ${appState.gridPreviewMode === 'hover' ? 'selected' : ''}>Hover Only</option><option value="static" ${appState.gridPreviewMode === 'static' ? 'selected' : ''}>Static Cover Only</option></select>
          </div>
          <div class="setting-row"><div><div class="setting-label">Grid & List Zoom</div></div>
            <div style="display:flex;align-items:center;gap:10px"><input class="vx-slider" type="range" id="set-lib-zoom" min="60" max="165" step="5" value="${appState.libraryZoom}" /><span class="mono" style="color:var(--accent-1)">${appState.libraryZoom}%</span></div>
          </div>
        </div>`;
    } else if (activeSettingsTab === 'keys') {
      const rows = Object.entries(DEFAULT_KEYBINDINGS).map(([act, meta]) => `
        <div class="setting-row"><div><div class="setting-label">${esc(meta.label)}</div><div class="setting-desc">${esc(meta.cat)} • Auto-swaps if key already assigned</div></div>
        <button class="keycap-btn" data-bind-action="${act}">${esc(formatKeyCode(appState.keybindings[act] || meta.key))}</button></div>`).join('');
      bodyHtml = `<div class="panel-card hard-3d"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0;font-size:15px;color:var(--accent-1)">Editable & Auto-Swapping Keyboard Controls</h3><button class="vx-btn danger sm" id="btn-reset-keys">Reset Standard Defaults</button></div>${rows}</div>`;
    } else if (activeSettingsTab === 'gestures') {
      bodyHtml = `<div class="panel-card hard-3d">
        <div class="setting-row"><div><div class="setting-label">Player Overlay Auto-Hide Timer</div><div class="setting-desc">Click top/bottom edge to reveal HUD without pausing video</div></div>
          <select class="recessed-select" id="set-hud-sec"><option value="3" ${appState.gestures.hudAutoHideSec == 3 ? 'selected' : ''}>3 Seconds</option><option value="5" ${appState.gestures.hudAutoHideSec == 5 ? 'selected' : ''}>5 Seconds</option><option value="10" ${appState.gestures.hudAutoHideSec == 10 ? 'selected' : ''}>10 Seconds</option><option value="30" ${appState.gestures.hudAutoHideSec == 30 ? 'selected' : ''}>30 Seconds</option></select>
        </div>
        <div class="setting-row"><div><div class="setting-label">Click & Hold Speed Dial</div><div class="setting-desc">Shows transparent 1.0x in center — slide or scroll UP to 2x, 3x, 4x, 5x!</div></div><span class="badge-chip mono">1x → 5x ACTIVE</span></div>
        <div class="setting-row"><div><div class="setting-label">Double-Click Side Seek Step</div></div>
          <select class="recessed-select" id="set-dt-seek"><option value="5" ${appState.gestures.doubleTapSeek == 5 ? 'selected' : ''}>±5s</option><option value="10" ${appState.gestures.doubleTapSeek == 10 ? 'selected' : ''}>±10s</option><option value="15" ${appState.gestures.doubleTapSeek == 15 ? 'selected' : ''}>±15s</option><option value="30" ${appState.gestures.doubleTapSeek == 30 ? 'selected' : ''}>±30s</option></select>
        </div>
        <div class="setting-row"><div><div class="setting-label">Music Fade-In / Fade-Out Duration</div><div class="setting-desc">Smooth audio transitions in Sonic Music Stage</div></div>
          <select class="recessed-select" id="set-music-fade"><option value="0" ${!appState.musicFade ? 'selected' : ''}>Off</option><option value="0.6" ${appState.musicFade && appState.musicFadeSec == 0.6 ? 'selected' : ''}>0.6s Quick</option><option value="1" ${appState.musicFade && appState.musicFadeSec == 1 ? 'selected' : ''}>1.0s Smooth</option><option value="2" ${appState.musicFade && appState.musicFadeSec == 2 ? 'selected' : ''}>2.0s Cinematic</option></select>
        </div>
        <div class="setting-row"><div><div class="setting-label">Kids Lock Mode</div></div>
          <select class="recessed-select" id="set-kids-mode"><option value="corners" ${appState.kidsLockMode === 'corners' ? 'selected' : ''}>Kids Sparks + 4-Corner Unlock</option><option value="sparks" ${appState.kidsLockMode === 'sparks' ? 'selected' : ''}>Kids Sparks + Button</option><option value="standard" ${appState.kidsLockMode === 'standard' ? 'selected' : ''}>Standard Lock</option></select>
        </div>
      </div>`;
    } else if (activeSettingsTab === 'decoder') {
      bodyHtml = `<div class="panel-card hard-3d">
        <div class="setting-row"><div><div class="setting-label">Default Decoder</div><div class="setting-desc">HW / HW+ (GPU + 200% DSP) / SW (FFmpeg)</div></div>
          <select class="recessed-select" id="set-decoder"><option value="HW" ${appState.decoder === 'HW' ? 'selected' : ''}>HW</option><option value="HW+" ${appState.decoder === 'HW+' ? 'selected' : ''}>HW+</option><option value="SW" ${appState.decoder === 'SW' ? 'selected' : ''}>SW</option></select>
        </div>
        <div class="setting-row"><div><div class="setting-label">Custom Codec (ffmpeg.exe)</div><div class="setting-desc">${codecStatus.available ? 'Active: ' + esc(codecStatus.path) : 'Optional: Link ffmpeg.exe for MKV/ASS embedded subs & AC3/EAC3/DTS live audio'}</div></div>
          ${isDesktop ? `<button class="vx-btn sm" id="btn-pick-codec">Select ffmpeg.exe</button>` : `<span class="badge-chip">Windows App</span>`}
        </div>
      </div>`;
    } else if (activeSettingsTab === 'updates') {
      bodyHtml = `<div class="panel-card hard-3d">
        <h3 style="margin:0 0 6px;font-size:15px;color:var(--accent-1)">Incremental Delta Auto-Updater (Blockmap Engine)</h3>
        <p style="margin:0 0 14px;font-size:12.5px;color:var(--text-dim);line-height:1.5">Paste your GitHub Releases download URL (e.g. <code>https://github.com/USER/aetheris-vx-releases/releases/latest/download/</code>). Future updates download only changed 2–5 MB delta chunks and install cleanly over your app.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
          <input class="recessed-input mono" id="set-feed-url" value="${esc(appState.updateFeedUrl)}" placeholder="https://github.com/USER/REPO/releases/latest/download/" style="flex:1;min-width:280px" />
          <button class="vx-btn sm" id="btn-save-feed">Save Feed URL</button>
          <button class="vx-btn primary sm" id="btn-check-update">${ico('update', 'sm')} Check for Delta Update</button>
        </div>
        <div class="setting-row"><div><div class="setting-label">Updater Status</div><div class="setting-desc mono" style="color:var(--accent-1)">${esc(updateState.message)}</div></div>
          <div style="display:flex;gap:8px">
            ${updateState.state === 'available' ? `<button class="vx-btn primary sm" id="btn-dl-update">Download Delta Patch</button>` : ''}
            ${updateState.state === 'downloaded' ? `<button class="vx-btn primary sm" id="btn-install-update">Restart & Install</button>` : ''}
          </div>
        </div>
      </div>`;
    }

    mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Settings & Control Studio</h1><p>Themes, remappable hotkeys, gestures, embedded codecs & delta updates</p></div></div>` + tabBar + bodyHtml;
    mainStage.querySelectorAll('[data-stab]').forEach(b => b.onclick = () => { activeSettingsTab = b.dataset.stab; renderSettingsView(); });
    mainStage.querySelectorAll('[data-pick-theme]').forEach(c => c.onclick = () => applyTheme(c.dataset.pickTheme, true));
    $('set-preview-mode')?.addEventListener('change', (e) => { appState.gridPreviewMode = e.target.value; persistState(); });
    $('set-lib-zoom')?.addEventListener('input', (e) => { applyLibraryZoom(e.target.value); e.target.nextElementSibling.textContent = `${appState.libraryZoom}%`; });
    mainStage.querySelectorAll('[data-bind-action]').forEach(btn => btn.onclick = () => {
      mainStage.querySelectorAll('.keycap-btn.recording').forEach(b => b.classList.remove('recording'));
      recordingAction = btn.dataset.bindAction; btn.classList.add('recording'); btn.textContent = 'PRESS KEY...';
    });
    $('btn-reset-keys')?.addEventListener('click', () => { appState.keybindings = Object.fromEntries(Object.entries(DEFAULT_KEYBINDINGS).map(([k, v]) => [k, v.key])); persistState(); toast('Defaults restored'); renderSettingsView(); });
    $('set-hud-sec')?.addEventListener('change', (e) => { appState.gestures.hudAutoHideSec = Number(e.target.value); persistState(); });
    $('set-dt-seek')?.addEventListener('change', (e) => { appState.gestures.doubleTapSeek = Number(e.target.value); persistState(); });
    $('set-music-fade')?.addEventListener('change', (e) => { const v = Number(e.target.value); appState.musicFade = v > 0; if (v > 0) appState.musicFadeSec = v; $('btn-music-fade').textContent = appState.musicFade ? 'Fade: ON' : 'Fade: OFF'; $('btn-music-fade').classList.toggle('active', appState.musicFade); persistState(); });
    $('set-kids-mode')?.addEventListener('change', (e) => { appState.kidsLockMode = e.target.value; persistState(); });
    $('set-decoder')?.addEventListener('change', (e) => { appState.decoder = e.target.value; $('btn-decoder-cycle').textContent = appState.decoder; persistState(); });
    $('btn-pick-codec')?.addEventListener('click', async () => { const p = await desktop.pickCustomCodec(); if (p) { appState.customCodecPath = p; codecStatus = await desktop.probeCodecStatus(p); persistState(); renderSettingsView(); } });
    $('btn-save-feed')?.addEventListener('click', () => { appState.updateFeedUrl = $('set-feed-url').value.trim(); persistState(); toast('Update Feed URL saved'); });
    $('btn-check-update')?.addEventListener('click', async () => {
      appState.updateFeedUrl = $('set-feed-url').value.trim(); persistState();
      if (!isDesktop) return toast('Delta updater runs in the installed Windows 11 app');
      const r = await desktop.checkForUpdates(appState.updateFeedUrl);
      if (r && !r.ok && r.message) { updateState = { state: 'error', message: r.message }; toast(r.message); renderSettingsView(); }
    });
    $('btn-dl-update')?.addEventListener('click', () => isDesktop && desktop.downloadUpdate());
    $('btn-install-update')?.addEventListener('click', () => isDesktop && desktop.installUpdateNow());
  }

  function bindCommonLibraryEvents(currentList) {
    $('lib-search')?.addEventListener('input', (e) => { searchQuery = e.target.value; renderView(); $('lib-search')?.focus(); });
    $('lib-sort')?.addEventListener('change', (e) => { appState.sortBy = e.target.value; persistState(); renderView(); });
    $('btn-toggle-layout')?.addEventListener('click', () => { appState.viewMode = appState.viewMode === 'grid' ? 'list' : 'grid'; persistState(); renderView(); });
    $('lib-zoom-slider')?.addEventListener('input', (e) => applyLibraryZoom(e.target.value));
    $('btn-zoom-in')?.addEventListener('click', () => applyLibraryZoom(appState.libraryZoom + 15));
    $('btn-zoom-out')?.addEventListener('click', () => applyLibraryZoom(appState.libraryZoom - 15));
    $('btn-add-folder')?.addEventListener('click', async () => { const p = await desktop.pickFolder(); if (p?.length) addAndScanFolders(p); });
    $('btn-web-add')?.addEventListener('click', triggerFilePicker);

    mainStage.querySelectorAll('.media-card[data-play-id]').forEach(card => {
      card.onclick = () => {
        const item = mediaLibrary.find(m => m.id === card.dataset.playId);
        if (item) launchMediaItem(item, currentList);
      };
    });
    mainStage.querySelectorAll('.card-mini-btn[data-act]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.id, act = btn.dataset.act, item = mediaLibrary.find(m => m.id === id);
      if (!item) return;
      if (act === 'fav') { appState.favorites = appState.favorites.includes(id) ? appState.favorites.filter(x => x !== id) : [...appState.favorites, id]; persistState(); renderView(); }
      else if (act === 'vault') { appState.vaultIds = appState.vaultIds.includes(id) ? appState.vaultIds.filter(x => x !== id) : [...appState.vaultIds, id]; persistState(); updateSidebarCounts(); renderView(); }
      else if (act === 'info') showFileInfoModal(item);
    });
    bindCardTilt(mainStage);
    setupLiveGridPreviews(mainStage);
  }

  mainStage.addEventListener('wheel', (e) => {
    if ((e.ctrlKey || e.metaKey) && !playerOpen && !musicStageOpen) { e.preventDefault(); applyLibraryZoom(appState.libraryZoom + (e.deltaY < 0 ? 10 : -10)); }
  }, { passive: false });

  function showFileInfoModal(item) {
    beginVideoHalt('modal');
    const box = $('modal-box');
    box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><strong class="display-font" style="color:var(--accent-1)">Media Properties</strong><button class="vx-btn sm sq" id="m-close">${ico('close', 'sm')}</button></div>
      <div class="setting-row"><span class="setting-label">File</span><span style="font-size:12px;color:var(--text-dim);word-break:break-all">${esc(item.name)}</span></div>
      <div class="setting-row"><span class="setting-label">Format</span><span class="badge-chip mono">${esc(item.ext)} • ${item.kind.toUpperCase()}</span></div>
      <div class="setting-row"><span class="setting-label">Size</span><span class="mono" style="font-size:12.5px">${fmtSize(item.size)}</span></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px">
        ${isDesktop && item.path && !item.isDemo ? `<button class="vx-btn sm" id="m-reveal">Explorer</button><button class="vx-btn danger sm" id="m-trash">Delete</button>` : ''}
        <button class="vx-btn primary sm" id="m-play">${ico('play', 'sm')} Play</button>
      </div>`;
    $('modal-backdrop').classList.add('open');
    $('m-close').onclick = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); };
    $('m-play').onclick = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); launchMediaItem(item, []); };
    $('m-reveal')?.addEventListener('click', () => desktop.revealInExplorer(item.path));
    $('m-trash')?.addEventListener('click', async () => { if (confirm(`Delete "${item.name}"?`)) { await desktop.trashFile(item.path); mediaLibrary = mediaLibrary.filter(m => m.id !== item.id); $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); updateSidebarCounts(); renderView(); } });
  }

  // ==========================================================================
  // DEDICATED PERSISTENT 3D SONIC MUSIC PLAYER ENGINE
  // ==========================================================================
  async function openMusicWithItem(item, queue = []) {
    if (playerOpen) closeVideoPlayer(false);
    pauseAllGridPreviews();
    currentMusicItem = item;
    musicQueue = queue.length ? queue : [item];
    musicIndex = Math.max(0, musicQueue.findIndex(q => q.id === item.id));

    appState.watchedMap[item.id] = true;
    appState.history = [item.id, ...appState.history.filter(x => x !== item.id)].slice(0, 30);
    persistState();

    let srcUrl = item.url || item.previewUrl || '';
    if (isDesktop && item.path) srcUrl = await desktop.getStreamUrl(item.path, 'HW');

    const startTrack = () => {
      musicEl.src = srcUrl;
      AetherisAudio.init(musicEl);
      AetherisAudio.setVolumePercent(pState.volume, musicEl);
      if (appState.musicFade) AetherisAudio.fadeIn(musicEl, appState.musicFadeSec || 1.0);
      else musicEl.play().catch(() => {});
      updateMusicUi();
      updateSystemMediaSession(item, 'audio');
    };

    if (!musicEl.paused && appState.musicFade) AetherisAudio.fadeOut(musicEl, 0.4, startTrack);
    else startTrack();

    musicStageOpen = true;
    document.body.classList.add('stage-active');
    musicStage.classList.add('open');
    $('bg-audio-bar').classList.remove('visible');
    renderMusicQueue();
    AetherisAudio.startRadialVisualizer($('music-radial-canvas'), getThemeAccentPair, () => !musicEl.paused);
  }

  function closeMusicStage() {
    musicStageOpen = false;
    musicStage.classList.remove('open');
    if (!playerOpen) document.body.classList.remove('stage-active');
    AetherisAudio.stopVisualizer();
    // Music NEVER stops when leaving the stage — show sleek persistent mini-bar!
    if (currentMusicItem && !musicEl.paused) {
      $('bg-audio-title').textContent = currentMusicItem.title;
      $('bg-audio-bar').classList.add('visible');
    }
    renderView();
  }

  function toggleMusicPlay(forcePlay = null) {
    if (!musicEl.src) return;
    const shouldPlay = forcePlay !== null ? forcePlay : musicEl.paused;
    if (shouldPlay) {
      if (!videoEl.paused) videoEl.pause();
      if (appState.musicFade) AetherisAudio.fadeIn(musicEl, appState.musicFadeSec || 0.9);
      else musicEl.play().catch(() => {});
    } else {
      if (appState.musicFade) AetherisAudio.fadeOut(musicEl, Math.min(0.8, appState.musicFadeSec || 0.7), updateMusicUi);
      else musicEl.pause();
    }
    setTimeout(updateMusicUi, 60);
  }

  function playNextMusic() {
    if (!musicQueue.length) return;
    const next = musicShuffle ? Math.floor(Math.random() * musicQueue.length) : (musicIndex + 1) % musicQueue.length;
    openMusicWithItem(musicQueue[next], musicQueue);
  }
  function playPrevMusic() {
    if (!musicQueue.length) return;
    if (musicEl.currentTime > 3) { musicEl.currentTime = 0; return; }
    const prev = (musicIndex - 1 + musicQueue.length) % musicQueue.length;
    openMusicWithItem(musicQueue[prev], musicQueue);
  }

  function updateMusicUi() {
    const playing = !musicEl.paused;
    const iconName = playing ? 'pause' : 'play';
    $('m-btn-play').innerHTML = ico(iconName, 'lg');
    if (!bgVideoAudioActive) $('bg-play-btn').innerHTML = ico(iconName, 'sm');
    $('music-disc-core').classList.toggle('spinning', playing);
    if (currentMusicItem) {
      $('music-stage-title').textContent = currentMusicItem.title;
      $('music-stage-sub').textContent = `${currentMusicItem.artist || currentMusicItem.folderName} • ${currentMusicItem.ext}${currentMusicItem.album ? ' • ' + currentMusicItem.album : ''}`;
      $('bg-audio-title').textContent = currentMusicItem.title;
    }
    syncMediaPositionState(musicEl);
  }

  function renderMusicQueue() {
    $('music-queue-count').textContent = `${musicQueue.length} track${musicQueue.length === 1 ? '' : 's'}`;
    $('music-queue-list').innerHTML = musicQueue.map((t, i) => `
      <div class="queue-row ${i === musicIndex ? 'playing' : ''}" data-mq="${i}">
        <span class="mono" style="font-size:11px;color:var(--accent-1);min-width:22px">${String(i + 1).padStart(2, '0')}</span>
        <div style="min-width:0;flex:1">
          <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.title)}</div>
          <div style="font-size:11px;color:var(--text-dim)">${esc(t.artist || t.folderName)} • ${esc(t.ext)}</div>
        </div>
        <span class="mono" style="font-size:11px;color:var(--text-dim)">${t.duration ? fmtTime(t.duration) : ''}</span>
      </div>`).join('');
    $('music-queue-list').querySelectorAll('[data-mq]').forEach(row => row.onclick = () => openMusicWithItem(musicQueue[Number(row.dataset.mq)], musicQueue));
  }

  musicEl.addEventListener('timeupdate', () => {
    const cur = musicEl.currentTime || 0, dur = isFinite(musicEl.duration) ? musicEl.duration : 0;
    const tCur = fmtTime(cur), tTot = fmtTime(dur);
    $('m-time-cur').textContent = tCur; $('m-time-tot').textContent = tTot;
    if (!playerOpen && !musicStageOpen && currentMusicItem) $('bg-audio-time').textContent = `${tCur} / ${tTot}`;
    if (dur > 0) {
      const pct = (cur / dur) * 100;
      $('m-seek-fill').style.width = `${pct}%`; $('m-seek-thumb').style.left = `${pct}%`;
    }
  });
  musicEl.addEventListener('play', updateMusicUi);
  musicEl.addEventListener('pause', updateMusicUi);
  musicEl.addEventListener('ended', () => {
    if (musicRepeat === 'one') { musicEl.currentTime = 0; toggleMusicPlay(true); }
    else if (musicRepeat === 'all' || musicIndex < musicQueue.length - 1) playNextMusic();
  });

  // Music Seekbar & Buttons
  {
    const sb = $('m-seekbar'); let drag = false;
    const seekAt = (x) => { if (!isFinite(musicEl.duration)) return; const r = sb.getBoundingClientRect(); musicEl.currentTime = Math.max(0, Math.min(1, (x - r.left) / r.width)) * musicEl.duration; };
    sb.addEventListener('pointerdown', (e) => { drag = true; sb.setPointerCapture(e.pointerId); seekAt(e.clientX); });
    sb.addEventListener('pointermove', (e) => { if (drag) seekAt(e.clientX); });
    sb.addEventListener('pointerup', () => { drag = false; });
  }
  $('btn-music-back').onclick = closeMusicStage;
  $('m-btn-play').onclick = () => toggleMusicPlay();
  $('m-btn-next').onclick = playNextMusic;
  $('m-btn-prev').onclick = playPrevMusic;
  $('m-btn-shuffle').onclick = () => { musicShuffle = !musicShuffle; $('m-btn-shuffle').classList.toggle('active', musicShuffle); toast(musicShuffle ? 'Shuffle ON' : 'Shuffle OFF'); };
  $('m-btn-repeat').onclick = () => {
    const order = ['all', 'one', 'off'];
    musicRepeat = order[(order.indexOf(musicRepeat) + 1) % order.length];
    $('m-btn-repeat').textContent = `Repeat: ${musicRepeat.toUpperCase()}`;
  };
  $('btn-music-fade').onclick = () => {
    appState.musicFade = !appState.musicFade;
    $('btn-music-fade').textContent = appState.musicFade ? 'Fade: ON' : 'Fade: OFF';
    $('btn-music-fade').classList.toggle('active', appState.musicFade);
    persistState();
  };
  $('btn-music-queue-toggle').onclick = () => {
    $('music-queue-drawer').classList.toggle('collapsed');
    $('btn-music-queue-toggle').classList.toggle('active', !$('music-queue-drawer').classList.contains('collapsed'));
  };
  $('btn-music-eq').onclick = () => {
    // Quick modal EQ for Music Stage
    const box = $('modal-box');
    const presets = Object.keys(AetherisAudio.PRESETS).map(n => `<button class="vx-btn sm ${appState.eqPreset === n ? 'active' : ''}" data-meq="${esc(n)}">${esc(n)}</button>`).join('');
    box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><strong class="display-font" style="color:var(--accent-1)">Sonic 10-Band Equalizer</strong><button class="vx-btn sm sq" id="meq-close">${ico('close', 'sm')}</button></div>
      <div class="chip-row">${presets}</div>`;
    $('modal-backdrop').classList.add('open');
    $('meq-close').onclick = () => $('modal-backdrop').classList.remove('open');
    box.querySelectorAll('[data-meq]').forEach(b => b.onclick = () => { appState.eqPreset = b.dataset.meq; appState.eqBands = AetherisAudio.applyPreset(appState.eqPreset); persistState(); toast(`EQ: ${appState.eqPreset}`); $('modal-backdrop').classList.remove('open'); });
  };
  $('m-vol-slider').oninput = (e) => { setVolume(Number(e.target.value)); $('m-vol-lbl').textContent = `${pState.volume}%`; };
  $('m-win-min').onclick = () => isDesktop ? desktop.minimize() : toast('Minimized (Music keeps playing!)');
  $('m-win-close').onclick = () => isDesktop ? desktop.close() : closeMusicStage();

  // ==========================================================================
  // VIDEO CINEMA ENGINE (AUTO EMBEDDED SUBS + 1x-5x SPEED DIAL + OVERLAY HALT)
  // ==========================================================================
  async function openVideoPlayerWithItem(item, queue = []) {
    if (musicStageOpen) { musicStageOpen = false; musicStage.classList.remove('open'); }
    pauseAllGridPreviews();
    overlayHaltReasons.clear();
    wasPlayingBeforeHalt = false;

    currentItem = item;
    currentQueue = queue.length ? queue : [item];
    currentQueueIndex = Math.max(0, currentQueue.findIndex(q => q.id === item.id));

    appState.watchedMap[item.id] = true;
    appState.history = [item.id, ...appState.history.filter(x => x !== item.id)].slice(0, 30);
    persistState();

    pState.zoom = 1; pState.panX = 0; pState.panY = 0; pState.rotate = 0;
    pState.abA = null; pState.abB = null;
    pState.subCues = []; pState.subTrackId = 'none'; pState.subTrackName = 'None'; pState.availableSubs = [];
    subtitleBox.innerHTML = '';
    updateAbUi();
    applyVideoTransforms();

    $('player-media-title').textContent = item.title;
    $('player-media-title').title = item.title;

    let srcUrl = item.url || item.previewUrl || '';
    if (isDesktop && item.path) {
      const needsTranscode = appState.decoder === 'SW' && codecStatus.available;
      srcUrl = await desktop.getStreamUrl(item.path, needsTranscode ? 'TRANSCODE' : appState.decoder);
    }

    videoEl.src = srcUrl;
    videoEl.playbackRate = pState.baseRate;
    if ('preservesPitch' in videoEl) videoEl.preservesPitch = pState.preservePitch;
    AetherisAudio.init(videoEl);
    AetherisAudio.setVolumePercent(pState.volume, videoEl);

    const saved = appState.resumeMap[item.id];
    const onMeta = () => {
      if (saved && saved.time > 4 && isFinite(videoEl.duration) && saved.time < videoEl.duration * 0.96) {
        videoEl.currentTime = saved.time; toast(`Resumed at ${fmtTime(saved.time)}`);
      }
      videoEl.removeEventListener('loadedmetadata', onMeta);
    };
    videoEl.addEventListener('loadedmetadata', onMeta);

    bgVideoAudioActive = false;
    $('bg-audio-bar').classList.remove('visible');
    playerOpen = true;
    document.body.classList.add('stage-active');
    playerStage.classList.add('open');
    showHudTemporary();

    videoEl.play().catch(() => {});
    updateVideoPlayButtons();
    updateSystemMediaSession(item, 'video');

    // Auto-detect & auto-select Embedded + Companion Subtitles asynchronously!
    discoverAndAutoSelectSubtitles(item);
  }

  // AUTO-DETECT EMBEDDED SUBTITLES INSIDE VIDEO + COMPANION EXTERNAL SUBS!
  async function discoverAndAutoSelectSubtitles(item) {
    const discovered = [];
    try {
      if (isDesktop && item.path) {
        // 1) Embedded tracks inside MKV / MP4 / MOV / WebM / TS
        const emb = await desktop.listEmbeddedSubtitles(item.path);
        if (emb?.length) discovered.push(...emb);
        // 2) Companion external subtitle files in same folder
        const extSubs = await desktop.findCompanionSubtitles(item.path);
        if (extSubs?.length) discovered.push(...extSubs.map((s, idx) => ({ ...s, id: `ext-${idx}`, embedded: false })));
      } else if (item.isDemo && item.name) {
        // Web Preview: query /api/embedded-subs (reads real embedded mov_text inside the MP4!)
        const res = await fetch(`/api/embedded-subs?file=${encodeURIComponent(item.name)}`).then(r => r.json());
        if (res?.tracks?.length) discovered.push(...res.tracks);
      }
    } catch {}

    pState.availableSubs = discovered;
    if (discovered.length) {
      // Automatically select & activate the first detected embedded/companion subtitle!
      await selectSubtitleTrack(discovered[0], item);
    }
    if (drawerOpen && drawerTab === 'subs') renderDrawerBody();
  }

  async function selectSubtitleTrack(track, item = currentItem) {
    if (!track || track === 'none') {
      pState.subCues = []; pState.subTrackId = 'none'; pState.subTrackName = 'Off';
      subtitleBox.innerHTML = '';
      if (drawerOpen && drawerTab === 'subs') renderDrawerBody();
      return;
    }
    try {
      if (track.embedded) {
        if (isDesktop && item?.path) {
          const ex = await desktop.extractEmbeddedSubtitle(item.path, track);
          if (ex?.content) loadSubtitleText(ex.content, track.name, track.id);
        } else if (item?.isDemo) {
          const ex = await fetch(`/api/embedded-subs?file=${encodeURIComponent(item.name)}&extract=${track.index || 0}`).then(r => r.json());
          if (ex?.content) loadSubtitleText(ex.content, track.name, track.id);
        }
      } else if (track.path && isDesktop) {
        const txt = await desktop.readTextFile(track.path);
        if (txt) loadSubtitleText(txt, track.name, track.id);
      }
    } catch {}
  }

  function loadSubtitleText(content, name, id = 'loaded') {
    pState.subCues = AetherisSubtitles.parse(content, name);
    pState.subTrackId = id;
    pState.subTrackName = name || 'Loaded Track';
    appState.subStyle.enabled = true;
    applySubtitleStyle();
    toast(`Subtitle active: ${pState.subTrackName}`);
    if (drawerOpen && drawerTab === 'subs') renderDrawerBody();
  }

  function closeVideoPlayer(keepBgAudio = false) {
    exitMiniPiP();
    overlayHaltReasons.clear();
    wasPlayingBeforeHalt = false;
    if (!keepBgAudio) { videoEl.pause(); bgVideoAudioActive = false; }
    else { bgVideoAudioActive = true; $('bg-audio-title').textContent = currentItem?.title || 'Video Audio'; $('bg-audio-bar').classList.add('visible'); }
    playerOpen = false;
    playerStage.classList.remove('open');
    closeDrawer();
    if (!musicStageOpen) document.body.classList.remove('stage-active');
    if (isDesktop) desktop.setFullscreen(false).catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    document.body.classList.remove('fullscreen-mode');
    if (!bgVideoAudioActive && currentMusicItem && !musicEl.paused) $('bg-audio-bar').classList.add('visible');
    renderView();
  }

  function toggleVideoPlay(forcePlay = null) {
    if (!videoEl.src) return;
    const shouldPlay = forcePlay !== null ? forcePlay : videoEl.paused;
    if (shouldPlay) {
      if (!musicEl.paused) AetherisAudio.fadeOut(musicEl, 0.3);
      AetherisAudio.init(videoEl);
      videoEl.play().catch(() => {});
      popCenterEmblem('play');
      if (!playerStage.classList.contains('hud-hidden')) scheduleHudAutoHide();
    } else {
      videoEl.pause();
      popCenterEmblem('pause');
    }
    updateVideoPlayButtons();
  }
  function playNextVideo() { if (currentQueueIndex < currentQueue.length - 1) openVideoPlayerWithItem(currentQueue[currentQueueIndex + 1], currentQueue); else toast('End of folder series'); }
  function playPrevVideo() { if (currentQueueIndex > 0) openVideoPlayerWithItem(currentQueue[currentQueueIndex - 1], currentQueue); }

  function updateVideoPlayButtons() {
    const iconName = videoEl.paused ? 'play' : 'pause';
    $('btn-play-pause').innerHTML = ico(iconName, 'lg');
    $('pip-play-btn').innerHTML = ico(iconName, 'lg');
    if (bgVideoAudioActive) $('bg-play-btn').innerHTML = ico(iconName, 'sm');
    syncMediaPositionState(videoEl);
  }
  function popCenterEmblem(iconName) {
    const el = $('center-emblem'); el.innerHTML = I[iconName] || '';
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  }

  function scheduleHudAutoHide() {
    clearTimeout(hudTimer);
    const ms = Math.max(1500, (appState.gestures.hudAutoHideSec || 3) * 1000);
    if (!drawerOpen && !videoEl.paused) {
      hudTimer = setTimeout(() => { if (!drawerOpen && !videoEl.paused && !pState.holdActive) playerStage.classList.add('hud-hidden'); }, ms);
    }
  }
  function showHudTemporary() { playerStage.classList.remove('hud-hidden'); scheduleHudAutoHide(); }
  ['hud-top', 'hud-bottom'].forEach(id => {
    $(id).addEventListener('pointerdown', () => showHudTemporary());
    $(id).addEventListener('pointermove', () => { if (!playerStage.classList.contains('hud-hidden')) scheduleHudAutoHide(); });
  });

  function applyVideoTransforms() {
    const mode = ASPECT_MODES[pState.aspectIdx] || ASPECT_MODES[0];
    videoEl.style.objectFit = mode.fit; videoEl.style.aspectRatio = mode.ratio ? String(mode.ratio) : '';
    const sx = (pState.flipH ? -1 : 1) * pState.zoom, sy = (pState.flipV ? -1 : 1) * pState.zoom;
    videoEl.style.transform = `translate(${pState.panX}px, ${pState.panY}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotate(${pState.rotate}deg)`;
    const filters = [`brightness(${pState.brightness}%)`, `contrast(${pState.contrast}%)`, `saturate(${pState.saturate}%)`];
    if (pState.blueShield) filters.push('sepia(24%) hue-rotate(-10deg)');
    videoEl.style.filter = filters.join(' ');
    $('aspect-lbl').textContent = mode.label; $('btn-zoom-reset').textContent = `${Math.round(pState.zoom * 100)}%`;
  }

  function applySubtitleStyle() {
    const s = appState.subStyle;
    subtitleLayer.style.bottom = `${s.bottomPct}%`;
    subtitleLayer.style.justifyContent = s.align === 'left' ? 'flex-start' : (s.align === 'right' ? 'flex-end' : 'center');
    subtitleLayer.style.display = s.enabled ? 'flex' : 'none';
    subtitleBox.style.fontFamily = s.fontFamily;
    subtitleBox.style.fontSize = `${s.size}px`;
    subtitleBox.style.fontWeight = String(s.weight || 700);
    subtitleBox.style.lineHeight = String(s.lineHeight || 1.38);
    subtitleBox.style.textAlign = s.align || 'center';
    subtitleBox.style.color = s.color;
    subtitleBox.style.background = hexToRgba(s.bgColor || '#040812', s.bgOpacity);
    subtitleBox.style.fontStyle = s.italic ? 'italic' : 'normal';
    const ow = Number(s.outlineWidth || 0);
    const oc = s.outlineColor || '#000000';
    const shadows = [];
    if (ow > 0) shadows.push(`-${ow}px -${ow}px 0 ${oc}`, `${ow}px -${ow}px 0 ${oc}`, `-${ow}px ${ow}px 0 ${oc}`, `${ow}px ${ow}px 0 ${oc}`);
    if (s.shadow) shadows.push('0 3px 10px rgba(0,0,0,0.95)');
    subtitleBox.style.textShadow = shadows.join(', ') || 'none';
  }

  function showVertGauge(kind, val) {
    const el = $(kind === 'brightness' ? 'gauge-brightness' : 'gauge-volume');
    if (kind === 'brightness') {
      $('gauge-brightness-fill').style.height = `${Math.max(0, Math.min(100, ((val - 10) / 140) * 100))}%`;
      $('gauge-brightness-val').textContent = `${val}%`;
    } else {
      const fill = $('gauge-volume-fill'); fill.style.height = `${Math.max(0, Math.min(100, (val / 200) * 100))}%`;
      fill.classList.toggle('boost', val > 100); $('gauge-volume-val').textContent = `${val}%`;
      const vIco = val === 0 ? I.volMute : I.volHigh;
      $('gauge-vol-icon').innerHTML = vIco; $('hud-vol-ico').innerHTML = vIco;
      $('pip-mute-btn').innerHTML = `<span class="vx-ico">${vIco}</span>`;
      $('hud-vol-text').textContent = `${val}%`;
      if ($('m-vol-slider')) { $('m-vol-slider').value = String(val); $('m-vol-lbl').textContent = `${val}%`; }
    }
    el.classList.add('visible'); clearTimeout(gaugeTimer);
    gaugeTimer = setTimeout(() => { $('gauge-brightness').classList.remove('visible'); $('gauge-volume').classList.remove('visible'); }, 1050);
  }

  function setVolume(pct) {
    pState.volume = AetherisAudio.setVolumePercent(pct, playerOpen ? videoEl : musicEl);
    if (pState.volume > 0) pState.lastNonZeroVol = pState.volume;
    showVertGauge('volume', pState.volume);
  }
  function setBrightness(pct) { pState.brightness = Math.max(10, Math.min(150, Math.round(pct))); applyVideoTransforms(); showVertGauge('brightness', pState.brightness); }

  function updateAbUi() {
    const bar = $('seek-ab'), btn = $('btn-ab-loop'), lbl = $('ab-lbl');
    if (pState.abA !== null && pState.abB !== null && isFinite(videoEl.duration) && videoEl.duration > 0) {
      bar.style.display = 'block'; bar.style.left = `${(pState.abA / videoEl.duration) * 100}%`; bar.style.width = `${Math.max(0.5, ((pState.abB - pState.abA) / videoEl.duration) * 100)}%`;
      btn.classList.add('active'); lbl.textContent = 'A↔B';
    } else if (pState.abA !== null) { bar.style.display = 'none'; btn.classList.add('active'); lbl.textContent = 'Set B'; }
    else { bar.style.display = 'none'; btn.classList.remove('active'); lbl.textContent = 'A-B'; }
  }
  function cycleAbLoop() {
    if (!isFinite(videoEl.duration)) return;
    if (pState.abA === null) { pState.abA = videoEl.currentTime; toast(`Point A: ${fmtTime(pState.abA)}`); }
    else if (pState.abB === null) { if (videoEl.currentTime <= pState.abA + 0.3) return toast('Move past A'); pState.abB = videoEl.currentTime; toast(`Looping ${fmtTime(pState.abA)} ↔ ${fmtTime(pState.abB)}`); }
    else { pState.abA = null; pState.abB = null; toast('A-B Loop cleared'); }
    updateAbUi();
  }
  async function captureScreenshot() {
    if (!videoEl.videoWidth) return toast('No frame');
    const cv = document.createElement('canvas'); cv.width = videoEl.videoWidth; cv.height = videoEl.videoHeight;
    const c = cv.getContext('2d'); c.filter = videoEl.style.filter || 'none'; c.drawImage(videoEl, 0, 0, cv.width, cv.height);
    const dataUrl = cv.toDataURL('image/png');
    const fl = $('flash-overlay'); fl.classList.remove('flash'); void fl.offsetWidth; fl.classList.add('flash');
    if (isDesktop) { const out = await desktop.saveScreenshot(dataUrl, currentItem?.title || 'frame'); toast(`Saved: ${out.split(/[\\/]/).pop()}`); }
    else { const a = document.createElement('a'); a.href = dataUrl; a.download = 'aetheris-frame.png'; a.click(); toast('Screenshot saved'); }
  }

  // ---- MINIMAL PiP (< 5 CONTROLS!) ----
  async function toggleMiniPiP() {
    miniPiPActive = !miniPiPActive;
    if (isDesktop) await desktop.toggleMiniPiP(miniPiPActive);
    else document.body.classList.toggle('web-pip', miniPiPActive);
    if (miniPiPActive) closeDrawer();
  }
  async function exitMiniPiP() {
    if (!miniPiPActive) return;
    miniPiPActive = false;
    if (isDesktop) await desktop.toggleMiniPiP(false).catch(() => {});
    document.body.classList.remove('mini-pip', 'web-pip');
  }
  $('pip-expand-btn').onclick = exitMiniPiP;
  $('pip-close-btn').onclick = () => closeVideoPlayer(false);
  $('pip-play-btn').onclick = () => toggleVideoPlay();
  $('pip-mute-btn').onclick = () => setVolume(pState.volume > 0 ? 0 : (pState.lastNonZeroVol || 100));

  // ---- KIDS LOCK ----
  let kidsSparkAnim = null, kidsSparks = [];
  function activateKidsLock() {
    pState.locked = true; pState.cornerStep = 1;
    const layer = $('kids-lock-layer'); layer.classList.add('active'); playerStage.classList.add('hud-hidden');
    const mode = appState.kidsLockMode || 'corners';
    $('unlock-standard-btn').classList.toggle('hidden', mode === 'corners');
    layer.querySelectorAll('.corner-unlock-node').forEach(n => { n.classList.toggle('hidden', mode !== 'corners'); n.classList.remove('hit'); });
    if (mode !== 'standard') {
      const cv = $('kids-spark-canvas'); cv.width = window.innerWidth; cv.height = window.innerHeight;
      const ctx = cv.getContext('2d'); kidsSparks = [];
      const draw = () => {
        if (!pState.locked) return;
        kidsSparkAnim = requestAnimationFrame(draw);
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (let i = kidsSparks.length - 1; i >= 0; i--) {
          const s = kidsSparks[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life -= 0.02; s.rot += s.spin;
          if (s.life <= 0) { kidsSparks.splice(i, 1); continue; }
          ctx.save(); ctx.globalAlpha = s.life; ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.fillStyle = s.color; ctx.strokeStyle = '#fff'; ctx.beginPath();
          for (let k = 0; k < s.sides; k++) { const a = (k / s.sides) * 6.283; if (k === 0) ctx.moveTo(Math.cos(a) * s.r, Math.sin(a) * s.r); else ctx.lineTo(Math.cos(a) * s.r, Math.sin(a) * s.r); }
          ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
        }
      };
      draw();
    }
    toast(mode === 'corners' ? 'Kids Lock ON — Tap 1→2→3→4 clockwise' : 'Screen Locked');
  }
  function unlockKidsLock() { pState.locked = false; $('kids-lock-layer').classList.remove('active'); if (kidsSparkAnim) cancelAnimationFrame(kidsSparkAnim); showHudTemporary(); }
  $('kids-spark-canvas').addEventListener('pointerdown', (e) => {
    if (!pState.locked || appState.kidsLockMode === 'standard') return;
    const pal = ['#00e5ff','#f472ff','#ffc247','#10f5a0','#ff4769','#8b5cf6'];
    for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, sp = 2 + Math.random() * 6; kidsSparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp - 2, r: 8+Math.random()*12, sides: [3,4,5,6][i%4], rot: 0, spin: 0.15, life: 1, color: pal[i%6] }); }
  });
  $('unlock-standard-btn').onclick = unlockKidsLock;
  $('kids-lock-layer').querySelectorAll('.corner-unlock-node').forEach(n => n.onclick = (e) => {
    e.stopPropagation();
    if (Number(n.dataset.corner) === pState.cornerStep) { n.classList.add('hit'); pState.cornerStep++; if (pState.cornerStep > 4) unlockKidsLock(); }
    else { pState.cornerStep = 1; $('kids-lock-layer').querySelectorAll('.corner-unlock-node').forEach(x => x.classList.remove('hit')); }
  });

  // ---- PRO STUDIO DRAWER (SILENTLY HALTS VIDEO WHILE OPEN & AUTO-RESUMES ON CLOSE!) ----
  function openDrawer(tab) {
    drawerTab = tab || drawerTab;
    drawerOpen = true;
    beginVideoHalt('drawer'); // Halts video smoothly until overlay leaves screen!
    playerDrawer.classList.add('open');
    playerStage.classList.remove('hud-hidden');
    clearTimeout(hudTimer);
    renderDrawerBody();
  }
  function closeDrawer() {
    if (!drawerOpen) return;
    drawerOpen = false;
    playerDrawer.classList.remove('open');
    AetherisAudio.stopVisualizer();
    endVideoHalt('drawer'); // Seamlessly resumes video if it was playing!
    scheduleHudAutoHide();
  }

  function renderDrawerBody() {
    playerDrawer.querySelectorAll('.drawer-tab').forEach(t => t.classList.toggle('active', t.dataset.dtab === drawerTab));
    const body = $('drawer-body');
    AetherisAudio.stopVisualizer();

    if (drawerTab === 'eq') {
      const presets = Object.keys(AetherisAudio.PRESETS).map(n => `<button class="vx-btn sm ${appState.eqPreset === n ? 'active' : ''}" data-eq-preset="${esc(n)}">${esc(n)}</button>`).join('');
      const sliders = AetherisAudio.FREQS.map((f, i) => `<div class="eq-col"><span class="eq-db mono" id="eq-db-${i}">${appState.eqBands[i] > 0 ? '+' : ''}${appState.eqBands[i]}</span><input type="range" min="-12" max="12" step="1" value="${appState.eqBands[i]}" data-eq-band="${i}"/><span class="eq-freq mono">${f >= 1000 ? f/1000 + 'k' : f}</span></div>`).join('');
      body.innerHTML = `<canvas id="drawer-viz-canvas" width="350" height="72"></canvas>
        <div style="display:flex;justify-content:space-between"><label style="font-size:12.5px;font-weight:700"><input type="checkbox" id="eq-toggle" ${appState.eqEnabled ? 'checked' : ''}/> 10-Band EQ</label><label style="font-size:12.5px;font-weight:700"><input type="checkbox" id="night-toggle" ${appState.nightMode ? 'checked' : ''}/> Night Mode</label></div>
        <div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span>Software Boost</span><span id="eq-vol-lbl" class="mono" style="color:var(--accent-1)">${pState.volume}%</span></div><input class="vx-slider" type="range" id="eq-vol-slider" min="0" max="200" value="${pState.volume}" style="width:100%"/></div>
        <div class="eq-sliders">${sliders}</div><div class="chip-row">${presets}</div>`;
      AetherisAudio.startVisualizer($('drawer-viz-canvas'), getThemeAccentPair);
      $('eq-toggle').onchange = (e) => { appState.eqEnabled = e.target.checked; AetherisAudio.setEqEnabled(appState.eqEnabled); persistState(); };
      $('night-toggle').onchange = (e) => { appState.nightMode = e.target.checked; AetherisAudio.setNightMode(appState.nightMode); persistState(); };
      $('eq-vol-slider').oninput = (e) => { setVolume(Number(e.target.value)); $('eq-vol-lbl').textContent = `${pState.volume}%`; };
      body.querySelectorAll('[data-eq-band]').forEach(inp => inp.oninput = () => { const i = Number(inp.dataset.eqBand), v = Number(inp.value); appState.eqBands[i] = v; appState.eqPreset = 'Custom'; AetherisAudio.setBand(i, v); $(`eq-db-${i}`).textContent = `${v > 0 ? '+' : ''}${v}`; persistState(); });
      body.querySelectorAll('[data-eq-preset]').forEach(b => b.onclick = () => { appState.eqPreset = b.dataset.eqPreset; appState.eqBands = AetherisAudio.applyPreset(appState.eqPreset); persistState(); renderDrawerBody(); });
    } else if (drawerTab === 'subs') {
      const s = appState.subStyle;
      const trackChips = [
        `<button class="vx-btn sm ${pState.subTrackId === 'none' ? 'active' : ''}" data-pick-sub="none">Off</button>`,
        ...pState.availableSubs.map((t, idx) => `<button class="vx-btn sm ${pState.subTrackId === t.id ? 'active' : ''}" data-pick-sub="${idx}">${esc(t.name)}</button>`)
      ].join('');

      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div style="min-width:0"><div class="mono" style="font-size:10px;color:var(--accent-1)">DETECTED & EMBEDDED TRACKS</div><div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(pState.subTrackName)} (${pState.subCues.length} cues)</div></div>
          <button class="vx-btn primary sm" id="btn-load-sub">+ Browse</button>
        </div>
        <div class="chip-row">${trackChips}</div>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <label style="font-size:12px;font-weight:700"><input type="checkbox" id="sub-en" ${s.enabled ? 'checked' : ''}/> Show</label>
          <label style="font-size:12px;font-weight:700"><input type="checkbox" id="sub-it" ${s.italic ? 'checked' : ''}/> Italic</label>
          <label style="font-size:12px;font-weight:700"><input type="checkbox" id="sub-sh" ${s.shadow ? 'checked' : ''}/> Drop Shadow</label>
        </div>
        <div class="setting-row" style="padding:6px 0"><span style="font-size:12px;font-weight:700">Font Family</span>
          <select class="recessed-select" id="sub-font" style="padding:5px 8px;font-size:11.5px">
            <option value="'Inter', 'Segoe UI', sans-serif" ${s.fontFamily.includes('Inter') ? 'selected' : ''}>Inter / Clean Sans</option>
            <option value="'Space Grotesk', sans-serif" ${s.fontFamily.includes('Space') ? 'selected' : ''}>Space Grotesk Display</option>
            <option value="Georgia, serif" ${s.fontFamily.includes('Georgia') ? 'selected' : ''}>Cinema Serif</option>
            <option value="'JetBrains Mono', monospace" ${s.fontFamily.includes('JetBrains') ? 'selected' : ''}>Monospace</option>
          </select>
        </div>
        <div class="setting-row" style="padding:6px 0"><span style="font-size:12px;font-weight:700">Alignment & Weight</span>
          <div style="display:flex;gap:5px">
            <select class="recessed-select" id="sub-align" style="padding:5px 8px;font-size:11.5px"><option value="left" ${s.align==='left'?'selected':''}>Left</option><option value="center" ${s.align==='center'?'selected':''}>Center</option><option value="right" ${s.align==='right'?'selected':''}>Right</option></select>
            <select class="recessed-select" id="sub-weight" style="padding:5px 8px;font-size:11.5px"><option value="500" ${s.weight==500?'selected':''}>Medium</option><option value="700" ${s.weight==700?'selected':''}>Bold</option><option value="800" ${s.weight==800?'selected':''}>ExtraBold</option></select>
          </div>
        </div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Sync Delay</span><span id="sub-off-v" class="mono">${s.offsetSec >= 0 ? '+' : ''}${s.offsetSec.toFixed(1)}s</span></div>
          <div style="display:flex;gap:5px;margin-top:4px"><button class="vx-btn sm" id="sub-off-m">-0.5s</button><input class="vx-slider" type="range" id="sub-off" min="-10" max="10" step="0.1" value="${s.offsetSec}" style="flex:1"/><button class="vx-btn sm" id="sub-off-p">+0.5s</button></div>
        </div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Subtitle Speed Factor</span><span class="mono">${(s.speedFactor || 1).toFixed(2)}x</span></div><input class="vx-slider" type="range" id="sub-spd" min="0.90" max="1.10" step="0.01" value="${s.speedFactor || 1}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Font Size</span><span class="mono">${s.size}px</span></div><input class="vx-slider" type="range" id="sub-size" min="14" max="56" value="${s.size}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Outline Border Thickness</span><span class="mono">${s.outlineWidth}px</span></div><input class="vx-slider" type="range" id="sub-ow" min="0" max="5" step="1" value="${s.outlineWidth}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Vertical Position & Line Spacing</span><span class="mono">${s.bottomPct}% • ${s.lineHeight}</span></div>
          <div style="display:flex;gap:6px"><input class="vx-slider" type="range" id="sub-pos" min="4" max="75" value="${s.bottomPct}" style="flex:1"/><input class="vx-slider" type="range" id="sub-lh" min="1.1" max="1.8" step="0.05" value="${s.lineHeight}" style="width:90px"/></div>
        </div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Background Opacity</span><span class="mono">${Math.round(s.bgOpacity * 100)}%</span></div><input class="vx-slider" type="range" id="sub-bg" min="0" max="1" step="0.05" value="${s.bgOpacity}" style="width:100%"/></div>
        <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:11.5px;font-weight:700">Text & Outline Colors</span>
          <div class="chip-row">${['#ffffff','#ffe066','#00e5ff','#10f5a0','#f472ff'].map(c => `<button class="theme-orb ${s.color===c?'active':''}" data-sub-col="${c}" style="background:${c};color:${c}"></button>`).join('')}</div>
        </div>`;

      body.querySelectorAll('[data-pick-sub]').forEach(b => b.onclick = () => {
        const k = b.dataset.pickSub;
        if (k === 'none') selectSubtitleTrack('none');
        else selectSubtitleTrack(pState.availableSubs[Number(k)]);
      });
      $('btn-load-sub').onclick = async () => {
        if (isDesktop) { const p = await desktop.pickSubtitleFile(); if (p) { const txt = await desktop.readTextFile(p); if (txt) loadSubtitleText(txt, p.split(/[\\/]/).pop(), 'manual-' + Date.now()); } }
        else $('web-sub-picker').click();
      };
      $('sub-en').onchange = (e) => { s.enabled = e.target.checked; applySubtitleStyle(); persistState(); };
      $('sub-it').onchange = (e) => { s.italic = e.target.checked; applySubtitleStyle(); persistState(); };
      $('sub-sh').onchange = (e) => { s.shadow = e.target.checked; applySubtitleStyle(); persistState(); };
      $('sub-font').onchange = (e) => { s.fontFamily = e.target.value; applySubtitleStyle(); persistState(); };
      $('sub-align').onchange = (e) => { s.align = e.target.value; applySubtitleStyle(); persistState(); };
      $('sub-weight').onchange = (e) => { s.weight = Number(e.target.value); applySubtitleStyle(); persistState(); };
      $('sub-off').oninput = (e) => { s.offsetSec = Number(e.target.value); $('sub-off-v').textContent = `${s.offsetSec >= 0 ? '+' : ''}${s.offsetSec.toFixed(1)}s`; persistState(); };
      $('sub-off-m').onclick = () => { s.offsetSec = Math.max(-10, Number((s.offsetSec - 0.5).toFixed(1))); persistState(); renderDrawerBody(); };
      $('sub-off-p').onclick = () => { s.offsetSec = Math.min(10, Number((s.offsetSec + 0.5).toFixed(1))); persistState(); renderDrawerBody(); };
      $('sub-spd').oninput = (e) => { s.speedFactor = Number(e.target.value); persistState(); };
      $('sub-size').oninput = (e) => { s.size = Number(e.target.value); applySubtitleStyle(); persistState(); };
      $('sub-ow').oninput = (e) => { s.outlineWidth = Number(e.target.value); applySubtitleStyle(); persistState(); };
      $('sub-pos').oninput = (e) => { s.bottomPct = Number(e.target.value); applySubtitleStyle(); persistState(); };
      $('sub-lh').oninput = (e) => { s.lineHeight = Number(e.target.value); applySubtitleStyle(); persistState(); };
      $('sub-bg').oninput = (e) => { s.bgOpacity = Number(e.target.value); applySubtitleStyle(); persistState(); };
      body.querySelectorAll('[data-sub-col]').forEach(b => b.onclick = () => { s.color = b.dataset.subCol; applySubtitleStyle(); persistState(); renderDrawerBody(); });
    } else if (drawerTab === 'video') {
      const speeds = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0, 4.0, 5.0];
      body.innerHTML = `
        <div><div style="font-size:12px;font-weight:700;margin-bottom:6px">Playback Speed</div><div class="chip-row">${speeds.map(sp => `<button class="vx-btn sm mono ${Math.abs(pState.baseRate-sp)<0.01?'active':''}" data-spd="${sp}">${sp}x</button>`).join('')}</div></div>
        <div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span>Brightness</span><span class="mono">${pState.brightness}%</span></div><input class="vx-slider" type="range" id="v-bright" min="10" max="150" value="${pState.brightness}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span>Contrast</span><span class="mono">${pState.contrast}%</span></div><input class="vx-slider" type="range" id="v-cont" min="50" max="160" value="${pState.contrast}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span>Saturation</span><span class="mono">${pState.saturate}%</span></div><input class="vx-slider" type="range" id="v-sat" min="0" max="200" value="${pState.saturate}" style="width:100%"/></div>
        <div class="chip-row"><button class="vx-btn sm ${pState.flipH?'active':''}" id="v-fliph">Mirror H</button><button class="vx-btn sm ${pState.flipV?'active':''}" id="v-flipv">Flip V</button><button class="vx-btn sm ${pState.blueShield?'active':''}" id="v-blue">Eye Shield</button><button class="vx-btn sm" id="v-reset">Reset</button></div>
        <div><div style="font-size:12px;font-weight:800;color:var(--accent-1);margin-bottom:6px">Sleep Timer</div><div class="chip-row"><button class="vx-btn sm" data-sleep="0">Off</button><button class="vx-btn sm" data-sleep="15">15m</button><button class="vx-btn sm" data-sleep="30">30m</button><button class="vx-btn sm" data-sleep="60">60m</button><button class="vx-btn sm" data-sleep="end">End of Video</button></div></div>`;
      body.querySelectorAll('[data-spd]').forEach(b => b.onclick = () => { pState.baseRate = Number(b.dataset.spd); videoEl.playbackRate = pState.baseRate; $('btn-speed-quick').textContent = `${pState.baseRate}x`; renderDrawerBody(); });
      $('v-bright').oninput = (e) => { pState.brightness = Number(e.target.value); applyVideoTransforms(); };
      $('v-cont').oninput = (e) => { pState.contrast = Number(e.target.value); applyVideoTransforms(); };
      $('v-sat').oninput = (e) => { pState.saturate = Number(e.target.value); applyVideoTransforms(); };
      $('v-fliph').onclick = () => { pState.flipH = !pState.flipH; applyVideoTransforms(); renderDrawerBody(); };
      $('v-flipv').onclick = () => { pState.flipV = !pState.flipV; applyVideoTransforms(); renderDrawerBody(); };
      $('v-blue').onclick = () => { pState.blueShield = !pState.blueShield; applyVideoTransforms(); renderDrawerBody(); };
      $('v-reset').onclick = () => { pState.brightness = 100; pState.contrast = 100; pState.saturate = 100; pState.flipH = false; pState.flipV = false; pState.blueShield = false; pState.zoom = 1; pState.panX = 0; pState.panY = 0; pState.rotate = 0; applyVideoTransforms(); renderDrawerBody(); };
      body.querySelectorAll('[data-sleep]').forEach(b => b.onclick = () => setSleepTimer(b.dataset.sleep));
    } else if (drawerTab === 'gestures') {
      body.innerHTML = `<div style="font-size:12.5px;line-height:1.65;color:var(--text-dim)">
        <div style="color:var(--accent-1);font-weight:800;margin-bottom:6px">GESTURE & OVERLAY CONTROLS</div>
        <div>• <strong>Click & Hold + Slide/Scroll UP:</strong> Transparent Speed Dial (<strong>1.0x → 2x → 3x → 4x → 5x</strong>)</div>
        <div>• <strong>Click Very Top or Bottom Edge:</strong> Reveals Top/Bottom HUD without pausing</div>
        <div>• <strong>Tap Center:</strong> Play / Pause • <strong>Double-Click Side:</strong> Seek ±${appState.gestures.doubleTapSeek}s</div>
        <div>• <strong>Any Overlay / Minimize:</strong> Silently halts video & auto-resumes when cleared!</div>
        <div>• <strong>Backspace:</strong> Goes back to previous page anywhere in the app!</div>
      </div><button class="vx-btn sm" id="dr-edit-keys">${ico('keyboard', 'sm')} Edit / Swap Hotkeys</button>`;
      $('dr-edit-keys').onclick = () => { closeVideoPlayer(false); activeSettingsTab = 'keys'; navigateTo('settings'); };
    }
  }

  function setSleepTimer(val) {
    clearInterval(pState.sleepInterval); pState.sleepEndMs = 0; pState.sleepEndOfVideo = false;
    if (val === '0') return toast('Sleep Timer off');
    if (val === 'end') { pState.sleepEndOfVideo = true; return toast('Will pause at End of Video'); }
    pState.sleepEndMs = Date.now() + Number(val) * 60000; toast(`Sleep Timer: ${val}m`);
    pState.sleepInterval = setInterval(() => { if (Date.now() >= pState.sleepEndMs) { clearInterval(pState.sleepInterval); videoEl.pause(); updateVideoPlayButtons(); toast('Sleep Timer finished'); } }, 1000);
  }

  // ---- TRANSPARENT 1x -> 5x SPEED DIAL RENDERER ----
  const DISPLAY_RUNGS = [5.0, 4.0, 3.0, 2.0, 1.0];
  function renderSpeedDial(activeRate) {
    const ladder = $('speed-dial-ladder');
    const rungs = DISPLAY_RUNGS.includes(activeRate) ? DISPLAY_RUNGS : [...DISPLAY_RUNGS, activeRate].sort((a, b) => b - a);
    ladder.innerHTML = rungs.map(r => `<div class="speed-rung ${Math.abs(r - activeRate) < 0.01 ? 'active' : ''}">${r.toFixed(r % 1 === 0 ? 0 : 1)}x</div>`).join('');
  }

  AetherisGestures.attach({
    surface: $('gesture-surface'),
    getVideo: () => videoEl,
    isLocked: () => pState.locked,
    isMiniPiP: () => miniPiPActive,
    getSettings: () => appState.gestures,
    getState: () => pState,
    onTogglePlay: () => toggleVideoPlay(),
    onRevealEdgeHud: () => { if (playerStage.classList.contains('hud-hidden')) showHudTemporary(); else scheduleHudAutoHide(); },
    onSeekDelta: (d) => { if (isFinite(videoEl.duration)) videoEl.currentTime = Math.max(0, Math.min(videoEl.duration, videoEl.currentTime + d)); },
    onSeekAbsolute: (sec) => { if (isFinite(videoEl.duration)) videoEl.currentTime = sec; },
    onVolumeChange: setVolume,
    onBrightnessChange: setBrightness,
    onZoomChange: (z) => { pState.zoom = z; if (z <= 1.02) { pState.panX = 0; pState.panY = 0; } applyVideoTransforms(); },
    onPanChange: (dx, dy) => { pState.panX += dx; pState.panY += dy; applyVideoTransforms(); },
    onHoldSpeedStart: (rate) => {
      pState.holdActive = true;
      videoEl.playbackRate = rate;
      renderSpeedDial(rate);
      $('speed-dial-hud').classList.add('visible');
    },
    onHoldSpeedChange: (rate) => {
      videoEl.playbackRate = rate;
      renderSpeedDial(rate);
    },
    onHoldSpeedEnd: () => {
      pState.holdActive = false;
      videoEl.playbackRate = pState.baseRate;
      $('speed-dial-hud').classList.remove('visible');
    },
    onScrubPreview: (t, d) => { $('scrub-time').textContent = fmtTime(t); $('scrub-delta').textContent = `${d >= 0 ? '+' : '-'}${fmtTime(Math.abs(d))}`; $('scrub-hud').classList.add('visible'); },
    onScrubEnd: () => $('scrub-hud').classList.remove('visible'),
    onRipple: (x, y, label) => {
      const vp = $('video-viewport').getBoundingClientRect();
      const el = document.createElement('div'); el.className = 'seek-ripple mono'; el.style.left = `${x - vp.left}px`; el.style.top = `${y - vp.top}px`; el.textContent = label;
      $('video-viewport').appendChild(el); setTimeout(() => el.remove(), 650);
    },
    onActivity: showHudTemporary
  });

  // Subtitle Box Drag/Resize
  {
    let subDrag = false, subStartY = 0, subStartPct = 12;
    subtitleBox.addEventListener('pointerdown', (e) => { e.stopPropagation(); subDrag = true; subStartY = e.clientY; subStartPct = appState.subStyle.bottomPct; subtitleBox.setPointerCapture(e.pointerId); });
    subtitleBox.addEventListener('pointermove', (e) => { if (!subDrag) return; appState.subStyle.bottomPct = Math.max(4, Math.min(78, Math.round(subStartPct + ((subStartY - e.clientY) / Math.max(200, $('video-viewport').clientHeight)) * 100))); applySubtitleStyle(); });
    subtitleBox.addEventListener('pointerup', () => { if (subDrag) { subDrag = false; persistState(); } });
    subtitleBox.addEventListener('wheel', (e) => { e.stopPropagation(); e.preventDefault(); appState.subStyle.size = Math.max(14, Math.min(56, appState.subStyle.size + (e.deltaY < 0 ? 2 : -2))); applySubtitleStyle(); persistState(); }, { passive: false });
  }

  // Timeline Scrubber
  {
    const sb = $('seekbar'), tip = $('seek-hover-tip'); let drag = false;
    const calc = (x) => { const r = sb.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - r.left) / Math.max(1, r.width))); };
    sb.addEventListener('pointerdown', (e) => { drag = true; sb.setPointerCapture(e.pointerId); if (isFinite(videoEl.duration)) videoEl.currentTime = calc(e.clientX) * videoEl.duration; });
    sb.addEventListener('pointermove', (e) => { const f = calc(e.clientX); tip.style.left = `${f * 100}%`; if (isFinite(videoEl.duration)) tip.textContent = fmtTime(f * videoEl.duration); if (drag && isFinite(videoEl.duration)) videoEl.currentTime = f * videoEl.duration; });
    sb.addEventListener('pointerup', () => { drag = false; });
  }

  // Throttled Efficient Video Runtime Updates
  let lastSubHtml = '';
  let lastSavedSec = -1;
  videoEl.addEventListener('timeupdate', () => {
    const cur = videoEl.currentTime || 0, dur = isFinite(videoEl.duration) ? videoEl.duration : 0;
    $('time-current').textContent = fmtTime(cur); $('time-total').textContent = fmtTime(dur);
    if (bgVideoAudioActive) $('bg-audio-time').textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    if (dur > 0) {
      const pct = (cur / dur) * 100;
      $('seek-fill').style.width = `${pct}%`; $('seek-thumb').style.left = `${pct}%`; $('pip-progress-fill').style.width = `${pct}%`;
      if (videoEl.buffered.length) $('seek-buffered').style.width = `${Math.min(100, (videoEl.buffered.end(videoEl.buffered.length - 1) / dur) * 100)}%`;
      const whole = Math.floor(cur);
      if (currentItem && whole !== lastSavedSec && whole % 3 === 0) { lastSavedSec = whole; appState.resumeMap[currentItem.id] = { time: cur, duration: dur }; persistState(); }
    }
    if (pState.abA !== null && pState.abB !== null && cur >= pState.abB) videoEl.currentTime = pState.abA;
    if (appState.subStyle.enabled && pState.subCues.length) {
      const adjCur = cur * (appState.subStyle.speedFactor || 1.0);
      const html = AetherisSubtitles.findActive(pState.subCues, adjCur, appState.subStyle.offsetSec).map(c => c.html).join('<br>');
      if (html !== lastSubHtml) { lastSubHtml = html; subtitleBox.innerHTML = html; }
    } else if (lastSubHtml) { lastSubHtml = ''; subtitleBox.innerHTML = ''; }
  });
  videoEl.addEventListener('play', () => { updateVideoPlayButtons(); scheduleHudAutoHide(); });
  videoEl.addEventListener('pause', updateVideoPlayButtons);
  videoEl.addEventListener('ended', () => {
    if (pState.sleepEndOfVideo) { pState.sleepEndOfVideo = false; toast('Sleep Timer stopped'); return; }
    if (currentQueue.length > 1 && currentQueueIndex < currentQueue.length - 1) playNextVideo();
  });

  // ---- BUTTON WIRING ----
  document.querySelectorAll('.theme-orb').forEach(b => b.onclick = () => applyTheme(b.dataset.themePick, true));
  document.querySelectorAll('#sidebar .nav-item[data-view]').forEach(btn => btn.onclick = () => navigateTo(btn.dataset.view, null, true));

  async function triggerFilePicker() {
    beginVideoHalt('picker');
    if (isDesktop) { const f = await desktop.pickMediaFiles(); endVideoHalt('picker'); if (f?.length) openExternalFilePaths(f); }
    else { $('web-file-picker').click(); setTimeout(() => endVideoHalt('picker'), 500); }
  }
  window.__vxOpenPicker = triggerFilePicker;
  window.__vxPlayPath = (p) => openExternalFilePaths([p]);
  $('btn-quick-open').onclick = triggerFilePicker;
  $('web-file-picker').onchange = (e) => { if (e.target.files.length) ingestBrowserFiles(e.target.files); e.target.value = ''; };
  $('web-sub-picker').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => loadSubtitleText(String(r.result || ''), f.name, 'manual-' + Date.now()); r.readAsText(f); e.target.value = ''; };
  document.addEventListener('dragover', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer?.files?.length) ingestBrowserFiles(e.dataTransfer.files); });

  let pinned = false;
  $('win-pin').onclick = async () => { pinned = !pinned; $('win-pin').classList.toggle('active', pinned); if (isDesktop) await desktop.setAlwaysOnTop(pinned); };
  $('win-min').onclick = () => isDesktop ? desktop.minimize() : toast('Minimize (Desktop App)');
  $('win-max').onclick = () => isDesktop ? desktop.maximize() : toggleFullscreen();
  $('win-close').onclick = () => isDesktop ? desktop.close() : toast('Close (Desktop App)');
  $('p-win-min').onclick = () => isDesktop ? desktop.minimize() : beginVideoHalt('minimized');
  $('p-win-close').onclick = () => isDesktop ? desktop.close() : closeVideoPlayer(false);

  if (isDesktop) {
    desktop.onWindowState((st) => {
      document.body.classList.toggle('fullscreen-mode', Boolean(st.fullscreen));
      document.body.classList.toggle('mini-pip', Boolean(st.miniPiP));
      miniPiPActive = Boolean(st.miniPiP);
      if (st.minimized) beginVideoHalt('minimized');
      else endVideoHalt('minimized');
    });
  }

  $('btn-player-back').onclick = () => closeVideoPlayer(false);
  $('btn-bg-audio').onclick = () => closeVideoPlayer(true);
  $('bg-play-btn').onclick = () => bgVideoAudioActive ? toggleVideoPlay() : toggleMusicPlay();
  $('bg-prev-btn').onclick = () => bgVideoAudioActive ? playPrevVideo() : playPrevMusic();
  $('bg-next-btn').onclick = () => bgVideoAudioActive ? playNextVideo() : playNextMusic();
  $('bg-return-btn').onclick = () => {
    $('bg-audio-bar').classList.remove('visible');
    if (bgVideoAudioActive) { bgVideoAudioActive = false; playerOpen = true; document.body.classList.add('stage-active'); playerStage.classList.add('open'); showHudTemporary(); }
    else if (currentMusicItem) { musicStageOpen = true; document.body.classList.add('stage-active'); musicStage.classList.add('open'); AetherisAudio.startRadialVisualizer($('music-radial-canvas'), getThemeAccentPair, () => !musicEl.paused); }
  };
  $('bg-stop-btn').onclick = () => { if (bgVideoAudioActive) { videoEl.pause(); bgVideoAudioActive = false; } else { AetherisAudio.fadeOut(musicEl, 0.4); } $('bg-audio-bar').classList.remove('visible'); };

  $('btn-play-pause').onclick = () => toggleVideoPlay();
  $('btn-rew-10').onclick = () => { videoEl.currentTime = Math.max(0, videoEl.currentTime - (appState.gestures.doubleTapSeek || 10)); };
  $('btn-fwd-10').onclick = () => { if (isFinite(videoEl.duration)) videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + (appState.gestures.doubleTapSeek || 10)); };
  $('btn-prev-track').onclick = playPrevVideo;
  $('btn-next-track').onclick = playNextVideo;
  $('btn-decoder-cycle').onclick = async () => {
    appState.decoder = DECODERS[(DECODERS.indexOf(appState.decoder) + 1) % DECODERS.length];
    $('btn-decoder-cycle').textContent = appState.decoder; persistState(); toast(`Decoder: ${appState.decoder}`);
    if (isDesktop && currentItem?.path && appState.decoder === 'SW' && codecStatus.available) {
      const t = videoEl.currentTime; videoEl.src = `${await desktop.getStreamUrl(currentItem.path, 'TRANSCODE')}&start=${Math.floor(t)}`; videoEl.play().catch(() => {});
    }
  };
  $('btn-speed-quick').onclick = () => {
    const steps = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0, 4.0, 5.0];
    pState.baseRate = steps[(steps.indexOf(pState.baseRate) + 1) % steps.length] || 1.0;
    videoEl.playbackRate = pState.baseRate; $('btn-speed-quick').textContent = `${pState.baseRate}x`;
  };
  $('btn-eq-drawer').onclick = () => drawerOpen && drawerTab === 'eq' ? closeDrawer() : openDrawer('eq');
  $('btn-sub-drawer').onclick = () => drawerOpen && drawerTab === 'subs' ? closeDrawer() : openDrawer('subs');
  $('btn-video-drawer').onclick = () => drawerOpen && drawerTab === 'video' ? closeDrawer() : openDrawer('video');
  $('btn-close-drawer').onclick = closeDrawer;
  playerDrawer.querySelectorAll('.drawer-tab').forEach(t => t.onclick = () => { drawerTab = t.dataset.dtab; renderDrawerBody(); });
  $('btn-kids-lock').onclick = activateKidsLock;
  $('btn-ab-loop').onclick = cycleAbLoop;
  $('btn-screenshot').onclick = captureScreenshot;
  $('btn-sub-prev').onclick = () => { const t = AetherisSubtitles.findAdjacentCue(pState.subCues, videoEl.currentTime, appState.subStyle.offsetSec, -1); if (t !== null) videoEl.currentTime = t; };
  $('btn-sub-next').onclick = () => { const t = AetherisSubtitles.findAdjacentCue(pState.subCues, videoEl.currentTime, appState.subStyle.offsetSec, 1); if (t !== null) videoEl.currentTime = t; };
  $('btn-mute').onclick = () => setVolume(pState.volume > 0 ? 0 : (pState.lastNonZeroVol || 100));
  $('btn-aspect').onclick = () => { pState.aspectIdx = (pState.aspectIdx + 1) % ASPECT_MODES.length; applyVideoTransforms(); toast(`Aspect: ${ASPECT_MODES[pState.aspectIdx].label}`); };
  $('btn-zoom-reset').onclick = () => { pState.zoom = 1; pState.panX = 0; pState.panY = 0; applyVideoTransforms(); };
  $('btn-rotate').onclick = () => { pState.rotate = (pState.rotate + 90) % 360; applyVideoTransforms(); };
  $('btn-pip').onclick = toggleMiniPiP;

  async function toggleFullscreen() {
    if (isDesktop) { await desktop.setFullscreen(!(await desktop.isFullscreen())); }
    else { if (!document.fullscreenElement) { await document.documentElement.requestFullscreen().catch(() => {}); document.body.classList.add('fullscreen-mode'); } else { await document.exitFullscreen().catch(() => {}); document.body.classList.remove('fullscreen-mode'); } }
  }
  $('btn-fullscreen').onclick = toggleFullscreen;
  $('modal-backdrop').addEventListener('click', (e) => { if (e.target === $('modal-backdrop')) { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); } });

  // ---- GLOBAL KEYBOARD ENGINE + BACKSPACE NAVIGATION EVERYWHERE ----
  document.addEventListener('keydown', (e) => {
    if (recordingAction) {
      e.preventDefault(); e.stopPropagation();
      if (e.code === 'Escape') { recordingAction = null; renderSettingsView(); return; }
      const newCode = e.code, oldCode = appState.keybindings[recordingAction];
      const conflict = Object.entries(appState.keybindings).find(([act, code]) => act !== recordingAction && code === newCode);
      if (conflict) { appState.keybindings[conflict[0]] = oldCode; appState.keybindings[recordingAction] = newCode; toast(`Swapped ${formatKeyCode(newCode)} ↔ ${formatKeyCode(oldCode)}`); }
      else { appState.keybindings[recordingAction] = newCode; toast(`Bound → ${formatKeyCode(newCode)}`); }
      recordingAction = null; persistState(); renderSettingsView(); return;
    }

    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

    // GLOBAL BACKSPACE -> Go Back to Previous Page Everywhere!
    if (e.code === 'Backspace') { e.preventDefault(); goBack(); return; }

    const kb = appState.keybindings;
    if (e.code === kb.cycleTheme) { e.preventDefault(); cycleTheme(); return; }

    if (musicStageOpen) {
      if (e.code === kb.playPause) { e.preventDefault(); toggleMusicPlay(); }
      else if (e.code === kb.nextTrack || e.code === 'ArrowRight') { e.preventDefault(); playNextMusic(); }
      else if (e.code === kb.prevTrack || e.code === 'ArrowLeft') { e.preventDefault(); playPrevMusic(); }
      else if (e.code === kb.volUp) { e.preventDefault(); setVolume(pState.volume + 5); }
      else if (e.code === kb.volDown) { e.preventDefault(); setVolume(pState.volume - 5); }
      else if (e.code === 'Escape') { closeMusicStage(); }
      return;
    }

    if (!playerOpen) return;
    if (pState.locked) { if (e.code === 'Escape' && appState.kidsLockMode === 'standard') unlockKidsLock(); return; }
    if (e.code === 'Escape') { goBack(); return; }

    if (e.code === kb.playPause) { e.preventDefault(); toggleVideoPlay(); }
    else if (e.code === kb.seekFwd) { e.preventDefault(); $('btn-fwd-10').click(); }
    else if (e.code === kb.seekBack) { e.preventDefault(); $('btn-rew-10').click(); }
    else if (e.code === kb.volUp) { e.preventDefault(); setVolume(pState.volume + 5); }
    else if (e.code === kb.volDown) { e.preventDefault(); setVolume(pState.volume - 5); }
    else if (e.code === kb.mute) { e.preventDefault(); $('btn-mute').click(); }
    else if (e.code === kb.speedUp) { e.preventDefault(); pState.baseRate = Math.min(5, Number((pState.baseRate + 0.25).toFixed(2))); videoEl.playbackRate = pState.baseRate; $('btn-speed-quick').textContent = `${pState.baseRate}x`; toast(`Speed: ${pState.baseRate}x`); }
    else if (e.code === kb.speedDown) { e.preventDefault(); pState.baseRate = Math.max(0.25, Number((pState.baseRate - 0.25).toFixed(2))); videoEl.playbackRate = pState.baseRate; $('btn-speed-quick').textContent = `${pState.baseRate}x`; toast(`Speed: ${pState.baseRate}x`); }
    else if (e.code === kb.fullscreen) { e.preventDefault(); toggleFullscreen(); }
    else if (e.code === kb.pip) { e.preventDefault(); toggleMiniPiP(); }
    else if (e.code === kb.aspect) { e.preventDefault(); $('btn-aspect').click(); }
    else if (e.code === kb.zoomReset) { e.preventDefault(); $('btn-zoom-reset').click(); }
    else if (e.code === kb.rotate) { e.preventDefault(); $('btn-rotate').click(); }
    else if (e.code === kb.subtitles) { e.preventDefault(); $('btn-sub-drawer').click(); }
    else if (e.code === kb.equalizer) { e.preventDefault(); $('btn-eq-drawer').click(); }
    else if (e.code === kb.abLoop) { e.preventDefault(); cycleAbLoop(); }
    else if (e.code === kb.kidsLock) { e.preventDefault(); activateKidsLock(); }
    else if (e.code === kb.screenshot) { e.preventDefault(); captureScreenshot(); }
    else if (e.code === kb.nextTrack) { e.preventDefault(); playNextVideo(); }
    else if (e.code === kb.prevTrack) { e.preventDefault(); playPrevVideo(); }
    else if (e.code === kb.toggleHud) { e.preventDefault(); if (playerStage.classList.contains('hud-hidden')) showHudTemporary(); else playerStage.classList.add('hud-hidden'); }
  });

  (async () => { await loadPersistedState(); startAmbientCanvas(); await initLibrary(); })();
})();
