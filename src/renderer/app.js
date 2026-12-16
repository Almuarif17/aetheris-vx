// Aetheris VX v2.3.0 — Ultra-Fast Commercial 3D Media & Sonic Core
(() => {
  const desktop = window.aetherisDesktop || null;
  const isDesktop = Boolean(desktop && desktop.isDesktop);
  const I = window.VXIcons || {};
  const TH = window.AetherisThemes;
  const PRO = window.AetherisPro;

  const ico = (name, cls = '') => `<span class="vx-ico ${cls}">${I[name] || ''}</span>`;
  const hydrateIcons = (root = document) => {
    root.querySelectorAll('[data-icon]').forEach(el => { const k = el.getAttribute('data-icon'); if (I[k]) el.innerHTML = I[k]; });
  };
  const naturalCompare = (a, b) => String(a || '').localeCompare(String(b || ''), undefined, { numeric: true, sensitivity: 'base' });
  const assetUrl = (file) => (isDesktop ? `../../assets/${file}` : `/assets/${file}`);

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
  const GRID_SHAPES = [
    { id: 'curved', label: 'Curved' },
    { id: 'rect', label: 'Rectangular' },
    { id: 'circle', label: 'Circular' },
    { id: 'triangle', label: 'Triangular' },
    { id: 'cassette', label: 'Cassette' },
    { id: 'tv', label: 'TV Cinema' }
  ];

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
    cycleTheme:  { key: 'KeyT',             label: 'Cycle Theme',                 cat: 'Interface' }
  };

  function encodeKeyEvent(e) {
    if (['ControlLeft','ControlRight','ShiftLeft','ShiftRight','AltLeft','AltRight','MetaLeft','MetaRight'].includes(e.code)) return null;
    const p = []; if (e.ctrlKey || e.metaKey) p.push('Ctrl'); if (e.shiftKey) p.push('Shift'); if (e.altKey) p.push('Alt'); p.push(e.code); return p.join('+');
  }
  function formatKeyCombo(c) {
    if (!c) return 'Unbound';
    return c.split('+').map(t => t === 'Space' ? 'SPACE' : t.startsWith('Key') ? t.slice(3) : t.startsWith('Digit') ? t.slice(5) : ({ ArrowLeft:'←', ArrowRight:'→', ArrowUp:'↑', ArrowDown:'↓', BracketLeft:'[', BracketRight:']', Comma:',' })[t] || t).join(' + ');
  }

  function makeSecCfg(viewMode = 'grid') {
    return { viewMode, gridShape: 'curved', sortBy: 'name', sortOrder: 'asc', filter: 'all', previewMode: 'hover' };
  }

  const DEFAULT_STATE = {
    theme: 'obsidian-forge',
    sidebarCollapsed: false,
    // Strictly isolated per-section view, shape, sort & preview config!
    sectionConfigs: {
      folders: makeSecCfg('grid'),
      videos: makeSecCfg('grid'),
      audio: makeSecCfg('list'),
      playlists: makeSecCfg('grid'),
      vault: makeSecCfg('grid')
    },
    libraryZoom: 100,
    cardFields: { cover: true, duration: true, resolution: true, size: true, resume: true },
    detachedShape: 'curved', // rectangular | curved | rounded | circular
    folders: [],
    resumeMap: {},
    playMetaMap: {},         // itemId -> { lastPlayed, count }
    watchedMap: {},
    sectionRecents: {},      // sectionKey -> [itemId1, itemId2, ...] (for Drop-Cap Spotlight!)
    lastPlayedVideo: null,
    lastPlayedMusic: null,
    lastPlayedByFolder: {},
    favorites: [],
    history: [],
    streamHistory: [
      { title: 'Big Buck Bunny (MP4 Sample)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
      { title: 'Sintel Trailer (MP4 Sample)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' }
    ],
    // Vault access gate + owner recovery (file obfuscation is not encryption).
    vaultAuth: { passHash: '', question: '', answerHash: '', recoveryKeyHash: '' },
    vaultEntries: {},        // itemId -> { originalName, originalExt, cloakedPath, originalFolder, kind, size }
    vaultIds: [],
    videoSubStore: {},
    decoder: 'HW+',
    gpuBackend: 'auto', // auto | gl (Fixes Win11 24H2/25H2 D3D11 stalls!) | d3d11on12 | software
    customCodecPath: '',
    updateFeedUrl: 'https://github.com/Almuarif17/aetheris-vx/releases/latest/download/',
    eqPreset: 'Flat', eqEnabled: false, eqBands: [0,0,0,0,0,0,0,0,0,0], nightMode: false,
    musicFade: true, musicFadeSec: 1.0,
    gestures: { tapAction: 'play', holdToSpeed: true, normalSeekSec: 10, fineSeekSec: 2, hudAutoHideSec: 3 },
    hudConfig: {
      opacity: 92, thickness: 'standard',
      items: { decoder:true, speed:true, bgAudio:true, detach:true, pip:true, kidsLock:true, abLoop:true, screenshot:true, record:true, subNav:true, aspect:true, zoom:true, rotate:true }
    },
    statusOverlay: { showClock: true, showBattery: true, format24h: false, position: 'top-right', fontSize: 12, opacity: 72, offsetPx: 14 },
    subStyle: { enabled:true, fontFamily:"'Segoe UI Variable','Inter',sans-serif", size:24, weight:700, color:'#ffffff', outlineColor:'#000000', outlineWidth:2, shadow:true, bgColor:'#040812', bgOpacity:0.58, align:'center', bottomPct:12, lineHeight:1.38, italic:false, offsetSec:0, speedFactor:1.0 },
    kidsLockMode: 'corners',
    keybindings: Object.fromEntries(Object.entries(DEFAULT_KEYBINDINGS).map(([k, v]) => [k, v.key]))
  };

  let appState = structuredClone(DEFAULT_STATE);
  let mediaLibrary = [];
  let recordedClips = [];
  let coverCache = new Map();
  let previewObserver = null;
  let activeView = 'folders';
  let activeFavTab = 'favorites'; // favorites | recorded
  let navHistory = [];
  let activeSettingsTab = 'appearance';
  let activeFolderFilter = null;
  let searchQuery = '';
  let vaultUnlocked = false;
  let codecStatus = { available: false, path: '' };
  let recordingAction = null;
  let updateState = { state: 'idle', message: 'Connected to Almuarif17/aetheris-vx Delta Feed.' };

  // Click-and-Hold Multi-Select State
  let selectedIds = new Set();
  let transferMode = 'copy'; // copy | cut
  let transferTab = 'parental'; // parental | all

  // Player Runtime State
  let currentItem = null, currentQueue = [], currentQueueIndex = -1;
  let playerOpen = false, bgVideoAudioActive = false, miniPiPActive = false;
  let drawerOpen = false, drawerTab = 'eq', hudTimer = null, gaugeTimer = null;
  let overlayHaltReasons = new Set(), wasPlayingBeforeHalt = false;
  let musicStageOpen = false, musicQueue = [], musicIndex = -1, currentMusicItem = null;
  let musicShuffle = false, musicRepeat = 'all';
  let batteryInfo = { supported: false, level: 100, charging: false };

  const pState = {
    volume: 100, lastNonZeroVol: 100, brightness: 100, contrast: 100, saturate: 100,
    blueShield: false, zoom: 1.0, panX: 0, panY: 0, rotate: 0, flipH: false, flipV: false,
    aspectIdx: 0, baseRate: 1.0, holdActive: false, preservePitch: true,
    abA: null, abB: null, sleepEndMs: 0, sleepEndOfVideo: false, sleepInterval: null,
    locked: false, cornerStep: 1, subTracks: [], activeSubIds: [], parsedSubMap: new Map()
  };

  const $ = (id) => document.getElementById(id);
  const videoEl = $('video-el'), musicEl = $('music-el');
  const playerStage = $('player-stage'), musicStage = $('music-stage');
  const mainStage = $('main-stage'), subtitleBox = $('subtitle-box'), subtitleLayer = $('subtitle-layer');
  const playerDrawer = $('player-drawer');

  if (isDesktop) document.body.classList.add('desktop-native');
  else { $('brand-icon-img').src = '/assets/icon-256.png'; $('sidebar-icon-img').src = '/assets/icon-256.png'; $('env-badge').textContent = 'v2.3.0 • PREVIEW'; }
  hydrateIcons(document);
  PRO.initTooltips();

  // ---- HELPERS ----
  function fmtTime(sec) { if (!isFinite(sec) || sec < 0) return '00:00'; const s = Math.floor(sec), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60, p = n => String(n).padStart(2, '0'); return h > 0 ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`; }
  function fmtSize(b) { if (!b) return '—'; const u = ['B','KB','MB','GB','TB']; let i = 0, v = b; while (v >= 1024 && i < 4) { v /= 1024; i++; } return `${v.toFixed(i >= 2 ? 1 : 0)} ${u[i]}`; }
  function esc(str) { return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function hexToRgba(hex, a) { const h = (hex || '#040812').replace('#',''), n = parseInt(h.length === 3 ? h.split('').map(c => c+c).join('') : h, 16) || 0; return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`; }
  function toast(msg, ms = 2200) { const r = $('toast-rack'), el = document.createElement('div'); el.className = 'toast-msg'; el.textContent = msg; r.appendChild(el); setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.2s'; setTimeout(() => el.remove(), 220); }, ms); }
  function getThemeAccentPair() { const cs = getComputedStyle(document.documentElement); return [cs.getPropertyValue('--shard-a').trim() || '#00e5ff', cs.getPropertyValue('--shard-b').trim() || '#8b5cf6']; }

  function getSecCfg(sec = activeView) {
    if (!appState.sectionConfigs[sec]) appState.sectionConfigs[sec] = makeSecCfg(sec === 'audio' ? 'list' : 'grid');
    return appState.sectionConfigs[sec];
  }
  function getRecentKey() {
    if (activeView === 'folders' && activeFolderFilter) return `folder:${activeFolderFilter}`;
    return `sec:${activeView}`;
  }
  function recordRecentOpen(item) {
    const keys = [`sec:${item.kind === 'audio' ? 'audio' : 'videos'}`, 'sec:folders'];
    if (item.folder) keys.push(`folder:${item.folder}`);
    if (appState.vaultIds.includes(item.id)) keys.push('sec:vault');
    for (const k of keys) {
      const prev = appState.sectionRecents[k] || [];
      appState.sectionRecents[k] = [item.id, ...prev.filter(x => x !== item.id)].slice(0, 6);
    }
    const pm = appState.playMetaMap[item.id] || { count: 0, lastPlayed: 0 };
    appState.playMetaMap[item.id] = { count: pm.count + 1, lastPlayed: Date.now() };
  }

  async function hashSecret(txt) {
    const clean = String(txt || '').trim();
    if (isDesktop && desktop.hashSecret) return desktop.hashSecret(clean);
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('AetherisVX::Salt::2026::' + clean));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // ---- DETACHED FLOATING OVERLAY & SESSION RECORDER ----
  const detachedOverlay = PRO.createDetachedOverlay({
    videoEl,
    mainViewport: $('video-viewport'),
    onDetached: () => {
      playerOpen = false;
      playerStage.classList.remove('open');
      document.body.classList.remove('stage-active');
      toast('Detached floating overlay — browse freely!');
      renderView();
    },
    onReturned: () => {
      playerOpen = true;
      document.body.classList.add('stage-active');
      playerStage.classList.add('open');
      showHudTemporary();
    },
    onClosed: () => {
      closeVideoPlayer(false);
    }
  });
  $('det-play-btn').onclick = () => toggleVideoPlay();
  $('det-mute-btn').onclick = () => setVolume(pState.volume > 0 ? 0 : (pState.lastNonZeroVol || 100));

  const sessionRecorder = PRO.createRecorder({
    videoEl, isDesktop, desktop, toast,
    onSaved: (recItem) => {
      if (recItem) {
        recordedClips.unshift(recItem);
        if (!mediaLibrary.some(m => m.id === recItem.id)) mediaLibrary.unshift(recItem);
        updateSidebarCounts();
      }
    }
  });

  function openRecordStartPicker() {
    if (sessionRecorder.isRecording()) { sessionRecorder.stop(); return; }
    if (!currentItem) return toast('No video loaded');
    beginVideoHalt('modal');
    const cur = videoEl.currentTime || 0;
    const box = $('modal-box');
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <strong class="display-font" style="color:#ff4769">Record Video Clip Session</strong>
        <button class="vx-btn sm sq" id="rc-cancel">${ico('close','sm')}</button>
      </div>
      <p style="font-size:12.5px;color:var(--text-dim);margin:0 0 14px">
        Choose where to begin recording. The recording timer &amp; controls stay completely outside the saved clip. Saved automatically to <strong>Videos\\Aetheris VX Recordings</strong> and listed under <strong>Favorites → Recorded</strong>.
      </p>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button class="vx-btn primary" id="rc-cur">${ico('record','sm')} Start from Current Position (${fmtTime(cur)})</button>
        <button class="vx-btn" id="rc-beg">${ico('prev','sm')} Start from Beginning (00:00)</button>
        <div style="display:flex;gap:8px;align-items:center;margin-top:4px">
          <input class="recessed-input mono" id="rc-sec" type="number" min="0" max="${Math.floor(videoEl.duration || 3600)}" value="${Math.floor(cur)}" style="width:110px" />
          <button class="vx-btn sm" id="rc-custom" style="flex:1">Start at Custom Second</button>
        </div>
      </div>`;
    $('modal-backdrop').classList.add('open');
    const closeM = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); };
    $('rc-cancel').onclick = closeM;
    $('rc-cur').onclick = () => { closeM(); sessionRecorder.startNow(currentItem, cur); };
    $('rc-beg').onclick = () => { closeM(); sessionRecorder.startNow(currentItem, 0); };
    $('rc-custom').onclick = () => { const s = Number($('rc-sec').value) || 0; closeM(); sessionRecorder.startNow(currentItem, s); };
  }

  // ---- NATIVE WINDOWS 11 TITLEBAR SYNC + 18 THEMES ----
  function syncNativeTitleBar(docLabel) {
    const label = docLabel || 'Media Library';
    const el = $('titlebar-doc-title'); if (el) el.textContent = label;
    if (isDesktop && desktop.setTitleBarTheme) {
      const th = TH.resolve(appState.theme);
      const pal = th.titlebar || { color: '#080d1a', symbolColor: '#7a92b5' };
      desktop.setTitleBarTheme({ color: pal.color, symbolColor: pal.symbolColor, title: `Aetheris VX — ${label}` }).catch(() => {});
    }
  }

  function applyTheme(themeId, notify = true) {
    appState.theme = themeId || 'obsidian-forge';
    const resolved = TH.apply(appState.theme);
    document.querySelectorAll('.theme-orb').forEach(b => b.classList.toggle('active', b.dataset.themePick === appState.theme));
    syncNativeTitleBar($('titlebar-doc-title')?.textContent || 'Media Library');
    persistState();
    if (notify) toast(`Theme: ${resolved.name}`);
    if (activeView === 'settings' && activeSettingsTab === 'appearance') renderView();
  }
  function cycleTheme() {
    const idx = TH.LIST.findIndex(t => t.id === appState.theme);
    applyTheme(TH.LIST[(idx + 1) % TH.LIST.length].id, true);
  }

  // ---- HUD CONFIG & CLOCK/BATTERY ----
  function applyHudConfig() {
    const hc = appState.hudConfig;
    document.documentElement.style.setProperty('--hud-opacity', String(Math.max(0.2, Math.min(1, (hc.opacity || 92) / 100))));
    document.documentElement.style.setProperty('--hud-pad-y', ({ compact:'6px', standard:'11px', large:'16px' })[hc.thickness] || '11px');
    document.querySelectorAll('[data-hud-item]').forEach(el => {
      const k = el.getAttribute('data-hud-item');
      el.classList.toggle('hidden', hc.items && hc.items[k] === false);
    });
  }
  function applyStatusOverlayStyle() {
    const st = appState.statusOverlay, badge = $('video-status-badge');
    badge.style.display = (st.showClock || st.showBattery) ? 'inline-flex' : 'none';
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
    if (st.showClock) $('status-clock').textContent = new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit', hour12: !st.format24h });
    if (st.showBattery) {
      $('status-battery').innerHTML = batteryInfo.supported
        ? `${batteryInfo.charging ? `<span class="vx-ico sm bat-charging">${I.bolt}</span>` : ''}<span>${batteryInfo.level}%</span>`
        : `<span class="vx-ico sm bat-charging">${I.bolt}</span><span>AC</span>`;
    }
  }
  function initBatteryAndClock() {
    if (navigator.getBattery) {
      navigator.getBattery().then(bat => {
        const sync = () => { batteryInfo = { supported:true, level:Math.round(bat.level*100), charging:Boolean(bat.charging) }; refreshClockAndBattery(); };
        sync(); bat.addEventListener('levelchange', sync); bat.addEventListener('chargingchange', sync);
      }).catch(() => {});
    }
    refreshClockAndBattery(); setInterval(refreshClockAndBattery, 15000);
  }

  // ---- OVERLAY / MINIMIZE SILENT HALT ----
  function beginVideoHalt(reason) {
    if (!playerOpen || bgVideoAudioActive) return;
    if (overlayHaltReasons.size === 0) { wasPlayingBeforeHalt = !videoEl.paused; if (wasPlayingBeforeHalt) videoEl.pause(); }
    overlayHaltReasons.add(reason);
  }
  function endVideoHalt(reason) {
    overlayHaltReasons.delete(reason);
    if (!playerOpen || bgVideoAudioActive) { overlayHaltReasons.clear(); wasPlayingBeforeHalt = false; return; }
    if (overlayHaltReasons.size === 0 && wasPlayingBeforeHalt) { wasPlayingBeforeHalt = false; videoEl.play().catch(() => {}); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) beginVideoHalt('minimized'); else endVideoHalt('minimized'); });

  function updateSystemMediaSession(item, kind) {
    if (!('mediaSession' in navigator) || !item) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: item.title || item.name, artist: item.artist || item.folderName || 'Aetheris VX', album: 'Aetheris VX v2.3', artwork: [{ src: item.thumbUrl || assetUrl('icon-256.png'), sizes:'256x256', type:'image/png' }] });
      navigator.mediaSession.setActionHandler('play', () => kind === 'audio' ? toggleMusicPlay(true) : toggleVideoPlay(true));
      navigator.mediaSession.setActionHandler('pause', () => kind === 'audio' ? toggleMusicPlay(false) : toggleVideoPlay(false));
      navigator.mediaSession.setActionHandler('previoustrack', () => kind === 'audio' ? playPrevMusic() : playPrevVideo());
      navigator.mediaSession.setActionHandler('nexttrack', () => kind === 'audio' ? playNextMusic() : playNextVideo());
    } catch {}
  }

  // ---- ZOOM, SIDEBAR & PERSISTENCE ----
  function applyLibraryZoom(val) {
    const z = Math.max(60, Math.min(165, Math.round(Number(val) || 100)));
    appState.libraryZoom = z; const f = z / 100;
    document.documentElement.style.setProperty('--grid-min', `${Math.round(255 * f)}px`);
    document.documentElement.style.setProperty('--list-thumb', `${Math.round(148 * f)}px`);
    document.documentElement.style.setProperty('--list-font', `${(13.5 * (0.86 + f * 0.14)).toFixed(1)}px`);
    if ($('lib-zoom-slider')) $('lib-zoom-slider').value = String(z);
    if ($('lib-zoom-pct')) $('lib-zoom-pct').textContent = `${z}%`;
    persistState();
  }
  function applySidebarCollapsed() { $('sidebar').classList.toggle('collapsed', Boolean(appState.sidebarCollapsed)); }

  async function loadPersistedState() {
    let loaded = {};
    try { loaded = isDesktop ? ((await desktop.loadState()) || {}) : JSON.parse(localStorage.getItem('aetheris_vx_state_v23') || '{}'); } catch {}
    appState = {
      ...structuredClone(DEFAULT_STATE), ...loaded,
      sectionConfigs: { ...DEFAULT_STATE.sectionConfigs, ...(loaded.sectionConfigs || {}) },
      cardFields: { ...DEFAULT_STATE.cardFields, ...(loaded.cardFields || {}) },
      vaultAuth: { ...DEFAULT_STATE.vaultAuth, ...(loaded.vaultAuth || {}) },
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
    AetherisAudio.setBands(appState.eqBands); AetherisAudio.setEqEnabled(appState.eqEnabled); AetherisAudio.setNightMode(appState.nightMode);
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
      else { try { localStorage.setItem('aetheris_vx_state_v23', JSON.stringify(appState)); } catch {} }
    }, 500);
  }

  // ---- FAST COVER EXTRACTOR (NEVER RUNS DURING PLAYBACK!) ----
  const thumbQueue = []; let thumbBusy = false;
  function enqueueCoverExtraction(item) {
    if (!appState.cardFields.cover || item.kind !== 'video' || item.thumbUrl || coverCache.has(item.id)) return;
    const src = item.previewUrl || item.url; if (!src || thumbQueue.some(q => q.id === item.id)) return;
    thumbQueue.push({ id: item.id, src }); processThumbQueue();
  }
  function processThumbQueue() {
    if (thumbBusy || !thumbQueue.length || playerOpen || musicStageOpen) return;
    thumbBusy = true; const job = thumbQueue.shift();
    const v = document.createElement('video'); v.muted = true; v.crossOrigin = 'anonymous'; v.preload = 'metadata'; v.src = job.src;
    const done = () => { v.removeAttribute('src'); v.load(); thumbBusy = false; setTimeout(processThumbQueue, 60); };
    const t = setTimeout(done, 2800);
    v.onloadeddata = () => { try { v.currentTime = isFinite(v.duration) && v.duration > 2 ? 2.2 : 0.2; } catch { done(); } };
    v.onseeked = () => {
      clearTimeout(t);
      try {
        const cv = document.createElement('canvas'); cv.width = 340; cv.height = Math.max(130, Math.round((v.videoHeight / Math.max(1, v.videoWidth)) * 340) || 192);
        cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
        const url = cv.toDataURL('image/jpeg', 0.68); coverCache.set(job.id, url);
        mainStage.querySelectorAll(`.media-card[data-play-id="${CSS.escape(job.id)}"] img.cover-img, .dropcap-card[data-play-id="${CSS.escape(job.id)}"] img.cover-img`).forEach(img => {
          img.src = url; img.classList.remove('hidden'); img.parentElement.querySelector('.media-thumb-fallback')?.classList.add('hidden');
        });
      } catch {}
      done();
    };
    v.onerror = () => { clearTimeout(t); done(); };
  }

  // ---- SINGLE SHARED HOVER-PREVIEW VIDEO ELEMENT (ZERO GPU DECODER SLOT STARVATION!) ----
  const sharedPreviewVid = document.createElement('video');
  sharedPreviewVid.className = 'preview-vid';
  sharedPreviewVid.muted = true;
  sharedPreviewVid.playsInline = true;
  sharedPreviewVid.preload = 'none';
  let activePreviewCard = null;

  function releaseSharedPreview() {
    if (activePreviewCard) {
      activePreviewCard.classList.remove('previewing');
      activePreviewCard = null;
    }
    sharedPreviewVid.pause();
    sharedPreviewVid.ontimeupdate = null;
    sharedPreviewVid.removeAttribute('src');
    sharedPreviewVid.load(); // Frees GPU NVDEC/QuickSync/VCN decoder & VRAM immediately!
    if (sharedPreviewVid.parentNode) sharedPreviewVid.parentNode.removeChild(sharedPreviewVid);
  }

  function setupLiveGridPreviews(container, secCfg) {
    if (previewObserver) { previewObserver.disconnect(); previewObserver = null; }
    releaseSharedPreview();
    const mode = secCfg.previewMode || 'hover';
    if (mode === 'static') return;

    const startCard = (c) => {
      if (playerOpen || musicStageOpen || selectedIds.size) return;
      const url = c.dataset.previewUrl;
      if (!url || activePreviewCard === c) return;
      releaseSharedPreview();
      const thumb = c.querySelector('.media-thumb');
      if (!thumb) return;
      activePreviewCard = c;
      thumb.appendChild(sharedPreviewVid);
      sharedPreviewVid.src = url;
      sharedPreviewVid.currentTime = 0;
      sharedPreviewVid.play().then(() => { if (activePreviewCard === c) c.classList.add('previewing'); }).catch(() => {});
      sharedPreviewVid.ontimeupdate = () => { if (sharedPreviewVid.currentTime >= 4.5) sharedPreviewVid.currentTime = 0; };
    };

    // Single delegated pointerover/pointerout on container (0 per-card listeners!)
    container.onpointerover = (e) => {
      const c = e.target.closest('.media-card[data-preview-url]');
      if (c && c !== activePreviewCard) startCard(c);
    };
    container.onpointerout = (e) => {
      if (activePreviewCard && !activePreviewCard.contains(e.relatedTarget)) releaseSharedPreview();
    };
  }
  function pauseAllGridPreviews() { releaseSharedPreview(); }

  // ---- NAVIGATION & BACKSPACE ----
  function navigateTo(view, folder = null, pushHist = true) {
    selectedIds.clear();
    $('transfer-split').classList.remove('open');
    if (pushHist && (view !== activeView || folder !== activeFolderFilter)) {
      navHistory.push({ view: activeView, folder: activeFolderFilter });
      if (navHistory.length > 25) navHistory.shift();
    }
    activeView = view; activeFolderFilter = folder;
    renderView();
  }
  function goBack() {
    if ($('transfer-split').classList.contains('open')) { $('transfer-split').classList.remove('open'); return; }
    if (selectedIds.size) { selectedIds.clear(); renderView(); return; }
    if ($('modal-backdrop').classList.contains('open')) { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); return; }
    if (playerOpen) { if (miniPiPActive) return exitMiniPiP(); if (drawerOpen) return closeDrawer(); return closeVideoPlayer(false); }
    if (musicStageOpen) return closeMusicStage();
    if (activeFolderFilter) { activeFolderFilter = null; renderView(); return; }
    if (navHistory.length) { const p = navHistory.pop(); activeView = p.view; activeFolderFilter = p.folder; renderView(); }
    else if (activeView !== 'folders') { activeView = 'folders'; activeFolderFilter = null; renderView(); }
  }

  // ---- ULTRA-SMART FLOATING QUICK-PLAY FAB (PAGE-STRICT!) ----
  function syncSmartFab(pageItems = []) {
    const fab = $('quick-fab');
    const choices = $('fab-choices');
    const mainIco = $('fab-main-ico');
    const btnVid = $('fab-resume-video');
    const btnMus = $('fab-resume-music');

    if (['settings','about','stream','transfer'].includes(activeView) || (activeView === 'vault' && !vaultUnlocked)) {
      fab.classList.add('hidden'); return;
    }
    fab.classList.remove('hidden');

    if (activeView === 'videos') {
      // Video page ONLY -> no Music choice!
      choices.style.display = 'none';
      mainIco.innerHTML = I.video;
      $('fab-main-btn').setAttribute('data-tip', 'Resume Last Video');
      return;
    }
    if (activeView === 'audio') {
      // Music page ONLY -> Music icon ONLY!
      choices.style.display = 'none';
      mainIco.innerHTML = I.music;
      $('fab-main-btn').setAttribute('data-tip', 'Resume Last Music');
      return;
    }

    // Folders / Subfolder / Favorites / Vault -> Check actual media kinds present!
    const hasVid = pageItems.some(m => m.kind === 'video');
    const hasAud = pageItems.some(m => m.kind === 'audio');
    if (hasVid && hasAud) {
      choices.style.display = 'flex';
      btnVid.classList.remove('hidden'); btnMus.classList.remove('hidden');
      mainIco.innerHTML = I.play;
      $('fab-main-btn').setAttribute('data-tip', 'Hover: Resume Video or Music');
    } else if (hasAud && !hasVid) {
      choices.style.display = 'none';
      mainIco.innerHTML = I.music;
      $('fab-main-btn').setAttribute('data-tip', 'Resume Music in Folder');
    } else {
      choices.style.display = 'none';
      mainIco.innerHTML = I.video;
      $('fab-main-btn').setAttribute('data-tip', 'Resume Video');
    }
  }

  function fabPlayContext(preferredKind = null) {
    const pub = activeView === 'vault' ? getVisibleMedia(true) : getVisibleMedia(false);
    if (activeView === 'folders' && activeFolderFilter) {
      const folderItems = pub.filter(m => m.folder === activeFolderFilter && (!preferredKind || m.kind === preferredKind)).sort((a, b) => naturalCompare(a.name, b.name));
      if (!folderItems.length) return toast('No matching media in this folder');
      const lastId = appState.lastPlayedByFolder[activeFolderFilter];
      launchMediaItem(folderItems.find(m => m.id === lastId) || folderItems[0], folderItems);
      return;
    }
    const kind = preferredKind || (activeView === 'audio' ? 'audio' : 'video');
    const pool = pub.filter(m => m.kind === kind);
    const lastId = kind === 'audio' ? appState.lastPlayedMusic : appState.lastPlayedVideo;
    const target = pool.find(m => m.id === lastId) || pool[0];
    if (target) launchMediaItem(target, kind === 'audio' ? pool : pool.filter(x => x.folder === target.folder));
    else toast(`No ${kind} available`);
  }
  $('fab-resume-video').onclick = () => fabPlayContext('video');
  $('fab-resume-music').onclick = () => fabPlayContext('audio');
  $('fab-main-btn').onclick = () => {
    const pub = getVisibleMedia(false);
    if (activeView === 'audio') return fabPlayContext('audio');
    if (activeView === 'folders' && activeFolderFilter) {
      const items = pub.filter(m => m.folder === activeFolderFilter);
      const onlyAud = items.length && items.every(m => m.kind === 'audio');
      return fabPlayContext(onlyAud ? 'audio' : 'video');
    }
    fabPlayContext('video');
  };

  // ---- .AVXV VAULT ENGINE (HEADER OBFUSCATION / RESTORE / APP ACCESS GATE / OWNER RECOVERY) ----
  async function cloakItemsToVault(items) {
    if (!appState.vaultAuth.passHash) {
      toast('Set up your Vault Password first!');
      navigateTo('vault');
      return;
    }
    for (const item of items) {
      if (appState.vaultIds.includes(item.id)) continue;
      if (isDesktop && item.path && !item.isDemo && desktop.vaultCloakFile) {
        try {
          const res = await desktop.vaultCloakFile(item.path);
          appState.vaultEntries[item.id] = {
            originalName: res.originalName, originalExt: res.originalExt,
            cloakedPath: res.cloakedPath, originalFolder: item.folder, kind: item.kind, size: item.size
          };
          item.path = res.cloakedPath;
          item.cloakedPath = res.cloakedPath;
          item.isVaultCloaked = true;
        } catch (e) { toast('Vault lock failed: ' + e.message); continue; }
      }
      appState.vaultIds.push(item.id);
    }
    selectedIds.clear();
    persistState(); updateSidebarCounts(); renderView();
    toast('Protected & cloaked into .avxv Vault');
  }

  async function restoreItemsFromVault(items) {
    for (const item of items) {
      const entry = appState.vaultEntries[item.id];
      if (isDesktop && entry?.cloakedPath && desktop.vaultRestoreFile) {
        try {
          const restored = await desktop.vaultRestoreFile(entry.cloakedPath, entry.originalName);
          item.path = restored; item.isVaultCloaked = false; delete item.cloakedPath;
        } catch {}
      }
      delete appState.vaultEntries[item.id];
      appState.vaultIds = appState.vaultIds.filter(id => id !== item.id);
    }
    selectedIds.clear();
    persistState(); updateSidebarCounts(); renderView();
    toast('Restored from .avxv Vault');
  }

  function promptPasswordForExternalAvxv(filePath) {
    const box = $('modal-box');
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <strong class="display-font" style="color:var(--accent-1)">🔒 Protected .AVXV Vault File</strong>
        <button class="vx-btn sm sq" id="av-cancel">${ico('close','sm')}</button>
      </div>
      <p style="font-size:12.5px;color:var(--text-dim);margin:0 0 12px">Enter your Vault Password to open this file in Aetheris VX. .AVXV uses reversible header obfuscation, not cryptographic encryption; do not use it to protect sensitive data.</p>
      <input class="recessed-input" id="av-pass" type="password" placeholder="Enter Vault Password..." style="width:100%;margin-bottom:12px" />
      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button class="vx-btn primary sm" id="av-unlock">Unlock &amp; Play</button>
      </div>`;
    $('modal-backdrop').classList.add('open');
    $('av-cancel').onclick = () => $('modal-backdrop').classList.remove('open');
    $('av-unlock').onclick = async () => {
      const h = await hashSecret($('av-pass').value);
      if (h !== appState.vaultAuth.passHash) return toast('Wrong Vault Password');
      vaultUnlocked = true;
      $('modal-backdrop').classList.remove('open');
      const entry = Object.values(appState.vaultEntries).find(e => e.cloakedPath === filePath);
      const item = {
        id: 'avxv-' + Date.now(), name: entry?.originalName || filePath.split(/[\\/]/).pop(),
        title: (entry?.originalName || 'Vault Media').replace(/\.[^.]+$/, ''),
        path: filePath, folder: filePath.split(/[\\/]/).slice(0, -1).join('\\'),
        folderName: 'Privacy Vault', ext: entry?.originalExt || 'MP4', kind: entry?.kind || 'video', size: entry?.size || 0, isVaultCloaked: true
      };
      openVideoPlayerWithItem(item, [item]);
    };
  }

  // ---- LIBRARY INIT ----
  async function initLibrary() {
    mediaLibrary = [];
    if (isDesktop) {
      const ver = await desktop.getAppVersion();
      $('env-badge').textContent = `v${ver} • WIN11 x64`;
      codecStatus = await desktop.probeCodecStatus(appState.customCodecPath);
      desktop.onUpdateStatus(p => { updateState = p; toast(p.message, 3200); if (activeView === 'settings' && activeSettingsTab === 'updates') renderView(); });
      const drives = await desktop.getSystemDrives();
      if (drives?.length) {
        $('drives-section').classList.remove('hidden');
        $('drives-list').innerHTML = drives.map(d => `<button class="nav-item drive-btn" data-drive="${esc(d.path)}" data-tip="Scan ${esc(d.name)}">${ico('drive')}<span class="nav-label">${esc(d.name)}</span></button>`).join('');
        $('drives-list').querySelectorAll('.drive-btn').forEach(b => b.onclick = () => addAndScanFolders([b.dataset.drive]));
      }
      if (!appState.folders.length) { appState.folders = (await desktop.getDefaultFolders()).map(d => d.path); persistState(); }
      const demos = await desktop.getDemoMediaList(); if (demos?.length) mediaLibrary.push(...demos);
      const scanned = await desktop.scanFolders(appState.folders);
      for (const item of scanned) { if (!mediaLibrary.some(m => m.path === item.path)) mediaLibrary.push(item); }
      // Hydrate cloaked .avxv vault items into mediaLibrary (hidden from main views!)
      for (const [id, ent] of Object.entries(appState.vaultEntries || {})) {
        if (!mediaLibrary.some(m => m.id === id)) {
          mediaLibrary.push({
            id, name: ent.originalName, title: ent.originalName.replace(/\.[^.]+$/, ''),
            path: ent.cloakedPath, cloakedPath: ent.cloakedPath, isVaultCloaked: true,
            folder: ent.originalFolder, folderName: 'Privacy Vault', ext: ent.originalExt || 'MP4', kind: ent.kind || 'video', size: ent.size || 0
          });
        }
      }
      if (desktop.getRecordings) recordedClips = (await desktop.getRecordings()) || [];
      const initFiles = await desktop.getInitialFiles(); if (initFiles?.length) openExternalFilePaths(initFiles);
      desktop.onOpenFile(fp => openExternalFilePaths([fp]));
    } else {
      mediaLibrary.push(
        { id: 'demo-Aetheris_3D_Showcase_1080p.mp4', name: 'Aetheris_3D_Showcase_1080p.mp4', title: 'Aetheris 3D Showcase — Episode 01 (Embedded Subtitles)', url: '/demo/Aetheris_3D_Showcase_1080p.mp4', previewUrl: '/demo/Aetheris_3D_Showcase_1080p.mp4', thumbUrl: '/demo/Aetheris_3D_Showcase_1080p.jpg', folder: 'Aetheris Showcase', folderName: 'Aetheris Showcase', ext: 'MP4', kind: 'video', size: 5120000, mtime: Date.now(), duration: 24, resolution: '1280 × 720', isDemo: true },
        { id: 'demo-Prism_Nebula_Motion.mp4', name: 'Prism_Nebula_Motion.mp4', title: 'Prism Nebula Motion — Episode 02', url: '/demo/Prism_Nebula_Motion.mp4', previewUrl: '/demo/Prism_Nebula_Motion.mp4', folder: 'Aetheris Showcase', folderName: 'Aetheris Showcase', ext: 'MP4', kind: 'video', size: 1880000, mtime: Date.now() - 3600000, duration: 14, resolution: '960 × 540', isDemo: true },
        { id: 'demo-Solaris_Calibration_HDR.mp4', name: 'Solaris_Calibration_HDR.mp4', title: 'Solaris Calibration HDR — Episode 03', url: '/demo/Solaris_Calibration_HDR.mp4', previewUrl: '/demo/Solaris_Calibration_HDR.mp4', folder: 'Aetheris Showcase', folderName: 'Aetheris Showcase', ext: 'MP4', kind: 'video', size: 1850000, mtime: Date.now() - 7200000, duration: 14, resolution: '960 × 540', isDemo: true },
        { id: 'demo-Midnight_Plasma_Pulse.mp3', name: 'Midnight_Plasma_Pulse.mp3', title: 'Midnight Plasma Pulse', artist: 'Aetheris Sonic Core', album: 'Obsidian Sessions', url: '/demo/Midnight_Plasma_Pulse.mp3', folder: 'Aetheris Sonic Sessions', folderName: 'Aetheris Sonic Sessions', ext: 'MP3', kind: 'audio', size: 866000, mtime: Date.now(), duration: 36, resolution: 'MP3 192k', isDemo: true },
        { id: 'demo-Astral_Prism_Drift.mp3', name: 'Astral_Prism_Drift.mp3', title: 'Astral Prism Drift', artist: 'Aetheris Sonic Core', album: 'Obsidian Sessions', url: '/demo/Astral_Prism_Drift.mp3', folder: 'Aetheris Sonic Sessions', folderName: 'Aetheris Sonic Sessions', ext: 'MP3', kind: 'audio', size: 770000, mtime: Date.now() - 1000, duration: 32, resolution: 'MP3 192k', isDemo: true }
      );
      fetch('/api/exe-info').then(r => r.json()).then(info => {
        if (info?.exists) { $('installer-card').classList.remove('hidden'); $('exe-meta-text').textContent = `v${info.version} (${fmtSize(info.size)})`; $('exe-download-link').href = info.downloadUrl; $('exe-download-link').download = info.name; }
      }).catch(() => {});
    }
    updateSidebarCounts(); renderView();
  }

  async function addAndScanFolders(paths) {
    if (!paths?.length) return;
    for (const p of paths) { if (!appState.folders.includes(p)) appState.folders.push(p); }
    persistState();
    if (isDesktop) {
      const scanned = await desktop.scanFolders(appState.folders);
      mediaLibrary = [...mediaLibrary.filter(m => m.isDemo || m.isVaultCloaked), ...scanned];
      updateSidebarCounts(); renderView(); toast(`Library synced (${mediaLibrary.length})`);
    }
  }

  function openExternalFilePaths(paths) {
    if (!paths?.length) return;
    for (const fp of paths) {
      if (fp.toLowerCase().endsWith('.avxv')) { promptPasswordForExternalAvxv(fp); return; }
    }
    const added = [];
    for (const fp of paths) {
      let ex = mediaLibrary.find(m => m.path === fp);
      if (!ex) {
        const name = fp.split(/[\\/]/).pop() || fp, ext = (name.split('.').pop() || 'MP4').toUpperCase();
        const isAud = ['MP3','FLAC','WAV','AAC','M4A','OGG','OPUS','WMA','AIFF'].includes(ext);
        ex = { id:'ext-'+Date.now()+Math.random().toString(36).slice(2,6), name, title:name.replace(/\.[^.]+$/,''), path:fp, folder:fp.slice(0, fp.length-name.length-1)||'Opened', folderName:'Opened', ext, kind:isAud?'audio':'video', size:0, mtime:Date.now() };
        mediaLibrary.unshift(ex);
      }
      added.push(ex);
    }
    updateSidebarCounts(); renderView();
    if (added[0]) launchMediaItem(added[0], added);
  }

  function ingestBrowserFiles(fileList) {
    const items = [], subs = [];
    for (const file of fileList) {
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (['srt','vtt','ass','ssa','smi','sub','sbv','mpl','txt'].includes(ext)) { subs.push(file); continue; }
      if (isDesktop) { const fp = desktop.getPathForFile(file); if (fp) { openExternalFilePaths([fp]); continue; } }
      const isAud = file.type.startsWith('audio/') || ['mp3','flac','wav','aac','m4a','ogg','opus'].includes(ext);
      const url = URL.createObjectURL(file);
      const item = { id:'loc-'+file.name+'-'+file.size, name:file.name, title:file.name.replace(/\.[^.]+$/,''), url, previewUrl:url, folder:'Dropped Media', folderName:'Dropped Media', ext:ext.toUpperCase()||'MEDIA', kind:isAud?'audio':'video', size:file.size, mtime:file.lastModified||Date.now() };
      if (!mediaLibrary.some(m => m.id === item.id)) mediaLibrary.unshift(item);
      items.push(item);
    }
    if (subs.length && currentItem) { const r = new FileReader(); r.onload = () => handleAddOrReplaceSubtitle({ id:'man-'+Date.now(), name:subs[0].name, content:String(r.result||''), embedded:false }); r.readAsText(subs[0]); }
    if (items.length) { updateSidebarCounts(); renderView(); launchMediaItem(items[0], items); }
  }

  function launchMediaItem(item, queue = []) {
    if (!item) return;
    recordRecentOpen(item);
    if (item.folder) appState.lastPlayedByFolder[item.folder] = item.id;
    if (item.kind === 'audio') {
      appState.lastPlayedMusic = item.id;
      const q = queue.length ? queue.filter(x => x.kind === 'audio') : getVisibleMedia(false).filter(x => x.kind === 'audio');
      openMusicWithItem(item, q.length ? q : [item]);
    } else {
      appState.lastPlayedVideo = item.id;
      if (!musicEl.paused) AetherisAudio.fadeOut(musicEl, 0.3);
      if (detachedOverlay.isActive()) detachedOverlay.restoreToMain();
      const fq = queue.length ? queue.filter(x => x.kind === 'video') : mediaLibrary.filter(x => x.folder === item.folder && x.kind === 'video').sort((a, b) => naturalCompare(a.name, b.name));
      openVideoPlayerWithItem(item, fq.length ? fq : [item]);
    }
    persistState();
  }

  function getVisibleMedia(includeVault = false) { return mediaLibrary.filter(m => includeVault ? appState.vaultIds.includes(m.id) : !appState.vaultIds.includes(m.id)); }
  function updateSidebarCounts() {
    const pub = getVisibleMedia(false);
    $('cnt-folders').textContent = new Set(pub.map(m => m.folderName)).size;
    $('cnt-videos').textContent = pub.filter(m => m.kind === 'video').length;
    $('cnt-audio').textContent = pub.filter(m => m.kind === 'audio').length;
    $('cnt-vault').textContent = appState.vaultIds.length;
  }

  // ---- SMART SIDE-SPLIT COPY / CUT FOLDER PICKER (PARENTAL VS ALL FOLDERS!) ----
  async function openTransferSplit(mode) {
    transferMode = mode;
    const selItems = [...selectedIds].map(id => mediaLibrary.find(m => m.id === id)).filter(Boolean);
    if (!selItems.length) return;
    $('ts-title').textContent = `${mode === 'copy' ? 'Copy' : 'Cut / Move'} ${selItems.length} item(s)`;
    $('transfer-split').classList.add('open');
    await renderTransferFolders();
  }

  async function renderTransferFolders() {
    $('ts-mode-parental').classList.toggle('primary', transferTab === 'parental');
    $('ts-mode-all').classList.toggle('primary', transferTab === 'all');
    let folders = [];
    if (transferTab === 'parental') {
      if (isDesktop && desktop.getParentalFolders) folders = await desktop.getParentalFolders();
      else folders = [{ label:'Downloads (Parental)', path:'Downloads' }, { label:'Videos (Parental)', path:'Videos' }, { label:'Documents (Parental)', path:'Documents' }, { label:'Desktop (Parental)', path:'Desktop' }, { label:'Music (Parental)', path:'Music' }];
    } else {
      const seen = new Map();
      for (const m of mediaLibrary) { if (m.folder && !seen.has(m.folder)) seen.set(m.folder, { label: m.folderName, path: m.folder }); }
      folders = [...seen.values()];
    }
    $('ts-folder-list').innerHTML = folders.map(f => `
      <div class="queue-row" data-dest-path="${esc(f.path)}">
        <span class="vx-ico" style="color:var(--accent-1)">${I.folder}</span>
        <div style="min-width:0;flex:1">
          <div style="font-size:13px;font-weight:700">${esc(f.label)}</div>
          <div class="mono" style="font-size:10.5px;color:var(--text-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.path)}</div>
        </div>
      </div>`).join('') || '<p style="font-size:12px;color:var(--text-dim);padding:12px">No folders found.</p>';

    $('ts-folder-list').querySelectorAll('[data-dest-path]').forEach(row => row.onclick = () => executeTransferTo(row.dataset.destPath));
  }

  async function executeTransferTo(destFolder) {
    const selItems = [...selectedIds].map(id => mediaLibrary.find(m => m.id === id)).filter(Boolean);
    const paths = selItems.map(m => m.path).filter(Boolean);
    if (isDesktop && paths.length) {
      try {
        if (transferMode === 'copy') await desktop.copyFiles(paths, destFolder);
        else await desktop.moveFiles(paths, destFolder);
        toast(`${transferMode === 'copy' ? 'Copied' : 'Moved'} ${paths.length} file(s) → ${destFolder.split(/[\\/]/).pop()}`);
        await addAndScanFolders([destFolder]);
      } catch (e) { toast('Transfer failed: ' + e.message); }
    } else {
      toast(`${transferMode === 'copy' ? 'Copied' : 'Moved'} ${selItems.length} item(s) → ${destFolder} (Full disk op in Windows .exe)`);
    }
    selectedIds.clear();
    $('transfer-split').classList.remove('open');
    renderView();
  }

  $('ts-close').onclick = () => $('transfer-split').classList.remove('open');
  $('ts-mode-parental').onclick = () => { transferTab = 'parental'; renderTransferFolders(); };
  $('ts-mode-all').onclick = () => { transferTab = 'all'; renderTransferFolders(); };
  $('ts-pick-custom').onclick = async () => {
    if (isDesktop) { const p = await desktop.pickFolder(); if (p?.[0]) executeTransferTo(p[0]); }
    else toast('Opens native Windows Folder Picker in installed .exe');
  };

  // ---- PER-SECTION SMART SORT & PREVIEW MODAL ----
  function openSmartSortModal() {
    const sc = getSecCfg(activeView), cf = appState.cardFields;
    const box = $('modal-box');
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <strong class="display-font" style="font-size:15px;color:var(--accent-1)">Smart Sort &amp; Preview (${esc(activeView.toUpperCase())} Only)</strong>
        <button class="vx-btn sm sq" id="ss-close">${ico('close','sm')}</button>
      </div>
      <div class="setting-row"><span class="setting-label">Sort By (This Section Only)</span>
        <select class="recessed-select" id="ss-by">
          <option value="name" ${sc.sortBy==='name'?'selected':''}>Name (Natural Episode Order)</option>
          <option value="mtime" ${sc.sortBy==='mtime'?'selected':''}>Date Modified</option>
          <option value="size" ${sc.sortBy==='size'?'selected':''}>File Size</option>
          <option value="duration" ${sc.sortBy==='duration'?'selected':''}>Duration</option>
          <option value="ext" ${sc.sortBy==='ext'?'selected':''}>Format / Codec</option>
          <option value="unwatched" ${sc.sortBy==='unwatched'?'selected':''}>Unwatched First</option>
          <option value="recent" ${sc.sortBy==='recent'?'selected':''}>Recently Played</option>
        </select>
      </div>
      <div class="setting-row"><span class="setting-label">Direction</span>
        <div class="chip-row">
          <button class="vx-btn sm ${sc.sortOrder==='asc'?'primary':''}" id="ss-asc">↑ Asc</button>
          <button class="vx-btn sm ${sc.sortOrder==='desc'?'primary':''}" id="ss-desc">↓ Desc</button>
        </div>
      </div>
      <div class="setting-row"><span class="setting-label">Filter</span>
        <select class="recessed-select" id="ss-filter">
          <option value="all" ${sc.filter==='all'?'selected':''}>All Files</option>
          <option value="unwatched" ${sc.filter==='unwatched'?'selected':''}>Unwatched Only</option>
          <option value="progress" ${sc.filter==='progress'?'selected':''}>In Progress Only</option>
        </select>
      </div>
      <div class="setting-row"><span class="setting-label">Live Preview (This Section)</span>
        <select class="recessed-select" id="ss-prev">
          <option value="hover" ${sc.previewMode==='hover'?'selected':''}>Hover Live Preview (Fastest)</option>
          <option value="auto" ${sc.previewMode==='auto'?'selected':''}>Auto-Play Visible (Max 2)</option>
          <option value="static" ${sc.previewMode==='static'?'selected':''}>Static Cover Only</option>
        </select>
      </div>
      <div style="margin-top:10px"><div class="setting-label" style="margin-bottom:6px">Visible Card Fields</div>
        <div class="chip-row" style="gap:10px">
          <label style="font-size:12px"><input type="checkbox" id="cf-cov" ${cf.cover?'checked':''}/> Cover</label>
          <label style="font-size:12px"><input type="checkbox" id="cf-dur" ${cf.duration?'checked':''}/> Duration</label>
          <label style="font-size:12px"><input type="checkbox" id="cf-res" ${cf.resolution?'checked':''}/> Res/Format</label>
          <label style="font-size:12px"><input type="checkbox" id="cf-sz" ${cf.size?'checked':''}/> Size</label>
          <label style="font-size:12px"><input type="checkbox" id="cf-rm" ${cf.resume?'checked':''}/> Resume Bar</label>
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="vx-btn primary sm" id="ss-apply">Apply to ${esc(activeView)}</button></div>`;
    $('modal-backdrop').classList.add('open');
    $('ss-close').onclick = () => $('modal-backdrop').classList.remove('open');
    $('ss-asc').onclick = () => { sc.sortOrder = 'asc'; $('ss-asc').classList.add('primary'); $('ss-desc').classList.remove('primary'); };
    $('ss-desc').onclick = () => { sc.sortOrder = 'desc'; $('ss-desc').classList.add('primary'); $('ss-asc').classList.remove('primary'); };
    $('ss-apply').onclick = () => {
      sc.sortBy = $('ss-by').value; sc.filter = $('ss-filter').value; sc.previewMode = $('ss-prev').value;
      cf.cover = $('cf-cov').checked; cf.duration = $('cf-dur').checked; cf.resolution = $('cf-res').checked; cf.size = $('cf-sz').checked; cf.resume = $('cf-rm').checked;
      persistState(); $('modal-backdrop').classList.remove('open'); renderView(); toast(`Sort saved for ${activeView} only`);
    };
  }

  // ---- DROP-CAP RECENT SPOTLIGHT STRIP (LARGEST #1 -> SMALLEST #5 + DIVIDER) ----
  function renderDropCapSpotlight(pageItems) {
    const recIds = appState.sectionRecents[getRecentKey()] || [];
    const items = recIds.map(id => pageItems.find(m => m.id === id)).filter(Boolean).slice(0, 5);
    if (!items.length) return '';
    const cards = items.map((item, rank) => {
      const cov = item.thumbUrl || coverCache.get(item.id) || '';
      if (item.kind === 'video' && !cov) enqueueCoverExtraction(item);
      return `<div class="dropcap-card dropcap-rank-${rank}" data-play-id="${esc(item.id)}" data-tip="Resume: ${esc(item.title)}">
        <div class="media-thumb">
          <img class="cover-img ${cov ? '' : 'hidden'}" src="${esc(cov)}" alt="" />
          <div class="media-thumb-fallback ${cov ? 'hidden' : ''}">${ico(item.kind === 'audio' ? 'music' : 'video', 'lg')}</div>
          <span class="badge-chip mono" style="position:absolute;top:6px;left:6px;z-index:3">${rank === 0 ? 'LAST OPENED' : `#${rank + 1}`}</span>
        </div>
        <div style="padding:8px 10px">
          <div style="font-size:${rank === 0 ? '13.5' : '11.5'}px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(item.title)}</div>
        </div>
      </div>`;
    }).join('');
    return `<div class="dropcap-section"><div class="dropcap-label">Last Opened Spotlight</div><div class="dropcap-row">${cards}</div><div class="dropcap-divider"></div></div>`;
  }

  // ---- SELECTION ACTION BAR (SINGLE = FULL INFO | MULTI = COMBINED SIZE + BATCH ACTIONS!) ----
  function renderSelectionBar(totalCount, inVaultView = false) {
    if (!selectedIds.size) return `<div id="selection-bar"></div>`;
    const selItems = [...selectedIds].map(id => mediaLibrary.find(m => m.id === id)).filter(Boolean);
    const totalBytes = selItems.reduce((acc, m) => acc + (m.size || 0), 0);
    const single = selItems.length === 1;
    return `<div id="selection-bar" class="active">
      <div style="display:flex;align-items:center;gap:10px">
        <button class="vx-btn sm sq" id="sel-clear" data-tip="Cancel Selection">${ico('close','sm')}</button>
        <strong class="mono" style="font-size:13px;color:var(--accent-1)">${selItems.length} / ${totalCount} Selected</strong>
        ${!single ? `<span class="badge-chip mono">Total: ${fmtSize(totalBytes)}</span>` : ''}
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
        <button class="vx-btn primary sm" id="sel-play" data-tip="Play Selected">${ico('play','sm')} Play</button>
        ${single ? `<button class="vx-btn sm" id="sel-info" data-tip="Extensive File Info">${ico('info','sm')} Info</button>` : ''}
        <button class="vx-btn sm" id="sel-copy" data-tip="Copy to Folder">${ico('copy','sm')} Copy</button>
        <button class="vx-btn sm" id="sel-cut" data-tip="Cut / Move to Folder">${ico('cut','sm')} Cut</button>
        <button class="vx-btn sm" id="sel-vault" data-tip="${inVaultView ? 'Restore from Vault' : 'Protect in .avxv Vault'}">${ico(inVaultView ? 'unlock' : 'lock','sm')} ${inVaultView ? 'Restore' : 'Vault'}</button>
        <button class="vx-btn sm" id="sel-fav" data-tip="Toggle Favorite">${ico('star','sm')}</button>
        ${isDesktop ? `<button class="vx-btn danger sm" id="sel-del" data-tip="Move to Recycle Bin">${ico('trash','sm')}</button>` : ''}
      </div>
    </div>`;
  }

  let lastRenderedItems = [];
  let renderedBatchCount = 0;
  let chunkObserver = null;
  const CHUNK_SIZE = 36;

  function buildSingleCardHtml(item, cf) {
    const res = appState.resumeMap[item.id];
    const pct = res && res.duration > 0 ? Math.min(100, (res.time / res.duration) * 100) : 0;
    const isNew = !appState.watchedMap[item.id], isSel = selectedIds.has(item.id);
    const durText = res?.duration ? fmtTime(res.duration) : (item.duration ? fmtTime(item.duration) : item.ext);
    const coverSrc = cf.cover ? (item.thumbUrl || coverCache.get(item.id) || '') : '';
    const previewSrc = item.kind === 'video' ? (item.previewUrl || item.url || '') : '';
    if (cf.cover && item.kind === 'video' && !coverSrc) enqueueCoverExtraction(item);

    return `<div class="media-card ${isSel ? 'selected' : ''}" data-play-id="${esc(item.id)}" ${previewSrc ? `data-preview-url="${esc(previewSrc)}"` : ''}>
      <div class="sel-check-badge">✓</div>
      <div class="media-thumb">
        <img class="cover-img ${coverSrc ? '' : 'hidden'}" src="${esc(coverSrc)}" alt="" loading="lazy" />
        <div class="media-thumb-fallback ${coverSrc ? 'hidden' : ''}">${ico(item.kind === 'audio' ? 'music' : 'video', 'lg')}<span class="mono" style="font-size:11px;font-weight:700">${esc(item.ext)}</span></div>
        ${previewSrc ? `<span class="live-preview-pill"><span class="live-dot"></span>PREVIEW</span>` : ''}
        <div class="play-orb">${ico('play','lg')}</div>
        <div class="thumb-badges">
          ${cf.resolution ? `<span class="badge-chip mono">${esc(item.resolution || item.ext)}</span>` : '<span></span>'}
          ${isNew ? '<span class="badge-chip new-tag">NEW</span>' : ''}
        </div>
        ${cf.duration ? `<span class="thumb-duration mono">${esc(durText)}</span>` : ''}
        ${cf.resume && pct > 1 ? `<div class="resume-track"><div class="resume-fill" style="width:${pct.toFixed(1)}%"></div></div>` : ''}
      </div>
      <div class="media-meta">
        <div class="media-title" data-tip="${esc(item.name)}">${esc(item.title)}</div>
        <div class="media-subrow"><span>${esc(item.artist || item.folderName)}</span>${cf.size ? `<span class="mono">${fmtSize(item.size)}</span>` : ''}</div>
      </div>
    </div>`;
  }

  // ---- PROGRESSIVE / WINDOWED MEDIA GRID RENDERER (0ms Lag Even with 5,000+ Videos!) ----
  function renderMediaCards(items, inVaultView = false, includeSpotlight = true) {
    const sc = getSecCfg(activeView), cf = appState.cardFields;
    let list = [...items];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(m => m.title.toLowerCase().includes(q) || m.folderName.toLowerCase().includes(q) || m.ext.toLowerCase().includes(q));
    }
    if (sc.filter === 'unwatched') list = list.filter(m => !appState.watchedMap[m.id]);
    else if (sc.filter === 'progress') list = list.filter(m => appState.resumeMap[m.id]?.time > 3);

    const dir = sc.sortOrder === 'desc' ? -1 : 1;
    list.sort((a, b) => {
      if (sc.sortBy === 'size') return ((a.size || 0) - (b.size || 0)) * dir;
      if (sc.sortBy === 'mtime') return ((a.mtime || 0) - (b.mtime || 0)) * dir;
      if (sc.sortBy === 'duration') return ((a.duration || 0) - (b.duration || 0)) * dir;
      if (sc.sortBy === 'ext') return a.ext.localeCompare(b.ext) * dir;
      if (sc.sortBy === 'unwatched') return (Number(Boolean(appState.watchedMap[a.id])) - Number(Boolean(appState.watchedMap[b.id]))) * dir;
      if (sc.sortBy === 'recent') return ((appState.playMetaMap[b.id]?.lastPlayed || 0) - (appState.playMetaMap[a.id]?.lastPlayed || 0)) * dir;
      return naturalCompare(a.title, b.title) * dir;
    });

    lastRenderedItems = list;
    renderedBatchCount = Math.min(CHUNK_SIZE, list.length);

    if (!list.length) {
      return `<div class="panel-card hard-3d" style="text-align:center;padding:40px 24px"><h3>No Media Found</h3><button class="vx-btn primary sm" onclick="window.__vxOpenPicker()">${ico('openFile','sm')} Open Media</button></div>`;
    }

    const spotlightHtml = includeSpotlight && !searchQuery.trim() ? renderDropCapSpotlight(list) : '';
    const selBarHtml = renderSelectionBar(list.length, inVaultView);
    const shapeCls = sc.viewMode === 'grid' ? `shape-${sc.gridShape || 'curved'}` : 'list-mode';
    const initialCards = list.slice(0, renderedBatchCount).map(it => buildSingleCardHtml(it, cf)).join('');
    const sentinel = list.length > renderedBatchCount ? `<div id="grid-chunk-sentinel" style="height:28px;margin-top:8px"></div>` : '';

    return selBarHtml + spotlightHtml + `<div class="media-grid ${shapeCls}" id="active-media-grid">${initialCards}</div>${sentinel}`;
  }

  function renderToolbar(title, subtitle, extraButtons = '') {
    const sc = getSecCfg(activeView);
    const shapePicker = sc.viewMode === 'grid'
      ? `<select class="recessed-select" id="btn-grid-shape" data-tip="Grid Card Shape" style="padding:6px 10px;font-size:12px">
          ${GRID_SHAPES.map(sh => `<option value="${sh.id}" ${sc.gridShape === sh.id ? 'selected' : ''}>Shape: ${sh.label}</option>`).join('')}
        </select>`
      : '';
    return `<div class="stage-header">
      <div class="stage-title-wrap"><h1>${title}</h1><p>${subtitle}</p></div>
      <div class="toolbar-row">
        <div class="zoom-capsule" data-tip="Zoom Grid & List (or Ctrl+Wheel)">
          <button class="vx-btn sq sm" id="btn-zoom-out" style="width:22px;height:22px;border:none;box-shadow:none">${ico('zoomOut','sm')}</button>
          <input type="range" id="lib-zoom-slider" min="60" max="165" step="5" value="${appState.libraryZoom}" />
          <button class="vx-btn sq sm" id="btn-zoom-in" style="width:22px;height:22px;border:none;box-shadow:none">${ico('zoomIn','sm')}</button>
          <span class="zoom-pct mono" id="lib-zoom-pct">${appState.libraryZoom}%</span>
        </div>
        <input class="recessed-input" id="lib-search" placeholder="Search (Ctrl+F)..." value="${esc(searchQuery)}" style="width:155px" />
        <button class="vx-btn sm" id="btn-smart-sort" data-tip="Smart Sort & Preview (This Section Only)">${ico('sort','sm')} Sort</button>
        <button class="vx-btn sm" id="btn-toggle-layout" data-tip="Switch Grid / List (This Section Only)">${sc.viewMode === 'grid' ? ico('list','sm') + ' List' : ico('grid','sm') + ' Grid'}</button>
        ${shapePicker}
        ${extraButtons}
      </div>
    </div>`;
  }

  // ---- ABOUT OWNER WITH FLOATING 3D CONCAVE PRESSED-IN / FLIP HOODIE MEDALLION ON RIGHT! ----
  function renderAboutOwnerView() {
    syncSmartFab([]);
    mainStage.innerHTML = `
      <div class="stage-header"><div class="stage-title-wrap"><h1>About Owner &amp; Creator</h1><p>Click the floating 3D portrait medallion on the right to flip it!</p></div></div>
      <div class="panel-card hard-3d" style="display:flex;flex-wrap:wrap;gap:28px;align-items:center;justify-content:space-between">
        <div style="flex:1;min-width:270px">
          <div class="mono" style="font-size:11px;font-weight:700;color:var(--accent-1);letter-spacing:0.14em">CREATOR • POLICY RESEARCHER • PRODUCT ARCHITECT</div>
          <h2 style="margin:5px 0 8px;font-size:26px">Usman Almuarif Mashood <span class="mono" style="font-size:13px;color:var(--text-dim)">(@Almuarif17)</span></h2>
          <p style="margin:0;font-size:13.5px;color:var(--text-dim);line-height:1.68">
            Currently serving at the <strong>Centre for Social Justice (CSJ)</strong> — specializing in <strong>Policy Research, Independent Monitoring &amp; Evaluation (M&amp;E) Reviews, Public Finance &amp; Budget Tracking, and Sectoral Expenditure Analysis</strong>.
            Holds a <strong>B.Sc. in Public Administration</strong> from <strong>Ahmadu Bello University, Zaria</strong> (Second Class Upper, CGPA 4.06 / 5.0).
            Driven by a deep love for tech and intuitive human-centered UX — including originating the Smart File Sort &amp; Preview workflow adopted into Aetheris VX.
          </p>
        </div>

        <!-- FLOATING 3D CONCAVE PRESSED-IN PORTRAIT MEDALLION (RIGHT SIDE • CLICK TO FLIP TO HOODIE BACK VIEW!) -->
        <div class="owner-medallion-stage" id="owner-medallion" data-tip="Click to Flip 3D Medallion (Front Portrait ↔ Back Hoodie)">
          <div class="owner-medallion-inner">
            <div class="medallion-face medallion-front">
              <img src="${assetUrl('owner-front.webp')}" alt="Usman Almuarif Mashood" />
            </div>
            <div class="medallion-face medallion-back">
              <img src="${assetUrl('owner-hoodie.webp')}" alt="Usman Back Hoodie View" />
            </div>
          </div>
        </div>
      </div>

      <div class="panel-grid-2">
        <div class="panel-card hard-3d">
          <h3 style="margin:0 0 10px;font-size:15px;color:var(--accent-1)">Open Research &amp; Software</h3>
          <div class="setting-row"><div><div class="setting-label">Aetheris VX (Win11 x64)</div><div class="setting-desc">Next-Gen 3D Video &amp; Sonic Engine with MX gestures, .avxv Vault &amp; Delta Updates</div></div><span class="badge-chip mono">v2.3.0</span></div>
          <div class="setting-row"><div><div class="setting-label">Social Protection M&amp;E, Nigeria</div><div class="setting-desc">Independent M&amp;E reviews &amp; reproducible Python/R data pipelines (NASSP-HUP, AGILE, NHGSFP, N-Power, CCT)</div></div><span class="badge-chip mono">GitHub</span></div>
          <div class="setting-row"><div><div class="setting-label">Computable Geomancy Library</div><div class="setting-desc">Verified rules engine &amp; 1,098 provenanced passages open dataset</div></div><span class="badge-chip mono">Python</span></div>
        </div>
        <div class="panel-card hard-3d">
          <h3 style="margin:0 0 10px;font-size:15px;color:var(--accent-1)">Connect</h3>
          <div class="setting-row"><span class="setting-label">GitHub</span><span class="mono" style="font-size:12px;color:var(--accent-1)">github.com/Almuarif17</span></div>
          <div class="setting-row"><span class="setting-label">LinkedIn</span><span class="mono" style="font-size:12px;color:var(--accent-1)">linkedin.com/in/almuarifusman</span></div>
          <div class="setting-row"><span class="setting-label">Email</span><span class="mono" style="font-size:12px;color:var(--accent-1)">usmanmashoodalmuarif@gmail.com</span></div>
          <div class="setting-row"><span class="setting-label">Organization</span><span style="font-size:12.5px;color:var(--text-dim)">Centre for Social Justice (CSJ)</span></div>
        </div>
      </div>`;

    $('owner-medallion').onclick = () => $('owner-medallion').classList.toggle('flipped');
  }

  // ---- MAIN VIEW ROUTER ----
  function renderView() {
    document.querySelectorAll('#sidebar .nav-item[data-view]').forEach(el => el.classList.toggle('active', el.dataset.view === activeView));
    if (!playerOpen && !musicStageOpen) {
      const names = { folders:'Folders', videos:'All Videos', audio:'Music & Sonic', playlists:'Favorites & Recorded', stream:'Network Stream', vault:'Privacy Vault', transfer:'Wi-Fi Transfer', settings:'Settings', about:'About Owner' };
      syncNativeTitleBar(activeFolderFilter ? activeFolderFilter.split(/[\\/]/).pop() : (names[activeView] || 'Media Library'));
    }

    if (activeView === 'about') return renderAboutOwnerView();

    if (activeView === 'folders') {
      const pub = getVisibleMedia(false);
      const folderMap = new Map();
      for (const m of pub) { if (!folderMap.has(m.folder)) folderMap.set(m.folder, { name:m.folderName, path:m.folder, items:[] }); folderMap.get(m.folder).items.push(m); }
      const addBtn = isDesktop ? `<button class="vx-btn primary sm" id="btn-add-folder" data-tip="Add PC Folder (Ctrl+Shift+O)">${ico('openFile','sm')} Add Folder</button>` : `<button class="vx-btn primary sm" id="btn-web-add">${ico('openFile','sm')} Add Media</button>`;

      if (activeFolderFilter && folderMap.has(activeFolderFilter)) {
        const f = folderMap.get(activeFolderFilter);
        const sorted = [...f.items].sort((a, b) => naturalCompare(a.name, b.name));
        syncSmartFab(sorted);
        mainStage.innerHTML = renderToolbar(esc(f.name), `${sorted.length} item(s) • Click & Hold any file to Select / Copy / Cut / Info`, `<button class="vx-btn sm" id="btn-back-folders">${ico('back','sm')} Folders</button><button class="vx-btn primary sm" id="btn-play-folder-all">${ico('play','sm')} Play All</button>`) + renderMediaCards(sorted, false, true);
        $('btn-back-folders').onclick = () => { activeFolderFilter = null; selectedIds.clear(); renderView(); };
        $('btn-play-folder-all').onclick = () => sorted[0] && launchMediaItem(sorted[0], sorted);
        bindCommonLibraryEvents(sorted, false);
        return;
      }

      activeFolderFilter = null;
      syncSmartFab(pub);
      const folderCards = [...folderMap.values()].map(f => `<div class="folder-card hard-3d" data-open-folder="${esc(f.path)}"><div class="folder-3d-icon">${ico('folder','lg')}</div><div style="min-width:0;flex:1"><div style="font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.name)}</div><div class="mono" style="font-size:11px;color:var(--text-dim);margin-top:3px">${f.items.length} item${f.items.length===1?'':'s'}</div></div><button class="vx-btn sm sq primary" data-play-folder="${esc(f.path)}" data-tip="Play All in Folder" onclick="event.stopPropagation()">${ico('play','sm')}</button></div>`).join('');
      mainStage.innerHTML = renderToolbar('Media Folders', 'Click & Hold any file for Selection Bar, Copy/Cut Split & Extensive Info', addBtn) + (folderCards ? `<div class="folder-grid">${folderCards}</div>` : '') + renderMediaCards(pub, false, true);
      mainStage.querySelectorAll('[data-open-folder]').forEach(el => el.onclick = () => navigateTo('folders', el.dataset.openFolder, true));
      mainStage.querySelectorAll('[data-play-folder]').forEach(btn => btn.onclick = () => { const f = folderMap.get(btn.dataset.playFolder); if (f?.items.length) { const s = [...f.items].sort((a, b) => naturalCompare(a.name, b.name)); launchMediaItem(s[0], s); } });
      bindCommonLibraryEvents(pub, false);
      return;
    }

    if (activeView === 'videos') {
      const vids = getVisibleMedia(false).filter(m => m.kind === 'video');
      syncSmartFab(vids);
      mainStage.innerHTML = renderToolbar('All Videos', `${vids.length} video(s) • Click & Hold any video to Select, Copy, Cut or View Extensive Info`) + renderMediaCards(vids, false, true);
      bindCommonLibraryEvents(vids, false); return;
    }

    if (activeView === 'audio') {
      const aud = getVisibleMedia(false).filter(m => m.kind === 'audio');
      syncSmartFab(aud);
      const btn = aud.length ? `<button class="vx-btn primary sm" id="btn-play-all-music">${ico('music','sm')} Sonic Core</button>` : '';
      mainStage.innerHTML = renderToolbar('Music & Sonic Core', `${aud.length} track(s) • Independent sort & list view • Persistent background audio`, btn) + renderMediaCards(aud, false, true);
      $('btn-play-all-music')?.addEventListener('click', () => openMusicWithItem(aud[0], aud));
      bindCommonLibraryEvents(aud, false); return;
    }

    if (activeView === 'playlists') {
      // DUAL-TAB FAVORITES & RECORDED CLIPS!
      const favs = getVisibleMedia(false).filter(m => appState.favorites.includes(m.id));
      const recs = recordedClips.length ? recordedClips : mediaLibrary.filter(m => m.isRecording);
      const activeList = activeFavTab === 'recorded' ? recs : favs;
      syncSmartFab(activeList);
      const tabs = `<div class="settings-tabs-bar" style="margin-bottom:14px">
        <button class="vx-btn sm ${activeFavTab==='favorites'?'primary':''}" id="ftab-fav">${ico('star','sm')} Favorites (${favs.length})</button>
        <button class="vx-btn sm ${activeFavTab==='recorded'?'primary':''}" id="ftab-rec">${ico('record','sm')} Recorded Clips (${recs.length})</button>
      </div>`;
      mainStage.innerHTML = renderToolbar('Favorites & Recorded Clips', activeFavTab === 'recorded' ? 'Saved in Videos\\Aetheris VX Recordings' : 'Your starred media items') + tabs + renderMediaCards(activeList, false, false);
      $('ftab-fav').onclick = () => { activeFavTab = 'favorites'; selectedIds.clear(); renderView(); };
      $('ftab-rec').onclick = () => { activeFavTab = 'recorded'; selectedIds.clear(); renderView(); };
      bindCommonLibraryEvents(activeList, false); return;
    }

    if (activeView === 'stream') {
      syncSmartFab([]);
      const hist = appState.streamHistory.map((s, i) => `<div class="setting-row"><div style="min-width:0"><div class="setting-label">${esc(s.title)}</div><div class="setting-desc mono" style="word-break:break-all">${esc(s.url)}</div></div><div style="display:flex;gap:6px"><button class="vx-btn primary sm" data-play-stream="${i}">${ico('play','sm')} Stream</button><button class="vx-btn danger sm sq" data-del-stream="${i}">${ico('close','sm')}</button></div></div>`).join('');
      mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Network Stream</h1><p>Direct HTTP/HTTPS stream playback</p></div></div>
        <div class="panel-card hard-3d"><div style="display:flex;gap:10px;flex-wrap:wrap"><input class="recessed-input" id="stream-url-input" placeholder="https://example.com/video.mp4" style="flex:1;min-width:250px"/><input class="recessed-input" id="stream-title-input" placeholder="Title" style="width:180px"/><button class="vx-btn primary" id="btn-play-stream-url">${ico('play','sm')} Stream</button></div></div>
        <div class="panel-card hard-3d"><h3 style="margin:0 0 8px;font-size:14px;color:var(--accent-1)">Saved Streams</h3>${hist || '<p style="color:var(--text-dim)">None.</p>'}</div>`;
      $('btn-play-stream-url').onclick = () => { const u = $('stream-url-input').value.trim(); if (!u) return; const t = $('stream-title-input').value.trim() || 'Stream'; appState.streamHistory.unshift({ title:t, url:u }); persistState(); openVideoPlayerWithItem({ id:'st-'+Date.now(), name:t, title:t, url:u, folder:'Stream', folderName:'Stream', ext:'STREAM', kind:'video', size:0 }, []); };
      mainStage.querySelectorAll('[data-play-stream]').forEach(b => b.onclick = () => { const s = appState.streamHistory[Number(b.dataset.playStream)]; if (s) openVideoPlayerWithItem({ id:'st-'+b.dataset.playStream, name:s.title, title:s.title, url:s.url, folder:'Stream', folderName:'Stream', ext:'STREAM', kind:'video', size:0 }, []); });
      mainStage.querySelectorAll('[data-del-stream]').forEach(b => b.onclick = () => { appState.streamHistory.splice(Number(b.dataset.delStream), 1); persistState(); renderView(); });
      return;
    }

    if (activeView === 'vault') return renderVaultView();
    if (activeView === 'transfer') { syncSmartFab([]); return renderLanTransferView(); }
    if (activeView === 'settings') { syncSmartFab([]); return renderSettingsView(); }
  }

  // ---- REAL .AVXV VAULT UI (FIRST-TIME SETUP + OWNER RECOVERY KEY / SECURITY QUESTION!) ----
  function renderVaultView() {
    const hasSetup = Boolean(appState.vaultAuth.passHash);
    if (!hasSetup) {
      syncSmartFab([]);
      const genKey = () => 'AETH-' + Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 6).toUpperCase()).join('-');
      const recoveryKey = genKey();
      mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>🔒 Set Up .AVXV Privacy Vault</h1><p>Vault files are renamed and their first 64 KB is obfuscated on disk. This is not cryptographic encryption and does not securely protect sensitive files.</p></div></div>
        <div class="panel-card hard-3d" style="max-width:520px;margin:14px auto">
          <div class="setting-row"><div style="flex:1"><div class="setting-label">1. Create Vault Password / PIN</div><input class="recessed-input" id="vs-pass" type="password" placeholder="Enter password or PIN (min 4 chars)" style="width:100%;margin-top:6px"/></div></div>
          <div class="setting-row"><div style="flex:1"><div class="setting-label">2. Owner Security Question (For Password Recovery)</div>
            <input class="recessed-input" id="vs-q" placeholder="e.g., What city did I graduate university in?" style="width:100%;margin-top:6px"/>
            <input class="recessed-input" id="vs-a" placeholder="Your secret answer (case-insensitive)" style="width:100%;margin-top:6px"/>
          </div></div>
          <div class="setting-row"><div style="flex:1"><div class="setting-label">3. Master Owner Recovery Key (Save This Safely!)</div>
            <div class="mono" style="margin-top:6px;padding:10px 14px;border-radius:10px;background:var(--surface-well);border:1px solid var(--border-strong);color:var(--accent-1);font-size:15px;font-weight:800;text-align:center">${recoveryKey}</div>
            <div class="setting-desc">Only you can recover a forgotten Vault password using either this Master Key or your Security Question Answer.</div>
          </div></div>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">
            <button class="vx-btn sm" id="vs-dl-key">⬇ Save Recovery Key .TXT</button>
            <button class="vx-btn primary" id="vs-save">Create Privacy Vault</button>
          </div>
        </div>`;
      $('vs-dl-key').onclick = () => {
        const a = document.createElement('a'); a.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(`Aetheris VX Master Vault Recovery Key:\n${recoveryKey}\nKeep this file private.\n`);
        a.download = 'Aetheris-VX-Vault-Recovery-Key.txt'; a.click();
      };
      $('vs-save').onclick = async () => {
        const p = $('vs-pass').value.trim(), q = $('vs-q').value.trim(), a = $('vs-a').value.trim().toLowerCase();
        if (p.length < 4) return toast('Password must be at least 4 characters');
        if (!q || !a) return toast('Enter a Security Question & Answer for owner recovery');
        appState.vaultAuth = { passHash: await hashSecret(p), question: q, answerHash: await hashSecret(a), recoveryKeyHash: await hashSecret(recoveryKey) };
        persistState(); vaultUnlocked = true; toast('Privacy Vault ready (obfuscation only)'); renderView();
      };
      return;
    }

    if (!vaultUnlocked) {
      syncSmartFab([]);
      mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>🔒 Privacy Vault (.AVXV)</h1><p>Enter your Vault password to preview hidden files. File contents are obfuscated, not cryptographically encrypted.</p></div></div>
        <div class="panel-card hard-3d" style="max-width:420px;margin:24px auto;text-align:center">
          <div style="color:var(--accent-1);margin-bottom:8px">${ico('shield','lg')}</div>
          <h2 style="margin:0 0 12px;font-size:18px">Unlock Privacy Vault</h2>
          <input class="recessed-input" id="vl-pass" type="password" placeholder="Enter Vault Password..." style="width:100%;margin-bottom:12px" />
          <div style="display:flex;gap:8px;justify-content:center">
            <button class="vx-btn primary" id="vl-go" style="flex:1">Unlock Vault</button>
            <button class="vx-btn sm" id="vl-forgot">Forgot Password?</button>
          </div>
        </div>`;
      const tryUnlock = async () => {
        if (await hashSecret($('vl-pass').value.trim()) === appState.vaultAuth.passHash) { vaultUnlocked = true; toast('Vault Unlocked'); renderView(); }
        else toast('Incorrect Password');
      };
      $('vl-go').onclick = tryUnlock;
      $('vl-pass').addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock(); });
      $('vl-forgot').onclick = () => {
        const box = $('modal-box');
        box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><strong class="display-font" style="color:var(--accent-1)">Owner Vault Recovery</strong><button class="vx-btn sm sq" id="vr-c">${ico('close','sm')}</button></div>
          <p style="font-size:12px;color:var(--text-dim);margin:0 0 10px">Verify ownership using EITHER your <strong>Master Recovery Key</strong> OR your <strong>Security Question</strong>:</p>
          <div style="font-size:12px;font-weight:700;margin-bottom:4px">Security Question: ${esc(appState.vaultAuth.question)}</div>
          <input class="recessed-input" id="vr-proof" placeholder="Enter Security Answer OR Master Key (AETH-...)" style="width:100%;margin-bottom:10px"/>
          <input class="recessed-input" id="vr-newp" type="password" placeholder="New Vault Password (min 4 chars)" style="width:100%;margin-bottom:14px"/>
          <div style="display:flex;justify-content:flex-end"><button class="vx-btn primary sm" id="vr-reset">Verify &amp; Reset Password</button></div>`;
        $('modal-backdrop').classList.add('open');
        $('vr-c').onclick = () => $('modal-backdrop').classList.remove('open');
        $('vr-reset').onclick = async () => {
          const proof = $('vr-proof').value.trim(), np = $('vr-newp').value.trim();
          if (np.length < 4) return toast('New password min 4 chars');
          const okKey = (await hashSecret(proof.toUpperCase())) === appState.vaultAuth.recoveryKeyHash;
          const okAns = (await hashSecret(proof.toLowerCase())) === appState.vaultAuth.answerHash;
          if (!okKey && !okAns) return toast('Recovery verification failed');
          appState.vaultAuth.passHash = await hashSecret(np); persistState(); vaultUnlocked = true;
          $('modal-backdrop').classList.remove('open'); toast('Vault password reset & unlocked!'); renderView();
        };
      };
      return;
    }

    const hidden = getVisibleMedia(true);
    syncSmartFab(hidden);
    mainStage.innerHTML = renderToolbar('🔓 Privacy Vault (.AVXV Unlocked)', `${hidden.length} cloaked file(s) • Click & Hold to Restore or Inspect`, `<button class="vx-btn danger sm" id="btn-lock-vault">${ico('lock','sm')} Lock</button>`) + renderMediaCards(hidden, true, true);
    $('btn-lock-vault').onclick = () => { vaultUnlocked = false; selectedIds.clear(); renderView(); };
    bindCommonLibraryEvents(hidden, true);
  }

  async function renderLanTransferView() {
    let status = { active:false, url:'http://192.168.1.42:54890', folder:'Downloads/Aetheris_Transfers' };
    if (isDesktop) status = await desktop.getLanStatus();
    mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Wi-Fi LAN Transfer</h1><p>Beam media directly between phone and PC</p></div></div>
      <div class="panel-card hard-3d" style="max-width:420px;display:flex;flex-direction:column;align-items:center;gap:12px">
        <div style="padding:10px;border-radius:14px;background:var(--surface-well);border:1px solid var(--border-strong)">${AetherisQR.toSvg(status.url, 180)}</div>
        <div class="mono" style="color:var(--accent-1);font-size:13px">${status.active ? esc(status.url) : (isDesktop ? 'Offline' : 'Desktop Feature')}</div>
        ${isDesktop ? (status.active ? `<button class="vx-btn danger" id="btn-lan-stop">Stop</button>` : `<button class="vx-btn primary" id="btn-lan-start">Start Server</button>`) : ''}
      </div>`;
    $('btn-lan-start')?.addEventListener('click', async () => { await desktop.startLanShare(); renderLanTransferView(); });
    $('btn-lan-stop')?.addEventListener('click', async () => { await desktop.stopLanShare(); renderLanTransferView(); });
  }

  // ---- HUD & CLOCK CONTROLS ----
  function buildHudAndClockControlsHtml(prefix = 's') {
    const hc = appState.hudConfig, st = appState.statusOverlay;
    const itemLabels = { decoder:'Decoder', speed:'Speed', bgAudio:'BG Audio', detach:'Detach', pip:'PiP', kidsLock:'Kids Lock', abLoop:'A-B Loop', screenshot:'Screenshot', record:'Record', subNav:'Sub Nav', aspect:'Aspect', zoom:'Zoom', rotate:'Rotate' };
    const boxes = Object.entries(itemLabels).map(([k, l]) => `<label style="font-size:11.5px;display:inline-flex;align-items:center;gap:4px"><input type="checkbox" data-hud-chk="${k}" ${hc.items[k]!==false?'checked':''}/> ${l}</label>`).join('');
    return `
      <div class="setting-row"><span class="setting-label">Floating Detached Overlay Shape (2-Finger Swipe Up)</span>
        <select class="recessed-select" id="${prefix}-det-shape">
          <option value="curved" ${appState.detachedShape==='curved'?'selected':''}>Curved Edge</option>
          <option value="rounded" ${appState.detachedShape==='rounded'?'selected':''}>Rounded Pill</option>
          <option value="rectangular" ${appState.detachedShape==='rectangular'?'selected':''}>Rectangular</option>
          <option value="circular" ${appState.detachedShape==='circular'?'selected':''}>Circular Lens</option>
        </select>
      </div>
      <div class="setting-row"><span class="setting-label">HUD Thickness</span>
        <select class="recessed-select" id="${prefix}-hud-thick"><option value="compact" ${hc.thickness==='compact'?'selected':''}>Compact</option><option value="standard" ${hc.thickness==='standard'?'selected':''}>Standard</option><option value="large" ${hc.thickness==='large'?'selected':''}>Large</option></select>
      </div>
      <div class="setting-row"><span class="setting-label">HUD Opacity</span>
        <div style="display:flex;align-items:center;gap:8px"><input class="vx-slider" type="range" id="${prefix}-hud-op" min="25" max="100" value="${hc.opacity}" /><span class="mono" id="${prefix}-hud-op-v">${hc.opacity}%</span></div>
      </div>
      <div style="padding:8px 0;border-bottom:1px solid var(--border-subtle)"><div class="setting-label" style="margin-bottom:6px">Show / Hide Controls</div><div class="chip-row" style="gap:9px">${boxes}</div></div>
      <div style="padding-top:8px"><div class="setting-label" style="color:var(--accent-1);margin-bottom:6px">Clock &amp; Battery Badge</div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:6px">
          <label style="font-size:12px"><input type="checkbox" id="${prefix}-st-clk" ${st.showClock?'checked':''}/> Clock</label>
          <label style="font-size:12px"><input type="checkbox" id="${prefix}-st-bat" ${st.showBattery?'checked':''}/> Battery &amp; ⚡</label>
          <label style="font-size:12px"><input type="checkbox" id="${prefix}-st-24" ${st.format24h?'checked':''}/> 24h</label>
        </div>
        <div class="setting-row" style="padding:5px 0"><span style="font-size:12px">Position</span>
          <select class="recessed-select" id="${prefix}-st-pos" style="padding:4px 8px;font-size:11.5px"><option value="top-right" ${st.position==='top-right'?'selected':''}>Top Right</option><option value="top-left" ${st.position==='top-left'?'selected':''}>Top Left</option><option value="bottom-right" ${st.position==='bottom-right'?'selected':''}>Bottom Right</option><option value="bottom-left" ${st.position==='bottom-left'?'selected':''}>Bottom Left</option></select>
        </div>
        <div class="setting-row" style="padding:5px 0"><span style="font-size:12px">Size / Opacity / Offset</span>
          <div style="display:flex;gap:6px"><input class="vx-slider" type="range" id="${prefix}-st-fs" min="10" max="22" value="${st.fontSize}" style="width:65px"/><input class="vx-slider" type="range" id="${prefix}-st-op" min="15" max="100" value="${st.opacity}" style="width:65px"/><input class="vx-slider" type="range" id="${prefix}-st-off" min="6" max="48" value="${st.offsetPx}" style="width:65px"/></div>
        </div>
      </div>`;
  }
  function bindHudAndClockControls(root, prefix = 's') {
    const hc = appState.hudConfig, st = appState.statusOverlay;
    root.querySelector(`#${prefix}-det-shape`)?.addEventListener('change', e => { appState.detachedShape = e.target.value; detachedOverlay.applyShape(appState.detachedShape); persistState(); });
    root.querySelector(`#${prefix}-hud-thick`)?.addEventListener('change', e => { hc.thickness = e.target.value; applyHudConfig(); persistState(); });
    root.querySelector(`#${prefix}-hud-op`)?.addEventListener('input', e => { hc.opacity = Number(e.target.value); root.querySelector(`#${prefix}-hud-op-v`).textContent = `${hc.opacity}%`; applyHudConfig(); persistState(); });
    root.querySelectorAll('[data-hud-chk]').forEach(c => c.addEventListener('change', () => { hc.items[c.dataset.hudChk] = c.checked; applyHudConfig(); persistState(); }));
    root.querySelector(`#${prefix}-st-clk`)?.addEventListener('change', e => { st.showClock = e.target.checked; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-bat`)?.addEventListener('change', e => { st.showBattery = e.target.checked; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-24`)?.addEventListener('change', e => { st.format24h = e.target.checked; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-pos`)?.addEventListener('change', e => { st.position = e.target.value; applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-fs`)?.addEventListener('input', e => { st.fontSize = Number(e.target.value); applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-op`)?.addEventListener('input', e => { st.opacity = Number(e.target.value); applyStatusOverlayStyle(); persistState(); });
    root.querySelector(`#${prefix}-st-off`)?.addEventListener('input', e => { st.offsetPx = Number(e.target.value); applyStatusOverlayStyle(); persistState(); });
  }

  // ---- SETTINGS STUDIO WITH 18-THEME MX-STYLE GALLERY ----
  function renderSettingsView() {
    recordingAction = null;
    const tabs = [
      { id:'appearance', label:'18 Themes Gallery', icon:'grid' },
      { id:'hud',        label:'HUD, Overlay & Clock', icon:'clock' },
      { id:'keys',       label:'Keyboard & Ctrl Keys', icon:'keyboard' },
      { id:'gestures',   label:'Seeking & Gestures', icon:'sliders' },
      { id:'decoder',    label:'Decoder & Codec', icon:'video' },
      { id:'updates',    label:'Delta Updates', icon:'update' }
    ];
    const tabBar = `<div class="settings-tabs-bar">${tabs.map(t => `<button class="vx-btn sm ${activeSettingsTab===t.id?'primary':''}" data-stab="${t.id}">${ico(t.icon,'sm')} ${t.label}</button>`).join('')}</div>`;
    let bodyHtml = '';

    if (activeSettingsTab === 'appearance') {
      const tiles = TH.LIST.map(t => `<div class="theme-tile ${appState.theme===t.id?'active':''}" data-pick-theme="${t.id}" data-tip="${esc(t.desc)}"><div class="theme-tile-swatch" style="background:${t.swatch}"></div><div class="theme-tile-name">${esc(t.name)}</div></div>`).join('');
      bodyHtml = `<div class="panel-card hard-3d"><h3 style="margin:0 0 4px;font-size:15px;color:var(--accent-1)">App Theme Gallery (${TH.LIST.length} Themes)</h3><p style="margin:0;font-size:12px;color:var(--text-dim)">Flagship Light / Dark / AMOLED / Adaptive modes + 14 sculpted single &amp; dual-tone color themes</p><div class="theme-gallery-grid">${tiles}</div></div>`;
    } else if (activeSettingsTab === 'hud') {
      bodyHtml = `<div class="panel-card hard-3d">${buildHudAndClockControlsHtml('s')}</div>`;
    } else if (activeSettingsTab === 'keys') {
      const rows = Object.entries(DEFAULT_KEYBINDINGS).map(([act, m]) => `<div class="setting-row"><div><div class="setting-label">${esc(m.label)}</div><div class="setting-desc">${esc(m.cat)}</div></div><button class="keycap-btn" data-bind-action="${act}">${esc(formatKeyCombo(appState.keybindings[act]||m.key))}</button></div>`).join('');
      bodyHtml = `<div class="panel-card hard-3d"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:var(--accent-1)">Editable Keyboard &amp; Command Combos</h3><button class="vx-btn danger sm" id="btn-reset-keys">Reset Defaults</button></div>${rows}</div>`;
    } else if (activeSettingsTab === 'gestures') {
      bodyHtml = `<div class="panel-card hard-3d">
        <div class="setting-row"><div><div class="setting-label">Normal Seek (← / → &amp; Double-Tap Side)</div></div><select class="recessed-select" id="set-norm-seek">${[3,5,10,15,30].map(v=>`<option value="${v}" ${appState.gestures.normalSeekSec==v?'selected':''}>±${v}s</option>`).join('')}</select></div>
        <div class="setting-row"><div><div class="setting-label">Fine Seek (Shift + ← / → &amp; 2-Finger Horizontal Swipe)</div></div><select class="recessed-select" id="set-fine-seek">${[1,2,3,5].map(v=>`<option value="${v}" ${appState.gestures.fineSeekSec==v?'selected':''}>±${v}s</option>`).join('')}</select></div>
        <div class="setting-row"><div><div class="setting-label">Overlay Auto-Hide Timer</div></div><select class="recessed-select" id="set-hud-sec">${[3,5,10,30].map(v=>`<option value="${v}" ${appState.gestures.hudAutoHideSec==v?'selected':''}>${v}s</option>`).join('')}</select></div>
        <div class="setting-row"><div><div class="setting-label">Two-Finger Swipe Up</div><div class="setting-desc">Detaches resizable floating overlay so you can multitask inside the app</div></div><span class="badge-chip mono">${appState.detachedShape.toUpperCase()}</span></div>
      </div>`;
    } else if (activeSettingsTab === 'decoder') {
      bodyHtml = `<div class="panel-card hard-3d">
        <h3 style="margin:0 0 8px;font-size:15px;color:var(--accent-1)">Performance, GPU Rendering Backend &amp; Decoder</h3>
        <div class="setting-row">
          <div><div class="setting-label">Windows 11 GPU Rendering Backend (ANGLE)</div><div class="setting-desc">If video ever pauses/stalls for 1–3s on Windows 11 24H2/25H2, switch from Auto (D3D11) to <strong>OpenGL</strong> and relaunch!</div></div>
          <div style="display:flex;align-items:center;gap:8px">
            <select class="recessed-select" id="set-gpu-backend">
              <option value="auto" ${appState.gpuBackend==='auto'?'selected':''}>Auto (D3D11 Default)</option>
              <option value="gl" ${appState.gpuBackend==='gl'?'selected':''}>OpenGL (Fixes Win11 Stalls)</option>
              <option value="d3d11on12" ${appState.gpuBackend==='d3d11on12'?'selected':''}>DirectX 12 (D3D11on12)</option>
              <option value="software" ${appState.gpuBackend==='software'?'selected':''}>Software Safe Mode</option>
            </select>
            ${isDesktop ? `<button class="vx-btn primary sm" id="btn-relaunch-gpu">Relaunch</button>` : ''}
          </div>
        </div>
        <div class="setting-row"><div><div class="setting-label">Default Decoding Engine</div><div class="setting-desc">HW (Direct GPU) • HW+ (Hybrid) • SW (FFmpeg)</div></div>
          <select class="recessed-select" id="set-decoder"><option value="HW" ${appState.decoder==='HW'?'selected':''}>HW</option><option value="HW+" ${appState.decoder==='HW+'?'selected':''}>HW+</option><option value="SW" ${appState.decoder==='SW'?'selected':''}>SW</option></select>
        </div>
        <div class="setting-row">
          <div><div class="setting-label">Custom Codec (ffmpeg.exe)</div><div class="setting-desc">${codecStatus.available ? '✅ Active: ' + esc(codecStatus.path) : 'Optional: Browse to local ffmpeg.exe for AVI/FLV/AC3/EAC3/DTS'}</div></div>
          ${isDesktop ? `<button class="vx-btn sm" id="btn-pick-codec">Browse...</button>` : `<span class="badge-chip">Windows App</span>`}
        </div>
      </div>`;
    } else if (activeSettingsTab === 'updates') {
      bodyHtml = `<div class="panel-card hard-3d"><h3 style="margin:0 0 8px;color:var(--accent-1)">Incremental Delta Auto-Updater</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><input class="recessed-input mono" id="set-feed-url" value="${esc(appState.updateFeedUrl)}" style="flex:1;min-width:260px"/><button class="vx-btn sm" id="btn-save-feed">Save</button><button class="vx-btn primary sm" id="btn-check-update">${ico('update','sm')} Check Delta Update</button></div>
        <div class="setting-row"><div><div class="setting-label">Status</div><div class="setting-desc mono" style="color:var(--accent-1)">${esc(updateState.message)}</div></div>
        <div style="display:flex;gap:8px">${updateState.state==='available'?`<button class="vx-btn primary sm" id="btn-dl-update">Download Patch</button>`:''}${updateState.state==='downloaded'?`<button class="vx-btn primary sm" id="btn-install-update">Restart &amp; Install</button>`:''}</div></div></div>`;
    }

    mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Settings Studio</h1><p>18 Themes, HUD, Floating Overlay, Hotkeys &amp; Delta Updates</p></div></div>` + tabBar + bodyHtml;
    mainStage.querySelectorAll('[data-stab]').forEach(b => b.onclick = () => { activeSettingsTab = b.dataset.stab; renderSettingsView(); });
    mainStage.querySelectorAll('[data-pick-theme]').forEach(c => c.onclick = () => applyTheme(c.dataset.pickTheme, true));
    if (activeSettingsTab === 'hud') bindHudAndClockControls(mainStage, 's');
    mainStage.querySelectorAll('[data-bind-action]').forEach(b => b.onclick = () => { recordingAction = b.dataset.bindAction; b.classList.add('recording'); b.textContent = 'PRESS COMBO...'; });
    $('btn-reset-keys')?.addEventListener('click', () => { appState.keybindings = Object.fromEntries(Object.entries(DEFAULT_KEYBINDINGS).map(([k,v])=>[k,v.key])); persistState(); renderSettingsView(); });
    $('set-norm-seek')?.addEventListener('change', e => { appState.gestures.normalSeekSec = Number(e.target.value); persistState(); });
    $('set-fine-seek')?.addEventListener('change', e => { appState.gestures.fineSeekSec = Number(e.target.value); persistState(); });
    $('set-hud-sec')?.addEventListener('change', e => { appState.gestures.hudAutoHideSec = Number(e.target.value); persistState(); });
    $('set-decoder')?.addEventListener('change', e => { appState.decoder = e.target.value; $('btn-decoder-cycle').textContent = appState.decoder; persistState(); });
    $('set-gpu-backend')?.addEventListener('change', e => { appState.gpuBackend = e.target.value; persistState(); toast('Click Relaunch to switch GPU backend'); });
    $('btn-relaunch-gpu')?.addEventListener('click', () => { persistState(); setTimeout(() => desktop.relaunchApp(), 350); });
    $('btn-pick-codec')?.addEventListener('click', async () => { const p = await desktop.pickCustomCodec(); if (p) { appState.customCodecPath = p; codecStatus = await desktop.probeCodecStatus(p); persistState(); renderSettingsView(); } });
    $('btn-save-feed')?.addEventListener('click', () => { appState.updateFeedUrl = $('set-feed-url').value.trim(); persistState(); toast('Saved'); });
    $('btn-check-update')?.addEventListener('click', async () => { appState.updateFeedUrl = $('set-feed-url').value.trim(); persistState(); if (!isDesktop) return toast('Runs in Windows .exe'); const r = await desktop.checkForUpdates(appState.updateFeedUrl); if (r && !r.ok && r.message) { updateState = { state:'error', message:r.message }; renderSettingsView(); } });
    $('btn-dl-update')?.addEventListener('click', () => isDesktop && desktop.downloadUpdate());
    $('btn-install-update')?.addEventListener('click', () => isDesktop && desktop.installUpdateNow());
  }

  // ---- LIBRARY EVENTS (DEBOUNCED SEARCH + CLICK-AND-HOLD SELECTION + EXTENSIVE INFO!) ----
  let searchTimer = null;
  function bindCommonLibraryEvents(currentList, inVaultView = false) {
    const sc = getSecCfg(activeView);
    $('lib-search')?.addEventListener('input', e => {
      searchQuery = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { renderView(); const inp = $('lib-search'); if (inp) { inp.focus(); inp.selectionStart = inp.selectionEnd = inp.value.length; } }, 130);
    });
    $('btn-smart-sort')?.addEventListener('click', openSmartSortModal);
    $('btn-toggle-layout')?.addEventListener('click', () => { sc.viewMode = sc.viewMode === 'grid' ? 'list' : 'grid'; persistState(); renderView(); });
    $('btn-grid-shape')?.addEventListener('change', e => { sc.gridShape = e.target.value; persistState(); renderView(); });
    $('lib-zoom-slider')?.addEventListener('input', e => applyLibraryZoom(e.target.value));
    $('btn-zoom-in')?.addEventListener('click', () => applyLibraryZoom(appState.libraryZoom + 15));
    $('btn-zoom-out')?.addEventListener('click', () => applyLibraryZoom(appState.libraryZoom - 15));
    $('btn-add-folder')?.addEventListener('click', async () => { const p = await desktop.pickFolder(); if (p?.length) addAndScanFolders(p); });
    $('btn-web-add')?.addEventListener('click', triggerFilePicker);

    // In-Place Selection Update (< 0.5ms — ZERO full grid DOM rebuild!)
    function refreshSelectionBarInPlace() {
      const oldBar = $('selection-bar');
      if (!oldBar) return renderView();
      const wrap = document.createElement('div');
      wrap.innerHTML = renderSelectionBar(lastRenderedItems.length, inVaultView);
      oldBar.replaceWith(wrap.firstElementChild);
      bindSelectionBarButtons();
    }
    function bindSelectionBarButtons() {
      $('sel-clear')?.addEventListener('click', () => {
        selectedIds.clear();
        mainStage.querySelectorAll('.media-card.selected').forEach(c => c.classList.remove('selected'));
        refreshSelectionBarInPlace();
      });
      $('sel-play')?.addEventListener('click', () => { const items = [...selectedIds].map(id => mediaLibrary.find(m => m.id === id)).filter(Boolean); selectedIds.clear(); if (items[0]) launchMediaItem(items[0], items); });
      $('sel-info')?.addEventListener('click', () => { const id = [...selectedIds][0]; const it = mediaLibrary.find(m => m.id === id); if (it) showFileInfoModal(it); });
      $('sel-copy')?.addEventListener('click', () => openTransferSplit('copy'));
      $('sel-cut')?.addEventListener('click', () => openTransferSplit('cut'));
      $('sel-vault')?.addEventListener('click', () => { const items = [...selectedIds].map(id => mediaLibrary.find(m => m.id === id)).filter(Boolean); inVaultView ? restoreItemsFromVault(items) : cloakItemsToVault(items); });
      $('sel-fav')?.addEventListener('click', () => { for (const id of selectedIds) { appState.favorites = appState.favorites.includes(id) ? appState.favorites.filter(x => x !== id) : [...appState.favorites, id]; } selectedIds.clear(); persistState(); renderView(); toast('Favorites updated'); });
      $('sel-del')?.addEventListener('click', async () => {
        if (!confirm(`Move ${selectedIds.size} item(s) to Recycle Bin?`)) return;
        for (const id of selectedIds) { const it = mediaLibrary.find(m => m.id === id); if (it?.path && !it.isDemo) await desktop.trashFile(it.path); mediaLibrary = mediaLibrary.filter(m => m.id !== id); }
        selectedIds.clear(); updateSidebarCounts(); renderView(); toast('Moved to Recycle Bin');
      });
    }
    bindSelectionBarButtons();

    // Drop-cap spotlight direct click
    mainStage.querySelectorAll('.dropcap-card[data-play-id]').forEach(c => c.onclick = () => {
      const it = mediaLibrary.find(m => m.id === c.dataset.playId); if (it) launchMediaItem(it, currentList);
    });

    // Event Delegation on #active-media-grid (1 single listener instead of 1,000+!) + Progressive Chunk Loader
    const gridEl = $('active-media-grid');
    if (gridEl) {
      let holdT = null, held = false, holdCard = null;
      gridEl.addEventListener('pointerdown', e => {
        const card = e.target.closest('.media-card[data-play-id]');
        if (!card || e.button !== 0) return;
        held = false; holdCard = card;
        holdT = setTimeout(() => {
          held = true;
          const id = holdCard.dataset.playId;
          if (selectedIds.has(id)) { selectedIds.delete(id); holdCard.classList.remove('selected'); }
          else { selectedIds.add(id); holdCard.classList.add('selected'); }
          refreshSelectionBarInPlace();
        }, 380);
      });
      const cancelHold = () => clearTimeout(holdT);
      gridEl.addEventListener('pointerup', cancelHold);
      gridEl.addEventListener('pointerleave', cancelHold);
      gridEl.addEventListener('click', e => {
        const card = e.target.closest('.media-card[data-play-id]');
        if (!card) return;
        if (held) { held = false; return; }
        const id = card.dataset.playId;
        if (e.ctrlKey || e.metaKey || selectedIds.size > 0) {
          if (selectedIds.has(id)) { selectedIds.delete(id); card.classList.remove('selected'); }
          else { selectedIds.add(id); card.classList.add('selected'); }
          refreshSelectionBarInPlace(); return;
        }
        const it = mediaLibrary.find(m => m.id === id);
        if (it) launchMediaItem(it, lastRenderedItems);
      });

      if (chunkObserver) { chunkObserver.disconnect(); chunkObserver = null; }
      const sentinel = $('grid-chunk-sentinel');
      if (sentinel) {
        chunkObserver = new IntersectionObserver(entries => {
          if (!entries[0]?.isIntersecting) return;
          if (renderedBatchCount >= lastRenderedItems.length) { sentinel.remove(); chunkObserver.disconnect(); return; }
          const nextSlice = lastRenderedItems.slice(renderedBatchCount, renderedBatchCount + CHUNK_SIZE);
          renderedBatchCount += nextSlice.length;
          gridEl.insertAdjacentHTML('beforeend', nextSlice.map(it => buildSingleCardHtml(it, appState.cardFields)).join(''));
          if (renderedBatchCount >= lastRenderedItems.length) { sentinel.remove(); chunkObserver.disconnect(); }
        }, { root: mainStage, rootMargin: '240px' });
        chunkObserver.observe(sentinel);
      }
    }

    setupLiveGridPreviews(mainStage, sc);
  }

  mainStage.addEventListener('wheel', e => { if ((e.ctrlKey || e.metaKey) && !playerOpen && !musicStageOpen) { e.preventDefault(); applyLibraryZoom(appState.libraryZoom + (e.deltaY < 0 ? 10 : -10)); } }, { passive: false });

  function showFileInfoModal(item) {
    beginVideoHalt('modal');
    const box = $('modal-box');
    const subCnt = (appState.videoSubStore[item.id]?.tracks?.length) || (currentItem?.id === item.id ? pState.subTracks.length : 0);
    box.innerHTML = PRO.buildExtensiveInfoHtml(item, {
      resume: appState.resumeMap[item.id],
      playMeta: appState.playMetaMap[item.id],
      fmtTime, fmtSize, esc, ico, isDesktop, videoEl: currentItem?.id === item.id ? videoEl : null, activeSubCount: subCnt
    });
    $('modal-backdrop').classList.add('open');
    $('m-close').onclick = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); };
    $('m-play').onclick = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); launchMediaItem(item, []); };
    $('m-reveal')?.addEventListener('click', () => desktop.revealInExplorer(item.path));
    $('m-rename')?.addEventListener('click', async () => {
      const next = prompt('Rename file:', item.name);
      if (next && next !== item.name) {
        try { const np = await desktop.renameFile(item.path, next); item.path = np; item.name = next; item.title = next.replace(/\.[^.]+$/,''); $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); renderView(); toast('Renamed'); } catch (e) { toast(e.message); }
      }
    });
  }

  // ---- PERSISTENT 3D SONIC MUSIC ENGINE ----
  async function openMusicWithItem(item, queue = []) {
    if (playerOpen) closeVideoPlayer(false);
    pauseAllGridPreviews();
    currentMusicItem = item; musicQueue = queue.length ? queue : [item]; musicIndex = Math.max(0, musicQueue.findIndex(q => q.id === item.id));
    appState.watchedMap[item.id] = true; appState.history = [item.id, ...appState.history.filter(x => x !== item.id)].slice(0, 30); persistState();
    let srcUrl = item.url || item.previewUrl || '';
    if (isDesktop && item.path) srcUrl = await desktop.getStreamUrl(item.path, 'HW') + (item.isVaultCloaked ? `&ext=${item.ext}` : '');
    const go = () => { musicEl.src = srcUrl; AetherisAudio.init(musicEl); AetherisAudio.setVolumePercent(pState.volume, musicEl); appState.musicFade ? AetherisAudio.fadeIn(musicEl, appState.musicFadeSec || 1) : musicEl.play().catch(()=>{}); updateMusicUi(); updateSystemMediaSession(item, 'audio'); };
    if (!musicEl.paused && appState.musicFade) AetherisAudio.fadeOut(musicEl, 0.35, go); else go();
    musicStageOpen = true; document.body.classList.add('stage-active'); musicStage.classList.add('open'); $('bg-audio-bar').classList.remove('visible');
    renderMusicQueue(); AetherisAudio.startRadialVisualizer($('music-radial-canvas'), getThemeAccentPair, () => !musicEl.paused);
  }
  function closeMusicStage() { musicStageOpen = false; musicStage.classList.remove('open'); if (!playerOpen) document.body.classList.remove('stage-active'); AetherisAudio.stopVisualizer(); if (currentMusicItem && !musicEl.paused) { $('bg-audio-title').textContent = currentMusicItem.title; $('bg-audio-bar').classList.add('visible'); } renderView(); }
  function toggleMusicPlay(force = null) { if (!musicEl.src) return; const play = force !== null ? force : musicEl.paused; if (play) { if (!videoEl.paused) videoEl.pause(); appState.musicFade ? AetherisAudio.fadeIn(musicEl, appState.musicFadeSec || 0.9) : musicEl.play().catch(()=>{}); } else { appState.musicFade ? AetherisAudio.fadeOut(musicEl, 0.55, updateMusicUi) : musicEl.pause(); } setTimeout(updateMusicUi, 60); }
  function playNextMusic() { if (!musicQueue.length) return; openMusicWithItem(musicQueue[musicShuffle ? Math.floor(Math.random()*musicQueue.length) : (musicIndex+1)%musicQueue.length], musicQueue); }
  function playPrevMusic() { if (!musicQueue.length) return; if (musicEl.currentTime > 3) { musicEl.currentTime = 0; return; } openMusicWithItem(musicQueue[(musicIndex-1+musicQueue.length)%musicQueue.length], musicQueue); }
  function updateMusicUi() { const p = !musicEl.paused, ic = p ? 'pause' : 'play'; $('m-btn-play').innerHTML = ico(ic,'lg'); if (!bgVideoAudioActive) $('bg-play-btn').innerHTML = ico(ic,'sm'); $('music-disc-core').classList.toggle('spinning', p); if (currentMusicItem) { $('music-stage-title').textContent = currentMusicItem.title; $('music-stage-sub').textContent = `${currentMusicItem.artist||currentMusicItem.folderName} • ${currentMusicItem.ext}`; $('bg-audio-title').textContent = currentMusicItem.title; if (musicStageOpen) syncNativeTitleBar(currentMusicItem.name || currentMusicItem.title); } }
  function renderMusicQueue() { $('music-queue-count').textContent = `${musicQueue.length} tracks`; $('music-queue-list').innerHTML = musicQueue.map((t,i)=>`<div class="queue-row ${i===musicIndex?'playing':''}" data-mq="${i}"><span class="mono" style="font-size:11px;color:var(--accent-1)">${String(i+1).padStart(2,'0')}</span><div style="min-width:0;flex:1"><div style="font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.title)}</div></div></div>`).join(''); $('music-queue-list').querySelectorAll('[data-mq]').forEach(r => r.onclick = () => openMusicWithItem(musicQueue[Number(r.dataset.mq)], musicQueue)); }
  musicEl.addEventListener('timeupdate', () => { const c = musicEl.currentTime||0, d = isFinite(musicEl.duration)?musicEl.duration:0; $('m-time-cur').textContent = fmtTime(c); $('m-time-tot').textContent = fmtTime(d); if (!playerOpen && !musicStageOpen && currentMusicItem) $('bg-audio-time').textContent = `${fmtTime(c)} / ${fmtTime(d)}`; if (d>0) { const f = Math.max(0, Math.min(1, c/d)); $('m-seek-fill').style.transform = `scaleX(${f.toFixed(4)})`; $('m-seek-thumb').style.left = `${(f*100).toFixed(2)}%`; } });
  musicEl.addEventListener('play', updateMusicUi); musicEl.addEventListener('pause', updateMusicUi);
  musicEl.addEventListener('ended', () => { if (musicRepeat==='one') { musicEl.currentTime=0; toggleMusicPlay(true); } else if (musicRepeat==='all' || musicIndex<musicQueue.length-1) playNextMusic(); });
  { const sb=$('m-seekbar'); let d=false; const g=x=>{ if(!isFinite(musicEl.duration))return; const r=sb.getBoundingClientRect(); musicEl.currentTime=Math.max(0,Math.min(1,(x-r.left)/r.width))*musicEl.duration; }; sb.addEventListener('pointerdown',e=>{d=true;sb.setPointerCapture(e.pointerId);g(e.clientX);}); sb.addEventListener('pointermove',e=>{if(d)g(e.clientX);}); sb.addEventListener('pointerup',()=>{d=false;}); }
  $('btn-music-back').onclick = closeMusicStage; $('m-btn-play').onclick = () => toggleMusicPlay(); $('m-btn-next').onclick = playNextMusic; $('m-btn-prev').onclick = playPrevMusic;
  $('m-btn-shuffle').onclick = () => { musicShuffle=!musicShuffle; $('m-btn-shuffle').classList.toggle('active',musicShuffle); };
  $('m-btn-repeat').onclick = () => { const o=['all','one','off']; musicRepeat=o[(o.indexOf(musicRepeat)+1)%3]; $('m-btn-repeat').textContent=`Repeat: ${musicRepeat.toUpperCase()}`; };
  $('btn-music-fade').onclick = () => { appState.musicFade=!appState.musicFade; $('btn-music-fade').textContent=appState.musicFade?'Fade: ON':'Fade: OFF'; $('btn-music-fade').classList.toggle('active',appState.musicFade); persistState(); };
  $('btn-music-queue-toggle').onclick = () => { $('music-queue-drawer').classList.toggle('collapsed'); $('btn-music-queue-toggle').classList.toggle('active', !$('music-queue-drawer').classList.contains('collapsed')); };
  $('btn-music-eq').onclick = () => { const b=$('modal-box'); b.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><strong class="display-font" style="color:var(--accent-1)">Sonic EQ</strong><button class="vx-btn sm sq" id="meq-c">${ico('close','sm')}</button></div><div class="chip-row">${Object.keys(AetherisAudio.PRESETS).map(n=>`<button class="vx-btn sm ${appState.eqPreset===n?'active':''}" data-meq="${esc(n)}">${esc(n)}</button>`).join('')}</div>`; $('modal-backdrop').classList.add('open'); $('meq-c').onclick=()=>$('modal-backdrop').classList.remove('open'); b.querySelectorAll('[data-meq]').forEach(x=>x.onclick=()=>{appState.eqPreset=x.dataset.meq;appState.eqBands=AetherisAudio.applyPreset(appState.eqPreset);persistState();$('modal-backdrop').classList.remove('open');}); };
  $('m-vol-slider').oninput = e => setVolume(Number(e.target.value));

  // ---- VIDEO CINEMA ENGINE ----
  function setMarqueeTitle(raw) {
    const el = $('player-media-title'), c = String(raw || 'Untitled');
    el.textContent = c.length > 100 ? c.slice(0, 97) + '...' : c;
    el.classList.remove('marquee-active');
    requestAnimationFrame(() => { const b = el.parentElement; if (b && (el.scrollWidth > b.clientWidth + 4 || c.length > 46)) el.classList.add('marquee-active'); });
  }

  async function openVideoPlayerWithItem(item, queue = []) {
    if (musicStageOpen) { musicStageOpen = false; musicStage.classList.remove('open'); }
    pauseAllGridPreviews();
    overlayHaltReasons.clear(); wasPlayingBeforeHalt = false;
    currentItem = item; currentQueue = queue.length ? queue : [item]; currentQueueIndex = Math.max(0, currentQueue.findIndex(q => q.id === item.id));
    appState.watchedMap[item.id] = true; appState.history = [item.id, ...appState.history.filter(x => x !== item.id)].slice(0, 30); persistState();

    pState.zoom = 1; pState.panX = 0; pState.panY = 0; pState.rotate = 0; pState.abA = null; pState.abB = null;
    pState.subTracks = []; pState.activeSubIds = []; pState.parsedSubMap.clear(); lastSubHtml = ''; subtitleBox.innerHTML = '';
    updateAbUi(); applyVideoTransforms(); setMarqueeTitle(item.title); syncNativeTitleBar(item.name || item.title);

    let srcUrl = item.url || item.previewUrl || '';
    if (isDesktop && item.path) {
      const tr = appState.decoder === 'SW' && codecStatus.available;
      srcUrl = (await desktop.getStreamUrl(item.path, tr ? 'TRANSCODE' : appState.decoder)) + (item.isVaultCloaked ? `&ext=${item.ext}` : '');
    }
    videoEl.src = srcUrl; videoEl.playbackRate = pState.baseRate;
    if ('preservesPitch' in videoEl) videoEl.preservesPitch = pState.preservePitch;
    // LAZY DSP: Keep 100% native OS audio unless volume > 100% or EQ/Night Mode is active!
    AetherisAudio.setVolumePercent(pState.volume, videoEl);

    const saved = appState.resumeMap[item.id];
    const onMeta = () => { if (saved && saved.time > 4 && isFinite(videoEl.duration) && saved.time < videoEl.duration * 0.96) { videoEl.currentTime = saved.time; toast(`Resumed ${fmtTime(saved.time)}`); } videoEl.removeEventListener('loadedmetadata', onMeta); };
    videoEl.addEventListener('loadedmetadata', onMeta);

    bgVideoAudioActive = false; $('bg-audio-bar').classList.remove('visible');
    playerOpen = true; document.body.classList.add('stage-active'); playerStage.classList.add('open');
    showHudTemporary(); videoEl.play().catch(()=>{}); updateVideoPlayButtons(); updateSystemMediaSession(item, 'video');
    discoverAndRestoreSubtitles(item);
  }

  async function loadTrackCues(tr, item = currentItem) {
    if (pState.parsedSubMap.has(tr.id)) return;
    try {
      let c = tr.content || '';
      if (!c && tr.embedded) {
        if (isDesktop && item?.path) c = (await desktop.extractEmbeddedSubtitle(item.path, tr))?.content || '';
        else if (item?.isDemo) c = (await fetch(`/api/embedded-subs?file=${encodeURIComponent(item.name)}&extract=${tr.index||0}`).then(r=>r.json()))?.content || '';
      } else if (!c && tr.path && isDesktop) c = (await desktop.readTextFile(tr.path)) || '';
      if (c) pState.parsedSubMap.set(tr.id, AetherisSubtitles.parse(c, tr.name));
    } catch {}
  }
  function savePerVideoSubState() {
    if (!currentItem) return;
    appState.videoSubStore[currentItem.id] = {
      tracks: pState.subTracks.map(t => ({ id:t.id, name:t.name, path:t.path||'', embedded:Boolean(t.embedded), index:t.index, streamIndex:t.streamIndex, engine:t.engine, codec:t.codec, content:(!t.path&&!t.embedded&&t.content&&t.content.length<300000)?t.content:undefined })),
      activeIds: [...pState.activeSubIds]
    };
    persistState();
  }
  async function discoverAndRestoreSubtitles(item) {
    const stored = appState.videoSubStore[item.id], disc = [];
    try {
      if (isDesktop && item.path && !item.isVaultCloaked) {
        const emb = await desktop.listEmbeddedSubtitles(item.path); if (emb?.length) disc.push(...emb);
        const ext = await desktop.findCompanionSubtitles(item.path); if (ext?.length) disc.push(...ext.map((s,i)=>({...s,id:`ext-${i}`,embedded:false})));
      } else if (item.isDemo && item.name) {
        const r = await fetch(`/api/embedded-subs?file=${encodeURIComponent(item.name)}`).then(x=>x.json()); if (r?.tracks?.length) disc.push(...r.tracks);
      }
    } catch {}
    const merged = [...disc];
    if (stored?.tracks?.length) for (const st of stored.tracks) if (!merged.some(m => m.id===st.id || (st.path && m.path===st.path))) merged.push(st);
    pState.subTracks = merged;
    pState.activeSubIds = stored && Array.isArray(stored.activeIds) ? stored.activeIds.filter(id => merged.some(t => t.id === id)) : (merged.length ? [merged[0].id] : []);
    for (const id of pState.activeSubIds) { const tr = pState.subTracks.find(t => t.id === id); if (tr) await loadTrackCues(tr, item); }
    savePerVideoSubState(); if (drawerOpen && drawerTab==='subs') renderDrawerBody();
  }
  function handleAddOrReplaceSubtitle(newTr) {
    const doAdd = async () => { pState.subTracks.push(newTr); if (!pState.activeSubIds.includes(newTr.id)) pState.activeSubIds.push(newTr.id); await loadTrackCues(newTr); appState.subStyle.enabled=true; savePerVideoSubState(); applySubtitleStyle(); if (drawerOpen&&drawerTab==='subs') renderDrawerBody(); };
    const doRep = async () => { pState.subTracks=[newTr]; pState.activeSubIds=[newTr.id]; pState.parsedSubMap.clear(); await loadTrackCues(newTr); appState.subStyle.enabled=true; savePerVideoSubState(); applySubtitleStyle(); if (drawerOpen&&drawerTab==='subs') renderDrawerBody(); };
    if (!pState.subTracks.length) return doAdd();
    beginVideoHalt('modal');
    const b = $('modal-box'); b.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><strong class="display-font" style="color:var(--accent-1)">Add or Replace Subtitle?</strong><button class="vx-btn sm sq" id="sr-c">${ico('close','sm')}</button></div><p style="font-size:13px;color:var(--text-dim);margin:0 0 14px">Add "${esc(newTr.name)}" for multi-subtitle playback or replace existing tracks?</p><div style="display:flex;gap:8px;justify-content:flex-end"><button class="vx-btn sm" id="sr-r">↻ Replace</button><button class="vx-btn primary sm" id="sr-a">+ Add Track</button></div>`;
    $('modal-backdrop').classList.add('open');
    const done = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); };
    $('sr-c').onclick = done; $('sr-a').onclick = () => { done(); doAdd(); }; $('sr-r').onclick = () => { done(); doRep(); };
  }

  function closeVideoPlayer(keepBg = false) {
    if (sessionRecorder.isRecording()) sessionRecorder.stop();
    if (currentItem && isFinite(videoEl.duration) && videoEl.currentTime > 2) { appState.resumeMap[currentItem.id] = { time: videoEl.currentTime, duration: videoEl.duration }; persistState(); }
    exitMiniPiP(); overlayHaltReasons.clear(); wasPlayingBeforeHalt = false;
    if (!keepBg) { videoEl.pause(); bgVideoAudioActive = false; } else { bgVideoAudioActive = true; $('bg-audio-title').textContent = currentItem?.title || 'Audio'; $('bg-audio-bar').classList.add('visible'); }
    playerOpen = false; playerStage.classList.remove('open'); closeDrawer();
    if (!musicStageOpen) document.body.classList.remove('stage-active');
    if (isDesktop) desktop.setFullscreen(false).catch(()=>{}); else if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    document.body.classList.remove('fullscreen-mode');
    if (!bgVideoAudioActive && currentMusicItem && !musicEl.paused) $('bg-audio-bar').classList.add('visible');
    renderView();
  }
  function toggleVideoPlay(force = null) {
    if (!videoEl.src) return;
    const play = force !== null ? force : videoEl.paused;
    if (play) { if (!musicEl.paused) AetherisAudio.fadeOut(musicEl, 0.3); if (AetherisAudio.needsDsp()) AetherisAudio.init(videoEl); videoEl.play().catch(()=>{}); popCenterEmblem('play'); if (!playerStage.classList.contains('hud-hidden')) scheduleHudAutoHide(); }
    else { videoEl.pause(); popCenterEmblem('pause'); if (currentItem && isFinite(videoEl.duration)) { appState.resumeMap[currentItem.id] = { time: videoEl.currentTime, duration: videoEl.duration }; persistState(); } }
    updateVideoPlayButtons();
  }
  function playNextVideo() { if (currentQueueIndex < currentQueue.length - 1) openVideoPlayerWithItem(currentQueue[currentQueueIndex + 1], currentQueue); else toast('End of queue'); }
  function playPrevVideo() { if (currentQueueIndex > 0) openVideoPlayerWithItem(currentQueue[currentQueueIndex - 1], currentQueue); }
  function updateVideoPlayButtons() { const ic = videoEl.paused ? 'play' : 'pause'; $('btn-play-pause').innerHTML = ico(ic,'lg'); $('pip-play-btn').innerHTML = ico(ic,'lg'); $('det-play-btn').innerHTML = ico(ic,'sm'); if (bgVideoAudioActive) $('bg-play-btn').innerHTML = ico(ic,'sm'); }
  function popCenterEmblem(ic) { const el = $('center-emblem'); el.innerHTML = I[ic]||''; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  function scheduleHudAutoHide() { clearTimeout(hudTimer); const ms = Math.max(1500, (appState.gestures.hudAutoHideSec || 3) * 1000); if (!drawerOpen && !videoEl.paused) hudTimer = setTimeout(() => { if (!drawerOpen && !videoEl.paused && !pState.holdActive) playerStage.classList.add('hud-hidden'); }, ms); }
  function syncTimelineHud(cur, dur) {
    $('time-current').textContent = fmtTime(cur);
    $('time-total').textContent = fmtTime(dur);
    if (dur > 0) {
      const frac = Math.max(0, Math.min(1, cur / dur));
      // GPU Compositor-only transform: scaleX() — ZERO layout recalculation!
      $('seek-fill').style.transform = `scaleX(${frac.toFixed(4)})`;
      $('seek-thumb').style.left = `${(frac * 100).toFixed(2)}%`;
    }
  }
  function showHudTemporary() {
    playerStage.classList.remove('hud-hidden');
    syncTimelineHud(videoEl.currentTime || 0, isFinite(videoEl.duration) ? videoEl.duration : 0);
    scheduleHudAutoHide();
  }
  ['hud-top','hud-bottom'].forEach(id => $(id).addEventListener('pointerdown', showHudTemporary));

  function applyVideoTransforms() {
    const mode = ASPECT_MODES[pState.aspectIdx] || ASPECT_MODES[0];
    videoEl.style.objectFit = mode.fit; videoEl.style.aspectRatio = mode.ratio ? String(mode.ratio) : '';
    videoEl.style.transform = (pState.zoom===1 && !pState.panX && !pState.panY && !pState.rotate && !pState.flipH && !pState.flipV) ? '' : `translate(${pState.panX}px,${pState.panY}px) scale(${((pState.flipH?-1:1)*pState.zoom).toFixed(3)},${((pState.flipV?-1:1)*pState.zoom).toFixed(3)}) rotate(${pState.rotate}deg)`;
    videoEl.style.filter = (pState.brightness===100 && pState.contrast===100 && pState.saturate===100 && !pState.blueShield) ? '' : `brightness(${pState.brightness}%) contrast(${pState.contrast}%) saturate(${pState.saturate}%)${pState.blueShield?' sepia(24%) hue-rotate(-10deg)':''}`;
    $('aspect-lbl').textContent = mode.label; $('btn-zoom-reset').textContent = `${Math.round(pState.zoom*100)}%`;
    if ($('v-bright')) $('v-bright').value = String(pState.brightness);
    if ($('v-bright-lbl')) $('v-bright-lbl').textContent = `${pState.brightness}%`;
    if ($('v-cont')) $('v-cont').value = String(pState.contrast);
    if ($('v-cont-lbl')) $('v-cont-lbl').textContent = `${pState.contrast}%`;
    if ($('v-sat')) $('v-sat').value = String(pState.saturate);
    if ($('v-sat-lbl')) $('v-sat-lbl').textContent = `${pState.saturate}%`;
  }
  function applySubtitleStyle() {
    const s = appState.subStyle; subtitleLayer.style.bottom = `${s.bottomPct}%`; subtitleLayer.style.display = s.enabled ? 'flex' : 'none';
    subtitleBox.style.fontFamily = s.fontFamily; subtitleBox.style.fontSize = `${s.size}px`; subtitleBox.style.color = s.color;
    subtitleBox.style.background = hexToRgba(s.bgColor||'#040812', s.bgOpacity); subtitleBox.style.fontStyle = s.italic ? 'italic' : 'normal';
    const ow = Number(s.outlineWidth||0), oc = s.outlineColor||'#000'; const sh = [];
    if (ow>0) sh.push(`-${ow}px -${ow}px 0 ${oc}`,`${ow}px -${ow}px 0 ${oc}`,`-${ow}px ${ow}px 0 ${oc}`,`${ow}px ${ow}px 0 ${oc}`);
    if (s.shadow) sh.push('0 3px 10px rgba(0,0,0,0.95)'); subtitleBox.style.textShadow = sh.join(', ') || 'none';
  }
  function showVertGauge(kind, val) {
    const el = $(kind==='brightness'?'gauge-brightness':'gauge-volume');
    if (kind==='brightness') { $('gauge-brightness-fill').style.height=`${Math.max(0,Math.min(100,((val-10)/140)*100))}%`; $('gauge-brightness-val').textContent=`${val}%`; }
    else { const f=$('gauge-volume-fill'); f.style.height=`${Math.max(0,Math.min(100,(val/200)*100))}%`; f.classList.toggle('boost',val>100); $('gauge-volume-val').textContent=`${val}%`; const vi=val===0?I.volMute:I.volHigh; $('gauge-vol-icon').innerHTML=vi; $('hud-vol-ico').innerHTML=vi; $('pip-mute-btn').innerHTML=`<span class="vx-ico">${vi}</span>`; $('det-mute-btn').innerHTML=`<span class="vx-ico sm">${vi}</span>`; $('hud-vol-text').textContent=`${val}%`; if ($('m-vol-slider')) { $('m-vol-slider').value=String(val); $('m-vol-lbl').textContent=`${val}%`; } if ($('eq-vol-slider')) { $('eq-vol-slider').value=String(val); $('eq-vol-lbl').textContent=`${val}%`; } }
    el.classList.add('visible'); clearTimeout(gaugeTimer); gaugeTimer = setTimeout(() => { $('gauge-brightness').classList.remove('visible'); $('gauge-volume').classList.remove('visible'); }, 950);
  }
  function setVolume(p) { pState.volume = AetherisAudio.setVolumePercent(p, playerOpen ? videoEl : musicEl); if (pState.volume>0) pState.lastNonZeroVol = pState.volume; showVertGauge('volume', pState.volume); }
  function setBrightness(p) { pState.brightness = Math.max(10, Math.min(150, Math.round(p))); applyVideoTransforms(); showVertGauge('brightness', pState.brightness); }
  function updateAbUi() { const b=$('seek-ab'), bt=$('btn-ab-loop'), l=$('ab-lbl'); if (pState.abA!==null&&pState.abB!==null&&isFinite(videoEl.duration)&&videoEl.duration>0) { b.style.display='block'; b.style.left=`${(pState.abA/videoEl.duration)*100}%`; b.style.width=`${Math.max(0.5,((pState.abB-pState.abA)/videoEl.duration)*100)}%`; bt.classList.add('active'); l.textContent='A↔B'; } else if (pState.abA!==null) { b.style.display='none'; bt.classList.add('active'); l.textContent='Set B'; } else { b.style.display='none'; bt.classList.remove('active'); l.textContent='A-B'; } }
  function cycleAbLoop() { if (!isFinite(videoEl.duration)) return; if (pState.abA===null) { pState.abA=videoEl.currentTime; toast(`Point A: ${fmtTime(pState.abA)}`); } else if (pState.abB===null) { if (videoEl.currentTime<=pState.abA+0.3) return; pState.abB=videoEl.currentTime; toast(`Loop ${fmtTime(pState.abA)}↔${fmtTime(pState.abB)}`); } else { pState.abA=null; pState.abB=null; toast('Loop cleared'); } updateAbUi(); }
  async function captureScreenshot() { if (!videoEl.videoWidth) return; const cv=document.createElement('canvas'); cv.width=videoEl.videoWidth; cv.height=videoEl.videoHeight; const c=cv.getContext('2d'); c.filter=videoEl.style.filter||'none'; c.drawImage(videoEl,0,0,cv.width,cv.height); const d=cv.toDataURL('image/png'); const fl=$('flash-overlay'); fl.classList.remove('flash'); void fl.offsetWidth; fl.classList.add('flash'); if (isDesktop) { const o=await desktop.saveScreenshot(d,currentItem?.title||'frame'); toast(`Saved: ${o.split(/[\\/]/).pop()}`); } else { const a=document.createElement('a'); a.href=d; a.download='aetheris-frame.png'; a.click(); } }

  async function toggleMiniPiP() { miniPiPActive=!miniPiPActive; if (isDesktop) await desktop.toggleMiniPiP(miniPiPActive); else document.body.classList.toggle('web-pip', miniPiPActive); if (miniPiPActive) closeDrawer(); }
  async function exitMiniPiP() { if (!miniPiPActive) return; miniPiPActive=false; if (isDesktop) await desktop.toggleMiniPiP(false).catch(()=>{}); document.body.classList.remove('mini-pip','web-pip'); }
  $('pip-expand-btn').onclick=exitMiniPiP; $('pip-close-btn').onclick=()=>closeVideoPlayer(false); $('pip-play-btn').onclick=()=>toggleVideoPlay(); $('pip-mute-btn').onclick=()=>setVolume(pState.volume>0?0:(pState.lastNonZeroVol||100));

  // Kids Lock
  let kidsSparkAnim=null, kidsSparks=[];
  function activateKidsLock() { pState.locked=true; pState.cornerStep=1; const l=$('kids-lock-layer'); l.classList.add('active'); playerStage.classList.add('hud-hidden'); const m=appState.kidsLockMode||'corners'; $('unlock-standard-btn').classList.toggle('hidden',m==='corners'); l.querySelectorAll('.corner-unlock-node').forEach(n=>{n.classList.toggle('hidden',m!=='corners');n.classList.remove('hit');}); if(m!=='standard'){const cv=$('kids-spark-canvas');cv.width=window.innerWidth;cv.height=window.innerHeight;const ctx=cv.getContext('2d');kidsSparks=[];const draw=()=>{if(!pState.locked)return;kidsSparkAnim=requestAnimationFrame(draw);ctx.clearRect(0,0,cv.width,cv.height);for(let i=kidsSparks.length-1;i>=0;i--){const s=kidsSparks[i];s.x+=s.vx;s.y+=s.vy;s.vy+=0.08;s.life-=0.02;if(s.life<=0){kidsSparks.splice(i,1);continue;}ctx.save();ctx.globalAlpha=s.life;ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.28);ctx.fill();ctx.restore();}};draw();} }
  function unlockKidsLock() { pState.locked=false; $('kids-lock-layer').classList.remove('active'); if(kidsSparkAnim)cancelAnimationFrame(kidsSparkAnim); showHudTemporary(); }
  $('kids-spark-canvas').addEventListener('pointerdown',e=>{if(!pState.locked||appState.kidsLockMode==='standard')return;const pal=['#00e5ff','#f472ff','#ffc247','#10f5a0'];for(let i=0;i<10;i++){const a=Math.random()*6.28,sp=2+Math.random()*5;kidsSparks.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2,r:6+Math.random()*9,life:1,color:pal[i%4]});}});
  $('unlock-standard-btn').onclick=unlockKidsLock;
  $('kids-lock-layer').querySelectorAll('.corner-unlock-node').forEach(n=>n.onclick=e=>{e.stopPropagation();if(Number(n.dataset.corner)===pState.cornerStep){n.classList.add('hit');pState.cornerStep++;if(pState.cornerStep>4)unlockKidsLock();}else{pState.cornerStep=1;$('kids-lock-layer').querySelectorAll('.corner-unlock-node').forEach(x=>x.classList.remove('hit'));}});

  // Pro Studio Drawer
  function openDrawer(tab) { drawerTab=tab||drawerTab; drawerOpen=true; beginVideoHalt('drawer'); playerDrawer.classList.add('open'); playerStage.classList.remove('hud-hidden'); clearTimeout(hudTimer); renderDrawerBody(); }
  function closeDrawer() { if(!drawerOpen)return; drawerOpen=false; playerDrawer.classList.remove('open'); AetherisAudio.stopVisualizer(); endVideoHalt('drawer'); scheduleHudAutoHide(); }
  function renderDrawerBody() {
    playerDrawer.querySelectorAll('.drawer-tab').forEach(t=>t.classList.toggle('active',t.dataset.dtab===drawerTab));
    const body=$('drawer-body'); AetherisAudio.stopVisualizer();
    if (drawerTab==='eq') {
      AetherisAudio.init(videoEl); // Lazily attach DSP only when user opens EQ Studio!
      const presets=Object.keys(AetherisAudio.PRESETS).map(n=>`<button class="vx-btn sm ${appState.eqPreset===n?'active':''}" data-eq-preset="${esc(n)}">${esc(n)}</button>`).join('');
      const sliders=AetherisAudio.FREQS.map((f,i)=>`<div class="eq-col"><span class="eq-db mono" id="eq-db-${i}">${appState.eqBands[i]>0?'+':''}${appState.eqBands[i]}</span><input type="range" min="-12" max="12" step="1" value="${appState.eqBands[i]}" data-eq-band="${i}"/><span class="eq-freq mono">${f>=1000?f/1000+'k':f}</span></div>`).join('');
      body.innerHTML=`<canvas id="drawer-viz-canvas" width="350" height="68"></canvas><div style="display:flex;justify-content:space-between"><label style="font-size:12px"><input type="checkbox" id="eq-toggle" ${appState.eqEnabled?'checked':''}/> EQ</label><label style="font-size:12px"><input type="checkbox" id="night-toggle" ${appState.nightMode?'checked':''}/> Night</label></div><div><div style="display:flex;justify-content:space-between;font-size:12px"><span>Volume Boost</span><span id="eq-vol-lbl" class="mono" style="color:var(--accent-1)">${pState.volume}%</span></div><input class="vx-slider" type="range" id="eq-vol-slider" min="0" max="200" value="${pState.volume}" style="width:100%"/></div><div class="eq-sliders">${sliders}</div><div class="chip-row">${presets}</div>`;
      AetherisAudio.startVisualizer($('drawer-viz-canvas'), getThemeAccentPair);
      $('eq-toggle').onchange=e=>{appState.eqEnabled=e.target.checked;AetherisAudio.setEqEnabled(appState.eqEnabled);persistState();};
      $('night-toggle').onchange=e=>{appState.nightMode=e.target.checked;AetherisAudio.setNightMode(appState.nightMode);persistState();};
      $('eq-vol-slider').oninput=e=>setVolume(Number(e.target.value));
      body.querySelectorAll('[data-eq-band]').forEach(i=>i.oninput=()=>{const x=Number(i.dataset.eqBand),v=Number(i.value);appState.eqBands[x]=v;AetherisAudio.setBand(x,v);$(`eq-db-${x}`).textContent=`${v>0?'+':''}${v}`;persistState();});
      body.querySelectorAll('[data-eq-preset]').forEach(b=>b.onclick=()=>{appState.eqPreset=b.dataset.eqPreset;appState.eqBands=AetherisAudio.applyPreset(appState.eqPreset);persistState();renderDrawerBody();});
    } else if (drawerTab==='subs') {
      const s=appState.subStyle;
      const list=pState.subTracks.map(tr=>{const chk=pState.activeSubIds.includes(tr.id);return `<label class="sub-track-row ${chk?'active':''}"><input type="checkbox" data-sub-chk="${esc(tr.id)}" ${chk?'checked':''}/><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tr.name)}</span>${tr.embedded?'<span class="badge-chip mono">EMB</span>':''}</label>`;}).join('')||'<div style="font-size:12px;color:var(--text-dim)">No subtitles yet.</div>';
      body.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><span class="mono" style="font-size:10.5px;color:var(--accent-1)">MULTI-SUBTITLES</span><button class="vx-btn primary sm" id="btn-load-sub">+ Open</button></div><div style="display:flex;flex-direction:column;gap:5px">${list}</div><div style="display:flex;gap:10px"><label style="font-size:12px"><input type="checkbox" id="sub-en" ${s.enabled?'checked':''}/> Show</label><label style="font-size:12px"><input type="checkbox" id="sub-it" ${s.italic?'checked':''}/> Italic</label><label style="font-size:12px"><input type="checkbox" id="sub-sh" ${s.shadow?'checked':''}/> Shadow</label></div><div><div style="display:flex;justify-content:space-between;font-size:11.5px"><span>Sync</span><span id="sub-off-v" class="mono">${s.offsetSec.toFixed(1)}s</span></div><input class="vx-slider" type="range" id="sub-off" min="-10" max="10" step="0.1" value="${s.offsetSec}" style="width:100%"/></div><div><div style="display:flex;justify-content:space-between;font-size:11.5px"><span>Size</span><span id="sub-sz-v" class="mono">${s.size}px</span></div><input class="vx-slider" type="range" id="sub-size" min="14" max="56" value="${s.size}" style="width:100%"/></div><div><div style="display:flex;justify-content:space-between;font-size:11.5px"><span>Position</span><span class="mono">${s.bottomPct}%</span></div><input class="vx-slider" type="range" id="sub-pos" min="4" max="75" value="${s.bottomPct}" style="width:100%"/></div>`;
      body.querySelectorAll('[data-sub-chk]').forEach(c=>c.onchange=async()=>{const id=c.dataset.subChk;if(c.checked){if(!pState.activeSubIds.includes(id))pState.activeSubIds.push(id);const tr=pState.subTracks.find(t=>t.id===id);if(tr)await loadTrackCues(tr);}else pState.activeSubIds=pState.activeSubIds.filter(x=>x!==id);lastSubHtml='';savePerVideoSubState();renderDrawerBody();});
      $('btn-load-sub').onclick=async()=>{if(isDesktop){const p=await desktop.pickSubtitleFile();if(p){const ct=await desktop.readTextFile(p);if(ct)handleAddOrReplaceSubtitle({id:'man-'+Date.now(),name:p.split(/[\\/]/).pop(),path:p,content:ct,embedded:false});}}else $('web-sub-picker').click();};
      $('sub-en').onchange=e=>{s.enabled=e.target.checked;applySubtitleStyle();persistState();};
      $('sub-it').onchange=e=>{s.italic=e.target.checked;applySubtitleStyle();persistState();};
      $('sub-sh').onchange=e=>{s.shadow=e.target.checked;applySubtitleStyle();persistState();};
      $('sub-off').oninput=e=>{s.offsetSec=Number(e.target.value);$('sub-off-v').textContent=`${s.offsetSec.toFixed(1)}s`;persistState();};
      $('sub-size').oninput=e=>{s.size=Number(e.target.value);$('sub-sz-v').textContent=`${s.size}px`;applySubtitleStyle();persistState();};
      $('sub-pos').oninput=e=>{s.bottomPct=Number(e.target.value);applySubtitleStyle();persistState();};
    } else if (drawerTab==='video') {
      const spds=[0.25,0.5,0.75,1,1.25,1.5,2,3,4,5];
      body.innerHTML=`<div class="chip-row">${spds.map(sp=>`<button class="vx-btn sm mono ${Math.abs(pState.baseRate-sp)<0.01?'active':''}" data-spd="${sp}">${sp}x</button>`).join('')}</div><div><div style="display:flex;justify-content:space-between;font-size:12px"><span>Brightness</span><span id="v-bright-lbl" class="mono" style="color:var(--accent-1)">${pState.brightness}%</span></div><input class="vx-slider" type="range" id="v-bright" min="10" max="150" value="${pState.brightness}" style="width:100%"/></div><div><div style="display:flex;justify-content:space-between;font-size:12px"><span>Contrast</span><span id="v-cont-lbl" class="mono" style="color:var(--accent-1)">${pState.contrast}%</span></div><input class="vx-slider" type="range" id="v-cont" min="50" max="160" value="${pState.contrast}" style="width:100%"/></div><div><div style="display:flex;justify-content:space-between;font-size:12px"><span>Saturation</span><span id="v-sat-lbl" class="mono" style="color:var(--accent-1)">${pState.saturate}%</span></div><input class="vx-slider" type="range" id="v-sat" min="0" max="200" value="${pState.saturate}" style="width:100%"/></div><div class="chip-row"><button class="vx-btn sm ${pState.flipH?'active':''}" id="v-fliph">Mirror H</button><button class="vx-btn sm ${pState.flipV?'active':''}" id="v-flipv">Flip V</button><button class="vx-btn sm ${pState.blueShield?'active':''}" id="v-blue">Eye Shield</button><button class="vx-btn sm" id="v-reset">Reset</button></div>`;
      body.querySelectorAll('[data-spd]').forEach(b=>b.onclick=()=>{pState.baseRate=Number(b.dataset.spd);videoEl.playbackRate=pState.baseRate;$('btn-speed-quick').textContent=`${pState.baseRate}x`;renderDrawerBody();});
      $('v-bright').oninput=e=>setBrightness(Number(e.target.value));
      $('v-cont').oninput=e=>{pState.contrast=Number(e.target.value);applyVideoTransforms();};
      $('v-sat').oninput=e=>{pState.saturate=Number(e.target.value);applyVideoTransforms();};
      $('v-fliph').onclick=()=>{pState.flipH=!pState.flipH;applyVideoTransforms();renderDrawerBody();};
      $('v-flipv').onclick=()=>{pState.flipV=!pState.flipV;applyVideoTransforms();renderDrawerBody();};
      $('v-blue').onclick=()=>{pState.blueShield=!pState.blueShield;applyVideoTransforms();renderDrawerBody();};
      $('v-reset').onclick=()=>{pState.brightness=100;pState.contrast=100;pState.saturate=100;pState.flipH=false;pState.flipV=false;pState.blueShield=false;pState.zoom=1;pState.panX=0;pState.panY=0;pState.rotate=0;applyVideoTransforms();};
    } else if (drawerTab==='hud') {
      body.innerHTML = buildHudAndClockControlsHtml('d');
      bindHudAndClockControls(body, 'd');
    }
  }

  // ---- GESTURES (INCLUDING 2-FINGER SWIPE UP -> DETACH & 2-FINGER LEFT/RIGHT -> FINE SEEK!) ----
  const DISPLAY_RUNGS = [5.0, 4.0, 3.0, 2.0, 1.0];
  function renderSpeedDial(r) { const rg = DISPLAY_RUNGS.includes(r)?DISPLAY_RUNGS:[...DISPLAY_RUNGS,r].sort((a,b)=>b-a); $('speed-dial-ladder').innerHTML=rg.map(v=>`<div class="speed-rung ${Math.abs(v-r)<0.01?'active':''}">${v.toFixed(v%1===0?0:1)}x</div>`).join(''); }
  AetherisGestures.attach({
    surface: $('gesture-surface'), getVideo: () => videoEl, isLocked: () => pState.locked, isMiniPiP: () => miniPiPActive,
    getSettings: () => appState.gestures, getState: () => pState,
    onTogglePlay: () => toggleVideoPlay(), onDoubleTapCenter: () => toggleFullscreen(),
    onTwoFingerUp: () => detachedOverlay.detach(appState.detachedShape || 'curved'),
    onTwoFingerSeek: (dir) => { const f = appState.gestures.fineSeekSec || 2; if (isFinite(videoEl.duration)) { videoEl.currentTime = Math.max(0, Math.min(videoEl.duration, videoEl.currentTime + dir * f)); toast(`${dir>0?'+':'−'}${f}s`, 850); } },
    onRevealEdgeHud: () => { if (playerStage.classList.contains('hud-hidden')) showHudTemporary(); else scheduleHudAutoHide(); },
    onSeekDelta: d => { if (isFinite(videoEl.duration)) videoEl.currentTime = Math.max(0, Math.min(videoEl.duration, videoEl.currentTime + d)); },
    onSeekAbsolute: s => { if (isFinite(videoEl.duration)) videoEl.currentTime = s; },
    onVolumeChange: setVolume, onBrightnessChange: setBrightness,
    onZoomChange: z => { pState.zoom = z; if (z <= 1.02) { pState.panX = 0; pState.panY = 0; } applyVideoTransforms(); },
    onPanChange: (dx, dy) => { pState.panX += dx; pState.panY += dy; applyVideoTransforms(); },
    onHoldSpeedStart: r => { pState.holdActive = true; videoEl.playbackRate = r; renderSpeedDial(r); $('speed-dial-hud').classList.add('visible'); },
    onHoldSpeedChange: r => { videoEl.playbackRate = r; renderSpeedDial(r); },
    onHoldSpeedEnd: () => { pState.holdActive = false; videoEl.playbackRate = pState.baseRate; $('speed-dial-hud').classList.remove('visible'); },
    onScrubPreview: (t, d) => { $('scrub-time').textContent = fmtTime(t); $('scrub-delta').textContent = `${d>=0?'+':'-'}${fmtTime(Math.abs(d))}`; $('scrub-hud').classList.add('visible'); },
    onScrubEnd: () => $('scrub-hud').classList.remove('visible'),
    onRipple: (x, y, l) => { const vp = $('video-viewport').getBoundingClientRect(), el = document.createElement('div'); el.className = 'seek-ripple mono'; el.style.left = `${x-vp.left}px`; el.style.top = `${y-vp.top}px`; el.textContent = l; $('video-viewport').appendChild(el); setTimeout(() => el.remove(), 580); },
    onActivity: showHudTemporary
  });

  // Subtitle Box Drag & Timeline Scrubber
  { let d=false,sy=0,sp=12; subtitleBox.addEventListener('pointerdown',e=>{e.stopPropagation();d=true;sy=e.clientY;sp=appState.subStyle.bottomPct;subtitleBox.setPointerCapture(e.pointerId);}); subtitleBox.addEventListener('pointermove',e=>{if(!d)return;appState.subStyle.bottomPct=Math.max(4,Math.min(78,Math.round(sp+((sy-e.clientY)/Math.max(200,$('video-viewport').clientHeight))*100)));applySubtitleStyle();}); subtitleBox.addEventListener('pointerup',()=>{if(d){d=false;persistState();}}); subtitleBox.addEventListener('wheel',e=>{e.stopPropagation();e.preventDefault();appState.subStyle.size=Math.max(14,Math.min(56,appState.subStyle.size+(e.deltaY<0?2:-2)));applySubtitleStyle();persistState();},{passive:false}); }
  { const sb=$('seekbar'),tip=$('seek-hover-tip');let d=false;const c=x=>{const r=sb.getBoundingClientRect();return Math.max(0,Math.min(1,(x-r.left)/Math.max(1,r.width)));}; sb.addEventListener('pointerdown',e=>{d=true;sb.setPointerCapture(e.pointerId);if(isFinite(videoEl.duration))videoEl.currentTime=c(e.clientX)*videoEl.duration;}); sb.addEventListener('pointermove',e=>{const f=c(e.clientX);tip.style.left=`${f*100}%`;if(isFinite(videoEl.duration))tip.textContent=fmtTime(f*videoEl.duration);if(d&&isFinite(videoEl.duration))videoEl.currentTime=f*videoEl.duration;}); sb.addEventListener('pointerup',()=>{d=false;}); }

  let lastSubHtml = '', lastSavedSec = -1;
  videoEl.addEventListener('timeupdate', () => {
    const cur = videoEl.currentTime || 0, dur = isFinite(videoEl.duration) ? videoEl.duration : 0;
    // ZERO DOM WORK WHILE HUD IS HIDDEN (99% of movie playback!)
    const hudVisible = !playerStage.classList.contains('hud-hidden');
    if (hudVisible) syncTimelineHud(cur, dur);
    if (miniPiPActive && dur > 0) $('pip-progress-fill').style.width = `${((cur / dur) * 100).toFixed(1)}%`;
    if (bgVideoAudioActive) $('bg-audio-time').textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    if (dur > 0) {
      const whole = Math.floor(cur);
      if (currentItem && whole > 0 && whole !== lastSavedSec && whole % 15 === 0) { lastSavedSec = whole; appState.resumeMap[currentItem.id] = { time: cur, duration: dur }; persistState(); }
    }
    if (pState.abA !== null && pState.abB !== null && cur >= pState.abB) videoEl.currentTime = pState.abA;
    if (appState.subStyle.enabled && pState.activeSubIds.length) {
      const adj = cur * (appState.subStyle.speedFactor || 1.0), parts = [];
      pState.activeSubIds.forEach((id, idx) => { const cues = pState.parsedSubMap.get(id); if (!cues) return; const l = AetherisSubtitles.findActive(cues, adj, appState.subStyle.offsetSec).map(x => x.html).join('<br>'); if (l) parts.push(idx === 0 ? `<div>${l}</div>` : `<div class="sub-line-secondary">${l}</div>`); });
      const html = parts.join(''); if (html !== lastSubHtml) { lastSubHtml = html; subtitleBox.innerHTML = html; }
    } else if (lastSubHtml) { lastSubHtml = ''; subtitleBox.innerHTML = ''; }
  });
  videoEl.addEventListener('play', () => { updateVideoPlayButtons(); scheduleHudAutoHide(); });
  videoEl.addEventListener('pause', updateVideoPlayButtons);
  videoEl.addEventListener('ended', () => { if (pState.sleepEndOfVideo) { pState.sleepEndOfVideo = false; return; } if (currentQueue.length > 1 && currentQueueIndex < currentQueue.length - 1) playNextVideo(); });

  // ---- BUTTON WIRING ----
  $('btn-toggle-sidebar').onclick = () => { appState.sidebarCollapsed = !appState.sidebarCollapsed; applySidebarCollapsed(); persistState(); };
  document.querySelectorAll('.theme-orb').forEach(b => b.onclick = () => applyTheme(b.dataset.themePick, true));
  document.querySelectorAll('#sidebar .nav-item[data-view]').forEach(b => b.onclick = () => navigateTo(b.dataset.view, null, true));

  async function triggerFilePicker() { beginVideoHalt('picker'); if (isDesktop) { const f = await desktop.pickMediaFiles(); endVideoHalt('picker'); if (f?.length) openExternalFilePaths(f); } else { $('web-file-picker').click(); setTimeout(() => endVideoHalt('picker'), 500); } }
  async function triggerFolderPicker() { if (isDesktop) { const p = await desktop.pickFolder(); if (p?.length) addAndScanFolders(p); } else triggerFilePicker(); }
  window.__vxOpenPicker = triggerFilePicker; window.__vxPlayPath = p => openExternalFilePaths([p]);
  $('btn-quick-open').onclick = triggerFilePicker;
  $('web-file-picker').onchange = e => { if (e.target.files.length) ingestBrowserFiles(e.target.files); e.target.value = ''; };
  $('web-sub-picker').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => handleAddOrReplaceSubtitle({ id:'man-'+Date.now(), name:f.name, content:String(r.result||''), embedded:false }); r.readAsText(f); e.target.value = ''; };
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer?.files?.length) ingestBrowserFiles(e.dataTransfer.files); });

  let pinned = false;
  $('win-pin').onclick = async () => { pinned = !pinned; $('win-pin').classList.toggle('active', pinned); if (isDesktop) await desktop.setAlwaysOnTop(pinned); };
  $('win-min').onclick = () => isDesktop && desktop.minimize();
  $('win-max').onclick = () => isDesktop ? desktop.maximize() : toggleFullscreen();
  $('win-close').onclick = () => isDesktop ? desktop.close() : toast('Close (Desktop)');
  if (isDesktop) desktop.onWindowState(st => { document.body.classList.toggle('fullscreen-mode', Boolean(st.fullscreen)); document.body.classList.toggle('mini-pip', Boolean(st.miniPiP)); miniPiPActive = Boolean(st.miniPiP); if (st.minimized) beginVideoHalt('minimized'); else endVideoHalt('minimized'); });

  $('btn-player-back').onclick = () => closeVideoPlayer(false);
  $('btn-bg-audio').onclick = () => closeVideoPlayer(true);
  $('btn-detach-overlay').onclick = () => detachedOverlay.detach(appState.detachedShape || 'curved');
  $('btn-record-session').onclick = openRecordStartPicker;
  $('bg-play-btn').onclick = () => bgVideoAudioActive ? toggleVideoPlay() : toggleMusicPlay();
  $('bg-prev-btn').onclick = () => bgVideoAudioActive ? playPrevVideo() : playPrevMusic();
  $('bg-next-btn').onclick = () => bgVideoAudioActive ? playNextVideo() : playNextMusic();
  $('bg-return-btn').onclick = () => { $('bg-audio-bar').classList.remove('visible'); if (bgVideoAudioActive) { bgVideoAudioActive=false; playerOpen=true; document.body.classList.add('stage-active'); playerStage.classList.add('open'); showHudTemporary(); } else if (currentMusicItem) { musicStageOpen=true; document.body.classList.add('stage-active'); musicStage.classList.add('open'); AetherisAudio.startRadialVisualizer($('music-radial-canvas'), getThemeAccentPair, () => !musicEl.paused); } };
  $('bg-stop-btn').onclick = () => { if (bgVideoAudioActive) { videoEl.pause(); bgVideoAudioActive=false; } else AetherisAudio.fadeOut(musicEl, 0.35); $('bg-audio-bar').classList.remove('visible'); };
  $('btn-play-pause').onclick = () => toggleVideoPlay();
  $('btn-rew-10').onclick = () => { videoEl.currentTime = Math.max(0, videoEl.currentTime - (appState.gestures.normalSeekSec || 10)); };
  $('btn-fwd-10').onclick = () => { if (isFinite(videoEl.duration)) videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + (appState.gestures.normalSeekSec || 10)); };
  $('btn-prev-track').onclick = playPrevVideo; $('btn-next-track').onclick = playNextVideo;
  $('btn-decoder-cycle').onclick = () => { appState.decoder = DECODERS[(DECODERS.indexOf(appState.decoder)+1)%3]; $('btn-decoder-cycle').textContent = appState.decoder; persistState(); toast(`Decoder: ${appState.decoder}`); };
  $('btn-speed-quick').onclick = () => { const s=[0.5,0.75,1,1.25,1.5,2,3,4,5]; pState.baseRate=s[(s.indexOf(pState.baseRate)+1)%s.length]||1; videoEl.playbackRate=pState.baseRate; $('btn-speed-quick').textContent=`${pState.baseRate}x`; };
  $('btn-eq-drawer').onclick = () => drawerOpen&&drawerTab==='eq' ? closeDrawer() : openDrawer('eq');
  $('btn-sub-drawer').onclick = () => drawerOpen&&drawerTab==='subs' ? closeDrawer() : openDrawer('subs');
  $('btn-video-drawer').onclick = () => drawerOpen&&drawerTab==='video' ? closeDrawer() : openDrawer('video');
  $('btn-close-drawer').onclick = closeDrawer;
  playerDrawer.querySelectorAll('.drawer-tab').forEach(t => t.onclick = () => { drawerTab = t.dataset.dtab; renderDrawerBody(); });
  $('btn-kids-lock').onclick = activateKidsLock; $('btn-ab-loop').onclick = cycleAbLoop; $('btn-screenshot').onclick = captureScreenshot;
  $('btn-sub-prev').onclick = () => { const c = pState.parsedSubMap.get(pState.activeSubIds[0]); const t = AetherisSubtitles.findAdjacentCue(c, videoEl.currentTime, appState.subStyle.offsetSec, -1); if (t !== null) videoEl.currentTime = t; };
  $('btn-sub-next').onclick = () => { const c = pState.parsedSubMap.get(pState.activeSubIds[0]); const t = AetherisSubtitles.findAdjacentCue(c, videoEl.currentTime, appState.subStyle.offsetSec, 1); if (t !== null) videoEl.currentTime = t; };
  $('btn-mute').onclick = () => setVolume(pState.volume > 0 ? 0 : (pState.lastNonZeroVol || 100));
  $('btn-aspect').onclick = () => { pState.aspectIdx = (pState.aspectIdx + 1) % ASPECT_MODES.length; applyVideoTransforms(); };
  $('btn-zoom-reset').onclick = () => { pState.zoom = 1; pState.panX = 0; pState.panY = 0; applyVideoTransforms(); };
  $('btn-rotate').onclick = () => { pState.rotate = (pState.rotate + 90) % 360; applyVideoTransforms(); };
  $('btn-pip').onclick = toggleMiniPiP;
  async function toggleFullscreen() { if (isDesktop) await desktop.setFullscreen(!(await desktop.isFullscreen())); else { if (!document.fullscreenElement) { await document.documentElement.requestFullscreen().catch(()=>{}); document.body.classList.add('fullscreen-mode'); } else { await document.exitFullscreen().catch(()=>{}); document.body.classList.remove('fullscreen-mode'); } } }
  $('btn-fullscreen').onclick = toggleFullscreen;
  $('modal-backdrop').addEventListener('click', e => { if (e.target === $('modal-backdrop')) { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); } });

  // ---- GLOBAL KEYBOARD ENGINE ----
  document.addEventListener('keydown', e => {
    const combo = encodeKeyEvent(e); if (!combo) return;
    if (recordingAction) {
      e.preventDefault(); e.stopPropagation();
      if (e.code === 'Escape') { recordingAction = null; renderSettingsView(); return; }
      const old = appState.keybindings[recordingAction];
      const conf = Object.entries(appState.keybindings).find(([a, c]) => a !== recordingAction && c === combo);
      if (conf) { appState.keybindings[conf[0]] = old; appState.keybindings[recordingAction] = combo; toast(`Swapped ${formatKeyCombo(combo)} ↔ ${formatKeyCombo(old)}`); }
      else { appState.keybindings[recordingAction] = combo; toast(`Bound → ${formatKeyCombo(combo)}`); }
      recordingAction = null; persistState(); renderSettingsView(); return;
    }
    const kb = appState.keybindings;
    if (combo === kb.openFile) { e.preventDefault(); triggerFilePicker(); return; }
    if (combo === kb.openFolder) { e.preventDefault(); triggerFolderPicker(); return; }
    if (combo === kb.closeApp) { e.preventDefault(); if (playerOpen) closeVideoPlayer(false); else if (musicStageOpen) closeMusicStage(); else if (isDesktop) desktop.close(); return; }
    if (combo === kb.focusSearch && !playerOpen && !musicStageOpen) { e.preventDefault(); $('lib-search')?.focus(); return; }
    if (combo === kb.openSettings) { e.preventDefault(); if (playerOpen) closeVideoPlayer(false); if (musicStageOpen) closeMusicStage(); navigateTo('settings'); return; }
    if (combo === kb.openStream) { e.preventDefault(); if (playerOpen) closeVideoPlayer(false); if (musicStageOpen) closeMusicStage(); navigateTo('stream'); return; }

    if (['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.code === 'Backspace') { e.preventDefault(); goBack(); return; }
    if (combo === kb.cycleTheme) { e.preventDefault(); cycleTheme(); return; }
    if (musicStageOpen) {
      if (combo===kb.playPause) { e.preventDefault(); toggleMusicPlay(); }
      else if (combo===kb.nextTrack || e.code==='ArrowRight') { e.preventDefault(); playNextMusic(); }
      else if (combo===kb.prevTrack || e.code==='ArrowLeft') { e.preventDefault(); playPrevMusic(); }
      else if (combo===kb.volUp) { e.preventDefault(); setVolume(pState.volume+5); }
      else if (combo===kb.volDown) { e.preventDefault(); setVolume(pState.volume-5); }
      else if (e.code==='Escape') closeMusicStage();
      return;
    }
    if (!playerOpen) return;
    if (pState.locked) { if (e.code==='Escape' && appState.kidsLockMode==='standard') unlockKidsLock(); return; }
    if (e.code==='Escape') { goBack(); return; }
    const norm = appState.gestures.normalSeekSec || 10, fine = appState.gestures.fineSeekSec || 2;
    if (combo===kb.playPause) { e.preventDefault(); toggleVideoPlay(); }
    else if (combo===kb.fineSeekFwd) { e.preventDefault(); if (isFinite(videoEl.duration)) { videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + fine); toast(`+${fine}s`, 800); } }
    else if (combo===kb.fineSeekBack) { e.preventDefault(); videoEl.currentTime = Math.max(0, videoEl.currentTime - fine); toast(`−${fine}s`, 800); }
    else if (combo===kb.seekFwd) { e.preventDefault(); if (isFinite(videoEl.duration)) videoEl.currentTime = Math.min(videoEl.duration, videoEl.currentTime + norm); }
    else if (combo===kb.seekBack) { e.preventDefault(); videoEl.currentTime = Math.max(0, videoEl.currentTime - norm); }
    else if (combo===kb.volUp) { e.preventDefault(); setVolume(pState.volume+5); }
    else if (combo===kb.volDown) { e.preventDefault(); setVolume(pState.volume-5); }
    else if (combo===kb.mute) { e.preventDefault(); $('btn-mute').click(); }
    else if (combo===kb.speedUp) { e.preventDefault(); pState.baseRate=Math.min(5,Number((pState.baseRate+0.25).toFixed(2))); videoEl.playbackRate=pState.baseRate; $('btn-speed-quick').textContent=`${pState.baseRate}x`; }
    else if (combo===kb.speedDown) { e.preventDefault(); pState.baseRate=Math.max(0.25,Number((pState.baseRate-0.25).toFixed(2))); videoEl.playbackRate=pState.baseRate; $('btn-speed-quick').textContent=`${pState.baseRate}x`; }
    else if (combo===kb.fullscreen) { e.preventDefault(); toggleFullscreen(); }
    else if (combo===kb.pip) { e.preventDefault(); toggleMiniPiP(); }
    else if (combo===kb.aspect) { e.preventDefault(); $('btn-aspect').click(); }
    else if (combo===kb.zoomReset) { e.preventDefault(); $('btn-zoom-reset').click(); }
    else if (combo===kb.rotate) { e.preventDefault(); $('btn-rotate').click(); }
    else if (combo===kb.subtitles) { e.preventDefault(); $('btn-sub-drawer').click(); }
    else if (combo===kb.equalizer) { e.preventDefault(); $('btn-eq-drawer').click(); }
    else if (combo===kb.abLoop) { e.preventDefault(); cycleAbLoop(); }
    else if (combo===kb.kidsLock) { e.preventDefault(); activateKidsLock(); }
    else if (combo===kb.screenshot) { e.preventDefault(); captureScreenshot(); }
    else if (combo===kb.nextTrack) { e.preventDefault(); playNextVideo(); }
    else if (combo===kb.prevTrack) { e.preventDefault(); playPrevVideo(); }
    else if (combo===kb.toggleHud) { e.preventDefault(); if (playerStage.classList.contains('hud-hidden')) showHudTemporary(); else playerStage.classList.add('hud-hidden'); }
  });

  (async () => { await loadPersistedState(); initBatteryAndClock(); await initLibrary(); })();
})();
