// Aetheris VX v2.2.0 — Ultra-Optimized Flagship 3D Media & Sonic Core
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

  // Full Modifier-Aware Editable & Auto-Swapping Keyboard Controls!
  const DEFAULT_KEYBINDINGS = {
    openFile:    { key: 'Ctrl+KeyO',        label: 'Open Media File(s)',          cat: 'App Commands' },
    openFolder:  { key: 'Ctrl+Shift+KeyO',  label: 'Add / Open PC Folder',        cat: 'App Commands' },
    closeApp:    { key: 'Ctrl+KeyW',        label: 'Close Stage / App',           cat: 'App Commands' },
    focusSearch: { key: 'Ctrl+KeyF',        label: 'Focus Library Search',        cat: 'App Commands' },
    openSettings:{ key: 'Ctrl+Comma',       label: 'Open Settings',               cat: 'App Commands' },
    openStream:  { key: 'Ctrl+KeyL',        label: 'Open Network Stream',         cat: 'App Commands' },
    playPause:   { key: 'Space',            label: 'Play / Pause',                cat: 'Playback' },
    seekBack:    { key: 'ArrowLeft',        label: 'Normal Seek Backward',        cat: 'Seeking' },
    seekFwd:     { key: 'ArrowRight',       label: 'Normal Seek Forward',         cat: 'Seeking' },
    fineSeekBack:{ key: 'Shift+ArrowLeft',  label: 'Fine Seek Backward (Shift)',  cat: 'Seeking' },
    fineSeekFwd: { key: 'Shift+ArrowRight', label: 'Fine Seek Forward (Shift)',   cat: 'Seeking' },
    volUp:       { key: 'ArrowUp',          label: 'Volume Up (+5% / 200%)',      cat: 'Audio' },
    volDown:     { key: 'ArrowDown',        label: 'Volume Down (−5%)',           cat: 'Audio' },
    mute:        { key: 'KeyM',             label: 'Mute / Unmute',               cat: 'Audio' },
    speedDown:   { key: 'BracketLeft',      label: 'Playback Speed Slower',       cat: 'Playback' },
    speedUp:     { key: 'BracketRight',     label: 'Playback Speed Faster',       cat: 'Playback' },
    fullscreen:  { key: 'KeyF',             label: 'Toggle Fullscreen',           cat: 'Display' },
    pip:         { key: 'KeyP',             label: 'Toggle Minimal Floating PiP', cat: 'Display' },
    aspect:      { key: 'KeyA',             label: 'Cycle Aspect Ratio',          cat: 'Display' },
    zoomReset:   { key: 'KeyZ',             label: 'Reset Zoom & Pan (100%)',     cat: 'Display' },
    rotate:      { key: 'KeyR',             label: 'Rotate Video 90°',            cat: 'Display' },
    subtitles:   { key: 'KeyS',             label: 'Open Subtitle Studio',        cat: 'Studio' },
    equalizer:   { key: 'KeyE',             label: 'Open 10-Band Audio EQ',       cat: 'Studio' },
    abLoop:      { key: 'KeyL',             label: 'Set / Clear A-B Repeat Loop', cat: 'Playback' },
    kidsLock:    { key: 'KeyK',             label: 'Activate Kids Lock',          cat: 'Security' },
    screenshot:  { key: 'KeyC',             label: 'Capture Screenshot PNG',      cat: 'Studio' },
    nextTrack:   { key: 'KeyN',             label: 'Next Episode / Track',        cat: 'Playback' },
    prevTrack:   { key: 'KeyB',             label: 'Previous Episode / Track',    cat: 'Playback' },
    toggleHud:   { key: 'KeyH',             label: 'Show / Hide Player Overlay',  cat: 'Display' },
    cycleTheme:  { key: 'KeyT',             label: 'Cycle Magical 3D Theme',      cat: 'Interface' }
  };

  function encodeKeyEvent(e) {
    if (['ControlLeft','ControlRight','ShiftLeft','ShiftRight','AltLeft','AltRight','MetaLeft','MetaRight'].includes(e.code)) return null;
    const parts = [];
    if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
    if (e.shiftKey) parts.push('Shift');
    if (e.altKey) parts.push('Alt');
    parts.push(e.code);
    return parts.join('+');
  }

  function formatKeyCombo(combo) {
    if (!combo) return 'Unbound';
    return combo.split('+').map(tok => {
      if (tok === 'Space') return 'SPACE';
      if (tok.startsWith('Key')) return tok.slice(3);
      if (tok.startsWith('Digit')) return tok.slice(5);
      return ({ ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', BracketLeft: '[', BracketRight: ']', Comma: ',', Period: '.' })[tok] || tok;
    }).join(' + ');
  }

  const DEFAULT_STATE = {
    theme: 'obsidian-forge',
    sidebarCollapsed: false,
    // Per-section persistent Grid/List view mode!
    sectionViews: { folders: 'grid', videos: 'grid', audio: 'list', playlists: 'grid', vault: 'grid' },
    libraryZoom: 100,
    gridPreviewMode: 'hover', // Smart fast default: hover (zero background lag!)
    sortConfig: { by: 'name', order: 'asc', filter: 'all' },
    cardFields: { cover: true, duration: true, resolution: true, size: true, resume: true },
    folders: [],
    resumeMap: {},
    watchedMap: {},
    lastPlayedVideo: null,       // itemId
    lastPlayedMusic: null,       // itemId
    lastPlayedByFolder: {},      // folderPath -> itemId (Folder-aware FAB!)
    favorites: [],
    history: [],
    streamHistory: [
      { title: 'Big Buck Bunny (MP4 Sample)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
      { title: 'Sintel Trailer (MP4 Sample)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' }
    ],
    vaultPin: '',
    vaultIds: [],
    videoSubStore: {},           // itemId -> { tracks:[{id,name,path,content,embedded,index,streamIndex,engine,codec}], activeIds:[id,...] }
    decoder: 'HW+',
    customCodecPath: '',
    updateFeedUrl: 'https://github.com/Almuarif17/aetheris-vx/releases/latest/download/',
    eqPreset: 'Cinema 3D',
    eqEnabled: true,
    eqBands: [4, 5, 3, 1, -1, 0, 2, 4, 5, 4],
    nightMode: false,
    musicFade: true,
    musicFadeSec: 1.0,
    gestures: {
      tapAction: 'play',
      holdToSpeed: true,
      normalSeekSec: 10,
      fineSeekSec: 2,
      hudAutoHideSec: 3
    },
    hudConfig: {
      opacity: 92,
      thickness: 'standard', // compact | standard | large
      items: { decoder: true, speed: true, bgAudio: true, pip: true, kidsLock: true, abLoop: true, screenshot: true, subNav: true, aspect: true, zoom: true, rotate: true }
    },
    statusOverlay: {
      showClock: true,
      showBattery: true,
      format24h: false,
      position: 'top-right', // top-right | top-left | bottom-right | bottom-left
      fontSize: 12,
      opacity: 72,
      offsetPx: 14
    },
    subStyle: {
      enabled: true, fontFamily: "'Inter', 'Segoe UI', sans-serif", size: 24, weight: 700,
      color: '#ffffff', outlineColor: '#000000', outlineWidth: 2, shadow: true,
      bgColor: '#040812', bgOpacity: 0.58, align: 'center', bottomPct: 12,
      lineHeight: 1.38, italic: false, offsetSec: 0, speedFactor: 1.0
    },
    kidsLockMode: 'corners',
    keybindings: Object.fromEntries(Object.entries(DEFAULT_KEYBINDINGS).map(([k, v]) => [k, v.key]))
  };

  let appState = structuredClone(DEFAULT_STATE);
  let mediaLibrary = [];
  let coverCache = new Map();
  let previewObserver = null;
  let activeView = 'folders';
  let navHistory = [];
  let activeSettingsTab = 'appearance';
  let activeFolderFilter = null;
  let searchQuery = '';
  let vaultUnlocked = false;
  let codecStatus = { available: false, path: '' };
  let recordingAction = null;
  let updateState = { state: 'idle', message: 'Connected to Almuarif17/aetheris-vx Delta Feed.' };

  // Video Cinema State
  let currentItem = null, currentQueue = [], currentQueueIndex = -1;
  let playerOpen = false, bgVideoAudioActive = false, miniPiPActive = false;
  let drawerOpen = false, drawerTab = 'eq';
  let hudTimer = null, gaugeTimer = null;
  let overlayHaltReasons = new Set(), wasPlayingBeforeHalt = false;

  // Music Sonic Core State
  let musicStageOpen = false, musicQueue = [], musicIndex = -1, currentMusicItem = null;
  let musicShuffle = false, musicRepeat = 'all';

  // Ambient canvas loop control (0% CPU when paused!)
  let ambientRafId = null;

  // Battery & Clock live status
  let batteryInfo = { supported: false, level: 100, charging: false };

  const pState = {
    volume: 100, lastNonZeroVol: 100, brightness: 100, contrast: 100, saturate: 100,
    blueShield: false, zoom: 1.0, panX: 0, panY: 0, rotate: 0, flipH: false, flipV: false,
    aspectIdx: 0, baseRate: 1.0, holdActive: false, preservePitch: true,
    abA: null, abB: null, sleepEndMs: 0, sleepEndOfVideo: false, sleepInterval: null,
    locked: false, cornerStep: 1,
    // Multi-subtitle runtime: trackId -> parsed cues[]
    subTracks: [],       // [{id, name, embedded, ...}]
    activeSubIds: [],    // array of ticked track IDs!
    parsedSubMap: new Map()
  };

  const $ = (id) => document.getElementById(id);
  const videoEl = $('video-el'), musicEl = $('music-el');
  const playerStage = $('player-stage'), musicStage = $('music-stage');
  const mainStage = $('main-stage'), subtitleBox = $('subtitle-box'), subtitleLayer = $('subtitle-layer');
  const playerDrawer = $('player-drawer');

  if (isDesktop) {
    document.body.classList.add('desktop-native');
  } else {
    $('brand-icon-img').src = '/assets/icon-256.png';
    $('sidebar-icon-img').src = '/assets/icon-256.png';
    $('env-badge').textContent = 'v2.2.0 • PREVIEW';
  }
  hydrateIcons(document);

  const TITLEBAR_THEME_COLORS = {
    'obsidian-forge':    { color: '#080d1a', symbolColor: '#7a92b5' },
    'aether-prism':      { color: '#0f0824', symbolColor: '#9b83bf' },
    'solaris-gold':      { color: '#130e08', symbolColor: '#ad9670' },
    'emerald-cybercore': { color: '#07140f', symbolColor: '#6da38c' },
    'cryo-frost':        { color: '#e8f0fa', symbolColor: '#526888' }
  };

  function syncNativeTitleBar(docLabel) {
    const label = docLabel || 'Media Library';
    const el = $('titlebar-doc-title');
    if (el) el.textContent = label;
    if (isDesktop && desktop.setTitleBarTheme) {
      const pal = TITLEBAR_THEME_COLORS[appState.theme] || TITLEBAR_THEME_COLORS['obsidian-forge'];
      desktop.setTitleBarTheme({ color: pal.color, symbolColor: pal.symbolColor, title: `Aetheris VX — ${label}` }).catch(() => {});
    }
  }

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
  function esc(str) { return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hexToRgba(hex, a) {
    const h = (hex || '#040812').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16) || 0;
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  function toast(msg, ms = 2200) {
    const rack = $('toast-rack'), el = document.createElement('div');
    el.className = 'toast-msg'; el.textContent = msg; rack.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.2s'; setTimeout(() => el.remove(), 220); }, ms);
  }
  function getThemeAccentPair() {
    const cs = getComputedStyle(document.documentElement);
    return [cs.getPropertyValue('--shard-a').trim() || '#00e5ff', cs.getPropertyValue('--shard-b').trim() || '#8b5cf6'];
  }
  function getSectionViewMode(sec = activeView) {
    return (appState.sectionViews && appState.sectionViews[sec]) || 'grid';
  }
  function setSectionViewMode(mode, sec = activeView) {
    appState.sectionViews[sec] = mode;
    persistState();
  }

  // ---- HUD CONFIG & CLOCK/BATTERY PERMANENT STATUS OVERLAY ----
  function applyHudConfig() {
    const hc = appState.hudConfig;
    document.documentElement.style.setProperty('--hud-opacity', String(Math.max(0.2, Math.min(1, (hc.opacity || 92) / 100))));
    const padMap = { compact: '6px', standard: '11px', large: '16px' };
    document.documentElement.style.setProperty('--hud-pad-y', padMap[hc.thickness] || '11px');
    document.querySelectorAll('[data-hud-item]').forEach(el => {
      const key = el.getAttribute('data-hud-item');
      el.classList.toggle('hidden', hc.items && hc.items[key] === false);
    });
  }

  function applyStatusOverlayStyle() {
    const st = appState.statusOverlay;
    const badge = $('video-status-badge');
    const visible = st.showClock || st.showBattery;
    badge.style.display = visible ? 'inline-flex' : 'none';
    badge.style.fontSize = `${st.fontSize || 12}px`;
    badge.style.opacity = String(Math.max(0.15, Math.min(1, (st.opacity || 72) / 100)));
    const off = `${st.offsetPx || 14}px`;
    badge.style.top = badge.style.bottom = badge.style.left = badge.style.right = 'auto';
    if (st.position === 'top-left') { badge.style.top = off; badge.style.left = off; }
    else if (st.position === 'bottom-left') { badge.style.bottom = off; badge.style.left = off; }
    else if (st.position === 'bottom-right') { badge.style.bottom = off; badge.style.right = off; }
    else { badge.style.top = off; badge.style.right = off; }
    $('status-clock').style.display = st.showClock ? 'inline' : 'none';
    $('status-battery').style.display = st.showBattery ? 'inline-flex' : 'none';
    refreshClockAndBattery();
  }

  function refreshClockAndBattery() {
    const st = appState.statusOverlay;
    if (st.showClock) {
      const now = new Date();
      $('status-clock').textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: !st.format24h });
    }
    if (st.showBattery) {
      const b = $('status-battery');
      if (batteryInfo.supported) {
        const bolt = batteryInfo.charging ? `<span class="vx-ico sm bat-charging">${I.bolt}</span>` : '';
        b.innerHTML = `${bolt}<span>${batteryInfo.level}%</span>`;
      } else {
        b.innerHTML = `<span class="vx-ico sm bat-charging">${I.bolt}</span><span>AC</span>`;
      }
    }
  }

  function initBatteryAndClock() {
    if (navigator.getBattery) {
      navigator.getBattery().then(bat => {
        const sync = () => {
          batteryInfo = { supported: true, level: Math.round(bat.level * 100), charging: Boolean(bat.charging) };
          refreshClockAndBattery();
        };
        sync();
        bat.addEventListener('levelchange', sync);
        bat.addEventListener('chargingchange', sync);
      }).catch(() => {});
    }
    refreshClockAndBattery();
    setInterval(refreshClockAndBattery, 15000);
  }

  // ---- SILENT AUTO-HALT ON OVERLAYS & MINIMIZE ----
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
    if (overlayHaltReasons.size === 0 && wasPlayingBeforeHalt) { wasPlayingBeforeHalt = false; videoEl.play().catch(() => {}); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) beginVideoHalt('minimized'); else endVideoHalt('minimized'); });

  // ---- WINDOWS MEDIA SESSION ----
  function updateSystemMediaSession(item, kind) {
    if (!('mediaSession' in navigator) || !item) return;
    try {
      const iconUrl = isDesktop ? '../../assets/icon-256.png' : '/assets/icon-256.png';
      navigator.mediaSession.metadata = new MediaMetadata({
        title: item.title || item.name, artist: item.artist || item.folderName || 'Aetheris VX',
        album: item.album || 'Aetheris VX v2.2', artwork: [{ src: item.thumbUrl || iconUrl, sizes: '256x256', type: 'image/png' }]
      });
      navigator.mediaSession.setActionHandler('play', () => kind === 'audio' ? toggleMusicPlay(true) : toggleVideoPlay(true));
      navigator.mediaSession.setActionHandler('pause', () => kind === 'audio' ? toggleMusicPlay(false) : toggleVideoPlay(false));
      navigator.mediaSession.setActionHandler('previoustrack', () => kind === 'audio' ? playPrevMusic() : playPrevVideo());
      navigator.mediaSession.setActionHandler('nexttrack', () => kind === 'audio' ? playNextMusic() : playNextVideo());
    } catch {}
  }

  // ---- LIBRARY ZOOM & SIDEBAR COLLAPSE ----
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

  function applySidebarCollapsed() {
    $('sidebar').classList.toggle('collapsed', Boolean(appState.sidebarCollapsed));
  }

  // ---- FAST COVER EXTRACTOR & LIGHTWEIGHT PREVIEW OBSERVER ----
  const thumbQueue = []; let thumbBusy = false;
  function enqueueCoverExtraction(item) {
    if (!appState.cardFields.cover || item.kind !== 'video' || item.thumbUrl || coverCache.has(item.id)) return;
    const src = item.previewUrl || item.url;
    if (!src || thumbQueue.some(q => q.id === item.id)) return;
    thumbQueue.push({ id: item.id, src });
    processThumbQueue();
  }
  function processThumbQueue() {
    if (thumbBusy || !thumbQueue.length || playerOpen || musicStageOpen) return;
    thumbBusy = true;
    const job = thumbQueue.shift();
    const v = document.createElement('video');
    v.muted = true; v.crossOrigin = 'anonymous'; v.preload = 'metadata'; v.src = job.src;
    const cleanup = () => { v.removeAttribute('src'); v.load(); thumbBusy = false; setTimeout(processThumbQueue, 50); };
    const failTimer = setTimeout(cleanup, 3000);
    v.onloadeddata = () => { try { v.currentTime = isFinite(v.duration) && v.duration > 2 ? Math.min(2.5, v.duration * 0.2) : 0.2; } catch { cleanup(); } };
    v.onseeked = () => {
      clearTimeout(failTimer);
      try {
        const cv = document.createElement('canvas'); cv.width = 360;
        cv.height = Math.max(140, Math.round((v.videoHeight / Math.max(1, v.videoWidth)) * 360) || 202);
        cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
        const url = cv.toDataURL('image/jpeg', 0.7);
        coverCache.set(job.id, url);
        const img = mainStage.querySelector(`.media-card[data-play-id="${CSS.escape(job.id)}"] img.cover-img`);
        if (img) { img.src = url; img.classList.remove('hidden'); img.parentElement.querySelector('.media-thumb-fallback')?.classList.add('hidden'); }
      } catch {}
      cleanup();
    };
    v.onerror = () => { clearTimeout(failTimer); cleanup(); };
  }

  const activePreviewCards = new Set();
  function setupLiveGridPreviews(container) {
    if (previewObserver) { previewObserver.disconnect(); previewObserver = null; }
    activePreviewCards.clear();
    const mode = appState.gridPreviewMode || 'hover';
    const cards = container.querySelectorAll('.media-card[data-preview-url]');
    if (mode === 'static') return;

    const startCard = (card) => {
      if (playerOpen || musicStageOpen) return;
      if (mode === 'auto' && activePreviewCards.size >= 2 && !activePreviewCards.has(card)) return;
      const vid = card.querySelector('video.preview-vid');
      if (!vid) return;
      if (!vid.src) vid.src = card.dataset.previewUrl;
      vid.currentTime = 0; vid.muted = true;
      activePreviewCards.add(card);
      vid.play().then(() => card.classList.add('previewing')).catch(() => activePreviewCards.delete(card));
      vid.ontimeupdate = () => { if (vid.currentTime >= 4.5) vid.currentTime = 0; };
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
    }, { root: mainStage, threshold: 0.35 });
    cards.forEach(c => previewObserver.observe(c));
  }
  function pauseAllGridPreviews() {
    activePreviewCards.forEach(c => { c.classList.remove('previewing'); const v = c.querySelector('video.preview-vid'); if (v) v.pause(); });
    activePreviewCards.clear();
  }

  // ---- PERSISTENCE ----
  async function loadPersistedState() {
    let loaded = {};
    try { loaded = isDesktop ? ((await desktop.loadState()) || {}) : JSON.parse(localStorage.getItem('aetheris_vx_state_v22') || '{}'); } catch {}
    appState = {
      ...structuredClone(DEFAULT_STATE), ...loaded,
      sectionViews: { ...DEFAULT_STATE.sectionViews, ...(loaded.sectionViews || {}) },
      sortConfig: { ...DEFAULT_STATE.sortConfig, ...(loaded.sortConfig || {}) },
      cardFields: { ...DEFAULT_STATE.cardFields, ...(loaded.cardFields || {}) },
      gestures: { ...DEFAULT_STATE.gestures, ...(loaded.gestures || {}) },
      hudConfig: { ...DEFAULT_STATE.hudConfig, ...(loaded.hudConfig || {}), items: { ...DEFAULT_STATE.hudConfig.items, ...(loaded.hudConfig?.items || {}) } },
      statusOverlay: { ...DEFAULT_STATE.statusOverlay, ...(loaded.statusOverlay || {}) },
      subStyle: { ...DEFAULT_STATE.subStyle, ...(loaded.subStyle || {}) },
      keybindings: { ...DEFAULT_STATE.keybindings, ...(loaded.keybindings || {}) }
    };
    if (!appState.updateFeedUrl) appState.updateFeedUrl = DEFAULT_STATE.updateFeedUrl;
    applyTheme(appState.theme, false);
    applyLibraryZoom(appState.libraryZoom);
    applySidebarCollapsed();
    applyHudConfig();
    applyStatusOverlayStyle();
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
      else { try { localStorage.setItem('aetheris_vx_state_v22', JSON.stringify(appState)); } catch {} }
    }, 500);
  }

  function applyTheme(themeId, notify = true) {
    const valid = THEMES.find(t => t.id === themeId) || THEMES[0];
    appState.theme = valid.id;
    document.documentElement.setAttribute('data-theme', valid.id);
    document.querySelectorAll('.theme-orb').forEach(b => b.classList.toggle('active', b.dataset.themePick === valid.id));
    syncNativeTitleBar($('titlebar-doc-title')?.textContent || 'Media Library');
    persistState();
    if (notify) toast(`Theme: ${valid.name}`);
    if (activeView === 'settings' && activeSettingsTab === 'appearance') renderView();
  }
  function cycleTheme() { applyTheme(THEMES[(THEMES.findIndex(t => t.id === appState.theme) + 1) % THEMES.length].id, true); }

  // ---- ZERO-COST AMBIENT CANVAS (COMPLETELY STOPS DURING PLAYBACK!) ----
  const ambientShards = Array.from({ length: 12 }, () => ({
    x: Math.random() * 1400, y: Math.random() * 900, vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45,
    size: 18 + Math.random() * 38, angle: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.01, sides: Math.random() > 0.5 ? 3 : 6
  }));
  function startAmbientCanvas() {
    if (ambientRafId || playerOpen || musicStageOpen) return;
    const canvas = $('ambient-canvas'), c = canvas.getContext('2d');
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    let skip = 0;
    const tick = () => {
      if (playerOpen || musicStageOpen) { ambientRafId = null; c.clearRect(0, 0, canvas.width, canvas.height); return; }
      ambientRafId = requestAnimationFrame(tick);
      if (document.hidden || ++skip % 3 !== 0) return; // Ultra-light 20fps ambient drift!
      const w = canvas.width, h = canvas.height;
      c.clearRect(0, 0, w, h);
      const [colA, colB] = getThemeAccentPair();
      const g1 = c.createRadialGradient(w * 0.16, h * 0.18, 10, w * 0.16, h * 0.18, w * 0.46);
      g1.addColorStop(0, colA + '18'); g1.addColorStop(1, 'transparent'); c.fillStyle = g1; c.fillRect(0, 0, w, h);
      const g2 = c.createRadialGradient(w * 0.85, h * 0.82, 10, w * 0.85, h * 0.82, w * 0.44);
      g2.addColorStop(0, colB + '16'); g2.addColorStop(1, 'transparent'); c.fillStyle = g2; c.fillRect(0, 0, w, h);
      for (const s of ambientShards) {
        s.x += s.vx; s.y += s.vy; s.angle += s.spin;
        if (s.x < -60) s.x = w + 60; if (s.x > w + 60) s.x = -60;
        if (s.y < -60) s.y = h + 60; if (s.y > h + 60) s.y = -60;
        c.save(); c.translate(s.x, s.y); c.rotate(s.angle); c.beginPath();
        for (let i = 0; i < s.sides; i++) { const a = (i / s.sides) * 6.283; if (i === 0) c.moveTo(Math.cos(a) * s.size, Math.sin(a) * s.size); else c.lineTo(Math.cos(a) * s.size, Math.sin(a) * s.size); }
        c.closePath(); c.strokeStyle = (s.sides === 3 ? colA : colB) + '35'; c.lineWidth = 1.1; c.stroke(); c.restore();
      }
    };
    ambientRafId = requestAnimationFrame(tick);
  }
  function stopAmbientCanvas() {
    if (ambientRafId) { cancelAnimationFrame(ambientRafId); ambientRafId = null; }
  }

  // ---- NAVIGATION & BACKSPACE ----
  function navigateTo(view, folder = null, pushHist = true) {
    if (pushHist && (view !== activeView || folder !== activeFolderFilter)) {
      navHistory.push({ view: activeView, folder: activeFolderFilter });
      if (navHistory.length > 25) navHistory.shift();
    }
    activeView = view; activeFolderFilter = folder;
    renderView();
  }
  function goBack() {
    if ($('modal-backdrop').classList.contains('open')) { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); return; }
    if (playerOpen) { if (miniPiPActive) return exitMiniPiP(); if (drawerOpen) return closeDrawer(); return closeVideoPlayer(false); }
    if (musicStageOpen) return closeMusicStage();
    if (activeFolderFilter) { activeFolderFilter = null; renderView(); return; }
    if (navHistory.length) { const prev = navHistory.pop(); activeView = prev.view; activeFolderFilter = prev.folder; renderView(); }
    else if (activeView !== 'folders') { activeView = 'folders'; activeFolderFilter = null; renderView(); }
  }

  // ---- LIBRARY INIT ----
  async function initLibrary() {
    mediaLibrary = [];
    if (isDesktop) {
      const ver = await desktop.getAppVersion();
      $('env-badge').textContent = `v${ver} • WIN11 x64`;
      codecStatus = await desktop.probeCodecStatus(appState.customCodecPath);
      desktop.onUpdateStatus((p) => { updateState = p; toast(p.message, 3200); if (activeView === 'settings' && activeSettingsTab === 'updates') renderView(); });
      const drives = await desktop.getSystemDrives();
      if (drives?.length) {
        $('drives-section').classList.remove('hidden');
        $('drives-list').innerHTML = drives.map(d => `<button class="nav-item drive-btn" data-drive="${esc(d.path)}" title="${esc(d.name)}">${ico('drive')}<span class="nav-label">${esc(d.name)}</span></button>`).join('');
        $('drives-list').querySelectorAll('.drive-btn').forEach(b => b.onclick = () => addAndScanFolders([b.dataset.drive]));
      }
      if (!appState.folders.length) { appState.folders = (await desktop.getDefaultFolders()).map(d => d.path); persistState(); }
      const demos = await desktop.getDemoMediaList(); if (demos?.length) mediaLibrary.push(...demos);
      const scanned = await desktop.scanFolders(appState.folders);
      for (const item of scanned) { if (!mediaLibrary.some(m => m.path === item.path)) mediaLibrary.push(item); }
      const initFiles = await desktop.getInitialFiles(); if (initFiles?.length) openExternalFilePaths(initFiles);
      desktop.onOpenFile((fp) => openExternalFilePaths([fp]));
    } else {
      mediaLibrary.push(
        { id: 'demo-Aetheris_3D_Showcase_1080p.mp4', name: 'Aetheris_3D_Showcase_1080p.mp4', title: 'Aetheris 3D Showcase — Episode 01 (Embedded Subtitles & Next-Gen Cinema Demo)', url: '/demo/Aetheris_3D_Showcase_1080p.mp4', previewUrl: '/demo/Aetheris_3D_Showcase_1080p.mp4', thumbUrl: '/demo/Aetheris_3D_Showcase_1080p.jpg', folder: 'Aetheris Showcase', folderName: 'Aetheris Showcase', ext: 'MP4', kind: 'video', size: 5120000, mtime: Date.now(), duration: 24, resolution: '1080p', isDemo: true },
        { id: 'demo-Prism_Nebula_Motion.mp4', name: 'Prism_Nebula_Motion.mp4', title: 'Prism Nebula Motion — Episode 02', url: '/demo/Prism_Nebula_Motion.mp4', previewUrl: '/demo/Prism_Nebula_Motion.mp4', folder: 'Aetheris Showcase', folderName: 'Aetheris Showcase', ext: 'MP4', kind: 'video', size: 1880000, mtime: Date.now() - 3600000, duration: 14, resolution: 'HD', isDemo: true },
        { id: 'demo-Solaris_Calibration_HDR.mp4', name: 'Solaris_Calibration_HDR.mp4', title: 'Solaris Calibration HDR — Episode 03', url: '/demo/Solaris_Calibration_HDR.mp4', previewUrl: '/demo/Solaris_Calibration_HDR.mp4', folder: 'Aetheris Showcase', folderName: 'Aetheris Showcase', ext: 'MP4', kind: 'video', size: 1850000, mtime: Date.now() - 7200000, duration: 14, resolution: 'HD', isDemo: true },
        { id: 'demo-Midnight_Plasma_Pulse.mp3', name: 'Midnight_Plasma_Pulse.mp3', title: 'Midnight Plasma Pulse', artist: 'Aetheris Sonic Core', album: 'Obsidian Sessions', url: '/demo/Midnight_Plasma_Pulse.mp3', folder: 'Aetheris Sonic Sessions', folderName: 'Aetheris Sonic Sessions', ext: 'MP3', kind: 'audio', size: 866000, mtime: Date.now(), duration: 36, resolution: 'MP3 192k', isDemo: true },
        { id: 'demo-Astral_Prism_Drift.mp3', name: 'Astral_Prism_Drift.mp3', title: 'Astral Prism Drift', artist: 'Aetheris Sonic Core', album: 'Obsidian Sessions', url: '/demo/Astral_Prism_Drift.mp3', folder: 'Aetheris Sonic Sessions', folderName: 'Aetheris Sonic Sessions', ext: 'MP3', kind: 'audio', size: 770000, mtime: Date.now() - 1000, duration: 32, resolution: 'MP3 192k', isDemo: true }
      );
      fetch('/api/exe-info').then(r => r.json()).then(info => {
        if (info?.exists) { $('installer-card').classList.remove('hidden'); $('exe-meta-text').textContent = `v${info.version} (${fmtSize(info.size)})`; $('exe-download-link').href = info.downloadUrl; $('exe-download-link').download = info.name; }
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
      updateSidebarCounts(); renderView(); toast(`Library synced (${mediaLibrary.length})`);
    }
  }

  function openExternalFilePaths(paths) {
    if (!paths?.length) return;
    const added = [];
    for (const fp of paths) {
      let existing = mediaLibrary.find(m => m.path === fp);
      if (!existing) {
        const name = fp.split(/[\\/]/).pop() || fp, ext = (name.split('.').pop() || 'MP4').toUpperCase();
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
      const r = new FileReader(); r.onload = () => handleAddOrReplaceSubtitle({ id: 'ext-' + Date.now(), name: subFiles[0].name, content: String(r.result || ''), embedded: false }); r.readAsText(subFiles[0]);
    }
    if (items.length) { updateSidebarCounts(); renderView(); launchMediaItem(items[0], items); }
  }

  function launchMediaItem(item, queue = []) {
    if (!item) return;
    if (item.folder) appState.lastPlayedByFolder[item.folder] = item.id;
    if (item.kind === 'audio') {
      appState.lastPlayedMusic = item.id;
      const q = queue.length ? queue.filter(x => x.kind === 'audio') : getVisibleMedia(false).filter(x => x.kind === 'audio');
      openMusicWithItem(item, q.length ? q : [item]);
    } else {
      appState.lastPlayedVideo = item.id;
      if (!musicEl.paused) AetherisAudio.fadeOut(musicEl, 0.3);
      const folderQueue = queue.length ? queue.filter(x => x.kind === 'video') : mediaLibrary.filter(x => x.folder === item.folder && x.kind === 'video').sort((a, b) => naturalCompare(a.name, b.name));
      openVideoPlayerWithItem(item, folderQueue.length ? folderQueue : [item]);
    }
    persistState();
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

  // ---- SMART FILE SORT & PREVIEW FORM MODAL (MX PLAYER / OTO MUSIC INSPIRED) ----
  function openSmartSortModal() {
    const sc = appState.sortConfig, cf = appState.cardFields;
    const box = $('modal-box');
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <strong class="display-font" style="font-size:15px;color:var(--accent-1)">Smart File Sort & Preview Form</strong>
        <button class="vx-btn sm sq" id="ss-close">${ico('close', 'sm')}</button>
      </div>
      <div class="setting-row"><span class="setting-label">Sort By</span>
        <select class="recessed-select" id="ss-by">
          <option value="name" ${sc.by==='name'?'selected':''}>Name (Natural Episode Order)</option>
          <option value="mtime" ${sc.by==='mtime'?'selected':''}>Date Modified / Added</option>
          <option value="size" ${sc.by==='size'?'selected':''}>File Size</option>
          <option value="duration" ${sc.by==='duration'?'selected':''}>Duration</option>
          <option value="ext" ${sc.by==='ext'?'selected':''}>Format / Extension</option>
          <option value="unwatched" ${sc.by==='unwatched'?'selected':''}>Unwatched First</option>
          <option value="recent" ${sc.by==='recent'?'selected':''}>Recently Played First</option>
        </select>
      </div>
      <div class="setting-row"><span class="setting-label">Sort Direction</span>
        <div class="chip-row">
          <button class="vx-btn sm ${sc.order==='asc'?'primary':''}" id="ss-asc">↑ Ascending</button>
          <button class="vx-btn sm ${sc.order==='desc'?'primary':''}" id="ss-desc">↓ Descending</button>
        </div>
      </div>
      <div class="setting-row"><span class="setting-label">Smart Filter</span>
        <select class="recessed-select" id="ss-filter">
          <option value="all" ${sc.filter==='all'?'selected':''}>All Files</option>
          <option value="unwatched" ${sc.filter==='unwatched'?'selected':''}>Unwatched (NEW) Only</option>
          <option value="progress" ${sc.filter==='progress'?'selected':''}>In-Progress (Resume) Only</option>
        </select>
      </div>
      <div class="setting-row"><span class="setting-label">Card Preview Engine</span>
        <select class="recessed-select" id="ss-prev">
          <option value="hover" ${appState.gridPreviewMode==='hover'?'selected':''}>Hover Live Preview (Fastest)</option>
          <option value="auto" ${appState.gridPreviewMode==='auto'?'selected':''}>Auto-Play Visible Cards (Max 2)</option>
          <option value="static" ${appState.gridPreviewMode==='static'?'selected':''}>Static Cover Only (Ultra Light)</option>
        </select>
      </div>
      <div style="margin-top:12px">
        <div class="setting-label" style="margin-bottom:8px">Visible Card Fields</div>
        <div class="chip-row" style="gap:10px">
          <label style="font-size:12px"><input type="checkbox" id="cf-cov" ${cf.cover?'checked':''}/> Cover Frame</label>
          <label style="font-size:12px"><input type="checkbox" id="cf-dur" ${cf.duration?'checked':''}/> Duration</label>
          <label style="font-size:12px"><input type="checkbox" id="cf-res" ${cf.resolution?'checked':''}/> Format/Res</label>
          <label style="font-size:12px"><input type="checkbox" id="cf-sz" ${cf.size?'checked':''}/> File Size</label>
          <label style="font-size:12px"><input type="checkbox" id="cf-resm" ${cf.resume?'checked':''}/> Resume Bar</label>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:16px">
        <button class="vx-btn primary sm" id="ss-apply">Apply & Save</button>
      </div>`;
    $('modal-backdrop').classList.add('open');
    $('ss-close').onclick = () => $('modal-backdrop').classList.remove('open');
    $('ss-asc').onclick = () => { sc.order = 'asc'; $('ss-asc').classList.add('primary'); $('ss-desc').classList.remove('primary'); };
    $('ss-desc').onclick = () => { sc.order = 'desc'; $('ss-desc').classList.add('primary'); $('ss-asc').classList.remove('primary'); };
    $('ss-apply').onclick = () => {
      sc.by = $('ss-by').value; sc.filter = $('ss-filter').value;
      appState.gridPreviewMode = $('ss-prev').value;
      cf.cover = $('cf-cov').checked; cf.duration = $('cf-dur').checked;
      cf.resolution = $('cf-res').checked; cf.size = $('cf-sz').checked; cf.resume = $('cf-resm').checked;
      persistState();
      $('modal-backdrop').classList.remove('open');
      renderView();
      toast('Smart Sort & Preview applied');
    };
  }

  // ---- LIBRARY RENDERING (PER-SECTION PERSISTENT GRID/LIST!) ----
  function renderMediaCards(items, inVaultView = false) {
    const sc = appState.sortConfig, cf = appState.cardFields;
    const viewMode = getSectionViewMode(activeView);
    let list = [...items];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(m => m.title.toLowerCase().includes(q) || m.folderName.toLowerCase().includes(q) || m.ext.toLowerCase().includes(q));
    }
    if (sc.filter === 'unwatched') list = list.filter(m => !appState.watchedMap[m.id]);
    else if (sc.filter === 'progress') list = list.filter(m => appState.resumeMap[m.id]?.time > 3);

    const dir = sc.order === 'desc' ? -1 : 1;
    list.sort((a, b) => {
      if (sc.by === 'size') return ((a.size || 0) - (b.size || 0)) * dir;
      if (sc.by === 'mtime') return ((a.mtime || 0) - (b.mtime || 0)) * dir;
      if (sc.by === 'duration') return ((a.duration || 0) - (b.duration || 0)) * dir;
      if (sc.by === 'ext') return a.ext.localeCompare(b.ext) * dir;
      if (sc.by === 'unwatched') return (Number(Boolean(appState.watchedMap[a.id])) - Number(Boolean(appState.watchedMap[b.id]))) * dir;
      if (sc.by === 'recent') {
        const ia = appState.history.indexOf(a.id), ib = appState.history.indexOf(b.id);
        return ((ia === -1 ? 9999 : ia) - (ib === -1 ? 9999 : ib)) * dir;
      }
      return naturalCompare(a.title, b.title) * dir;
    });

    if (!list.length) {
      return `<div class="panel-card hard-3d" style="text-align:center;padding:42px 24px">
        <div style="color:var(--accent-1);margin-bottom:8px">${ico('video', 'lg')}</div>
        <h3 style="margin:0 0 6px">No Matching Media</h3>
        <button class="vx-btn primary sm" onclick="window.__vxOpenPicker()">${ico('openFile', 'sm')} Open Media</button>
      </div>`;
    }

    const cards = list.map(item => {
      const res = appState.resumeMap[item.id];
      const pct = res && res.duration > 0 ? Math.min(100, (res.time / res.duration) * 100) : 0;
      const isNew = !appState.watchedMap[item.id], isFav = appState.favorites.includes(item.id);
      const durText = res?.duration ? fmtTime(res.duration) : (item.duration ? fmtTime(item.duration) : item.ext);
      const coverSrc = cf.cover ? (item.thumbUrl || coverCache.get(item.id) || '') : '';
      const previewSrc = item.kind === 'video' ? (item.previewUrl || item.url || '') : '';
      if (cf.cover && item.kind === 'video' && !coverSrc) enqueueCoverExtraction(item);

      return `<div class="media-card" data-play-id="${esc(item.id)}" ${previewSrc ? `data-preview-url="${esc(previewSrc)}"` : ''}>
        <div class="media-thumb">
          <img class="cover-img ${coverSrc ? '' : 'hidden'}" src="${esc(coverSrc)}" alt="" loading="lazy" />
          <div class="media-thumb-fallback ${coverSrc ? 'hidden' : ''}">${ico(item.kind === 'audio' ? 'music' : 'video', 'lg')}<span class="mono" style="font-size:11px;font-weight:700">${esc(item.ext)}</span></div>
          ${previewSrc ? `<video class="preview-vid" muted playsinline preload="none"></video><span class="live-preview-pill"><span class="live-dot"></span>PREVIEW</span>` : ''}
          <div class="play-orb">${ico('play', 'lg')}</div>
          <div class="thumb-badges">
            ${cf.resolution ? `<span class="badge-chip mono">${esc(item.resolution || item.ext)}</span>` : '<span></span>'}
            ${isNew ? '<span class="badge-chip new-tag">NEW</span>' : ''}
          </div>
          ${cf.duration ? `<span class="thumb-duration mono">${esc(durText)}</span>` : ''}
          ${cf.resume && pct > 1 ? `<div class="resume-track"><div class="resume-fill" style="width:${pct.toFixed(1)}%"></div></div>` : ''}
        </div>
        <div class="media-meta">
          <div class="media-title" title="${esc(item.name)}">${esc(item.title)}</div>
          <div class="media-subrow"><span>${esc(item.artist || item.folderName)}</span>${cf.size ? `<span class="mono">${fmtSize(item.size)}</span>` : ''}</div>
          <div class="card-actions" onclick="event.stopPropagation()">
            <button class="card-mini-btn" data-act="fav" data-id="${esc(item.id)}">${ico(isFav ? 'starFill' : 'star', 'sm')} Fav</button>
            <button class="card-mini-btn" data-act="vault" data-id="${esc(item.id)}">${ico(inVaultView ? 'unlock' : 'lock', 'sm')} ${inVaultView ? 'Restore' : 'Vault'}</button>
            <button class="card-mini-btn" data-act="info" data-id="${esc(item.id)}">${ico('info', 'sm')} Info</button>
          </div>
        </div>
      </div>`;
    }).join('');
    return `<div class="media-grid ${viewMode === 'list' ? 'list-mode' : ''}">${cards}</div>`;
  }

  function renderToolbar(title, subtitle, extraButtons = '') {
    const viewMode = getSectionViewMode(activeView);
    return `<div class="stage-header">
      <div class="stage-title-wrap"><h1>${title}</h1><p>${subtitle}</p></div>
      <div class="toolbar-row">
        <div class="zoom-capsule" title="Zoom Grid & List (or Ctrl+Wheel)">
          <button class="vx-btn sq sm" id="btn-zoom-out" style="width:22px;height:22px;border:none;box-shadow:none">${ico('zoomOut', 'sm')}</button>
          <input type="range" id="lib-zoom-slider" min="60" max="165" step="5" value="${appState.libraryZoom}" />
          <button class="vx-btn sq sm" id="btn-zoom-in" style="width:22px;height:22px;border:none;box-shadow:none">${ico('zoomIn', 'sm')}</button>
          <span class="zoom-pct mono" id="lib-zoom-pct">${appState.libraryZoom}%</span>
        </div>
        <input class="recessed-input" id="lib-search" placeholder="Search (Ctrl+F)..." value="${esc(searchQuery)}" style="width:165px" />
        <button class="vx-btn sm" id="btn-smart-sort" title="Smart Sort & Preview Form">${ico('sort', 'sm')} Smart Sort</button>
        <button class="vx-btn sm" id="btn-toggle-layout" title="Switch Grid/List for THIS section only">${viewMode === 'grid' ? ico('list', 'sm') + ' List' : ico('grid', 'sm') + ' Grid'}</button>
        ${extraButtons}
      </div>
    </div>`;
  }

  // ---- ABOUT OWNER & CREATOR PAGE (VERIFIED GITHUB & PROFILE DETAILS) ----
  function renderAboutOwnerView() {
    mainStage.innerHTML = `
      <div class="stage-header"><div class="stage-title-wrap"><h1>About Owner & Creator</h1><p>The architect & visionary behind Aetheris VX</p></div></div>
      <div class="panel-card hard-3d" style="display:flex;flex-wrap:wrap;gap:22px;align-items:center">
        <div style="width:86px;height:86px;border-radius:22px;background:var(--accent-grad);color:var(--text-inv);display:grid;place-items:center;font-family:'Space Grotesk',sans-serif;font-size:32px;font-weight:800;flex-shrink:0;box-shadow:0 0 28px var(--glow-1)">UA</div>
        <div style="flex:1;min-width:260px">
          <div class="mono" style="font-size:11px;font-weight:700;color:var(--accent-1);letter-spacing:0.14em">CREATOR • POLICY RESEARCHER • PRODUCT ARCHITECT</div>
          <h2 style="margin:4px 0 6px;font-size:24px">Usman Almuarif Mashood <span class="mono" style="font-size:13px;color:var(--text-dim)">(@Almuarif17)</span></h2>
          <p style="margin:0;font-size:13px;color:var(--text-dim);line-height:1.6">
            Currently serving at the <strong>Centre for Social Justice (CSJ)</strong> — specializing in <strong>Policy Research, Independent Monitoring &amp; Evaluation (M&amp;E) Reviews, Public Finance &amp; Budget Tracking, and Sectoral Expenditure Analysis</strong>.
            Holds a <strong>B.Sc. in Public Administration</strong> from <strong>Ahmadu Bello University, Zaria</strong> (Second Class Upper, CGPA 4.06 / 5.0).
            Passionate about high-craft utility software, reproducible data pipelines, and intuitive human-centered UX — including originating the Smart File Sort &amp; Preview workflow adopted into Aetheris VX.
          </p>
        </div>
      </div>
      <div class="panel-grid-2">
        <div class="panel-card hard-3d">
          <h3 style="margin:0 0 10px;font-size:15px;color:var(--accent-1)">Featured Open Research & Software</h3>
          <div class="setting-row">
            <div><div class="setting-label">Aetheris VX (Windows 11 x64)</div><div class="setting-desc">Flagship 3D hard-surface Video &amp; Sonic Music Engine with MX gestures, embedded multi-subtitles &amp; delta auto-updates</div></div>
            <span class="badge-chip mono">v2.2.0</span>
          </div>
          <div class="setting-row">
            <div><div class="setting-label">Social Protection M&amp;E, Nigeria</div><div class="setting-desc">Independent M&amp;E reviews &amp; reproducible Python/R analysis of NASSP-HUP, AGILE, NHGSFP, N-Power &amp; CCT programmes</div></div>
            <span class="badge-chip mono">GitHub</span>
          </div>
          <div class="setting-row">
            <div><div class="setting-label">Computable Geomancy Library</div><div class="setting-desc">Verified rules engine &amp; 1,098 provenanced passages open dataset</div></div>
            <span class="badge-chip mono">Python</span>
          </div>
        </div>
        <div class="panel-card hard-3d">
          <h3 style="margin:0 0 10px;font-size:15px;color:var(--accent-1)">Connect & Verify</h3>
          <div class="setting-row"><span class="setting-label">GitHub</span><span class="mono" style="font-size:12px;color:var(--accent-1)">github.com/Almuarif17</span></div>
          <div class="setting-row"><span class="setting-label">LinkedIn</span><span class="mono" style="font-size:12px;color:var(--accent-1)">linkedin.com/in/almuarifusman</span></div>
          <div class="setting-row"><span class="setting-label">Email</span><span class="mono" style="font-size:12px;color:var(--accent-1)">usmanmashoodalmuarif@gmail.com</span></div>
          <div class="setting-row"><span class="setting-label">Organization</span><span style="font-size:12.5px;color:var(--text-dim)">Centre for Social Justice (CSJ) • Research, M&amp;E &amp; Budget Tracking</span></div>
        </div>
      </div>`;
  }

  function renderView() {
    document.querySelectorAll('#sidebar .nav-item[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === activeView));
    if (!playerOpen && !musicStageOpen) {
      const viewNames = { folders: 'Folders', videos: 'All Videos', audio: 'Music & Sonic', playlists: 'Favorites', stream: 'Network Stream', vault: 'Privacy Vault', transfer: 'Wi-Fi Transfer', settings: 'Settings', about: 'About Owner' };
      syncNativeTitleBar(activeFolderFilter ? activeFolderFilter.split(/[\\/]/).pop() : (viewNames[activeView] || 'Media Library'));
    }
    if (activeView === 'about') { renderAboutOwnerView(); return; }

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

      if (activeFolderFilter && folderMap.has(activeFolderFilter)) {
        const f = folderMap.get(activeFolderFilter);
        const sortedItems = [...f.items].sort((a, b) => naturalCompare(a.name, b.name));
        mainStage.innerHTML =
          renderToolbar(esc(f.name), `${sortedItems.length} file(s) • Floating Play resumes ONLY this folder • Backspace to go back`,
            `<button class="vx-btn sm" id="btn-back-folders">${ico('back', 'sm')} All Folders</button>
             <button class="vx-btn primary sm" id="btn-play-folder-all">${ico('play', 'sm')} Play All</button>`) +
          renderMediaCards(sortedItems);
        $('btn-back-folders').onclick = () => { activeFolderFilter = null; renderView(); };
        $('btn-play-folder-all').onclick = () => sortedItems[0] && launchMediaItem(sortedItems[0], sortedItems);
        bindCommonLibraryEvents(sortedItems);
        return;
      }

      activeFolderFilter = null;
      const folderCards = [...folderMap.values()].map(f => `
        <div class="folder-card hard-3d" data-open-folder="${esc(f.path)}">
          <div class="folder-3d-icon">${ico('folder', 'lg')}</div>
          <div style="min-width:0;flex:1">
            <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.name)}</div>
            <div class="mono" style="font-size:11px;color:var(--text-dim);margin-top:3px">${f.items.length} file${f.items.length === 1 ? '' : 's'}</div>
          </div>
          <button class="vx-btn sm sq primary" data-play-folder="${esc(f.path)}" title="Play All in Folder" onclick="event.stopPropagation()">${ico('play', 'sm')}</button>
        </div>`).join('');

      mainStage.innerHTML =
        renderToolbar('Media Folders', 'Ultra-fast engine • Independent section views • Hover bottom-right orb for Quick Resume', addBtn) +
        (folderCards ? `<div class="folder-grid">${folderCards}</div>` : '') +
        renderMediaCards(pub);

      mainStage.querySelectorAll('[data-open-folder]').forEach(el => el.onclick = () => navigateTo('folders', el.dataset.openFolder, true));
      mainStage.querySelectorAll('[data-play-folder]').forEach(btn => btn.onclick = () => {
        const f = folderMap.get(btn.dataset.playFolder);
        if (f?.items.length) { const s = [...f.items].sort((a, b) => naturalCompare(a.name, b.name)); launchMediaItem(s[0], s); }
      });
      bindCommonLibraryEvents(pub);
      return;
    }

    if (activeView === 'videos') {
      const vids = getVisibleMedia(false).filter(m => m.kind === 'video');
      mainStage.innerHTML = renderToolbar('All Videos', `${vids.length} video(s) • Section view persists across restarts`) + renderMediaCards(vids);
      bindCommonLibraryEvents(vids); return;
    }
    if (activeView === 'audio') {
      const aud = getVisibleMedia(false).filter(m => m.kind === 'audio');
      const btn = aud.length ? `<button class="vx-btn primary sm" id="btn-play-all-music">${ico('music', 'sm')} Launch Sonic Core</button>` : '';
      mainStage.innerHTML = renderToolbar('Music & Sonic Core', `${aud.length} track(s) • Persistent background playback & Smooth Fade`, btn) + renderMediaCards(aud);
      $('btn-play-all-music')?.addEventListener('click', () => openMusicWithItem(aud[0], aud));
      bindCommonLibraryEvents(aud); return;
    }
    if (activeView === 'playlists') {
      const favs = getVisibleMedia(false).filter(m => appState.favorites.includes(m.id));
      const hist = appState.history.map(id => mediaLibrary.find(m => m.id === id)).filter(Boolean);
      mainStage.innerHTML = renderToolbar('Favorites & History', 'Your saved favorites and recently played queue') +
        `<h3 style="margin:4px 0 12px;font-size:14px;color:var(--accent-1)">Favorites (${favs.length})</h3>` + renderMediaCards(favs) +
        `<h3 style="margin:22px 0 12px;font-size:14px;color:var(--accent-1)">Recently Played (${hist.length})</h3>` + renderMediaCards(hist);
      bindCommonLibraryEvents([...favs, ...hist]); return;
    }
    if (activeView === 'stream') {
      const histHtml = appState.streamHistory.map((s, i) => `<div class="setting-row"><div style="min-width:0"><div class="setting-label">${esc(s.title)}</div><div class="setting-desc mono" style="word-break:break-all">${esc(s.url)}</div></div><div style="display:flex;gap:6px"><button class="vx-btn primary sm" data-play-stream="${i}">${ico('play', 'sm')} Play</button><button class="vx-btn danger sm sq" data-del-stream="${i}">${ico('close', 'sm')}</button></div></div>`).join('');
      mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Network Stream</h1><p>Direct HTTP/HTTPS stream URL playback</p></div></div>
        <div class="panel-card hard-3d"><div style="display:flex;gap:10px;flex-wrap:wrap"><input class="recessed-input" id="stream-url-input" placeholder="https://example.com/video.mp4" style="flex:1;min-width:250px"/><input class="recessed-input" id="stream-title-input" placeholder="Title" style="width:180px"/><button class="vx-btn primary" id="btn-play-stream-url">${ico('play', 'sm')} Stream</button></div></div>
        <div class="panel-card hard-3d"><h3 style="margin:0 0 8px;font-size:14px;color:var(--accent-1)">Saved Streams</h3>${histHtml || '<p style="color:var(--text-dim)">None.</p>'}</div>`;
      $('btn-play-stream-url').onclick = () => {
        const url = $('stream-url-input').value.trim(); if (!url) return toast('Enter URL');
        const title = $('stream-title-input').value.trim() || url.split('/').pop().split('?')[0] || 'Network Stream';
        appState.streamHistory.unshift({ title, url }); appState.streamHistory = appState.streamHistory.slice(0, 15); persistState();
        openVideoPlayerWithItem({ id: 'stream-' + Date.now(), name: title, title, url, folder: 'Network Stream', folderName: 'Network Stream', ext: 'STREAM', kind: 'video', size: 0 }, []);
      };
      mainStage.querySelectorAll('[data-play-stream]').forEach(b => b.onclick = () => { const s = appState.streamHistory[Number(b.dataset.playStream)]; if (s) openVideoPlayerWithItem({ id: 'stream-' + b.dataset.playStream, name: s.title, title: s.title, url: s.url, folder: 'Network Stream', folderName: 'Network Stream', ext: 'STREAM', kind: 'video', size: 0 }, []); });
      mainStage.querySelectorAll('[data-del-stream]').forEach(b => b.onclick = () => { appState.streamHistory.splice(Number(b.dataset.delStream), 1); persistState(); renderView(); });
      return;
    }
    if (activeView === 'vault') return renderVaultView();
    if (activeView === 'transfer') return renderLanTransferView();
    if (activeView === 'settings') return renderSettingsView();
  }

  function renderVaultView() {
    if (!vaultUnlocked) {
      const hasPin = Boolean(appState.vaultPin);
      mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Privacy Vault</h1><p>PIN-protected hidden media vault</p></div></div>
        <div class="panel-card hard-3d" style="max-width:400px;margin:24px auto;text-align:center"><div style="color:var(--accent-1);margin-bottom:8px">${ico('shield', 'lg')}</div>
        <h2 style="margin:0 0 6px;font-size:18px">${hasPin ? 'Enter 4-Digit PIN' : 'Create 4-Digit PIN'}</h2>
        <div class="pin-dots" id="pin-dots"><div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div><div class="pin-dot"></div></div>
        <div class="pin-pad" id="pin-pad">${[1,2,3,4,5,6,7,8,9,'C',0,'⌫'].map(k => `<button class="vx-btn mono" data-pin-key="${k}" style="height:48px;font-size:16px">${k}</button>`).join('')}</div></div>`;
      let entered = '';
      const upd = () => $('pin-dots').querySelectorAll('.pin-dot').forEach((d, i) => d.classList.toggle('filled', i < entered.length));
      $('pin-pad').querySelectorAll('[data-pin-key]').forEach(btn => btn.onclick = () => {
        const k = btn.dataset.pinKey; if (k === 'C') entered = ''; else if (k === '⌫') entered = entered.slice(0, -1); else if (entered.length < 4) entered += k; upd();
        if (entered.length === 4) {
          if (!appState.vaultPin) { appState.vaultPin = entered; persistState(); vaultUnlocked = true; renderView(); }
          else if (entered === appState.vaultPin) { vaultUnlocked = true; renderView(); }
          else { toast('Incorrect PIN'); entered = ''; upd(); }
        }
      });
    } else {
      const hidden = getVisibleMedia(true);
      mainStage.innerHTML = renderToolbar('Privacy Vault (Unlocked)', `${hidden.length} hidden item(s)`, `<button class="vx-btn danger sm" id="btn-lock-vault">${ico('lock', 'sm')} Lock</button><button class="vx-btn sm" id="btn-reset-pin">Reset PIN</button>`) + renderMediaCards(hidden, true);
      $('btn-lock-vault').onclick = () => { vaultUnlocked = false; renderView(); };
      $('btn-reset-pin').onclick = () => { appState.vaultPin = ''; vaultUnlocked = false; persistState(); renderView(); };
      bindCommonLibraryEvents(hidden);
    }
  }

  async function renderLanTransferView() {
    let status = { active: false, url: 'http://192.168.1.42:54890', folder: 'Downloads/Aetheris_Transfers', uploaded: [] };
    if (isDesktop) status = await desktop.getLanStatus();
    const qrHtml = status.active || !isDesktop ? AetherisQR.toSvg(status.url, 184) : '<div style="width:184px;height:184px;display:grid;place-items:center;border-radius:12px;background:var(--surface-well);border:1px dashed var(--border-hard);color:var(--text-dim);font-size:12px">Start server for QR</div>';
    mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Wi-Fi LAN File Transfer</h1><p>Zero-cable phone-to-PC transfer</p></div></div>
      <div class="panel-grid-2"><div class="panel-card hard-3d" style="display:flex;flex-direction:column;align-items:center;gap:14px">
        <div style="padding:12px;border-radius:16px;background:var(--surface-well);border:1px solid var(--border-strong)">${qrHtml}</div>
        <div class="mono" style="font-size:13px;color:var(--accent-1)">${status.active ? esc(status.url) : (isDesktop ? 'Offline' : 'Desktop Feature')}</div>
        ${isDesktop ? (status.active ? `<button class="vx-btn danger" id="btn-lan-stop">Stop</button>` : `<button class="vx-btn primary" id="btn-lan-start">Start Server</button>`) : ''}
      </div><div class="panel-card hard-3d"><h3 style="margin:0 0 8px;color:var(--accent-1)">Destination</h3><p class="mono" style="font-size:11.5px;color:var(--text-dim)">${esc(status.folder)}</p></div></div>`;
    $('btn-lan-start')?.addEventListener('click', async () => { await desktop.startLanShare(); renderLanTransferView(); });
    $('btn-lan-stop')?.addEventListener('click', async () => { await desktop.stopLanShare(); renderLanTransferView(); });
  }

  // ---- HUD & CLOCK CONTROLS HELPER (REUSED IN BOTH SETTINGS AND PLAYER STUDIO DRAWER!) ----
  function buildHudAndClockControlsHtml(prefix = 's') {
    const hc = appState.hudConfig, st = appState.statusOverlay;
    const itemLabels = {
      decoder: 'Decoder Pill (HW+)', speed: 'Speed Pill', bgAudio: 'Background Audio', pip: 'Floating PiP',
      kidsLock: 'Kids Lock', abLoop: 'A-B Repeat Loop', screenshot: 'Screenshot', subNav: 'Prev/Next Sub',
      aspect: 'Aspect Ratio', zoom: 'Zoom Badge', rotate: 'Rotate 90°'
    };
    const itemBoxes = Object.entries(itemLabels).map(([k, lbl]) =>
      `<label style="font-size:11.5px;display:inline-flex;align-items:center;gap:5px"><input type="checkbox" data-hud-chk="${k}" ${hc.items[k] !== false ? 'checked' : ''}/> ${lbl}</label>`
    ).join('');

    return `
      <div class="setting-row"><div><div class="setting-label">HUD Bar Thickness</div></div>
        <select class="recessed-select" id="${prefix}-hud-thick">
          <option value="compact" ${hc.thickness==='compact'?'selected':''}>Compact (Slim)</option>
          <option value="standard" ${hc.thickness==='standard'?'selected':''}>Standard</option>
          <option value="large" ${hc.thickness==='large'?'selected':''}>Large</option>
        </select>
      </div>
      <div class="setting-row"><div><div class="setting-label">HUD Transparency / Opacity</div></div>
        <div style="display:flex;align-items:center;gap:8px"><input class="vx-slider" type="range" id="${prefix}-hud-op" min="25" max="100" value="${hc.opacity}" /><span class="mono" id="${prefix}-hud-op-v" style="min-width:38px;color:var(--accent-1)">${hc.opacity}%</span></div>
      </div>
      <div style="padding:10px 0;border-bottom:1px solid var(--border-subtle)">
        <div class="setting-label" style="margin-bottom:8px">Show / Hide On-Screen Player Buttons</div>
        <div class="chip-row" style="gap:10px">${itemBoxes}</div>
      </div>
      <div style="padding-top:10px">
        <div class="setting-label" style="color:var(--accent-1);margin-bottom:8px">Permanent Clock &amp; Battery Indicator</div>
        <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:8px">
          <label style="font-size:12px"><input type="checkbox" id="${prefix}-st-clk" ${st.showClock?'checked':''}/> Show Clock</label>
          <label style="font-size:12px"><input type="checkbox" id="${prefix}-st-bat" ${st.showBattery?'checked':''}/> Show Battery &amp; ⚡</label>
          <label style="font-size:12px"><input type="checkbox" id="${prefix}-st-24" ${st.format24h?'checked':''}/> 24-Hour</label>
        </div>
        <div class="setting-row" style="padding:6px 0"><span style="font-size:12px;font-weight:700">Position</span>
          <select class="recessed-select" id="${prefix}-st-pos" style="padding:5px 8px;font-size:11.5px">
            <option value="top-right" ${st.position==='top-right'?'selected':''}>Top Right</option>
            <option value="top-left" ${st.position==='top-left'?'selected':''}>Top Left</option>
            <option value="bottom-right" ${st.position==='bottom-right'?'selected':''}>Bottom Right</option>
            <option value="bottom-left" ${st.position==='bottom-left'?'selected':''}>Bottom Left</option>
          </select>
        </div>
        <div class="setting-row" style="padding:6px 0"><span style="font-size:12px;font-weight:700">Font Size</span>
          <div style="display:flex;align-items:center;gap:6px"><input class="vx-slider" type="range" id="${prefix}-st-fs" min="10" max="22" value="${st.fontSize}" /><span class="mono" id="${prefix}-st-fs-v">${st.fontSize}px</span></div>
        </div>
        <div class="setting-row" style="padding:6px 0"><span style="font-size:12px;font-weight:700">Opacity &amp; Offset</span>
          <div style="display:flex;align-items:center;gap:6px"><input class="vx-slider" type="range" id="${prefix}-st-op" min="15" max="100" value="${st.opacity}" style="width:82px" /><span class="mono" id="${prefix}-st-op-v">${st.opacity}%</span><input class="vx-slider" type="range" id="${prefix}-st-off" min="6" max="48" value="${st.offsetPx}" style="width:74px" /></div>
        </div>
      </div>`;
  }

  function bindHudAndClockControls(root, prefix = 's') {
    const hc = appState.hudConfig, st = appState.statusOverlay;
    root.querySelector(`#${prefix}-hud-thick`)?.addEventListener('change', (e) => { hc.thickness = e.target.value; applyHudConfig(); persistState(); });
    root.querySelector(`#${prefix}-hud-op`)?.addEventListener('input', (e) => { hc.opacity = Number(e.target.value); root.querySelector(`#${prefix}-hud-op-v`).textContent = `${hc.opacity}%`; applyHudConfig(); persistState(); });
    root.querySelectorAll('[data-hud-chk]').forEach(chk => chk.addEventListener('change', () => { hc.items[chk.dataset.hudChk] = chk.checked; applyHudConfig(); persistState(); }));
    root.querySelector(`#${prefix}-st-clk`)?.addEventListener('change', (e) => { st.showClock = e.target.checked; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-bat`)?.addEventListener('change', (e) => { st.showBattery = e.target.checked; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-24`)?.addEventListener('change', (e) => { st.format24h = e.target.checked; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-pos`)?.addEventListener('change', (e) => { st.position = e.target.value; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-fs`)?.addEventListener('input', (e) => { st.fontSize = Number(e.target.value); root.querySelector(`#${prefix}-st-fs-v`).textContent = `${st.fontSize}px`; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-op`)?.addEventListener('input', (e) => { st.opacity = Number(e.target.value); root.querySelector(`#${prefix}-st-op-v`).textContent = `${st.opacity}%`; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-off`)?.addEventListener('input', (e) => { st.offsetPx = Number(e.target.value); applyStatusOverlayStyle(); persistState(); });
  }

  // ---- TABBED SETTINGS STUDIO ----
  function renderSettingsView() {
    recordingAction = null;
    const tabs = [
      { id: 'appearance', label: 'Themes & View', icon: 'grid' },
      { id: 'hud',        label: 'HUD, Clock & Battery', icon: 'clock' },
      { id: 'keys',       label: 'Keyboard & Ctrl Combos', icon: 'keyboard' },
      { id: 'gestures',   label: 'Seeking & Gestures', icon: 'sliders' },
      { id: 'decoder',    label: 'Decoder & Codec', icon: 'video' },
      { id: 'updates',    label: 'Delta Updates', icon: 'update' }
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
          <div class="setting-row"><div><div class="setting-label">Card Preview Engine</div><div class="setting-desc">Hover Preview gives maximum zero-lag speed</div></div>
            <select class="recessed-select" id="set-preview-mode"><option value="hover" ${appState.gridPreviewMode==='hover'?'selected':''}>Hover Live Preview (Fastest)</option><option value="auto" ${appState.gridPreviewMode==='auto'?'selected':''}>Auto-Play Visible Cards (Max 2)</option><option value="static" ${appState.gridPreviewMode==='static'?'selected':''}>Static Cover Only</option></select>
          </div>
        </div>`;
    } else if (activeSettingsTab === 'hud') {
      bodyHtml = `<div class="panel-card hard-3d"><h3 style="margin:0 0 8px;font-size:15px;color:var(--accent-1)">Player HUD Buttons, Transparency, Clock &amp; Battery</h3>${buildHudAndClockControlsHtml('s')}</div>`;
    } else if (activeSettingsTab === 'keys') {
      const rows = Object.entries(DEFAULT_KEYBINDINGS).map(([act, meta]) => `
        <div class="setting-row"><div><div class="setting-label">${esc(meta.label)}</div><div class="setting-desc">${esc(meta.cat)} • Supports Ctrl/Shift/Alt combos &amp; auto-swaps conflicts</div></div>
        <button class="keycap-btn" data-bind-action="${act}">${esc(formatKeyCombo(appState.keybindings[act] || meta.key))}</button></div>`).join('');
      bodyHtml = `<div class="panel-card hard-3d"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0;font-size:15px;color:var(--accent-1)">Editable Keyboard Shortcuts &amp; Command Keys</h3><button class="vx-btn danger sm" id="btn-reset-keys">Reset Defaults</button></div>${rows}</div>`;
    } else if (activeSettingsTab === 'gestures') {
      bodyHtml = `<div class="panel-card hard-3d">
        <h3 style="margin:0 0 8px;font-size:15px;color:var(--accent-1)">Seeking Precision &amp; Mobile-Style Gestures</h3>
        <div class="setting-row"><div><div class="setting-label">Normal Navigation Seek (← / → &amp; Double-Tap Side)</div><div class="setting-desc">Seconds jumped on standard arrow keys or side double-tap</div></div>
          <select class="recessed-select" id="set-norm-seek"><option value="3" ${appState.gestures.normalSeekSec==3?'selected':''}>±3 seconds</option><option value="5" ${appState.gestures.normalSeekSec==5?'selected':''}>±5 seconds</option><option value="10" ${appState.gestures.normalSeekSec==10?'selected':''}>±10 seconds (Standard)</option><option value="15" ${appState.gestures.normalSeekSec==15?'selected':''}>±15 seconds</option><option value="30" ${appState.gestures.normalSeekSec==30?'selected':''}>±30 seconds</option></select>
        </div>
        <div class="setting-row"><div><div class="setting-label">Fine Seek with Shift (Shift + ← / →)</div><div class="setting-desc">Smaller precision jump when holding Shift</div></div>
          <select class="recessed-select" id="set-fine-seek"><option value="1" ${appState.gestures.fineSeekSec==1?'selected':''}>±1 second</option><option value="2" ${appState.gestures.fineSeekSec==2?'selected':''}>±2 seconds (Default)</option><option value="3" ${appState.gestures.fineSeekSec==3?'selected':''}>±3 seconds</option><option value="5" ${appState.gestures.fineSeekSec==5?'selected':''}>±5 seconds</option></select>
        </div>
        <div class="setting-row"><div><div class="setting-label">Overlay Auto-Hide Timer</div></div>
          <select class="recessed-select" id="set-hud-sec"><option value="3" ${appState.gestures.hudAutoHideSec==3?'selected':''}>3s</option><option value="5" ${appState.gestures.hudAutoHideSec==5?'selected':''}>5s</option><option value="10" ${appState.gestures.hudAutoHideSec==10?'selected':''}>10s</option><option value="30" ${appState.gestures.hudAutoHideSec==30?'selected':''}>30s</option></select>
        </div>
        <div class="setting-row"><div><div class="setting-label">Double-Tap Center Action</div><div class="setting-desc">Toggles Fullscreen mode smoothly</div></div><span class="badge-chip mono">FULLSCREEN</span></div>
        <div class="setting-row"><div><div class="setting-label">Music Fade-In / Fade-Out</div></div>
          <select class="recessed-select" id="set-music-fade"><option value="0" ${!appState.musicFade?'selected':''}>Off</option><option value="0.6" ${appState.musicFade&&appState.musicFadeSec==0.6?'selected':''}>0.6s</option><option value="1" ${appState.musicFade&&appState.musicFadeSec==1?'selected':''}>1.0s</option><option value="2" ${appState.musicFade&&appState.musicFadeSec==2?'selected':''}>2.0s</option></select>
        </div>
        <div class="setting-row"><div><div class="setting-label">Kids Lock Mode</div></div>
          <select class="recessed-select" id="set-kids-mode"><option value="corners" ${appState.kidsLockMode==='corners'?'selected':''}>Kids Sparks + 4-Corner Unlock</option><option value="sparks" ${appState.kidsLockMode==='sparks'?'selected':''}>Kids Sparks + Button</option><option value="standard" ${appState.kidsLockMode==='standard'?'selected':''}>Standard Lock</option></select>
        </div>
      </div>`;
    } else if (activeSettingsTab === 'decoder') {
      bodyHtml = `<div class="panel-card hard-3d">
        <div class="setting-row"><div><div class="setting-label">Default Decoding Engine</div></div>
          <select class="recessed-select" id="set-decoder"><option value="HW" ${appState.decoder==='HW'?'selected':''}>HW</option><option value="HW+" ${appState.decoder==='HW+'?'selected':''}>HW+</option><option value="SW" ${appState.decoder==='SW'?'selected':''}>SW</option></select>
        </div>
        <div class="setting-row"><div><div class="setting-label">Custom Codec (ffmpeg.exe)</div><div class="setting-desc">${codecStatus.available ? 'Active: ' + esc(codecStatus.path) : 'Optional: Link ffmpeg.exe for MKV/ASS embedded subs & AC3/EAC3/DTS'}</div></div>
          ${isDesktop ? `<button class="vx-btn sm" id="btn-pick-codec">Select ffmpeg.exe</button>` : `<span class="badge-chip">Windows App</span>`}
        </div>
      </div>`;
    } else if (activeSettingsTab === 'updates') {
      bodyHtml = `<div class="panel-card hard-3d">
        <h3 style="margin:0 0 6px;font-size:15px;color:var(--accent-1)">Incremental Delta Auto-Updater</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
          <input class="recessed-input mono" id="set-feed-url" value="${esc(appState.updateFeedUrl)}" style="flex:1;min-width:280px" />
          <button class="vx-btn sm" id="btn-save-feed">Save</button>
          <button class="vx-btn primary sm" id="btn-check-update">${ico('update', 'sm')} Check for Delta Update</button>
        </div>
        <div class="setting-row"><div><div class="setting-label">Updater Status</div><div class="setting-desc mono" style="color:var(--accent-1)">${esc(updateState.message)}</div></div>
          <div style="display:flex;gap:8px">
            ${updateState.state==='available' ? `<button class="vx-btn primary sm" id="btn-dl-update">Download Delta Patch</button>` : ''}
            ${updateState.state==='downloaded' ? `<button class="vx-btn primary sm" id="btn-install-update">Restart &amp; Install</button>` : ''}
          </div>
        </div>
      </div>`;
    }

    mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Settings &amp; Control Studio</h1><p>Customize HUD, Clock/Battery, Ctrl/Shift hotkeys, seeking &amp; delta updates</p></div></div>` + tabBar + bodyHtml;
    mainStage.querySelectorAll('[data-stab]').forEach(b => b.onclick = () => { activeSettingsTab = b.dataset.stab; renderSettingsView(); });
    mainStage.querySelectorAll('[data-pick-theme]').forEach(c => c.onclick = () => applyTheme(c.dataset.pickTheme, true));
    $('set-preview-mode')?.addEventListener('change', (e) => { appState.gridPreviewMode = e.target.value; persistState(); });
    if (activeSettingsTab === 'hud') bindHudAndClockControls(mainStage, 's');
    mainStage.querySelectorAll('[data-bind-action]').forEach(btn => btn.onclick = () => {
      mainStage.querySelectorAll('.keycap-btn.recording').forEach(b => b.classList.remove('recording'));
      recordingAction = btn.dataset.bindAction; btn.classList.add('recording'); btn.textContent = 'PRESS COMBO...';
    });
    $('btn-reset-keys')?.addEventListener('click', () => { appState.keybindings = Object.fromEntries(Object.entries(DEFAULT_KEYBINDINGS).map(([k, v]) => [k, v.key])); persistState(); toast('Defaults restored'); renderSettingsView(); });
    $('set-norm-seek')?.addEventListener('change', (e) => { appState.gestures.normalSeekSec = Number(e.target.value); persistState(); });
    $('set-fine-seek')?.addEventListener('change', (e) => { appState.gestures.fineSeekSec = Number(e.target.value); persistState(); });
    $('set-hud-sec')?.addEventListener('change', (e) => { appState.gestures.hudAutoHideSec = Number(e.target.value); persistState(); });
    $('set-music-fade')?.addEventListener('change', (e) => { const v = Number(e.target.value); appState.musicFade = v > 0; if (v > 0) appState.musicFadeSec = v; persistState(); });
    $('set-kids-mode')?.addEventListener('change', (e) => { appState.kidsLockMode = e.target.value; persistState(); });
    $('set-decoder')?.addEventListener('change', (e) => { appState.decoder = e.target.value; $('btn-decoder-cycle').textContent = appState.decoder; persistState(); });
    $('btn-pick-codec')?.addEventListener('click', async () => { const p = await desktop.pickCustomCodec(); if (p) { appState.customCodecPath = p; codecStatus = await desktop.probeCodecStatus(p); persistState(); renderSettingsView(); } });
    $('btn-save-feed')?.addEventListener('click', () => { appState.updateFeedUrl = $('set-feed-url').value.trim(); persistState(); toast('Saved'); });
    $('btn-check-update')?.addEventListener('click', async () => {
      appState.updateFeedUrl = $('set-feed-url').value.trim(); persistState();
      if (!isDesktop) return toast('Delta updater runs in Windows 11 app');
      const r = await desktop.checkForUpdates(appState.updateFeedUrl);
      if (r && !r.ok && r.message) { updateState = { state: 'error', message: r.message }; toast(r.message); renderSettingsView(); }
    });
    $('btn-dl-update')?.addEventListener('click', () => isDesktop && desktop.downloadUpdate());
    $('btn-install-update')?.addEventListener('click', () => isDesktop && desktop.installUpdateNow());
  }

  function bindCommonLibraryEvents(currentList) {
    $('lib-search')?.addEventListener('input', (e) => { searchQuery = e.target.value; renderView(); $('lib-search')?.focus(); });
    $('btn-smart-sort')?.addEventListener('click', openSmartSortModal);
    $('btn-toggle-layout')?.addEventListener('click', () => {
      const next = getSectionViewMode(activeView) === 'grid' ? 'list' : 'grid';
      setSectionViewMode(next, activeView);
      renderView();
    });
    $('lib-zoom-slider')?.addEventListener('input', (e) => applyLibraryZoom(e.target.value));
    $('btn-zoom-in')?.addEventListener('click', () => applyLibraryZoom(appState.libraryZoom + 15));
    $('btn-zoom-out')?.addEventListener('click', () => applyLibraryZoom(appState.libraryZoom - 15));
    $('btn-add-folder')?.addEventListener('click', async () => { const p = await desktop.pickFolder(); if (p?.length) addAndScanFolders(p); });
    $('btn-web-add')?.addEventListener('click', triggerFilePicker);

    mainStage.querySelectorAll('.media-card[data-play-id]').forEach(card => card.onclick = () => {
      const item = mediaLibrary.find(m => m.id === card.dataset.playId);
      if (item) launchMediaItem(item, currentList);
    });
    mainStage.querySelectorAll('.card-mini-btn[data-act]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.id, act = btn.dataset.act, item = mediaLibrary.find(m => m.id === id);
      if (!item) return;
      if (act === 'fav') { appState.favorites = appState.favorites.includes(id) ? appState.favorites.filter(x => x !== id) : [...appState.favorites, id]; persistState(); renderView(); }
      else if (act === 'vault') { appState.vaultIds = appState.vaultIds.includes(id) ? appState.vaultIds.filter(x => x !== id) : [...appState.vaultIds, id]; persistState(); updateSidebarCounts(); renderView(); }
      else if (act === 'info') showFileInfoModal(item);
    });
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
      <div class="setting-row"><span class="setting-label">Size</span><span class="mono">${fmtSize(item.size)}</span></div>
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

  // ---- SMART CONTEXT-AWARE FLOATING QUICK-PLAY FAB (FOLDER-AWARE!) ----
  function fabPlayContext(preferredKind = null) {
    const pub = getVisibleMedia(false);
    // If inside a specific folder, ONLY play/resume items within THIS folder!
    if (activeView === 'folders' && activeFolderFilter) {
      const folderItems = pub.filter(m => m.folder === activeFolderFilter && (!preferredKind || m.kind === preferredKind)).sort((a, b) => naturalCompare(a.name, b.name));
      if (!folderItems.length) return toast(`No ${preferredKind || 'media'} in this folder`);
      const lastId = appState.lastPlayedByFolder[activeFolderFilter];
      const match = folderItems.find(m => m.id === lastId) || folderItems[0];
      launchMediaItem(match, folderItems);
      return;
    }
    if (preferredKind === 'audio') {
      const aud = pub.filter(m => m.kind === 'audio');
      const target = aud.find(m => m.id === appState.lastPlayedMusic) || aud[0];
      if (target) launchMediaItem(target, aud); else toast('No music tracks found');
    } else {
      const vids = pub.filter(m => m.kind === 'video');
      const target = vids.find(m => m.id === appState.lastPlayedVideo) || vids[0];
      if (target) launchMediaItem(target, vids.filter(x => x.folder === target.folder)); else toast('No videos found');
    }
  }
  $('fab-resume-video').onclick = () => fabPlayContext('video');
  $('fab-resume-music').onclick = () => fabPlayContext('audio');
  $('fab-main-btn').onclick = () => fabPlayContext(activeView === 'audio' ? 'audio' : 'video');

  // ==========================================================================
  // PERSISTENT 3D SONIC MUSIC ENGINE
  // ==========================================================================
  async function openMusicWithItem(item, queue = []) {
    if (playerOpen) closeVideoPlayer(false);
    pauseAllGridPreviews();
    stopAmbientCanvas();
    currentMusicItem = item;
    musicQueue = queue.length ? queue : [item];
    musicIndex = Math.max(0, musicQueue.findIndex(q => q.id === item.id));
    appState.watchedMap[item.id] = true;
    appState.history = [item.id, ...appState.history.filter(x => x !== item.id)].slice(0, 30);
    persistState();

    let srcUrl = item.url || item.previewUrl || '';
    if (isDesktop && item.path) srcUrl = await desktop.getStreamUrl(item.path, 'HW');
    const startTrack = () => {
      musicEl.src = srcUrl; AetherisAudio.init(musicEl); AetherisAudio.setVolumePercent(pState.volume, musicEl);
      if (appState.musicFade) AetherisAudio.fadeIn(musicEl, appState.musicFadeSec || 1.0); else musicEl.play().catch(() => {});
      updateMusicUi(); updateSystemMediaSession(item, 'audio');
    };
    if (!musicEl.paused && appState.musicFade) AetherisAudio.fadeOut(musicEl, 0.35, startTrack); else startTrack();
    musicStageOpen = true; document.body.classList.add('stage-active'); musicStage.classList.add('open');
    $('bg-audio-bar').classList.remove('visible');
    renderMusicQueue();
    AetherisAudio.startRadialVisualizer($('music-radial-canvas'), getThemeAccentPair, () => !musicEl.paused);
  }
  function closeMusicStage() {
    musicStageOpen = false; musicStage.classList.remove('open');
    if (!playerOpen) { document.body.classList.remove('stage-active'); startAmbientCanvas(); }
    AetherisAudio.stopVisualizer();
    if (currentMusicItem && !musicEl.paused) { $('bg-audio-title').textContent = currentMusicItem.title; $('bg-audio-bar').classList.add('visible'); }
    renderView();
  }
  function toggleMusicPlay(force = null) {
    if (!musicEl.src) return;
    const play = force !== null ? force : musicEl.paused;
    if (play) { if (!videoEl.paused) videoEl.pause(); if (appState.musicFade) AetherisAudio.fadeIn(musicEl, appState.musicFadeSec || 0.9); else musicEl.play().catch(() => {}); }
    else { if (appState.musicFade) AetherisAudio.fadeOut(musicEl, 0.6, updateMusicUi); else musicEl.pause(); }
    setTimeout(updateMusicUi, 60);
  }
  function playNextMusic() { if (!musicQueue.length) return; openMusicWithItem(musicQueue[musicShuffle ? Math.floor(Math.random() * musicQueue.length) : (musicIndex + 1) % musicQueue.length], musicQueue); }
  function playPrevMusic() { if (!musicQueue.length) return; if (musicEl.currentTime > 3) { musicEl.currentTime = 0; return; } openMusicWithItem(musicQueue[(musicIndex - 1 + musicQueue.length) % musicQueue.length], musicQueue); }
  function updateMusicUi() {
    const playing = !musicEl.paused, ic = playing ? 'pause' : 'play';
    $('m-btn-play').innerHTML = ico(ic, 'lg'); if (!bgVideoAudioActive) $('bg-play-btn').innerHTML = ico(ic, 'sm');
    $('music-disc-core').classList.toggle('spinning', playing);
    if (currentMusicItem) { $('music-stage-title').textContent = currentMusicItem.title; $('music-stage-sub').textContent = `${currentMusicItem.artist || currentMusicItem.folderName} • ${currentMusicItem.ext}`; $('bg-audio-title').textContent = currentMusicItem.title; if (musicStageOpen) syncNativeTitleBar(currentMusicItem.name || currentMusicItem.title); }
  }
  function renderMusicQueue() {
    $('music-queue-count').textContent = `${musicQueue.length} tracks`;
    $('music-queue-list').innerHTML = musicQueue.map((t, i) => `<div class="queue-row ${i === musicIndex ? 'playing' : ''}" data-mq="${i}"><span class="mono" style="font-size:11px;color:var(--accent-1)">${String(i+1).padStart(2,'0')}</span><div style="min-width:0;flex:1"><div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.title)}</div><div style="font-size:11px;color:var(--text-dim)">${esc(t.artist || t.folderName)}</div></div></div>`).join('');
    $('music-queue-list').querySelectorAll('[data-mq]').forEach(r => r.onclick = () => openMusicWithItem(musicQueue[Number(r.dataset.mq)], musicQueue));
  }
  musicEl.addEventListener('timeupdate', () => {
    const cur = musicEl.currentTime || 0, dur = isFinite(musicEl.duration) ? musicEl.duration : 0;
    $('m-time-cur').textContent = fmtTime(cur); $('m-time-tot').textContent = fmtTime(dur);
    if (!playerOpen && !musicStageOpen && currentMusicItem) $('bg-audio-time').textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    if (dur > 0) { const p = (cur / dur) * 100; $('m-seek-fill').style.width = `${p}%`; $('m-seek-thumb').style.left = `${p}%`; }
  });
  musicEl.addEventListener('play', updateMusicUi); musicEl.addEventListener('pause', updateMusicUi);
  musicEl.addEventListener('ended', () => { if (musicRepeat === 'one') { musicEl.currentTime = 0; toggleMusicPlay(true); } else if (musicRepeat === 'all' || musicIndex < musicQueue.length - 1) playNextMusic(); });
  { const sb = $('m-seekbar'); let d = false; const go = (x) => { if (!isFinite(musicEl.duration)) return; const r = sb.getBoundingClientRect(); musicEl.currentTime = Math.max(0, Math.min(1, (x - r.left) / r.width)) * musicEl.duration; }; sb.addEventListener('pointerdown', e => { d = true; sb.setPointerCapture(e.pointerId); go(e.clientX); }); sb.addEventListener('pointermove', e => { if (d) go(e.clientX); }); sb.addEventListener('pointerup', () => { d = false; }); }
  $('btn-music-back').onclick = closeMusicStage; $('m-btn-play').onclick = () => toggleMusicPlay(); $('m-btn-next').onclick = playNextMusic; $('m-btn-prev').onclick = playPrevMusic;
  $('m-btn-shuffle').onclick = () => { musicShuffle = !musicShuffle; $('m-btn-shuffle').classList.toggle('active', musicShuffle); };
  $('m-btn-repeat').onclick = () => { const o = ['all','one','off']; musicRepeat = o[(o.indexOf(musicRepeat)+1)%3]; $('m-btn-repeat').textContent = `Repeat: ${musicRepeat.toUpperCase()}`; };
  $('btn-music-fade').onclick = () => { appState.musicFade = !appState.musicFade; $('btn-music-fade').textContent = appState.musicFade ? 'Fade: ON' : 'Fade: OFF'; $('btn-music-fade').classList.toggle('active', appState.musicFade); persistState(); };
  $('btn-music-queue-toggle').onclick = () => { $('music-queue-drawer').classList.toggle('collapsed'); $('btn-music-queue-toggle').classList.toggle('active', !$('music-queue-drawer').classList.contains('collapsed')); };
  $('btn-music-eq').onclick = () => {
    const box = $('modal-box');
    box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><strong class="display-font" style="color:var(--accent-1)">Sonic Equalizer</strong><button class="vx-btn sm sq" id="meq-c">${ico('close','sm')}</button></div><div class="chip-row">${Object.keys(AetherisAudio.PRESETS).map(n => `<button class="vx-btn sm ${appState.eqPreset===n?'active':''}" data-meq="${esc(n)}">${esc(n)}</button>`).join('')}</div>`;
    $('modal-backdrop').classList.add('open'); $('meq-c').onclick = () => $('modal-backdrop').classList.remove('open');
    box.querySelectorAll('[data-meq]').forEach(b => b.onclick = () => { appState.eqPreset = b.dataset.meq; appState.eqBands = AetherisAudio.applyPreset(appState.eqPreset); persistState(); $('modal-backdrop').classList.remove('open'); });
  };
  $('m-vol-slider').oninput = (e) => { setVolume(Number(e.target.value)); };

  // ==========================================================================
  // VIDEO CINEMA ENGINE (ZERO-COPY GPU + MX MULTI-SUBTITLES + MARQUEE TITLE)
  // ==========================================================================
  function setMarqueeTitle(rawTitle) {
    const el = $('player-media-title');
    const clean = String(rawTitle || 'Untitled');
    el.textContent = clean.length > 100 ? clean.slice(0, 97) + '...' : clean;
    el.title = clean;
    el.classList.remove('marquee-active');
    requestAnimationFrame(() => {
      const box = el.parentElement;
      if (box && (el.scrollWidth > box.clientWidth + 4 || clean.length > 46)) {
        el.classList.add('marquee-active');
      }
    });
  }

  async function openVideoPlayerWithItem(item, queue = []) {
    if (musicStageOpen) { musicStageOpen = false; musicStage.classList.remove('open'); }
    pauseAllGridPreviews();
    stopAmbientCanvas();
    overlayHaltReasons.clear(); wasPlayingBeforeHalt = false;

    currentItem = item;
    currentQueue = queue.length ? queue : [item];
    currentQueueIndex = Math.max(0, currentQueue.findIndex(q => q.id === item.id));
    appState.watchedMap[item.id] = true;
    appState.history = [item.id, ...appState.history.filter(x => x !== item.id)].slice(0, 30);
    persistState();

    pState.zoom = 1; pState.panX = 0; pState.panY = 0; pState.rotate = 0;
    pState.abA = null; pState.abB = null;
    pState.subTracks = []; pState.activeSubIds = []; pState.parsedSubMap.clear();
    lastSubHtml = ''; subtitleBox.innerHTML = '';
    updateAbUi();
    applyVideoTransforms();
    setMarqueeTitle(item.title);
    syncNativeTitleBar(item.name || item.title);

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

    bgVideoAudioActive = false; $('bg-audio-bar').classList.remove('visible');
    playerOpen = true; document.body.classList.add('stage-active'); playerStage.classList.add('open');
    showHudTemporary();
    videoEl.play().catch(() => {});
    updateVideoPlayButtons();
    updateSystemMediaSession(item, 'video');
    discoverAndRestoreSubtitles(item);
  }

  // ---- MX PLAYER-STYLE PERMANENT MULTI-SUBTITLE MANAGER ----
  async function loadTrackCues(track, item = currentItem) {
    if (pState.parsedSubMap.has(track.id)) return;
    try {
      let content = track.content || '';
      if (!content && track.embedded) {
        if (isDesktop && item?.path) { const ex = await desktop.extractEmbeddedSubtitle(item.path, track); content = ex?.content || ''; }
        else if (item?.isDemo) { const ex = await fetch(`/api/embedded-subs?file=${encodeURIComponent(item.name)}&extract=${track.index || 0}`).then(r => r.json()); content = ex?.content || ''; }
      } else if (!content && track.path && isDesktop) {
        content = (await desktop.readTextFile(track.path)) || '';
      }
      if (content) pState.parsedSubMap.set(track.id, AetherisSubtitles.parse(content, track.name));
    } catch {}
  }

  function savePerVideoSubState() {
    if (!currentItem) return;
    // Persist non-huge metadata + active checked IDs permanently per video!
    appState.videoSubStore[currentItem.id] = {
      tracks: pState.subTracks.map(t => ({
        id: t.id, name: t.name, path: t.path || '', embedded: Boolean(t.embedded),
        index: t.index, streamIndex: t.streamIndex, engine: t.engine, codec: t.codec,
        // Persist inline content only for browser-dropped manual files (<300KB)
        content: (!t.path && !t.embedded && t.content && t.content.length < 300000) ? t.content : undefined
      })),
      activeIds: [...pState.activeSubIds]
    };
    persistState();
  }

  async function discoverAndRestoreSubtitles(item) {
    const stored = appState.videoSubStore[item.id];
    const discovered = [];
    try {
      if (isDesktop && item.path) {
        const emb = await desktop.listEmbeddedSubtitles(item.path);
        if (emb?.length) discovered.push(...emb);
        const ext = await desktop.findCompanionSubtitles(item.path);
        if (ext?.length) discovered.push(...ext.map((s, i) => ({ ...s, id: `ext-auto-${i}`, embedded: false })));
      } else if (item.isDemo && item.name) {
        const res = await fetch(`/api/embedded-subs?file=${encodeURIComponent(item.name)}`).then(r => r.json());
        if (res?.tracks?.length) discovered.push(...res.tracks);
      }
    } catch {}

    // Merge discovered tracks with permanently remembered tracks for this video!
    const merged = [...discovered];
    if (stored?.tracks?.length) {
      for (const st of stored.tracks) {
        if (!merged.some(m => m.id === st.id || (st.path && m.path === st.path))) merged.push(st);
      }
    }
    pState.subTracks = merged;

    if (stored && Array.isArray(stored.activeIds)) {
      pState.activeSubIds = stored.activeIds.filter(id => merged.some(t => t.id === id));
    } else if (merged.length) {
      pState.activeSubIds = [merged[0].id];
    }

    for (const id of pState.activeSubIds) {
      const tr = pState.subTracks.find(t => t.id === id);
      if (tr) await loadTrackCues(tr, item);
    }
    savePerVideoSubState();
    if (drawerOpen && drawerTab === 'subs') renderDrawerBody();
  }

  // MX-Style "Add or Replace?" Modal when adding another subtitle while tracks already exist!
  function handleAddOrReplaceSubtitle(newTrack) {
    const applyAdd = async () => {
      pState.subTracks.push(newTrack);
      if (!pState.activeSubIds.includes(newTrack.id)) pState.activeSubIds.push(newTrack.id);
      await loadTrackCues(newTrack);
      appState.subStyle.enabled = true;
      savePerVideoSubState();
      applySubtitleStyle();
      toast(`Added subtitle: ${newTrack.name}`);
      if (drawerOpen && drawerTab === 'subs') renderDrawerBody();
    };
    const applyReplace = async () => {
      pState.subTracks = [newTrack];
      pState.activeSubIds = [newTrack.id];
      pState.parsedSubMap.clear();
      await loadTrackCues(newTrack);
      appState.subStyle.enabled = true;
      savePerVideoSubState();
      applySubtitleStyle();
      toast(`Replaced subtitle: ${newTrack.name}`);
      if (drawerOpen && drawerTab === 'subs') renderDrawerBody();
    };

    if (!pState.subTracks.length) { applyAdd(); return; }

    beginVideoHalt('modal');
    const box = $('modal-box');
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <strong class="display-font" style="color:var(--accent-1)">Subtitle Track Action</strong>
        <button class="vx-btn sm sq" id="sr-cancel">${ico('close','sm')}</button>
      </div>
      <p style="font-size:13px;color:var(--text-dim);margin:0 0 16px">You already have subtitle track(s) loaded for this video. Do you want to <strong>Add</strong> "${esc(newTrack.name)}" alongside them (for multi-subtitle playback) or <strong>Replace</strong> existing tracks?</p>
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button class="vx-btn sm" id="sr-replace">↻ Replace Existing</button>
        <button class="vx-btn primary sm" id="sr-add">+ Add Track</button>
      </div>`;
    $('modal-backdrop').classList.add('open');
    const done = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); };
    $('sr-cancel').onclick = done;
    $('sr-add').onclick = () => { done(); applyAdd(); };
    $('sr-replace').onclick = () => { done(); applyReplace(); };
  }

  function closeVideoPlayer(keepBgAudio = false) {
    if (currentItem && isFinite(videoEl.duration) && videoEl.currentTime > 2) {
      appState.resumeMap[currentItem.id] = { time: videoEl.currentTime, duration: videoEl.duration };
      persistState();
    }
    exitMiniPiP();
    overlayHaltReasons.clear(); wasPlayingBeforeHalt = false;
    if (!keepBgAudio) { videoEl.pause(); bgVideoAudioActive = false; }
    else { bgVideoAudioActive = true; $('bg-audio-title').textContent = currentItem?.title || 'Video Audio'; $('bg-audio-bar').classList.add('visible'); }
    playerOpen = false; playerStage.classList.remove('open'); closeDrawer();
    if (!musicStageOpen) { document.body.classList.remove('stage-active'); startAmbientCanvas(); }
    if (isDesktop) desktop.setFullscreen(false).catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    document.body.classList.remove('fullscreen-mode');
    if (!bgVideoAudioActive && currentMusicItem && !musicEl.paused) $('bg-audio-bar').classList.add('visible');
    renderView();
  }

  function toggleVideoPlay(force = null) {
    if (!videoEl.src) return;
    const play = force !== null ? force : videoEl.paused;
    if (play) {
      if (!musicEl.paused) AetherisAudio.fadeOut(musicEl, 0.3);
      AetherisAudio.init(videoEl); videoEl.play().catch(() => {}); popCenterEmblem('play');
      if (!playerStage.classList.contains('hud-hidden')) scheduleHudAutoHide();
    } else {
      videoEl.pause(); popCenterEmblem('pause');
      if (currentItem && isFinite(videoEl.duration)) { appState.resumeMap[currentItem.id] = { time: videoEl.currentTime, duration: videoEl.duration }; persistState(); }
    }
    updateVideoPlayButtons();
  }
  function playNextVideo() { if (currentQueueIndex < currentQueue.length - 1) openVideoPlayerWithItem(currentQueue[currentQueueIndex + 1], currentQueue); else toast('End of folder series'); }
  function playPrevVideo() { if (currentQueueIndex > 0) openVideoPlayerWithItem(currentQueue[currentQueueIndex - 1], currentQueue); }
  function updateVideoPlayButtons() {
    const ic = videoEl.paused ? 'play' : 'pause';
    $('btn-play-pause').innerHTML = ico(ic, 'lg'); $('pip-play-btn').innerHTML = ico(ic, 'lg');
    if (bgVideoAudioActive) $('bg-play-btn').innerHTML = ico(ic, 'sm');
  }
  function popCenterEmblem(ic) { const el = $('center-emblem'); el.innerHTML = I[ic] || ''; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }

  function scheduleHudAutoHide() {
    clearTimeout(hudTimer);
    const ms = Math.max(1500, (appState.gestures.hudAutoHideSec || 3) * 1000);
    if (!drawerOpen && !videoEl.paused) hudTimer = setTimeout(() => { if (!drawerOpen && !videoEl.paused && !pState.holdActive) playerStage.classList.add('hud-hidden'); }, ms);
  }
  function showHudTemporary() { playerStage.classList.remove('hud-hidden'); scheduleHudAutoHide(); }
  ['hud-top', 'hud-bottom'].forEach(id => { $(id).addEventListener('pointerdown', showHudTemporary); });

  // ZERO-COPY GPU OPTIMIZATION: Omit transform/filter strings when at neutral 100% defaults!
  function applyVideoTransforms() {
    const mode = ASPECT_MODES[pState.aspectIdx] || ASPECT_MODES[0];
    videoEl.style.objectFit = mode.fit;
    videoEl.style.aspectRatio = mode.ratio ? String(mode.ratio) : '';

    if (pState.zoom === 1 && pState.panX === 0 && pState.panY === 0 && pState.rotate === 0 && !pState.flipH && !pState.flipV) {
      videoEl.style.transform = '';
    } else {
      const sx = (pState.flipH ? -1 : 1) * pState.zoom, sy = (pState.flipV ? -1 : 1) * pState.zoom;
      videoEl.style.transform = `translate(${pState.panX}px,${pState.panY}px) scale(${sx.toFixed(3)},${sy.toFixed(3)}) rotate(${pState.rotate}deg)`;
    }

    if (pState.brightness === 100 && pState.contrast === 100 && pState.saturate === 100 && !pState.blueShield) {
      videoEl.style.filter = '';
    } else {
      const fl = [`brightness(${pState.brightness}%)`, `contrast(${pState.contrast}%)`, `saturate(${pState.saturate}%)`];
      if (pState.blueShield) fl.push('sepia(24%) hue-rotate(-10deg)');
      videoEl.style.filter = fl.join(' ');
    }

    $('aspect-lbl').textContent = mode.label;
    $('btn-zoom-reset').textContent = `${Math.round(pState.zoom * 100)}%`;

    // LIVE CONCURRENT SYNC WITH STUDIO DRAWER SLIDERS & PERCENTAGES!
    if ($('v-bright')) $('v-bright').value = String(pState.brightness);
    if ($('v-bright-lbl')) $('v-bright-lbl').textContent = `${pState.brightness}%`;
    if ($('v-cont')) $('v-cont').value = String(pState.contrast);
    if ($('v-cont-lbl')) $('v-cont-lbl').textContent = `${pState.contrast}%`;
    if ($('v-sat')) $('v-sat').value = String(pState.saturate);
    if ($('v-sat-lbl')) $('v-sat-lbl').textContent = `${pState.saturate}%`;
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
    const ow = Number(s.outlineWidth || 0), oc = s.outlineColor || '#000000', sh = [];
    if (ow > 0) sh.push(`-${ow}px -${ow}px 0 ${oc}`, `${ow}px -${ow}px 0 ${oc}`, `-${ow}px ${ow}px 0 ${oc}`, `${ow}px ${ow}px 0 ${oc}`);
    if (s.shadow) sh.push('0 3px 10px rgba(0,0,0,0.95)');
    subtitleBox.style.textShadow = sh.join(', ') || 'none';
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
      if ($('eq-vol-slider')) { $('eq-vol-slider').value = String(val); $('eq-vol-lbl').textContent = `${val}%`; }
    }
    el.classList.add('visible'); clearTimeout(gaugeTimer);
    gaugeTimer = setTimeout(() => { $('gauge-brightness').classList.remove('visible'); $('gauge-volume').classList.remove('visible'); }, 1000);
  }

  function setVolume(pct) { pState.volume = AetherisAudio.setVolumePercent(pct, playerOpen ? videoEl : musicEl); if (pState.volume > 0) pState.lastNonZeroVol = pState.volume; showVertGauge('volume', pState.volume); }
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
    else { pState.abA = null; pState.abB = null; toast('Loop cleared'); }
    updateAbUi();
  }
  async function captureScreenshot() {
    if (!videoEl.videoWidth) return toast('No frame');
    const cv = document.createElement('canvas'); cv.width = videoEl.videoWidth; cv.height = videoEl.videoHeight;
    const c = cv.getContext('2d'); c.filter = videoEl.style.filter || 'none'; c.drawImage(videoEl, 0, 0, cv.width, cv.height);
    const dataUrl = cv.toDataURL('image/png');
    const fl = $('flash-overlay'); fl.classList.remove('flash'); void fl.offsetWidth; fl.classList.add('flash');
    if (isDesktop) { const out = await desktop.saveScreenshot(dataUrl, currentItem?.title || 'frame'); toast(`Saved: ${out.split(/[\\/]/).pop()}`); }
    else { const a = document.createElement('a'); a.href = dataUrl; a.download = 'aetheris-frame.png'; a.click(); }
  }

  async function toggleMiniPiP() { miniPiPActive = !miniPiPActive; if (isDesktop) await desktop.toggleMiniPiP(miniPiPActive); else document.body.classList.toggle('web-pip', miniPiPActive); if (miniPiPActive) closeDrawer(); }
  async function exitMiniPiP() { if (!miniPiPActive) return; miniPiPActive = false; if (isDesktop) await desktop.toggleMiniPiP(false).catch(() => {}); document.body.classList.remove('mini-pip', 'web-pip'); }
  $('pip-expand-btn').onclick = exitMiniPiP; $('pip-close-btn').onclick = () => closeVideoPlayer(false); $('pip-play-btn').onclick = () => toggleVideoPlay(); $('pip-mute-btn').onclick = () => setVolume(pState.volume > 0 ? 0 : (pState.lastNonZeroVol || 100));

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
      const draw = () => { if (!pState.locked) return; kidsSparkAnim = requestAnimationFrame(draw); ctx.clearRect(0, 0, cv.width, cv.height); for (let i = kidsSparks.length - 1; i >= 0; i--) { const s = kidsSparks[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life -= 0.02; if (s.life <= 0) { kidsSparks.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = s.life; ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill(); ctx.restore(); } };
      draw();
    }
  }
  function unlockKidsLock() { pState.locked = false; $('kids-lock-layer').classList.remove('active'); if (kidsSparkAnim) cancelAnimationFrame(kidsSparkAnim); showHudTemporary(); }
  $('kids-spark-canvas').addEventListener('pointerdown', (e) => { if (!pState.locked || appState.kidsLockMode === 'standard') return; const pal = ['#00e5ff','#f472ff','#ffc247','#10f5a0']; for (let i = 0; i < 12; i++) { const a = Math.random()*6.28, sp = 2+Math.random()*5; kidsSparks.push({ x:e.clientX, y:e.clientY, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-2, r:6+Math.random()*10, life:1, color:pal[i%4] }); } });
  $('unlock-standard-btn').onclick = unlockKidsLock;
  $('kids-lock-layer').querySelectorAll('.corner-unlock-node').forEach(n => n.onclick = (e) => { e.stopPropagation(); if (Number(n.dataset.corner) === pState.cornerStep) { n.classList.add('hit'); pState.cornerStep++; if (pState.cornerStep > 4) unlockKidsLock(); } else { pState.cornerStep = 1; $('kids-lock-layer').querySelectorAll('.corner-unlock-node').forEach(x => x.classList.remove('hit')); } });

  // ---- PRO STUDIO DRAWER ----
  function openDrawer(tab) { drawerTab = tab || drawerTab; drawerOpen = true; beginVideoHalt('drawer'); playerDrawer.classList.add('open'); playerStage.classList.remove('hud-hidden'); clearTimeout(hudTimer); renderDrawerBody(); }
  function closeDrawer() { if (!drawerOpen) return; drawerOpen = false; playerDrawer.classList.remove('open'); AetherisAudio.stopVisualizer(); endVideoHalt('drawer'); scheduleHudAutoHide(); }

  function renderDrawerBody() {
    playerDrawer.querySelectorAll('.drawer-tab').forEach(t => t.classList.toggle('active', t.dataset.dtab === drawerTab));
    const body = $('drawer-body'); AetherisAudio.stopVisualizer();

    if (drawerTab === 'eq') {
      const presets = Object.keys(AetherisAudio.PRESETS).map(n => `<button class="vx-btn sm ${appState.eqPreset===n?'active':''}" data-eq-preset="${esc(n)}">${esc(n)}</button>`).join('');
      const sliders = AetherisAudio.FREQS.map((f, i) => `<div class="eq-col"><span class="eq-db mono" id="eq-db-${i}">${appState.eqBands[i]>0?'+':''}${appState.eqBands[i]}</span><input type="range" min="-12" max="12" step="1" value="${appState.eqBands[i]}" data-eq-band="${i}"/><span class="eq-freq mono">${f>=1000?f/1000+'k':f}</span></div>`).join('');
      body.innerHTML = `<canvas id="drawer-viz-canvas" width="350" height="70"></canvas>
        <div style="display:flex;justify-content:space-between"><label style="font-size:12.5px;font-weight:700"><input type="checkbox" id="eq-toggle" ${appState.eqEnabled?'checked':''}/> 10-Band EQ</label><label style="font-size:12.5px;font-weight:700"><input type="checkbox" id="night-toggle" ${appState.nightMode?'checked':''}/> Night Mode</label></div>
        <div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span>Volume Boost</span><span id="eq-vol-lbl" class="mono" style="color:var(--accent-1)">${pState.volume}%</span></div><input class="vx-slider" type="range" id="eq-vol-slider" min="0" max="200" value="${pState.volume}" style="width:100%"/></div>
        <div class="eq-sliders">${sliders}</div><div class="chip-row">${presets}</div>`;
      AetherisAudio.startVisualizer($('drawer-viz-canvas'), getThemeAccentPair);
      $('eq-toggle').onchange = e => { appState.eqEnabled = e.target.checked; AetherisAudio.setEqEnabled(appState.eqEnabled); persistState(); };
      $('night-toggle').onchange = e => { appState.nightMode = e.target.checked; AetherisAudio.setNightMode(appState.nightMode); persistState(); };
      $('eq-vol-slider').oninput = e => { setVolume(Number(e.target.value)); };
      body.querySelectorAll('[data-eq-band]').forEach(inp => inp.oninput = () => { const i = Number(inp.dataset.eqBand), v = Number(inp.value); appState.eqBands[i] = v; appState.eqPreset = 'Custom'; AetherisAudio.setBand(i, v); $(`eq-db-${i}`).textContent = `${v>0?'+':''}${v}`; persistState(); });
      body.querySelectorAll('[data-eq-preset]').forEach(b => b.onclick = () => { appState.eqPreset = b.dataset.eqPreset; appState.eqBands = AetherisAudio.applyPreset(appState.eqPreset); persistState(); renderDrawerBody(); });
    } else if (drawerTab === 'subs') {
      const s = appState.subStyle;
      // MX Player-Style Multi-Subtitle Checkbox List!
      const trackListHtml = pState.subTracks.length
        ? pState.subTracks.map((tr) => {
            const checked = pState.activeSubIds.includes(tr.id);
            return `<label class="sub-track-row ${checked ? 'active' : ''}">
              <input type="checkbox" data-sub-chk="${esc(tr.id)}" ${checked ? 'checked' : ''} />
              <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tr.name)}</span>
              ${tr.embedded ? '<span class="badge-chip mono">EMB</span>' : ''}
            </label>`;
          }).join('')
        : '<div style="font-size:12px;color:var(--text-dim)">No tracks attached yet. Click + Open Subtitle to add one.</div>';

      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="mono" style="font-size:10.5px;color:var(--accent-1)">MULTI-SUBTITLE TRACKS (TICK 1 OR MORE)</span>
          <button class="vx-btn primary sm" id="btn-load-sub">+ Open Subtitle</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">${trackListHtml}</div>
        <div style="display:flex;gap:12px;flex-wrap:wrap">
          <label style="font-size:12px"><input type="checkbox" id="sub-en" ${s.enabled?'checked':''}/> Show</label>
          <label style="font-size:12px"><input type="checkbox" id="sub-it" ${s.italic?'checked':''}/> Italic</label>
          <label style="font-size:12px"><input type="checkbox" id="sub-sh" ${s.shadow?'checked':''}/> Shadow</label>
        </div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Sync Delay</span><span id="sub-off-v" class="mono">${s.offsetSec>=0?'+':''}${s.offsetSec.toFixed(1)}s</span></div>
          <div style="display:flex;gap:5px;margin-top:4px"><button class="vx-btn sm" id="sub-off-m">-0.5s</button><input class="vx-slider" type="range" id="sub-off" min="-10" max="10" step="0.1" value="${s.offsetSec}" style="flex:1"/><button class="vx-btn sm" id="sub-off-p">+0.5s</button></div>
        </div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Font Size</span><span id="sub-sz-v" class="mono">${s.size}px</span></div><input class="vx-slider" type="range" id="sub-size" min="14" max="56" value="${s.size}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Outline Border</span><span id="sub-ow-v" class="mono">${s.outlineWidth}px</span></div><input class="vx-slider" type="range" id="sub-ow" min="0" max="5" step="1" value="${s.outlineWidth}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700"><span>Position &amp; Opacity</span><span id="sub-po-v" class="mono">${s.bottomPct}% • ${Math.round(s.bgOpacity*100)}%</span></div>
          <div style="display:flex;gap:6px"><input class="vx-slider" type="range" id="sub-pos" min="4" max="75" value="${s.bottomPct}" style="flex:1"/><input class="vx-slider" type="range" id="sub-bg" min="0" max="1" step="0.05" value="${s.bgOpacity}" style="flex:1"/></div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:11.5px;font-weight:700">Color</span>
          <div class="chip-row">${['#ffffff','#ffe066','#00e5ff','#10f5a0','#f472ff'].map(c => `<button class="theme-orb ${s.color===c?'active':''}" data-sub-col="${c}" style="background:${c};color:${c}"></button>`).join('')}</div>
        </div>`;

      body.querySelectorAll('[data-sub-chk]').forEach(chk => chk.onchange = async () => {
        const id = chk.dataset.subChk;
        if (chk.checked) {
          if (!pState.activeSubIds.includes(id)) pState.activeSubIds.push(id);
          const tr = pState.subTracks.find(t => t.id === id);
          if (tr) await loadTrackCues(tr);
        } else {
          pState.activeSubIds = pState.activeSubIds.filter(x => x !== id);
        }
        lastSubHtml = '';
        savePerVideoSubState();
        renderDrawerBody();
      });
      $('btn-load-sub').onclick = async () => {
        if (isDesktop) {
          const p = await desktop.pickSubtitleFile();
          if (p) {
            const content = await desktop.readTextFile(p);
            if (content) handleAddOrReplaceSubtitle({ id: 'man-' + Date.now(), name: p.split(/[\\/]/).pop(), path: p, content, embedded: false });
          }
        } else $('web-sub-picker').click();
      };
      $('sub-en').onchange = e => { s.enabled = e.target.checked; applySubtitleStyle(); persistState(); };
      $('sub-it').onchange = e => { s.italic = e.target.checked; applySubtitleStyle(); persistState(); };
      $('sub-sh').onchange = e => { s.shadow = e.target.checked; applySubtitleStyle(); persistState(); };
      $('sub-off').oninput = e => { s.offsetSec = Number(e.target.value); $('sub-off-v').textContent = `${s.offsetSec>=0?'+':''}${s.offsetSec.toFixed(1)}s`; persistState(); };
      $('sub-off-m').onclick = () => { s.offsetSec = Math.max(-10, Number((s.offsetSec - 0.5).toFixed(1))); persistState(); renderDrawerBody(); };
      $('sub-off-p').onclick = () => { s.offsetSec = Math.min(10, Number((s.offsetSec + 0.5).toFixed(1))); persistState(); renderDrawerBody(); };
      $('sub-size').oninput = e => { s.size = Number(e.target.value); $('sub-sz-v').textContent = `${s.size}px`; applySubtitleStyle(); persistState(); };
      $('sub-ow').oninput = e => { s.outlineWidth = Number(e.target.value); $('sub-ow-v').textContent = `${s.outlineWidth}px`; applySubtitleStyle(); persistState(); };
      $('sub-pos').oninput = e => { s.bottomPct = Number(e.target.value); $('sub-po-v').textContent = `${s.bottomPct}% • ${Math.round(s.bgOpacity*100)}%`; applySubtitleStyle(); persistState(); };
      $('sub-bg').oninput = e => { s.bgOpacity = Number(e.target.value); $('sub-po-v').textContent = `${s.bottomPct}% • ${Math.round(s.bgOpacity*100)}%`; applySubtitleStyle(); persistState(); };
      body.querySelectorAll('[data-sub-col]').forEach(b => b.onclick = () => { s.color = b.dataset.subCol; applySubtitleStyle(); persistState(); renderDrawerBody(); });
    } else if (drawerTab === 'video') {
      const speeds = [0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0, 4.0, 5.0];
      body.innerHTML = `
        <div><div style="font-size:12px;font-weight:700;margin-bottom:6px">Playback Speed</div><div class="chip-row">${speeds.map(sp => `<button class="vx-btn sm mono ${Math.abs(pState.baseRate-sp)<0.01?'active':''}" data-spd="${sp}">${sp}x</button>`).join('')}</div></div>
        <div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span>Brightness (Synced with Left Drag)</span><span id="v-bright-lbl" class="mono" style="color:var(--accent-1)">${pState.brightness}%</span></div><input class="vx-slider" type="range" id="v-bright" min="10" max="150" value="${pState.brightness}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span>Contrast</span><span id="v-cont-lbl" class="mono" style="color:var(--accent-1)">${pState.contrast}%</span></div><input class="vx-slider" type="range" id="v-cont" min="50" max="160" value="${pState.contrast}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700"><span>Saturation</span><span id="v-sat-lbl" class="mono" style="color:var(--accent-1)">${pState.saturate}%</span></div><input class="vx-slider" type="range" id="v-sat" min="0" max="200" value="${pState.saturate}" style="width:100%"/></div>
        <div class="chip-row"><button class="vx-btn sm ${pState.flipH?'active':''}" id="v-fliph">Mirror H</button><button class="vx-btn sm ${pState.flipV?'active':''}" id="v-flipv">Flip V</button><button class="vx-btn sm ${pState.blueShield?'active':''}" id="v-blue">Eye Shield</button><button class="vx-btn sm" id="v-reset">Reset</button></div>
        <div><div style="font-size:12px;font-weight:800;color:var(--accent-1);margin-bottom:6px">Sleep Timer</div><div class="chip-row"><button class="vx-btn sm" data-sleep="0">Off</button><button class="vx-btn sm" data-sleep="15">15m</button><button class="vx-btn sm" data-sleep="30">30m</button><button class="vx-btn sm" data-sleep="60">60m</button><button class="vx-btn sm" data-sleep="end">End</button></div></div>`;
      body.querySelectorAll('[data-spd]').forEach(b => b.onclick = () => { pState.baseRate = Number(b.dataset.spd); videoEl.playbackRate = pState.baseRate; $('btn-speed-quick').textContent = `${pState.baseRate}x`; renderDrawerBody(); });
      $('v-bright').oninput = e => { setBrightness(Number(e.target.value)); };
      $('v-cont').oninput = e => { pState.contrast = Number(e.target.value); applyVideoTransforms(); };
      $('v-sat').oninput = e => { pState.saturate = Number(e.target.value); applyVideoTransforms(); };
      $('v-fliph').onclick = () => { pState.flipH = !pState.flipH; applyVideoTransforms(); renderDrawerBody(); };
      $('v-flipv').onclick = () => { pState.flipV = !pState.flipV; applyVideoTransforms(); renderDrawerBody(); };
      $('v-blue').onclick = () => { pState.blueShield = !pState.blueShield; applyVideoTransforms(); renderDrawerBody(); };
      $('v-reset').onclick = () => { pState.brightness = 100; pState.contrast = 100; pState.saturate = 100; pState.flipH = false; pState.flipV = false; pState.blueShield = false; pState.zoom = 1; pState.panX = 0; pState.panY = 0; pState.rotate = 0; applyVideoTransforms(); };
      body.querySelectorAll('[data-sleep]').forEach(b => b.onclick = () => setSleepTimer(b.dataset.sleep));
    } else if (drawerTab === 'hud') {
      body.innerHTML = buildHudAndClockControlsHtml('d');
      bindHudAndClockControls(body, 'd');
    }
  }

  function setSleepTimer(val) {
    clearInterval(pState.sleepInterval); pState.sleepEndMs = 0; pState.sleepEndOfVideo = false;
    if (val === '0') return toast('Sleep Timer off');
    if (val === 'end') { pState.sleepEndOfVideo = true; return toast('Will pause at End of Video'); }
    pState.sleepEndMs = Date.now() + Number(val) * 60000; toast(`Sleep Timer: ${val}m`);
    pState.sleepInterval = setInterval(() => { if (Date.now() >= pState.sleepEndMs) { clearInterval(pState.sleepInterval); videoEl.pause(); updateVideoPlayButtons(); } }, 1000);
  }

  // ---- TRANSPARENT 1x -> 5x SPEED DIAL & GESTURES ----
  const DISPLAY_RUNGS = [5.0, 4.0, 3.0, 2.0, 1.0];
  function renderSpeedDial(r) {
    const rungs = DISPLAY_RUNGS.includes(r) ? DISPLAY_RUNGS : [...DISPLAY_RUNGS, r].sort((a, b) => b - a);
    $('speed-dial-ladder').innerHTML = rungs.map(v => `<div class="speed-rung ${Math.abs(v-r)<0.01?'active':''}">${v.toFixed(v%1===0?0:1)}x</div>`).join('');
  }
  AetherisGestures.attach({
    surface: $('gesture-surface'), getVideo: () => videoEl, isLocked: () => pState.locked, isMiniPiP: () => miniPiPActive,
    getSettings: () => appState.gestures, getState: () => pState,
    onTogglePlay: () => toggleVideoPlay(),
    onDoubleTapCenter: () => toggleFullscreen(),
    onRevealEdgeHud: () => { if (playerStage.classList.contains('hud-hidden')) showHudTemporary(); else scheduleHudAutoHide(); },
    onSeekDelta: (d) => { if (isFinite(videoEl.duration)) videoEl.currentTime = Math.max(0, Math.min(videoEl.duration, videoEl.currentTime + d)); },
    onSeekAbsolute: (sec) => { if (isFinite(videoEl.duration)) videoEl.currentTime = sec; },
    onVolumeChange: setVolume, onBrightnessChange: setBrightness,
    onZoomChange: (z) => { pState.zoom = z; if (z <= 1.02) { pState.panX = 0; pState.panY = 0; } applyVideoTransforms(); },
    onPanChange: (dx, dy) => { pState.panX += dx; pState.panY += dy; applyVideoTransforms(); },
    onHoldSpeedStart: (r) => { pState.holdActive = true; videoEl.playbackRate = r; renderSpeedDial(r); $('speed-dial-hud').classList.add('visible'); },
    onHoldSpeedChange: (r) => { videoEl.playbackRate = r; renderSpeedDial(r); },
    onHoldSpeedEnd: () => { pState.holdActive = false; videoEl.playbackRate = pState.baseRate; $('speed-dial-hud').classList.remove('visible'); },
    onScrubPreview: (t, d) => { $('scrub-time').textContent = fmtTime(t); $('scrub-delta').textContent = `${d>=0?'+':'-'}${fmtTime(Math.abs(d))}`; $('scrub-hud').classList.add('visible'); },
    onScrubEnd: () => $('scrub-hud').classList.remove('visible'),
    onRipple: (x, y, label) => { const vp = $('video-viewport').getBoundingClientRect(), el = document.createElement('div'); el.className = 'seek-ripple mono'; el.style.left = `${x - vp.left}px`; el.style.top = `${y - vp.top}px`; el.textContent = label; $('video-viewport').appendChild(el); setTimeout(() => el.remove(), 600); },
    onActivity: showHudTemporary
  });

  // Subtitle Box Gestures & Timeline Scrubber
  { let d = false, sy = 0, sp = 12; subtitleBox.addEventListener('pointerdown', e => { e.stopPropagation(); d = true; sy = e.clientY; sp = appState.subStyle.bottomPct; subtitleBox.setPointerCapture(e.pointerId); }); subtitleBox.addEventListener('pointermove', e => { if (!d) return; appState.subStyle.bottomPct = Math.max(4, Math.min(78, Math.round(sp + ((sy - e.clientY) / Math.max(200, $('video-viewport').clientHeight)) * 100))); applySubtitleStyle(); }); subtitleBox.addEventListener('pointerup', () => { if (d) { d = false; persistState(); } }); subtitleBox.addEventListener('wheel', e => { e.stopPropagation(); e.preventDefault(); appState.subStyle.size = Math.max(14, Math.min(56, appState.subStyle.size + (e.deltaY < 0 ? 2 : -2))); applySubtitleStyle(); persistState(); }, { passive: false }); }
  { const sb = $('seekbar'), tip = $('seek-hover-tip'); let d = false; const calc = (x) => { const r = sb.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - r.left) / Math.max(1, r.width))); }; sb.addEventListener('pointerdown', e => { d = true; sb.setPointerCapture(e.pointerId); if (isFinite(videoEl.duration)) videoEl.currentTime = calc(e.clientX) * videoEl.duration; }); sb.addEventListener('pointermove', e => { const f = calc(e.clientX); tip.style.left = `${f*100}%`; if (isFinite(videoEl.duration)) tip.textContent = fmtTime(f * videoEl.duration); if (d && isFinite(videoEl.duration)) videoEl.currentTime = f * videoEl.duration; }); sb.addEventListener('pointerup', () => { d = false; }); }

  // Ultra-Light Video Runtime Loop (Zero unnecessary disk writes or DOM thrash!)
  let lastSubHtml = '', lastSavedSec = -1;
  videoEl.addEventListener('timeupdate', () => {
    const cur = videoEl.currentTime || 0, dur = isFinite(videoEl.duration) ? videoEl.duration : 0;
    $('time-current').textContent = fmtTime(cur); $('time-total').textContent = fmtTime(dur);
    if (bgVideoAudioActive) $('bg-audio-time').textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    if (dur > 0) {
      const pct = (cur / dur) * 100;
      $('seek-fill').style.width = `${pct}%`; $('seek-thumb').style.left = `${pct}%`; $('pip-progress-fill').style.width = `${pct}%`;
      const whole = Math.floor(cur);
      if (currentItem && whole > 0 && whole !== lastSavedSec && whole % 15 === 0) { lastSavedSec = whole; appState.resumeMap[currentItem.id] = { time: cur, duration: dur }; persistState(); }
    }
    if (pState.abA !== null && pState.abB !== null && cur >= pState.abB) videoEl.currentTime = pState.abA;

    // Multi-Subtitle Concurrent Rendering (Supports 1, 2, or more ticked tracks!)
    if (appState.subStyle.enabled && pState.activeSubIds.length) {
      const adj = cur * (appState.subStyle.speedFactor || 1.0);
      const parts = [];
      pState.activeSubIds.forEach((id, idx) => {
        const cues = pState.parsedSubMap.get(id);
        if (!cues) return;
        const lines = AetherisSubtitles.findActive(cues, adj, appState.subStyle.offsetSec).map(c => c.html).join('<br>');
        if (lines) parts.push(idx === 0 ? `<div>${lines}</div>` : `<div class="sub-line-secondary">${lines}</div>`);
      });
      const html = parts.join('');
      if (html !== lastSubHtml) { lastSubHtml = html; subtitleBox.innerHTML = html; }
    } else if (lastSubHtml) { lastSubHtml = ''; subtitleBox.innerHTML = ''; }
  });
  videoEl.addEventListener('play', () => { updateVideoPlayButtons(); scheduleHudAutoHide(); });
  videoEl.addEventListener('pause', updateVideoPlayButtons);
  videoEl.addEventListener('ended', () => { if (pState.sleepEndOfVideo) { pState.sleepEndOfVideo = false; return; } if (currentQueue.length > 1 && currentQueueIndex < currentQueue.length - 1) playNextVideo(); });

  // ---- WIRE BUTTONS ----
  $('btn-toggle-sidebar').onclick = () => { appState.sidebarCollapsed = !appState.sidebarCollapsed; applySidebarCollapsed(); persistState(); };
  document.querySelectorAll('.theme-orb').forEach(b => b.onclick = () => applyTheme(b.dataset.themePick, true));
  document.querySelectorAll('#sidebar .nav-item[data-view]').forEach(b => b.onclick = () => navigateTo(b.dataset.view, null, true));

  async function triggerFilePicker() {
    beginVideoHalt('picker');
    if (isDesktop) { const f = await desktop.pickMediaFiles(); endVideoHalt('picker'); if (f?.length) openExternalFilePaths(f); }
    else { $('web-file-picker').click(); setTimeout(() => endVideoHalt('picker'), 500); }
  }
  async function triggerFolderPicker() {
    if (isDesktop) { const p = await desktop.pickFolder(); if (p?.length) addAndScanFolders(p); }
    else triggerFilePicker();
  }
  window.__vxOpenPicker = triggerFilePicker; window.__vxPlayPath = p => openExternalFilePaths([p]);
  $('btn-quick-open').onclick = triggerFilePicker;
  $('web-file-picker').onchange = e => { if (e.target.files.length) ingestBrowserFiles(e.target.files); e.target.value = ''; };
  $('web-sub-picker').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => handleAddOrReplaceSubtitle({ id: 'man-' + Date.now(), name: f.name, content: String(r.result || ''), embedded: false }); r.readAsText(f); e.target.value = ''; };
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer?.files?.length) ingestBrowserFiles(e.dataTransfer.files); });

  let pinned = false;
  $('win-pin').onclick = async () => { pinned = !pinned; $('win-pin').classList.toggle('active', pinned); if (isDesktop) await desktop.setAlwaysOnTop(pinned); };
  $('win-min').onclick = () => isDesktop && desktop.minimize();
  $('win-max').onclick = () => isDesktop ? desktop.maximize() : toggleFullscreen();
  $('win-close').onclick = () => isDesktop ? desktop.close() : toast('Close (Desktop App)');

  if (isDesktop) {
    desktop.onWindowState(st => {
      document.body.classList.toggle('fullscreen-mode', Boolean(st.fullscreen));
      document.body.classList.toggle('mini-pip', Boolean(st.miniPiP));
      miniPiPActive = Boolean(st.miniPiP);
      if (st.minimized) beginVideoHalt('minimized'); else endVideoHalt('minimized');
    });
  }

  $('btn-player-back').onclick = () => closeVideoPlayer(false);
  $('btn-bg-audio').onclick = () => closeVideoPlayer(true);
  $('bg-play-btn').onclick = () => bgVideoAudioActive ? toggleVideoPlay() : toggleMusicPlay();
  $('bg-prev-btn').onclick = () => bgVideoAudioActive ? playPrevVideo() : playPrevMusic();
  $('bg-next-btn').onclick = () => bgVideoAudioActive ? playNextVideo() : playNextMusic();
  $('bg-return-btn').onclick = () => { $('bg-audio-bar').classList.remove('visible'); if (bgVideoAudioActive) { bgVideoAudioActive = false; playerOpen = true; document.body.classList.add('stage-active'); playerStage.classList.add('open'); showHudTemporary(); } else if (currentMusicItem) { musicStageOpen = true; document.body.classList.add('stage-active'); musicStage.classList.add('open'); AetherisAudio.startRadialVisualizer($('music-radial-canvas'), getThemeAccentPair, () => !musicEl.paused); } };
  $('bg-stop-btn').onclick = () => { if (bgVideoAudioActive) { videoEl.pause(); bgVideoAudioActive = false; } else AetherisAudio.fadeOut(musicEl, 0.35); $('bg-audio-bar').classList.remove('visible'); };

  $('btn-play-pause').onclick = () => toggleVideoPlay();
  $('btn-rew-10').onclick = () => { videoEl.currentTime = Math.max(0, videoEl.currentTime - (appState.gestures.normalSeekSec || 10)); };
  $('btn-fwd-10').onclick = () => { if (isFinite(videoEl.duration)) videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + (appState.gestures.normalSeekSec || 10)); };
  $('btn-prev-track').onclick = playPrevVideo; $('btn-next-track').onclick = playNextVideo;
  $('btn-decoder-cycle').onclick = async () => { appState.decoder = DECODERS[(DECODERS.indexOf(appState.decoder) + 1) % 3]; $('btn-decoder-cycle').textContent = appState.decoder; persistState(); toast(`Decoder: ${appState.decoder}`); };
  $('btn-speed-quick').onclick = () => { const s = [0.5,0.75,1,1.25,1.5,2,3,4,5]; pState.baseRate = s[(s.indexOf(pState.baseRate)+1)%s.length] || 1; videoEl.playbackRate = pState.baseRate; $('btn-speed-quick').textContent = `${pState.baseRate}x`; };
  $('btn-eq-drawer').onclick = () => drawerOpen && drawerTab==='eq' ? closeDrawer() : openDrawer('eq');
  $('btn-sub-drawer').onclick = () => drawerOpen && drawerTab==='subs' ? closeDrawer() : openDrawer('subs');
  $('btn-video-drawer').onclick = () => drawerOpen && drawerTab==='video' ? closeDrawer() : openDrawer('video');
  $('btn-close-drawer').onclick = closeDrawer;
  playerDrawer.querySelectorAll('.drawer-tab').forEach(t => t.onclick = () => { drawerTab = t.dataset.dtab; renderDrawerBody(); });
  $('btn-kids-lock').onclick = activateKidsLock; $('btn-ab-loop').onclick = cycleAbLoop; $('btn-screenshot').onclick = captureScreenshot;
  $('btn-sub-prev').onclick = () => { const id = pState.activeSubIds[0], cues = pState.parsedSubMap.get(id); const t = AetherisSubtitles.findAdjacentCue(cues, videoEl.currentTime, appState.subStyle.offsetSec, -1); if (t !== null) videoEl.currentTime = t; };
  $('btn-sub-next').onclick = () => { const id = pState.activeSubIds[0], cues = pState.parsedSubMap.get(id); const t = AetherisSubtitles.findAdjacentCue(cues, videoEl.currentTime, appState.subStyle.offsetSec, 1); if (t !== null) videoEl.currentTime = t; };
  $('btn-mute').onclick = () => setVolume(pState.volume > 0 ? 0 : (pState.lastNonZeroVol || 100));
  $('btn-aspect').onclick = () => { pState.aspectIdx = (pState.aspectIdx + 1) % ASPECT_MODES.length; applyVideoTransforms(); };
  $('btn-zoom-reset').onclick = () => { pState.zoom = 1; pState.panX = 0; pState.panY = 0; applyVideoTransforms(); };
  $('btn-rotate').onclick = () => { pState.rotate = (pState.rotate + 90) % 360; applyVideoTransforms(); };
  $('btn-pip').onclick = toggleMiniPiP;
  async function toggleFullscreen() {
    if (isDesktop) await desktop.setFullscreen(!(await desktop.isFullscreen()));
    else { if (!document.fullscreenElement) { await document.documentElement.requestFullscreen().catch(() => {}); document.body.classList.add('fullscreen-mode'); } else { await document.exitFullscreen().catch(() => {}); document.body.classList.remove('fullscreen-mode'); } }
  }
  $('btn-fullscreen').onclick = toggleFullscreen;
  $('modal-backdrop').addEventListener('click', e => { if (e.target === $('modal-backdrop')) { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); } });

  // ---- MODIFIER-AWARE GLOBAL KEYBOARD & COMMAND CONTROLLER ----
  document.addEventListener('keydown', (e) => {
    const combo = encodeKeyEvent(e);
    if (!combo) return;

    if (recordingAction) {
      e.preventDefault(); e.stopPropagation();
      if (e.code === 'Escape') { recordingAction = null; renderSettingsView(); return; }
      const oldCombo = appState.keybindings[recordingAction];
      const conflict = Object.entries(appState.keybindings).find(([act, c]) => act !== recordingAction && c === combo);
      if (conflict) { appState.keybindings[conflict[0]] = oldCombo; appState.keybindings[recordingAction] = combo; toast(`Swapped ${formatKeyCombo(combo)} ↔ ${formatKeyCombo(oldCombo)}`); }
      else { appState.keybindings[recordingAction] = combo; toast(`Bound → ${formatKeyCombo(combo)}`); }
      recordingAction = null; persistState(); renderSettingsView(); return;
    }

    const kb = appState.keybindings;
    // App-wide Command / Control Shortcuts (work even from Library!)
    if (combo === kb.openFile) { e.preventDefault(); triggerFilePicker(); return; }
    if (combo === kb.openFolder) { e.preventDefault(); triggerFolderPicker(); return; }
    if (combo === kb.closeApp) { e.preventDefault(); if (playerOpen) closeVideoPlayer(false); else if (musicStageOpen) closeMusicStage(); else if (isDesktop) desktop.close(); return; }
    if (combo === kb.focusSearch && !playerOpen && !musicStageOpen) { e.preventDefault(); $('lib-search')?.focus(); return; }
    if (combo === kb.openSettings) { e.preventDefault(); if (playerOpen) closeVideoPlayer(false); if (musicStageOpen) closeMusicStage(); navigateTo('settings'); return; }
    if (combo === kb.openStream) { e.preventDefault(); if (playerOpen) closeVideoPlayer(false); if (musicStageOpen) closeMusicStage(); navigateTo('stream'); return; }

    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.code === 'Backspace') { e.preventDefault(); goBack(); return; }
    if (combo === kb.cycleTheme) { e.preventDefault(); cycleTheme(); return; }

    if (musicStageOpen) {
      if (combo === kb.playPause) { e.preventDefault(); toggleMusicPlay(); }
      else if (combo === kb.nextTrack || e.code === 'ArrowRight') { e.preventDefault(); playNextMusic(); }
      else if (combo === kb.prevTrack || e.code === 'ArrowLeft') { e.preventDefault(); playPrevMusic(); }
      else if (combo === kb.volUp) { e.preventDefault(); setVolume(pState.volume + 5); }
      else if (combo === kb.volDown) { e.preventDefault(); setVolume(pState.volume - 5); }
      else if (e.code === 'Escape') closeMusicStage();
      return;
    }

    if (!playerOpen) return;
    if (pState.locked) { if (e.code === 'Escape' && appState.kidsLockMode === 'standard') unlockKidsLock(); return; }
    if (e.code === 'Escape') { goBack(); return; }

    const norm = appState.gestures.normalSeekSec || 10;
    const fine = appState.gestures.fineSeekSec || 2;
    if (combo === kb.playPause) { e.preventDefault(); toggleVideoPlay(); }
    else if (combo === kb.fineSeekFwd) { e.preventDefault(); if (isFinite(videoEl.duration)) { videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + fine); toast(`+${fine}s`, 900); } }
    else if (combo === kb.fineSeekBack) { e.preventDefault(); videoEl.currentTime = Math.max(0, videoEl.currentTime - fine); toast(`−${fine}s`, 900); }
    else if (combo === kb.seekFwd) { e.preventDefault(); if (isFinite(videoEl.duration)) { videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + norm); } }
    else if (combo === kb.seekBack) { e.preventDefault(); videoEl.currentTime = Math.max(0, videoEl.currentTime - norm); }
    else if (combo === kb.volUp) { e.preventDefault(); setVolume(pState.volume + 5); }
    else if (combo === kb.volDown) { e.preventDefault(); setVolume(pState.volume - 5); }
    else if (combo === kb.mute) { e.preventDefault(); $('btn-mute').click(); }
    else if (combo === kb.speedUp) { e.preventDefault(); pState.baseRate = Math.min(5, Number((pState.baseRate + 0.25).toFixed(2))); videoEl.playbackRate = pState.baseRate; $('btn-speed-quick').textContent = `${pState.baseRate}x`; }
    else if (combo === kb.speedDown) { e.preventDefault(); pState.baseRate = Math.max(0.25, Number((pState.baseRate - 0.25).toFixed(2))); videoEl.playbackRate = pState.baseRate; $('btn-speed-quick').textContent = `${pState.baseRate}x`; }
    else if (combo === kb.fullscreen) { e.preventDefault(); toggleFullscreen(); }
    else if (combo === kb.pip) { e.preventDefault(); toggleMiniPiP(); }
    else if (combo === kb.aspect) { e.preventDefault(); $('btn-aspect').click(); }
    else if (combo === kb.zoomReset) { e.preventDefault(); $('btn-zoom-reset').click(); }
    else if (combo === kb.rotate) { e.preventDefault(); $('btn-rotate').click(); }
    else if (combo === kb.subtitles) { e.preventDefault(); $('btn-sub-drawer').click(); }
    else if (combo === kb.equalizer) { e.preventDefault(); $('btn-eq-drawer').click(); }
    else if (combo === kb.abLoop) { e.preventDefault(); cycleAbLoop(); }
    else if (combo === kb.kidsLock) { e.preventDefault(); activateKidsLock(); }
    else if (combo === kb.screenshot) { e.preventDefault(); captureScreenshot(); }
    else if (combo === kb.nextTrack) { e.preventDefault(); playNextVideo(); }
    else if (combo === kb.prevTrack) { e.preventDefault(); playPrevVideo(); }
    else if (combo === kb.toggleHud) { e.preventDefault(); if (playerStage.classList.contains('hud-hidden')) showHudTemporary(); else playerStage.classList.add('hud-hidden'); }
  });

  (async () => { await loadPersistedState(); initBatteryAndClock(); startAmbientCanvas(); await initLibrary(); })();
})();
