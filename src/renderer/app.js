// Aetheris VX v2.5.0 — Flagship Responsive Media & Sonic Core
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
    cmdPalette:  { key: 'Ctrl+KeyK',        label: 'Open Command Palette',        cat: 'App Commands' },
    openSettings:{ key: 'Ctrl+Comma',       label: 'Open Settings',               cat: 'App Commands' },
    openStream:  { key: 'Ctrl+KeyL',        label: 'Open Network Stream',         cat: 'App Commands' },
    addBookmark: { key: 'Shift+KeyB',       label: 'Add Scene Bookmark',          cat: 'Playback' },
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
    return { viewMode, gridShape: 'curved', sortBy: 'name', sortOrder: 'asc', filter: 'all', previewMode: 'auto' };
  }

  const DEFAULT_STATE = {
    schemaVersion: 28,
    theme: 'obsidian-forge',
    sidebarCollapsed: false,
    sidebarAutoExpandOnHover: true,
    musicQueueOpen: true,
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
    bookmarks: {},           // itemId -> [{ id, time, note, createdAt }]
    playMetaMap: {},         // itemId -> { lastPlayed, count }
    watchedMap: {},
    sectionRecents: {},      // sectionKey -> [itemId1, itemId2, ...] (for Drop-Cap Spotlight!)
    lastPlayedVideo: null,
    lastPlayedVideoPath: null,
    lastPlayedMusic: null,
    lastPlayedMusicPath: null,
    lastPlayedByFolder: {},
    githubRepoCache: null,
    githubRepoCacheAt: 0,
    favorites: [],
    history: [],
    streamHistory: [
      { title: 'Big Buck Bunny (MP4 Sample)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
      { title: 'Sintel Trailer (MP4 Sample)', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4' }
    ],
    // Vault access gate and owner recovery for the reversible .avxv privacy cloak (not cryptographic encryption).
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
    subStyle: { enabled:true, fontFamily:"'Segoe UI Variable','Inter',sans-serif", size:24, weight:700, color:'#ffffff', secondaryColor:'#ffe066', outlineColor:'#000000', outlineWidth:2, shadow:true, bgColor:'#040812', bgOpacity:0.58, align:'center', bottomPct:12, posX:50, lineHeight:1.38, italic:false, offsetSec:0, speedFactor:1.0, advancedOpen:true, preset:'cinema' },
    kidsLockMode: 'corners',
    keybindings: Object.fromEntries(Object.entries(DEFAULT_KEYBINDINGS).map(([k, v]) => [k, v.key]))
  };

  const SUB_PRESETS = {
    cinema:  { label:'Cinema Crisp', color:'#ffffff', secondaryColor:'#ffe066', outlineColor:'#000000', outlineWidth:2, bgColor:'#040812', bgOpacity:0.58, shadow:true, weight:700, fontFamily:"'Segoe UI Variable','Inter',sans-serif" },
    netflix: { label:'Streaming Classic', color:'#ffffff', secondaryColor:'#9be7ff', outlineColor:'#000000', outlineWidth:3, bgColor:'#000000', bgOpacity:0.0, shadow:true, weight:700, fontFamily:"'Inter',sans-serif" },
    gold:    { label:'Gold Bold', color:'#ffe066', secondaryColor:'#ffffff', outlineColor:'#111111', outlineWidth:3, bgColor:'#000000', bgOpacity:0.42, shadow:true, weight:800, fontFamily:"'Space Grotesk',sans-serif" },
    neon:    { label:'Neon Cyber', color:'#72f7ff', secondaryColor:'#f472ff', outlineColor:'#081020', outlineWidth:2, bgColor:'#050a18', bgOpacity:0.72, shadow:true, weight:700, fontFamily:"'JetBrains Mono',monospace" },
    minimal: { label:'Minimal Clean', color:'#f5f7fb', secondaryColor:'#cbd5e1', outlineColor:'#000000', outlineWidth:1, bgColor:'#040812', bgOpacity:0.28, shadow:false, weight:500, fontFamily:"Georgia,serif" }
  };

  const DEFAULT_GITHUB_REPOS = [
    { name:'aetheris-vx', html_url:'https://github.com/Almuarif17/aetheris-vx', description:'Next-Gen 3D Media & Sonic Engine for Windows 11 x64', language:'JavaScript', stargazers_count:0 },
    { name:'ChronicTube', html_url:'https://github.com/Almuarif17/ChronicTube', description:'Cross-platform media application', language:'Dart', stargazers_count:0 },
    { name:'geomancy', html_url:'https://github.com/Almuarif17/geomancy', description:'Python computational project', language:'Python', stargazers_count:0 },
    { name:'social-protection-me-nigeria', html_url:'https://github.com/Almuarif17/social-protection-me-nigeria', description:'Independent M&E and budget tracking research notebooks', language:'Jupyter Notebook', stargazers_count:0 },
    { name:'TS-ACADEMY-PROJECT-', html_url:'https://github.com/Almuarif17/TS-ACADEMY-PROJECT-', description:'Data science & analytics project notebooks', language:'Jupyter Notebook', stargazers_count:0 },
    { name:'Microsoft-Office-2021', html_url:'https://github.com/Almuarif17/Microsoft-Office-2021', description:'Public repository', language:'Misc', stargazers_count:0 }
  ];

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
  let appVersionLabel = '2.5.0';
  let latestRemoteRelease = null;
  let githubRepoCache = null;
  let githubRepoFetchPromise = null;
  let suppressSidebarHoverUntilLeave = false;
  let sidebarHoverEnterTimer = null, sidebarHoverLeaveTimer = null;
  let isSubtitleGestureActive = false;
  let forwardSubtitlePointer = null;
  let lastSavedSec = -1;
  let lastRenderedItems = [];
  let renderedBatchCount = 0;
  let chunkObserver = null;
  const CHUNK_SIZE = 36;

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
  let videoSeekTrackWidth = 0, musicSeekTrackWidth = 0;
  const videoSeekTrack = $('seekbar')?.querySelector('.seekbar-track');
  const musicSeekTrack = $('m-seekbar')?.querySelector('.seekbar-track');
  if (window.ResizeObserver) {
    const seekResizeObserver = new ResizeObserver(() => {
      videoSeekTrackWidth = videoSeekTrack?.clientWidth || 0;
      musicSeekTrackWidth = musicSeekTrack?.clientWidth || 0;
    });
    if (videoSeekTrack) seekResizeObserver.observe(videoSeekTrack);
    if (musicSeekTrack) seekResizeObserver.observe(musicSeekTrack);
  }

  if (isDesktop) document.body.classList.add('desktop-native');
  else { $('brand-icon-img').src = '/assets/icon-256.png'; $('sidebar-icon-img').src = '/assets/icon-256.png'; $('env-badge').textContent = `v${appVersionLabel} • PREVIEW`; }
  hydrateIcons(document);
  PRO.initTooltips();

  // Open creator / repository links in the real system browser, never in an embedded app window.
  window.__vxOpenExternal = (url) => {
    if (isDesktop && desktop.openExternalUrl) return desktop.openExternalUrl(url);
    return window.open(url, '_blank', 'noopener,noreferrer');
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-external-url]');
    if (!a) return;
    e.preventDefault();
    window.__vxOpenExternal(a.getAttribute('data-external-url'));
  });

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
    const pm = appState.playMetaMap[item.id] || { count: 0, lastPlayed: 0, lastCountedAt: 0 };
    const now = Date.now();
    appState.playMetaMap[item.id] = { count: pm.count + (now - (pm.lastCountedAt || 0) > 5000 ? 1 : 0), lastPlayed: now, lastCountedAt: now };
    // Persist exact currently-playing episode/track as auto-next advances within a series.
    if (item.kind === 'audio') appState.lastPlayedMusic = item.id;
    else appState.lastPlayedVideo = item.id;
    if (item.folder) appState.lastPlayedByFolder[item.folder] = item.id;
  }

  async function hashSecret(txt) {
    const clean = String(txt || '').trim();
    if (isDesktop && desktop.hashSecret) return desktop.hashSecret(clean);
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('AetherisVX::Salt::2026::' + clean));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // ---- INDEPENDENT DETACHED VIDEO OVERLAY (THE FLOATING CLIP KEEPS PLAYING WHILE THE MAIN APP OPENS OTHER MEDIA!) ----
  let detachedSession = null;
  let detachedLastSaveMs = 0;
  const detachedOverlay = PRO.createDetachedOverlay({
    videoEl,
    mainViewport: $('video-viewport'),
    onDetached: (state) => {
      detachedSession = state || null;
      playerOpen = false;
      // The overlay now owns an independent cloned media element; free the primary decoder for the next selected video.
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
      playerStage.classList.remove('open');
      document.body.classList.remove('stage-active');
      toast('Detached video keeps playing — browse and launch another item!');
      renderView();
    },
    onDetachedProgress: (state) => {
      if (!state?.item) return;
      detachedSession = state;
      const now = Date.now();
      if (now - detachedLastSaveMs < 15000) return;
      detachedLastSaveMs = now;
      const item = state.item;
      appState.lastPlayedVideo = item.id;
      appState.lastPlayedVideoPath = item.path || item.url || null;
      if (item.folder) appState.lastPlayedByFolder[item.folder] = { id: item.id, path: item.path || item.url || '', time: state.currentTime || 0, updatedAt: now };
      if (state.duration > 0) appState.resumeMap[item.id] = { time: state.currentTime, duration: state.duration };
      persistState();
    },
    onReturned: (state) => {
      const snap = state || detachedSession;
      detachedSession = null;
      if (!snap?.item) { renderView(); return; }
      const item = mediaLibrary.find(m => m.id === snap.item.id) || snap.item;
      const queue = Array.isArray(snap.queue) && snap.queue.length ? snap.queue : [item];
      openVideoPlayerWithItem(item, queue).then(() => {
        const seekAndRestore = () => {
          if (currentItem?.id !== item.id || !isFinite(videoEl.duration)) return;
          videoEl.currentTime = Math.max(0, Math.min(videoEl.duration, snap.currentTime || 0));
          if (snap.wasPlaying) videoEl.play().catch(() => {});
          else videoEl.pause();
        };
        if (videoEl.readyState >= 1) seekAndRestore();
        else videoEl.addEventListener('loadedmetadata', seekAndRestore, { once: true });
      });
    },
    onClosed: (state) => {
      const snap = state || detachedSession;
      if (snap?.item && snap.duration > 0) {
        appState.lastPlayedVideo = snap.item.id;
        appState.lastPlayedVideoPath = snap.item.path || snap.item.url || null;
        if (snap.item.folder) appState.lastPlayedByFolder[snap.item.folder] = { id: snap.item.id, path: snap.item.path || snap.item.url || '', time: snap.currentTime || 0, updatedAt: Date.now() };
        appState.resumeMap[snap.item.id] = { time: snap.currentTime || 0, duration: snap.duration };
        flushPersistState();
      }
      detachedSession = null;
      // Do not close/pause a different video currently playing in the main stage!
      if (!playerOpen && !musicStageOpen) renderView();
    }
  });
  $('det-play-btn').onclick = () => detachedOverlay.togglePlayback();
  $('det-mute-btn').onclick = () => detachedOverlay.toggleMute();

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
      navigator.mediaSession.metadata = new MediaMetadata({ title: item.title || item.name, artist: item.artist || item.folderName || 'Aetheris VX', album: `Aetheris VX v${appVersionLabel}`, artwork: [{ src: item.thumbUrl || assetUrl('icon-256.png'), sizes:'256x256', type:'image/png' }] });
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
  function applySidebarCollapsed() {
    const collapsed = Boolean(appState.sidebarCollapsed);
    const slot = $('sidebar-slot');
    const sb = $('sidebar');
    if (slot) slot.classList.toggle('collapsed', collapsed);
    sb.classList.toggle('collapsed', collapsed);
    sb.classList.toggle('auto-expand', Boolean(appState.sidebarAutoExpandOnHover));
    if (!collapsed || !appState.sidebarAutoExpandOnHover) {
      clearTimeout(sidebarHoverEnterTimer);
      clearTimeout(sidebarHoverLeaveTimer);
      sb.classList.remove('hover-expanded');
    }
    const lbl = $('btn-toggle-sidebar')?.querySelector('.nav-label');
    if (lbl) lbl.textContent = collapsed ? 'Expand Panel' : 'Collapse Panel';
  }
  function applyMusicQueueState() {
    const open = appState.musicQueueOpen !== false;
    $('music-queue-drawer')?.classList.toggle('collapsed', !open);
    $('btn-music-queue-toggle')?.classList.toggle('active', open);
  }
  function applyVersionToUi(ver) {
    if (ver) appVersionLabel = String(ver).replace(/^v/i, '');
    document.title = `Aetheris VX v${appVersionLabel} — Next-Gen 3D Media & Sonic Engine`;
    const badge = $('env-badge');
    if (badge) badge.textContent = isDesktop ? `v${appVersionLabel} • WIN11 x64` : `v${appVersionLabel} • PREVIEW`;
    const aboutVer = $('owner-app-ver');
    if (aboutVer) aboutVer.textContent = `v${appVersionLabel}`;
  }

  async function loadPersistedState() {
    let loaded = {};
    try { loaded = isDesktop ? ((await desktop.loadState()) || {}) : JSON.parse(localStorage.getItem('aetheris_vx_state_v23') || '{}'); } catch {}
    const migrateLegacyPreviewMode = Number(loaded.schemaVersion || 0) < 27;
    appState = {
      ...structuredClone(DEFAULT_STATE), ...loaded,
      schemaVersion: DEFAULT_STATE.schemaVersion,
      sectionConfigs: { ...DEFAULT_STATE.sectionConfigs, ...(loaded.sectionConfigs || {}) },
      cardFields: { ...DEFAULT_STATE.cardFields, ...(loaded.cardFields || {}) },
      vaultAuth: { ...DEFAULT_STATE.vaultAuth, ...(loaded.vaultAuth || {}) },
      gestures: { ...DEFAULT_STATE.gestures, ...(loaded.gestures || {}) },
      hudConfig: { ...DEFAULT_STATE.hudConfig, ...(loaded.hudConfig || {}), items: { ...DEFAULT_STATE.hudConfig.items, ...(loaded.hudConfig?.items || {}) } },
      statusOverlay: { ...DEFAULT_STATE.statusOverlay, ...(loaded.statusOverlay || {}) },
      subStyle: { ...DEFAULT_STATE.subStyle, ...(loaded.subStyle || {}) },
      bookmarks: (loaded.bookmarks && typeof loaded.bookmarks === 'object') ? loaded.bookmarks : {},
      keybindings: { ...DEFAULT_STATE.keybindings, ...(loaded.keybindings || {}) }
    };
    if (migrateLegacyPreviewMode) {
      for (const cfg of Object.values(appState.sectionConfigs)) if (cfg.previewMode === 'hover') cfg.previewMode = 'auto';
    }
    if (Array.isArray(appState.githubRepoCache) && appState.githubRepoCache.length) {
      githubRepoCache = appState.githubRepoCache;
    }
    if (!appState.updateFeedUrl) appState.updateFeedUrl = DEFAULT_STATE.updateFeedUrl;
    if (window.innerWidth < 860 && typeof loaded.musicQueueOpen !== 'boolean') appState.musicQueueOpen = false;
    applyTheme(appState.theme, false);
    applyLibraryZoom(appState.libraryZoom);
    applySidebarCollapsed();
    applyMusicQueueState();
    applyHudConfig();
    applyStatusOverlayStyle();
    AetherisAudio.setBands(appState.eqBands); AetherisAudio.setEqEnabled(appState.eqEnabled); AetherisAudio.setNightMode(appState.nightMode);
    $('btn-decoder-cycle').textContent = appState.decoder || 'HW+';
    $('btn-music-fade').textContent = appState.musicFade ? 'Fade: ON' : 'Fade: OFF';
    $('btn-music-fade').classList.toggle('active', appState.musicFade);
    applySubtitleStyle();
    applyVersionToUi(appVersionLabel);
  }

  let saveDebounce = null;
  function writeStateNow(sync = false) {
    if (isDesktop) {
      if (sync && desktop.saveStateSync) { try { desktop.saveStateSync(appState); return; } catch {} }
      desktop.saveState(appState).catch(() => {});
    } else {
      try { localStorage.setItem('aetheris_vx_state_v23', JSON.stringify(appState)); } catch {}
    }
  }
  function persistState() {
    clearTimeout(saveDebounce);
    saveDebounce = setTimeout(() => writeStateNow(false), 350);
  }
  function flushPersistState() {
    clearTimeout(saveDebounce);
    saveDebounce = null;
    if (currentItem && isFinite(videoEl.duration) && videoEl.currentTime > 1) {
      appState.resumeMap[currentItem.id] = { time: videoEl.currentTime, duration: videoEl.duration };
      appState.lastPlayedVideo = currentItem.id;
      appState.lastPlayedVideoPath = currentItem.path || currentItem.url || null;
      if (currentItem.folder) {
        appState.lastPlayedByFolder[currentItem.folder] = { id: currentItem.id, path: currentItem.path || currentItem.url || '', time: videoEl.currentTime, updatedAt: Date.now() };
      }
    }
    writeStateNow(true);
  }
  window.addEventListener('beforeunload', flushPersistState);
  window.addEventListener('pagehide', flushPersistState);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushPersistState(); });

  // Helper: Resolve the exact last-played item in a folder (supports legacy string ID, object {id,path}, and global lastPlayedVideo fallback!)
  function recordLastPlayed(item, timeSec = null) {
    if (!item) return;
    const ref = { id: item.id, path: item.path || item.url || '', time: timeSec !== null ? timeSec : (appState.resumeMap[item.id]?.time || 0), updatedAt: Date.now() };
    if (item.kind === 'audio') {
      appState.lastPlayedMusic = item.id;
      appState.lastPlayedMusicPath = ref.path || null;
    } else {
      appState.lastPlayedVideo = item.id;
      appState.lastPlayedVideoPath = ref.path || null;
    }
    if (item.folder) appState.lastPlayedByFolder[item.folder] = ref;
  }
  function resolveLastPlayedInList(items, folderPath = null) {
    if (!items || !items.length) return null;
    const entry = folderPath ? appState.lastPlayedByFolder?.[folderPath] : null;
    if (entry) {
      const targetId = typeof entry === 'string' ? entry : entry.id;
      const targetPath = typeof entry === 'object' ? entry.path : '';
      const found = items.find(m => m.id === targetId) || (targetPath ? items.find(m => (m.path && m.path === targetPath) || (m.url && m.url === targetPath)) : null);
      if (found) return found;
    }
    if (appState.lastPlayedVideo) {
      const g = items.find(m => m.id === appState.lastPlayedVideo || (appState.lastPlayedVideoPath && (m.path === appState.lastPlayedVideoPath || m.url === appState.lastPlayedVideoPath)));
      if (g) return g;
    }
    if (appState.lastPlayedMusic) {
      const gm = items.find(m => m.id === appState.lastPlayedMusic || (appState.lastPlayedMusicPath && (m.path === appState.lastPlayedMusicPath || m.url === appState.lastPlayedMusicPath)));
      if (gm) return gm;
    }
    // Fallback to most recently played item in playMetaMap
    let best = null, bestTs = 0;
    for (const it of items) {
      const ts = appState.playMetaMap?.[it.id]?.lastPlayed || 0;
      if (ts > bestTs) { bestTs = ts; best = it; }
    }
    return best || items[0];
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

  // ---- MULTI-PART LIVE MOTION PREVIEW ENGINE (HIGHLIGHT JUMPS 15% / 45% / 75% + HOVER PRIORITY!) ----
  const sharedPreviewVid = document.createElement('video');
  sharedPreviewVid.className = 'preview-vid';
  sharedPreviewVid.muted = true;
  sharedPreviewVid.playsInline = true;
  sharedPreviewVid.preload = 'auto';
  sharedPreviewVid.crossOrigin = 'anonymous';
  let activePreviewCard = null;
  let previewModeCurrent = 'auto';
  let visiblePreviewRatios = new Map();
  let autoPreviewIndex = 0;
  let autoPreviewTimer = null;
  let previewIsHoverLocked = false;
  let previewSegIdx = 0;
  const PREVIEW_HIGHLIGHTS = [0.12, 0.45, 0.74];

  function releaseSharedPreview() {
    clearTimeout(autoPreviewTimer);
    if (activePreviewCard) activePreviewCard.classList.remove('previewing');
    activePreviewCard = null;
    previewIsHoverLocked = false;
    sharedPreviewVid.pause();
    sharedPreviewVid.ontimeupdate = null;
    sharedPreviewVid.onloadedmetadata = null;
    sharedPreviewVid.removeAttribute('src');
    sharedPreviewVid.load();
    if (sharedPreviewVid.parentNode) sharedPreviewVid.parentNode.removeChild(sharedPreviewVid);
  }

  function getAutoPreviewCandidates() {
    return [...visiblePreviewRatios.entries()]
      .filter(([card, ratio]) => ratio >= 0.25 && card.isConnected)
      .sort((a, b) => b[1] - a[1])
      .map(([card]) => card);
  }

  function playNextAutoPreview() {
    if (previewModeCurrent !== 'auto' || previewIsHoverLocked || playerOpen || musicStageOpen || detachedOverlay.isActive() || selectedIds.size) return;
    const candidates = getAutoPreviewCandidates();
    if (!candidates.length) { releaseSharedPreview(); return; }
    const target = candidates[autoPreviewIndex % candidates.length];
    autoPreviewIndex = (autoPreviewIndex + 1) % Math.max(1, candidates.length);
    startSharedPreviewOnCard(target, true);
  }

  function startSharedPreviewOnCard(card, autoCycle = false) {
    if (playerOpen || musicStageOpen || detachedOverlay.isActive() || selectedIds.size) return;
    const url = card.dataset.previewUrl;
    if (!url || activePreviewCard === card) return;
    const hoverFlag = !autoCycle;
    releaseSharedPreview();
    previewIsHoverLocked = hoverFlag;
    const thumb = card.querySelector('.media-thumb');
    if (!thumb) return;
    activePreviewCard = card;
    previewSegIdx = 0;
    let segStart = 0;
    const SEG_LEN = hoverFlag ? 2.8 : 2.2;
    thumb.appendChild(sharedPreviewVid);
    sharedPreviewVid.src = url;
    const jumpToSegment = (idx) => {
      const dur = isFinite(sharedPreviewVid.duration) ? sharedPreviewVid.duration : 0;
      if (dur > 6) {
        segStart = Math.max(0.2, Math.min(dur - 2, dur * PREVIEW_HIGHLIGHTS[idx % PREVIEW_HIGHLIGHTS.length]));
        try { sharedPreviewVid.currentTime = segStart; } catch {}
      } else {
        segStart = 0;
      }
    };
    sharedPreviewVid.onloadedmetadata = () => {
      if (activePreviewCard !== card) return;
      jumpToSegment(previewSegIdx);
      sharedPreviewVid.play().then(() => { if (activePreviewCard === card) card.classList.add('previewing'); }).catch(() => {});
    };
    sharedPreviewVid.play().then(() => { if (activePreviewCard === card) card.classList.add('previewing'); }).catch(() => {});
    sharedPreviewVid.ontimeupdate = () => {
      if (activePreviewCard !== card) return;
      if (sharedPreviewVid.currentTime - segStart >= SEG_LEN) {
        previewSegIdx++;
        if (previewSegIdx < PREVIEW_HIGHLIGHTS.length) {
          jumpToSegment(previewSegIdx);
        } else if (autoCycle && !previewIsHoverLocked && getAutoPreviewCandidates().length > 1) {
          playNextAutoPreview();
        } else {
          previewSegIdx = 0;
          jumpToSegment(0);
        }
      }
    };
    if (autoCycle) {
      clearTimeout(autoPreviewTimer);
      autoPreviewTimer = setTimeout(() => {
        if (activePreviewCard === card && !previewIsHoverLocked && getAutoPreviewCandidates().length > 1) playNextAutoPreview();
      }, 7200);
    }
  }

  function observeNewPreviewCards(container) {
    if (!previewObserver || previewModeCurrent !== 'auto') return;
    container.querySelectorAll('.media-card[data-preview-url]').forEach(card => {
      if (!card.dataset.previewObserved) {
        card.dataset.previewObserved = '1';
        previewObserver.observe(card);
      }
    });
  }

  function setupLiveGridPreviews(container, secCfg) {
    if (previewObserver) { previewObserver.disconnect(); previewObserver = null; }
    clearTimeout(autoPreviewTimer);
    visiblePreviewRatios.clear();
    releaseSharedPreview();
    previewModeCurrent = secCfg.previewMode || 'auto';
    const cards = container.querySelectorAll('.media-card[data-preview-url]');
    if (previewModeCurrent === 'static') {
      container.onpointerover = null; container.onpointerout = null; return;
    }

    // ALWAYS allow hovering ANY card to instantly jump and preview highlights right on that episode!
    container.onpointerover = e => {
      const card = e.target.closest('.media-card[data-preview-url]');
      if (card && card !== activePreviewCard) startSharedPreviewOnCard(card, false);
    };
    container.onpointerout = e => {
      if (activePreviewCard && !activePreviewCard.contains(e.relatedTarget)) {
        const wasHover = previewIsHoverLocked;
        releaseSharedPreview();
        if (previewModeCurrent === 'auto' && wasHover && getAutoPreviewCandidates().length) {
          autoPreviewTimer = setTimeout(playNextAutoPreview, 250);
        }
      }
    };

    if (previewModeCurrent === 'hover') return;

    previewObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) visiblePreviewRatios.set(entry.target, entry.intersectionRatio);
        else {
          visiblePreviewRatios.delete(entry.target);
          if (activePreviewCard === entry.target && !previewIsHoverLocked) releaseSharedPreview();
        }
      }
      if (!activePreviewCard && !previewIsHoverLocked && getAutoPreviewCandidates().length) playNextAutoPreview();
    }, { root: mainStage, threshold: [0, 0.25, 0.55, 0.9] });
    cards.forEach(card => { card.dataset.previewObserved = '1'; previewObserver.observe(card); });
  }

  function pauseAllGridPreviews() {
    clearTimeout(autoPreviewTimer);
    if (previewObserver) { previewObserver.disconnect(); previewObserver = null; }
    visiblePreviewRatios.clear();
    releaseSharedPreview();
  }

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
      const target = resolveLastPlayedInList(folderItems, activeFolderFilter) || folderItems[0];
      launchMediaItem(target, folderItems);
      return;
    }
    const kind = preferredKind || (activeView === 'audio' ? 'audio' : 'video');
    const pool = pub.filter(m => m.kind === kind).sort((a, b) => naturalCompare(a.name, b.name));
    if (!pool.length) return toast(`No ${kind} available`);
    const target = resolveLastPlayedInList(pool) || pool[0];
    if (target) {
      const queue = kind === 'audio' ? pool : pool.filter(x => x.folder === target.folder).sort((a, b) => naturalCompare(a.name, b.name));
      launchMediaItem(target, queue.length ? queue : pool);
    }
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

  // ---- .AVXV PRIVACY-CLOAK VAULT (reversible header obfuscation; explicitly not encryption) ----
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
        <strong class="display-font" style="color:var(--accent-1)">🔒 .AVXV Privacy Cloak File</strong>
        <button class="vx-btn sm sq" id="av-cancel">${ico('close','sm')}</button>
      </div>
      <p style="font-size:12.5px;color:var(--text-dim);margin:0 0 12px">This file uses reversible header obfuscation—not cryptographic encryption. Enter your app Vault password to open it. Do not store sensitive or confidential files here.</p>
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
      const meta = desktop.getAppMeta ? await desktop.getAppMeta() : null;
      const ver = meta?.version || await desktop.getAppVersion();
      applyVersionToUi(ver);
      if (meta?.feedUrl && !appState.updateFeedUrl) appState.updateFeedUrl = meta.feedUrl;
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
      fetch('/api/app-meta').then(r => r.json()).then(meta => {
        if (meta?.version) applyVersionToUi(meta.version);
      }).catch(() => {});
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
    if (item.kind === 'audio') {
      recordLastPlayed(item);
      const q = queue.length ? queue.filter(x => x.kind === 'audio') : getVisibleMedia(false).filter(x => x.kind === 'audio');
      openMusicWithItem(item, q.length ? q : [item]);
    } else {
      recordLastPlayed(item);
      if (!musicEl.paused) AetherisAudio.fadeOut(musicEl, 0.3);
      const fq = queue.length ? queue.filter(x => x.kind === 'video') : mediaLibrary.filter(x => x.folder === item.folder && x.kind === 'video').sort((a, b) => naturalCompare(a.name, b.name));
      openVideoPlayerWithItem(item, fq.length ? fq : [item]);
    }
    flushPersistState();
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
          <option value="auto" ${sc.previewMode==='auto'?'selected':''}>Auto-Play Visible (One Shared Decoder)</option>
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

  async function openShareModal(items) {
    if (!items || !items.length) return toast('Select at least one file to share');
    beginVideoHalt('modal');
    const box = $('modal-box');
    const canNativeShare = typeof navigator.share === 'function';
    box.innerHTML = PRO.buildShareModalHtml(items, { fmtSize, esc, ico, isDesktop, canNativeShare });
    $('modal-backdrop').classList.add('open');

    const closeModal = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); };
    const paths = items.map(m => m.path || m.url || m.name).filter(Boolean);
    const summaryText = items.map(m => {
      const r = appState.resumeMap[m.id];
      return `${m.title} (${m.ext || m.kind.toUpperCase()}${m.size ? ', ' + fmtSize(m.size) : ''}${r?.duration ? ', ' + fmtTime(r.duration) : ''})\n${m.path || m.url || m.name}`;
    }).join('\n\n');

    $('sh-close').onclick = closeModal;
    $('sh-native')?.addEventListener('click', async () => {
      try {
        await navigator.share({ title: items.length === 1 ? items[0].title : `${items.length} media files`, text: summaryText });
        toast('Shared via system sheet');
      } catch {}
    });
    $('sh-copy-file')?.addEventListener('click', async () => {
      const realPaths = items.map(m => m.path).filter(p => p && !items.find(x => x.path === p)?.isDemo);
      try {
        if (isDesktop && realPaths.length && desktop.copyFileObjects) {
          const res = await desktop.copyFileObjects(realPaths);
          toast(res?.mode === 'file-drop' ? `Copied ${realPaths.length} file(s) — paste straight into WhatsApp / Explorer!` : 'File path(s) copied to clipboard');
        } else {
          await navigator.clipboard.writeText(items.map(x => x.name).join('\n'));
          toast('File name(s) copied to clipboard');
        }
      } catch { toast('Clipboard copy failed'); }
    });
    $('sh-copy-path')?.addEventListener('click', async () => {
      try {
        if (isDesktop && desktop.copyPaths) await desktop.copyPaths(paths);
        else await navigator.clipboard.writeText(paths.join('\n'));
        toast(`${paths.length} location path(s) copied`);
      } catch { toast('Could not copy path'); }
    });
    $('sh-copy-meta')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(summaryText);
        toast('File summary copied to clipboard');
      } catch { toast('Could not copy summary'); }
    });
    $('sh-email')?.addEventListener('click', () => {
      const subj = encodeURIComponent(items.length === 1 ? `Media File: ${items[0].title}` : `${items.length} Media Files from Aetheris VX`);
      const body = encodeURIComponent(summaryText);
      const url = `mailto:?subject=${subj}&body=${body}`;
      if (isDesktop && desktop.openExternalUrl) desktop.openExternalUrl(url);
      else window.open(url, '_blank');
      toast('Opening email draft...');
    });
    $('sh-explorer')?.addEventListener('click', () => {
      const firstReal = items.find(m => m.path && !m.isDemo);
      if (firstReal && isDesktop) desktop.revealInExplorer(firstReal.path);
    });
    $('sh-download')?.addEventListener('click', () => {
      if (items.length === 1 && items[0].url) {
        const a = document.createElement('a'); a.href = items[0].url; a.download = items[0].name; a.click();
        toast(`Downloading ${items[0].name}`);
      } else {
        const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `aetheris-share-list-${Date.now()}.txt`; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast('Exported selection manifest (.txt)');
      }
    });
    $('sh-qr')?.addEventListener('click', async () => {
      const qrArea = $('sh-qr-area');
      if (!isDesktop) {
        qrArea.innerHTML = `<div class="panel-card" style="padding:12px;text-align:center"><div style="font-size:12px;color:var(--text-dim)">Wi-Fi QR Beam runs a local transfer server inside the Windows 11 desktop app. In preview mode, use <strong>Copy Summary</strong>, <strong>System Share</strong>, or <strong>Download</strong> above.</div></div>`;
        return;
      }
      qrArea.innerHTML = `<div class="panel-card" style="padding:12px;text-align:center;font-size:12px;color:var(--accent-1)">Starting local Wi-Fi Beam...</div>`;
      try {
        const realPaths = items.map(m => m.path).filter(Boolean);
        const info = await desktop.startLanShare({ targetFolder: items[0].folder, sharedFiles: realPaths });
        const qrSvg = window.AetherisQR?.renderSvg ? window.AetherisQR.renderSvg(info.url, 168) : '';
        qrArea.innerHTML = `<div class="panel-card" style="padding:14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;justify-content:center">
          <div style="background:#fff;padding:8px;border-radius:12px">${qrSvg}</div>
          <div style="min-width:190px;flex:1">
            <div style="font-size:12px;font-weight:800;color:var(--accent-1)">Scan on phone or another PC</div>
            <div class="mono" style="font-size:12px;margin:4px 0;word-break:break-all">${esc(info.url)}</div>
            <div style="font-size:11px;color:var(--text-dim)">Direct download ready for ${realPaths.length} selected file(s).</div>
            <button class="vx-btn sm" id="sh-qr-stop" style="margin-top:8px">Stop Wi-Fi Server</button>
          </div>
        </div>`;
        $('sh-qr-stop')?.addEventListener('click', async () => { await desktop.stopLanShare(); qrArea.innerHTML = ''; toast('Wi-Fi Beam stopped'); });
      } catch (e) { qrArea.innerHTML = `<div style="font-size:12px;color:#ff4769">Failed to start Wi-Fi Beam: ${esc(e.message)}</div>`; }
    });
  }

  // ---- SELECTION ACTION BAR (SINGLE = FULL INFO | MULTI = COMBINED SIZE + SHARE / SEND!) ----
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
        <button class="vx-btn sm" id="sel-share" data-tip="Open Share & Send options">${ico('share','sm')} Share / Send</button>
        <button class="vx-btn sm" id="sel-copy" data-tip="Copy to Folder">${ico('copy','sm')} Copy</button>
        <button class="vx-btn sm" id="sel-cut" data-tip="Cut / Move to Folder">${ico('cut','sm')} Cut</button>
        <button class="vx-btn sm" id="sel-vault" data-tip="${inVaultView ? 'Restore from Vault' : 'Protect in .avxv Vault'}">${ico(inVaultView ? 'unlock' : 'lock','sm')} ${inVaultView ? 'Restore' : 'Vault'}</button>
        <button class="vx-btn sm" id="sel-fav" data-tip="Toggle Favorite">${ico('star','sm')}</button>
        ${isDesktop ? `<button class="vx-btn danger sm" id="sel-del" data-tip="Move to Recycle Bin">${ico('trash','sm')}</button>` : ''}
      </div>
    </div>`;
  }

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

  // ---- ABOUT OWNER WITH LEFT-MOUNTED 3D TILTING MEDALLION, AUTO-SYNC VERSION & LIVE GITHUB REPOS ----
  function renderAboutOwnerView() {
    syncSmartFab([]);
    const cacheTs = appState.githubRepoCacheAt ? new Date(appState.githubRepoCacheAt).toLocaleString() : '';
    mainStage.innerHTML = `
      <div class="stage-header"><div class="stage-title-wrap"><h1>About Owner &amp; Creator</h1><p>Hover any edge of the 3D portrait on the left to tilt toward flipping — click to flip between portrait &amp; hoodie.</p></div></div>
      <div class="panel-card hard-3d owner-hero-layout">
        <div class="owner-hero-media">
          <div class="owner-medallion-stage" id="owner-medallion" data-tip="Hover sides/top to tilt • Click to flip">
            <div class="owner-medallion-inner">
              <div class="medallion-face medallion-front"><img src="${assetUrl('owner-front.webp')}" alt="Usman Almuarif Mashood" /></div>
              <div class="medallion-face medallion-back"><img src="${assetUrl('owner-hoodie.webp')}" alt="Hoodie back-view" /></div>
            </div>
          </div>
          <div class="chip-row" style="justify-content:center">
            <span class="badge-chip mono" id="owner-app-ver" style="border-color:var(--accent-1);color:var(--accent-1)">v${esc(appVersionLabel)}</span>
            <span class="badge-chip mono" id="owner-release-sync">Checking release...</span>
          </div>
        </div>
        <div class="owner-hero-bio">
          <div class="mono" style="font-size:11px;font-weight:700;color:var(--accent-1);letter-spacing:0.14em">CREATOR • POLICY RESEARCHER • PRODUCT ARCHITECT</div>
          <h2 style="margin:5px 0 8px;font-size:26px">Usman Almuarif Mashood <span class="mono" style="font-size:13px;color:var(--text-dim)">(@Almuarif17)</span></h2>
          <p style="margin:0;font-size:13.5px;color:var(--text-dim);line-height:1.68">
            Currently serving at the <strong>Centre for Social Justice (CSJ)</strong> — specializing in <strong>Policy Research, Independent Monitoring &amp; Evaluation Reviews, Public Finance &amp; Budget Tracking, and Sectoral Expenditure Analysis</strong>.
            Holds a <strong>B.Sc. in Public Administration</strong> from <strong>Ahmadu Bello University, Zaria</strong> (Second Class Upper, CGPA 4.06 / 5.0).
            Driven by a deep love for tech and intuitive human-centered UX — including originating the Smart File Sort &amp; Preview workflow adopted into Aetheris VX.
          </p>
          <div class="chip-row" style="margin-top:12px">
            <a class="vx-btn sm primary" href="https://github.com/Almuarif17" data-external-url="https://github.com/Almuarif17">${ico('external','sm')} GitHub Profile</a>
            <a class="vx-btn sm" href="https://linkedin.com/in/almuarifusman" data-external-url="https://linkedin.com/in/almuarifusman">${ico('external','sm')} LinkedIn</a>
            <a class="vx-btn sm" href="mailto:usmanmashoodalmuarif@gmail.com" data-external-url="mailto:usmanmashoodalmuarif@gmail.com">${ico('mail','sm')} Email</a>
            <a class="vx-btn sm" href="https://github.com/Almuarif17/aetheris-vx/releases" data-external-url="https://github.com/Almuarif17/aetheris-vx/releases">${ico('download','sm')} Releases</a>
          </div>
        </div>
      </div>

      <div class="panel-grid-2">
        <div class="panel-card hard-3d">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <h3 style="margin:0;font-size:15px;color:var(--accent-1)">Public Repositories <span id="repo-sync-status" class="mono" style="font-size:10px;color:var(--text-dim);font-weight:600">${cacheTs ? `Cached ${esc(cacheTs)}` : 'Syncing from GitHub...'}</span></h3>
            <button class="vx-btn sm" id="btn-sync-repos" data-tip="Refresh live repository list from GitHub">${ico('refresh','sm')} Sync Now</button>
          </div>
          <input class="recessed-input" id="owner-repo-filter" placeholder="Filter repositories..." style="width:100%;margin-bottom:9px;font-size:12px" />
          <div id="owner-repo-list" style="display:flex;flex-direction:column;gap:7px;max-height:360px;overflow-y:auto;padding-right:4px">
            <div class="queue-row"><span class="live-dot"></span><span style="font-size:12px;color:var(--text-dim)">Loading public repositories...</span></div>
          </div>
        </div>
        <div class="panel-card hard-3d">
          <h3 style="margin:0 0 10px;font-size:15px;color:var(--accent-1)">Profile &amp; Organization</h3>
          <div class="setting-row"><span class="setting-label">App Version</span><span class="mono" id="owner-ver-detail" style="font-size:12px;color:var(--accent-1);font-weight:700">v${esc(appVersionLabel)} (synced from package.json)</span></div>
          <div class="setting-row"><span class="setting-label">GitHub</span><a href="https://github.com/Almuarif17" data-external-url="https://github.com/Almuarif17" class="mono" style="font-size:12px;color:var(--accent-1)">github.com/Almuarif17 ↗</a></div>
          <div class="setting-row"><span class="setting-label">LinkedIn</span><a href="https://linkedin.com/in/almuarifusman" data-external-url="https://linkedin.com/in/almuarifusman" class="mono" style="font-size:12px;color:var(--accent-1)">linkedin.com/in/almuarifusman ↗</a></div>
          <div class="setting-row"><span class="setting-label">Email</span><a href="mailto:usmanmashoodalmuarif@gmail.com" data-external-url="mailto:usmanmashoodalmuarif@gmail.com" class="mono" style="font-size:12px;color:var(--accent-1)">usmanmashoodalmuarif@gmail.com</a></div>
          <div class="setting-row"><span class="setting-label">Organization</span><span style="font-size:12.5px;color:var(--text-dim)">Centre for Social Justice (CSJ)</span></div>
          <div class="setting-row"><span class="setting-label">Research Work</span><a href="https://github.com/Almuarif17/social-protection-me-nigeria" data-external-url="https://github.com/Almuarif17/social-protection-me-nigeria" class="mono" style="font-size:11.5px;color:var(--accent-1)">M&amp;E • Budget Tracking ↗</a></div>
        </div>
      </div>`;

    // Instant directional 3D tilt: hovering Left tilts Left, Right tilts Right, Top tilts Top (upside down preview!), Click flips 180°.
    const med = $('owner-medallion');
    let flipped = false;
    med.addEventListener('pointerenter', () => med.classList.add('tilting'));
    med.addEventListener('pointermove', e => {
      const r = med.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      const py = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
      const ry = (px - 0.5) * 72;   // Left edge -> -36deg, Right edge -> +36deg
      const rx = (0.5 - py) * 68;   // Top edge -> +34deg (tilts toward upside down!), Bottom -> -34deg
      med.style.setProperty('--tilt-y', `${ry.toFixed(1)}deg`);
      med.style.setProperty('--tilt-x', `${rx.toFixed(1)}deg`);
      med.style.setProperty('--glare-x', `${(px * 100).toFixed(0)}%`);
      med.style.setProperty('--glare-y', `${(py * 100).toFixed(0)}%`);
    });
    med.addEventListener('pointerleave', () => {
      med.classList.remove('tilting');
      med.style.setProperty('--tilt-x', '0deg');
      med.style.setProperty('--tilt-y', '0deg');
      med.style.setProperty('--glare-x', '34%');
      med.style.setProperty('--glare-y', '26%');
    });
    med.addEventListener('click', () => {
      flipped = !flipped;
      med.classList.remove('tilting');
      med.classList.toggle('flipped', flipped);
    });

    // Live Latest Release Check (auto-sync badge!)
    const drawReleaseBadge = (tag) => {
      const el = $('owner-release-sync');
      if (!el) return;
      if (!tag) { el.textContent = 'Live Release: Repo Ready'; return; }
      const clean = String(tag).replace(/^v/i, '');
      el.textContent = clean === appVersionLabel ? `Latest on GitHub: v${clean} ✓` : `GitHub Latest: v${clean}`;
      el.style.color = clean === appVersionLabel ? 'var(--ok, #10f5a0)' : 'var(--accent-1)';
    };
    if (latestRemoteRelease !== null) drawReleaseBadge(latestRemoteRelease);
    else {
      fetch('https://api.github.com/repos/Almuarif17/aetheris-vx/releases/latest', { headers: { Accept:'application/vnd.github+json' } })
        .then(r => r.ok ? r.json() : null)
        .then(data => { latestRemoteRelease = data?.tag_name || ''; drawReleaseBadge(latestRemoteRelease); })
        .catch(() => { drawReleaseBadge(''); });
    }

    // Live GitHub Repo Auto-Sync (NO 20-repo cap, persisted cache, instant refresh button, clickable links!)
    let currentRepos = Array.isArray(githubRepoCache) && githubRepoCache.length ? githubRepoCache : DEFAULT_GITHUB_REPOS;
    const drawRepos = (repos, labelText = '') => {
      const host = $('owner-repo-list'); if (!host) return;
      const q = ($('owner-repo-filter')?.value || '').trim().toLowerCase();
      const filtered = repos.filter(r => !q || String(r.name || '').toLowerCase().includes(q) || String(r.description || '').toLowerCase().includes(q) || String(r.language || '').toLowerCase().includes(q));
      const st = $('repo-sync-status');
      if (st && labelText) st.textContent = labelText;
      host.innerHTML = filtered.map(repo => {
        const url = repo.html_url || `https://github.com/Almuarif17/${repo.name}`;
        return `<a class="repo-card-link" href="${esc(url)}" data-external-url="${esc(url)}" rel="noopener noreferrer">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <div style="min-width:0;flex:1">
              <div style="font-size:13px;font-weight:700;display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${ico('bolt','sm')} ${esc(repo.name)} ${ico('external','sm')}</div>
              <div style="font-size:11px;color:var(--text-dim);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(repo.description || 'Public GitHub repository')} • ${esc(repo.language || 'Code')}</div>
            </div>
            <span class="mono" style="font-size:10.5px;color:var(--accent-1);flex-shrink:0">★ ${repo.stargazers_count || 0}</span>
          </div>
        </a>`;
      }).join('') || '<div style="font-size:12px;color:var(--text-dim);padding:10px">No matching repositories.</div>';
    };

    const syncReposFromGitHub = (force = false) => {
      if (!force && githubRepoFetchPromise) return githubRepoFetchPromise;
      const st = $('repo-sync-status'); if (st) st.textContent = 'Syncing live GitHub...';
      githubRepoFetchPromise = fetch('https://api.github.com/users/Almuarif17/repos?per_page=100&sort=pushed', { headers: { Accept:'application/vnd.github+json' }, cache: 'no-store' })
        .then(r => { if (!r.ok) throw new Error(`GitHub HTTP ${r.status}`); return r.json(); })
        .then(repos => {
          const clean = Array.isArray(repos) ? repos.filter(r => !r.private) : [];
          githubRepoCache = clean;
          currentRepos = clean;
          appState.githubRepoCache = clean;
          appState.githubRepoCacheAt = Date.now();
          persistState();
          drawRepos(clean, `${clean.length} repos • Live GitHub`);
          return clean;
        })
        .catch(() => {
          drawRepos(currentRepos, `${currentRepos.length} repos • Cached/Offline`);
          githubRepoFetchPromise = null;
        });
      return githubRepoFetchPromise;
    };

    drawRepos(currentRepos, githubRepoCache ? `${currentRepos.length} repos • Cached` : 'Syncing from GitHub...');
    $('owner-repo-filter')?.addEventListener('input', () => drawRepos(currentRepos));
    $('btn-sync-repos')?.addEventListener('click', () => { syncReposFromGitHub(true); toast('Syncing GitHub repositories...'); });
    if (!githubRepoCache || (Date.now() - (appState.githubRepoCacheAt || 0)) > 10 * 60 * 1000) {
      syncReposFromGitHub(false);
    }
  }

  // ---- SMART CONTINUE WATCHING BANNER (MANDATORY SMART UPGRADE) ----
  function renderContinueBanner(pool) {
    const vids = pool.filter(m => m.kind === 'video');
    if (!vids.length) return '';
    const last = resolveLastPlayedInList(vids);
    if (!last || (!appState.playMetaMap?.[last.id]?.lastPlayed && !appState.resumeMap?.[last.id]?.time)) return '';
    const res = appState.resumeMap[last.id];
    const pct = (res && res.duration > 0) ? Math.min(100, Math.round((res.time / res.duration) * 100)) : 0;
    const rem = (res && res.duration > res.time) ? `${fmtTime(res.duration - res.time)} left` : '';
    const folderVids = vids.filter(x => x.folder === last.folder).sort((a, b) => naturalCompare(a.name, b.name));
    const idx = folderVids.findIndex(x => x.id === last.id);
    const nextItem = idx >= 0 && idx < folderVids.length - 1 ? folderVids[idx + 1] : null;
    return `<div class="continue-banner">
      <div class="continue-banner-left">
        <div class="continue-banner-icon">${ico('play','lg')}</div>
        <div style="min-width:0;flex:1">
          <div class="mono" style="font-size:10px;font-weight:800;letter-spacing:0.12em;color:var(--accent-1)">CONTINUE WATCHING${res?.time > 2 ? ` • ${fmtTime(res.time)}` : ''}${rem ? ` (${rem})` : ''}</div>
          <div style="font-size:15px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px">${esc(last.title)}</div>
          <div style="font-size:11.5px;color:var(--text-dim)">${esc(last.folderName || '')}</div>
          ${pct > 0 ? `<div class="continue-progress"><div style="width:${pct}%"></div></div>` : ''}
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${nextItem ? `<button class="vx-btn sm" id="cw-next" data-tip="${esc(nextItem.title)}">${ico('next','sm')} Next Ep</button>` : ''}
        <button class="vx-btn primary sm" id="cw-resume">${ico('play','sm')} Resume</button>
      </div>
    </div>`;
  }
  function bindContinueBanner(pool) {
    const vids = pool.filter(m => m.kind === 'video');
    if (!vids.length) return;
    const last = resolveLastPlayedInList(vids);
    if (!last) return;
    const folderVids = vids.filter(x => x.folder === last.folder).sort((a, b) => naturalCompare(a.name, b.name));
    $('cw-resume')?.addEventListener('click', () => launchMediaItem(last, folderVids.length ? folderVids : vids));
    const idx = folderVids.findIndex(x => x.id === last.id);
    const nextItem = idx >= 0 && idx < folderVids.length - 1 ? folderVids[idx + 1] : null;
    $('cw-next')?.addEventListener('click', () => nextItem && launchMediaItem(nextItem, folderVids));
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
        const resumeItem = resolveLastPlayedInList(sorted, f.path) || sorted[0];
        const isResumingLater = resumeItem && sorted[0] && resumeItem.id !== sorted[0].id;
        syncSmartFab(sorted);
        const extraBtns = `<button class="vx-btn sm" id="btn-back-folders">${ico('back','sm')} Folders</button>`
          + (isResumingLater ? `<button class="vx-btn sm" id="btn-play-folder-ep1">${ico('prev','sm')} From Start</button>` : '')
          + `<button class="vx-btn primary sm" id="btn-play-folder-all">${ico('play','sm')} ${isResumingLater ? 'Resume ' + esc(resumeItem.title.slice(0, 18)) : 'Play All'}</button>`;
        mainStage.innerHTML = renderToolbar(esc(f.name), `${sorted.length} item(s) • Click & Hold any file to Select, Share / Send, Copy / Cut or Info`, extraBtns) + renderMediaCards(sorted, false, true);
        $('btn-back-folders').onclick = () => { activeFolderFilter = null; selectedIds.clear(); renderView(); };
        $('btn-play-folder-all').onclick = () => resumeItem && launchMediaItem(resumeItem, sorted);
        $('btn-play-folder-ep1')?.addEventListener('click', () => sorted[0] && launchMediaItem(sorted[0], sorted));
        bindCommonLibraryEvents(sorted, false);
        return;
      }

      activeFolderFilter = null;
      syncSmartFab(pub);
      const folderCards = [...folderMap.values()].map(f => {
        const sortedF = [...f.items].sort((a, b) => naturalCompare(a.name, b.name));
        const lastInF = resolveLastPlayedInList(sortedF, f.path);
        const hasHistory = lastInF && (appState.lastPlayedByFolder?.[f.path] || appState.playMetaMap?.[lastInF.id]?.lastPlayed);
        const resumeTip = hasHistory ? `Resume: ${lastInF.title}` : `Play ${f.name}`;
        const resumeBadge = hasHistory ? `<div style="font-size:10.5px;color:var(--accent-1);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">▶ ${esc(lastInF.title)}</div>` : '';
        return `<div class="folder-card hard-3d" data-open-folder="${esc(f.path)}"><div class="folder-3d-icon">${ico('folder','lg')}</div><div style="min-width:0;flex:1"><div style="font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.name)}</div><div class="mono" style="font-size:11px;color:var(--text-dim);margin-top:3px">${f.items.length} item${f.items.length===1?'':'s'}</div>${resumeBadge}</div><button class="vx-btn sm sq primary" data-play-folder="${esc(f.path)}" data-tip="${esc(resumeTip)}" onclick="event.stopPropagation()">${ico('play','sm')}</button></div>`;
      }).join('');
      mainStage.innerHTML = renderToolbar('Media Folders', 'Click & Hold any file for Selection Bar, Share / Send, Copy/Cut Split & Extensive Info', addBtn) + renderContinueBanner(pub) + (folderCards ? `<div class="folder-grid">${folderCards}</div>` : '') + renderMediaCards(pub, false, true);
      bindContinueBanner(pub);
      mainStage.querySelectorAll('[data-open-folder]').forEach(el => el.onclick = () => navigateTo('folders', el.dataset.openFolder, true));
      mainStage.querySelectorAll('[data-play-folder]').forEach(btn => btn.onclick = () => {
        const f = folderMap.get(btn.dataset.playFolder);
        if (f?.items.length) {
          const s = [...f.items].sort((a, b) => naturalCompare(a.name, b.name));
          const target = resolveLastPlayedInList(s, f.path) || s[0];
          launchMediaItem(target, s);
        }
      });
      bindCommonLibraryEvents(pub, false);
      return;
    }

    if (activeView === 'videos') {
      const vids = getVisibleMedia(false).filter(m => m.kind === 'video');
      syncSmartFab(vids);
      mainStage.innerHTML = renderToolbar('All Videos', `${vids.length} video(s) • Click & Hold any video to Select, Share / Send, Copy, Cut or Info`) + renderContinueBanner(vids) + renderMediaCards(vids, false, true);
      bindContinueBanner(vids);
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
      mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>🔒 Setup Privacy Cloak Vault (.AVXV)</h1><p><strong>Privacy warning:</strong> .AVXV applies reversible header obfuscation, not cryptographic encryption. It discourages casual previews, but is not suitable for sensitive/confidential files.</p></div></div>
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
            <button class="vx-btn primary" id="vs-save">Create Privacy Cloak Vault</button>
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
        persistState(); vaultUnlocked = true; toast('Privacy Cloak Vault Ready'); renderView();
      };
      return;
    }

    if (!vaultUnlocked) {
      syncSmartFab([]);
      mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>🔒 Privacy Vault (.AVXV)</h1><p>Enter your Vault password to decrypt &amp; preview hidden files</p></div></div>
        <div class="panel-card hard-3d" style="max-width:420px;margin:24px auto;text-align:center">
          <div style="color:var(--accent-1);margin-bottom:8px">${ico('shield','lg')}</div>
          <h2 style="margin:0 0 12px;font-size:18px">Unlock Privacy Cloak Vault</h2>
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
      { id:'appearance', label:`${TH.LIST.length} Themes Gallery`, icon:'grid' },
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
      bodyHtml = `<div class="panel-card hard-3d"><h3 style="margin:0 0 4px;font-size:15px;color:var(--accent-1)">App Theme Gallery (${TH.LIST.length} Themes)</h3><p style="margin:0;font-size:12px;color:var(--text-dim)">Flagship Light / Dark / AMOLED / Adaptive modes + 14 sculpted single &amp; dual-tone color themes</p><div class="theme-gallery-grid">${tiles}</div></div>
        <div class="panel-card hard-3d">
          <div class="setting-row"><div><div class="setting-label">Collapsible Library Sidebar</div><div class="setting-desc">Click the top sidebar panel icon to collapse to a 64px icon rail and reclaim library space.</div></div><button class="vx-btn sm" id="set-side-toggle">${appState.sidebarCollapsed ? 'Expand Now' : 'Collapse Now'}</button></div>
          <div class="setting-row"><div><div class="setting-label">Auto-Expand Sidebar on Hover</div><div class="setting-desc">When collapsed, hover the icon rail to temporarily reveal navigation labels.</div></div><input type="checkbox" id="set-side-hover" ${appState.sidebarAutoExpandOnHover ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--accent-1)"/></div>
        </div>`;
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

    mainStage.innerHTML = `<div class="stage-header"><div class="stage-title-wrap"><h1>Settings Studio</h1><p>${TH.LIST.length} Themes, Hover Sidebar, HUD, Overlay, Hotkeys &amp; Delta Updates</p></div></div>` + tabBar + bodyHtml;
    mainStage.querySelectorAll('[data-stab]').forEach(b => b.onclick = () => { activeSettingsTab = b.dataset.stab; renderSettingsView(); });
    mainStage.querySelectorAll('[data-pick-theme]').forEach(c => c.onclick = () => applyTheme(c.dataset.pickTheme, true));
    $('set-side-toggle')?.addEventListener('click', () => { appState.sidebarCollapsed = !appState.sidebarCollapsed; applySidebarCollapsed(); persistState(); renderSettingsView(); });
    $('set-side-hover')?.addEventListener('change', e => { appState.sidebarAutoExpandOnHover = e.target.checked; applySidebarCollapsed(); persistState(); });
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
      $('sel-share')?.addEventListener('click', () => openShareModal([...selectedIds].map(id => mediaLibrary.find(m => m.id === id)).filter(Boolean)));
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
      let holdT = null, held = false, holdCard = null, holdX = 0, holdY = 0;
      gridEl.addEventListener('pointerdown', e => {
        const card = e.target.closest('.media-card[data-play-id]');
        if (!card || e.button !== 0) return;
        held = false; holdCard = card; holdX = e.clientX; holdY = e.clientY;
        clearTimeout(holdT);
        holdT = setTimeout(() => {
          held = true;
          const id = holdCard.dataset.playId;
          if (selectedIds.has(id)) { selectedIds.delete(id); holdCard.classList.remove('selected'); }
          else { selectedIds.add(id); holdCard.classList.add('selected'); }
          refreshSelectionBarInPlace();
        }, 380);
      });
      const cancelHold = () => { clearTimeout(holdT); holdT = null; };
      gridEl.addEventListener('pointermove', e => { if (holdT && Math.hypot(e.clientX - holdX, e.clientY - holdY) > 10) cancelHold(); });
      gridEl.addEventListener('pointerup', cancelHold);
      gridEl.addEventListener('pointercancel', cancelHold);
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
          // Incrementally observe new cards without killing any currently active highlight preview!
          observeNewPreviewCards(gridEl);
          if (renderedBatchCount >= lastRenderedItems.length) { sentinel.remove(); chunkObserver.disconnect(); }
        }, { root: mainStage, rootMargin: '240px' });
        chunkObserver.observe(sentinel);
      }
    }

    setupLiveGridPreviews(mainStage, sc);
  }

  mainStage.addEventListener('wheel', e => { if ((e.ctrlKey || e.metaKey) && !playerOpen && !musicStageOpen) { e.preventDefault(); applyLibraryZoom(appState.libraryZoom + (e.deltaY < 0 ? 10 : -10)); } }, { passive: false });

  async function probeBrowserMediaMetadata(item) {
    if (!item || (!item.url && !item.previewUrl && !item.path)) return null;
    let src = item.url || item.previewUrl || '';
    try { if (isDesktop && item.path) src = await desktop.getStreamUrl(item.path, 'HW'); } catch {}
    if (!src) return null;
    return new Promise(resolve => {
      const media = document.createElement(item.kind === 'audio' ? 'audio' : 'video');
      media.preload = 'metadata'; media.muted = true;
      const done = value => { media.removeAttribute('src'); try { media.load(); } catch {} resolve(value); };
      const timer = setTimeout(() => done(null), 2600);
      media.onloadedmetadata = () => {
        clearTimeout(timer);
        done({ duration:Number(media.duration)||0, width:Number(media.videoWidth)||0, height:Number(media.videoHeight)||0 });
      };
      media.onerror = () => { clearTimeout(timer); done(null); };
      media.src = src;
    });
  }

  function showFileInfoModal(item) {
    beginVideoHalt('modal');
    const box = $('modal-box');
    let probe = null;

    const renderDetails = () => {
      if (!$('modal-backdrop').classList.contains('open')) return;
      box.dataset.infoItemId = item.id;
      const subCnt = (appState.videoSubStore[item.id]?.tracks?.length) || (currentItem?.id === item.id ? pState.subTracks.length : 0);
      box.innerHTML = PRO.buildExtensiveInfoHtml(item, {
        resume: appState.resumeMap[item.id], playMeta: appState.playMetaMap[item.id], probe,
        fmtTime, fmtSize, esc, ico, isDesktop, videoEl: currentItem?.id === item.id ? videoEl : null, activeSubCount: subCnt
      });
      $('m-close').onclick = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); };
      $('m-play').onclick = () => { $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); launchMediaItem(item, []); };
      $('m-share')?.addEventListener('click', () => openShareModal([item]));
      $('m-reveal')?.addEventListener('click', () => desktop.revealInExplorer(item.path));
      $('m-rename')?.addEventListener('click', async () => {
        const next = prompt('Rename file:', item.name);
        if (next && next !== item.name) {
          try { const np = await desktop.renameFile(item.path, next); item.path = np; item.name = next; item.title = next.replace(/\.[^.]+$/,''); $('modal-backdrop').classList.remove('open'); endVideoHalt('modal'); renderView(); toast('Renamed'); } catch (e) { toast(e.message); }
        }
      });
    };

    // Open instantly with filesystem/basic fields; FFprobe fills codec/resolution/duration asynchronously.
    $('modal-backdrop').classList.add('open');
    renderDetails();
    if (isDesktop && item.path && desktop.probeMediaFile) {
      desktop.probeMediaFile(item.path).then(async result => {
        if (!$('modal-backdrop').classList.contains('open') || box.dataset.infoItemId !== item.id) return;
        probe = result || {};
        if (item.kind === 'video' && (!probe.duration || !probe.width)) {
          const browserMeta = await probeBrowserMediaMetadata(item);
          if (browserMeta) probe = { ...probe, ...browserMeta };
        }
        if (!$('modal-backdrop').classList.contains('open') || box.dataset.infoItemId !== item.id) return;
        renderDetails();
      }).catch(() => {});
    } else if (item.url || item.previewUrl) {
      probeBrowserMediaMetadata(item).then(result => {
        if (!result || !$('modal-backdrop').classList.contains('open') || box.dataset.infoItemId !== item.id) return;
        probe = result; renderDetails();
      }).catch(() => {});
    }
  }

  // ---- PERSISTENT 3D SONIC MUSIC ENGINE ----
  async function openMusicWithItem(item, queue = []) {
    if (playerOpen) closeVideoPlayer(false);
    pauseAllGridPreviews();
    currentMusicItem = item; musicQueue = queue.length ? queue : [item]; musicIndex = Math.max(0, musicQueue.findIndex(q => q.id === item.id));
    recordRecentOpen(item);
    recordLastPlayed(item);
    appState.watchedMap[item.id] = true; appState.history = [item.id, ...appState.history.filter(x => x !== item.id)].slice(0, 30); flushPersistState();
    let srcUrl = item.url || item.previewUrl || '';
    if (isDesktop && item.path) srcUrl = await desktop.getStreamUrl(item.path, 'HW') + (item.isVaultCloaked ? `&ext=${item.ext}` : '');
    const go = () => { musicEl.src = srcUrl; AetherisAudio.init(musicEl); AetherisAudio.setVolumePercent(pState.volume, musicEl); appState.musicFade ? AetherisAudio.fadeIn(musicEl, appState.musicFadeSec || 0.7) : musicEl.play().catch(()=>{}); updateMusicUi(true); updateSystemMediaSession(item, 'audio'); };
    if (!musicEl.paused && appState.musicFade) AetherisAudio.fadeOut(musicEl, 0.25, go); else go();
    musicStageOpen = true; document.body.classList.add('stage-active'); musicStage.classList.add('open'); $('bg-audio-bar').classList.remove('visible');
    applyMusicQueueState();
    renderMusicQueue(); AetherisAudio.startRadialVisualizer($('music-radial-canvas'), getThemeAccentPair, () => !musicEl.paused);
  }
  function closeMusicStage() { musicStageOpen = false; musicStage.classList.remove('open'); if (!playerOpen) document.body.classList.remove('stage-active'); AetherisAudio.stopVisualizer(); if (currentMusicItem && !musicEl.paused) { $('bg-audio-title').textContent = currentMusicItem.title; $('bg-audio-bar').classList.add('visible'); } renderView(); }
  function toggleMusicPlay(force = null) {
    if (!musicEl.src) return;
    const play = force !== null ? force : musicEl.paused;
    updateMusicUi(play); // Immediate visual feedback!
    if (play) {
      if (!videoEl.paused) videoEl.pause();
      appState.musicFade ? AetherisAudio.fadeIn(musicEl, appState.musicFadeSec || 0.65) : musicEl.play().catch(()=>{ updateMusicUi(false); });
    } else {
      appState.musicFade ? AetherisAudio.fadeOut(musicEl, 0.35, () => updateMusicUi(false)) : musicEl.pause();
    }
  }
  function playNextMusic() { if (!musicQueue.length) return; openMusicWithItem(musicQueue[musicShuffle ? Math.floor(Math.random()*musicQueue.length) : (musicIndex+1)%musicQueue.length], musicQueue); }
  function playPrevMusic() { if (!musicQueue.length) return; if (musicEl.currentTime > 3) { musicEl.currentTime = 0; return; } openMusicWithItem(musicQueue[(musicIndex-1+musicQueue.length)%musicQueue.length], musicQueue); }
  function updateMusicUi(forcePlaying = null) {
    const p = forcePlaying !== null ? Boolean(forcePlaying) : !musicEl.paused;
    const ic = p ? 'pause' : 'play';
    $('m-btn-play').innerHTML = ico(ic,'lg');
    if (!bgVideoAudioActive) $('bg-play-btn').innerHTML = ico(ic,'sm');
    $('music-disc-core').classList.toggle('spinning', p);
    if (currentMusicItem) {
      $('music-stage-title').textContent = currentMusicItem.title;
      $('music-stage-sub').textContent = `${currentMusicItem.artist||currentMusicItem.folderName} • ${currentMusicItem.ext}`;
      $('bg-audio-title').textContent = currentMusicItem.title;
      if (musicStageOpen) syncNativeTitleBar(currentMusicItem.name || currentMusicItem.title);
    }
  }
  function renderMusicQueue() { $('music-queue-count').textContent = `${musicQueue.length} tracks`; $('music-queue-list').innerHTML = musicQueue.map((t,i)=>`<div class="queue-row ${i===musicIndex?'playing':''}" data-mq="${i}"><span class="mono" style="font-size:11px;color:var(--accent-1)">${String(i+1).padStart(2,'0')}</span><div style="min-width:0;flex:1"><div style="font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.title)}</div></div></div>`).join(''); $('music-queue-list').querySelectorAll('[data-mq]').forEach(r => r.onclick = () => openMusicWithItem(musicQueue[Number(r.dataset.mq)], musicQueue)); }
  musicEl.addEventListener('timeupdate', () => { const c = musicEl.currentTime||0, d = isFinite(musicEl.duration)?musicEl.duration:0; $('m-time-cur').textContent = fmtTime(c); $('m-time-tot').textContent = fmtTime(d); if (!playerOpen && !musicStageOpen && currentMusicItem) $('bg-audio-time').textContent = `${fmtTime(c)} / ${fmtTime(d)}`; if (d>0) { const f = Math.max(0, Math.min(1, c/d)); $('m-seek-fill').style.transform = `scaleX(${f.toFixed(4)})`; const px = Math.max(8, Math.min((musicSeekTrackWidth || 16) - 8, 8 + f * Math.max(0, (musicSeekTrackWidth || 16) - 16))); $('m-seek-thumb').style.setProperty('--thumb-x', `${px.toFixed(1)}px`); } });
  musicEl.addEventListener('play', () => updateMusicUi(true)); musicEl.addEventListener('pause', () => updateMusicUi(false));
  musicEl.addEventListener('ended', () => { if (musicRepeat==='one') { musicEl.currentTime=0; toggleMusicPlay(true); } else if (musicRepeat==='all' || musicIndex<musicQueue.length-1) playNextMusic(); });
  { const sb=$('m-seekbar'); let d=false; const g=x=>{ if(!isFinite(musicEl.duration))return; const r=sb.getBoundingClientRect(); musicEl.currentTime=Math.max(0,Math.min(1,(x-r.left)/Math.max(1,r.width)))*musicEl.duration; }; sb.addEventListener('pointerdown',e=>{e.stopPropagation();d=true;try{sb.setPointerCapture(e.pointerId);}catch{}g(e.clientX);}); sb.addEventListener('pointermove',e=>{if(d){e.stopPropagation();g(e.clientX);}}); sb.addEventListener('pointerup',e=>{d=false;try{sb.releasePointerCapture(e.pointerId);}catch{}}); }
  $('btn-music-back').onclick = closeMusicStage; $('m-btn-play').onclick = () => toggleMusicPlay(); $('m-btn-next').onclick = playNextMusic; $('m-btn-prev').onclick = playPrevMusic;
  $('m-btn-shuffle').onclick = () => { musicShuffle=!musicShuffle; $('m-btn-shuffle').classList.toggle('active',musicShuffle); };
  $('m-btn-repeat').onclick = () => { const o=['all','one','off']; musicRepeat=o[(o.indexOf(musicRepeat)+1)%3]; $('m-btn-repeat').textContent=`Repeat: ${musicRepeat.toUpperCase()}`; };
  $('btn-music-fade').onclick = () => { appState.musicFade=!appState.musicFade; $('btn-music-fade').textContent=appState.musicFade?'Fade: ON':'Fade: OFF'; $('btn-music-fade').classList.toggle('active',appState.musicFade); persistState(); };
  $('btn-music-queue-toggle').onclick = () => { appState.musicQueueOpen = !(appState.musicQueueOpen !== false); applyMusicQueueState(); persistState(); };
  $('btn-music-queue-close')?.addEventListener('click', () => { appState.musicQueueOpen = false; applyMusicQueueState(); persistState(); });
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
    recordRecentOpen(item);
    recordLastPlayed(item);
    lastSavedSec = -1;
    appState.watchedMap[item.id] = true; appState.history = [item.id, ...appState.history.filter(x => x !== item.id)].slice(0, 30); flushPersistState();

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
    if (currentItem && isFinite(videoEl.duration) && videoEl.currentTime > 1) {
      appState.resumeMap[currentItem.id] = { time: videoEl.currentTime, duration: videoEl.duration };
      recordLastPlayed(currentItem, videoEl.currentTime);
    }
    flushPersistState();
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
    else { videoEl.pause(); popCenterEmblem('pause'); if (currentItem && isFinite(videoEl.duration)) { appState.resumeMap[currentItem.id] = { time: videoEl.currentTime, duration: videoEl.duration }; recordLastPlayed(currentItem, videoEl.currentTime); flushPersistState(); } }
    updateVideoPlayButtons();
  }
  function playNextVideo() { if (currentQueueIndex < currentQueue.length - 1) openVideoPlayerWithItem(currentQueue[currentQueueIndex + 1], currentQueue); else toast('End of queue'); }
  function playPrevVideo() { if (currentQueueIndex > 0) openVideoPlayerWithItem(currentQueue[currentQueueIndex - 1], currentQueue); }
  function updateVideoPlayButtons() { const ic = videoEl.paused ? 'play' : 'pause'; $('btn-play-pause').innerHTML = ico(ic,'lg'); $('pip-play-btn').innerHTML = ico(ic,'lg'); if (bgVideoAudioActive) $('bg-play-btn').innerHTML = ico(ic,'sm'); }
  function popCenterEmblem(ic) { const el = $('center-emblem'); el.innerHTML = I[ic]||''; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  function scheduleHudAutoHide() { clearTimeout(hudTimer); const ms = Math.max(1500, (appState.gestures.hudAutoHideSec || 3) * 1000); if (!drawerOpen && !videoEl.paused) hudTimer = setTimeout(() => { if (!drawerOpen && !videoEl.paused && !pState.holdActive) playerStage.classList.add('hud-hidden'); }, ms); }
  function syncTimelineHud(cur, dur) {
    $('time-current').textContent = fmtTime(cur);
    $('time-total').textContent = fmtTime(dur);
    if (dur > 0) {
      const frac = Math.max(0, Math.min(1, cur / dur));
      // GPU Compositor-only transform: scaleX() — ZERO layout recalculation!
      $('seek-fill').style.transform = `scaleX(${frac.toFixed(4)})`;
      const px = Math.max(8, Math.min((videoSeekTrackWidth || 16) - 8, 8 + frac * Math.max(0, (videoSeekTrackWidth || 16) - 16)));
      $('seek-thumb').style.setProperty('--thumb-x', `${px.toFixed(1)}px`);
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
    const s = appState.subStyle;
    const posX = Math.max(8, Math.min(92, Number(s.posX ?? 50)));
    subtitleLayer.style.bottom = `${Math.max(3, Math.min(82, Number(s.bottomPct ?? 12)))}%`;
    subtitleLayer.style.display = s.enabled ? 'flex' : 'none';
    subtitleLayer.style.justifyContent = s.align === 'left' ? 'flex-start' : (s.align === 'right' ? 'flex-end' : 'center');
    subtitleLayer.style.transform = posX === 50 ? '' : `translate3d(${(posX - 50).toFixed(1)}%, 0, 0)`;
    subtitleBox.style.fontFamily = s.fontFamily || "'Segoe UI Variable','Inter',sans-serif";
    subtitleBox.style.fontSize = `${s.size}px`;
    subtitleBox.style.fontWeight = String(s.weight || 700);
    subtitleBox.style.lineHeight = String(s.lineHeight || 1.38);
    subtitleBox.style.textAlign = s.align || 'center';
    subtitleBox.style.color = s.color;
    subtitleBox.style.setProperty('--sub-secondary-color', s.secondaryColor || '#ffe066');
    subtitleBox.style.background = hexToRgba(s.bgColor || '#040812', s.bgOpacity);
    subtitleBox.style.fontStyle = s.italic ? 'italic' : 'normal';
    const ow = Number(s.outlineWidth || 0), oc = s.outlineColor || '#000000', shadows = [];
    if (ow > 0) shadows.push(`-${ow}px -${ow}px 0 ${oc}`, `${ow}px -${ow}px 0 ${oc}`, `-${ow}px ${ow}px 0 ${oc}`, `${ow}px ${ow}px 0 ${oc}`);
    if (s.shadow) shadows.push('0 3px 10px rgba(0,0,0,0.96)');
    subtitleBox.style.textShadow = shadows.join(', ') || 'none';
  }
  function showVertGauge(kind, val) {
    const el = $(kind==='brightness'?'gauge-brightness':'gauge-volume');
    if (kind==='brightness') { $('gauge-brightness-fill').style.height=`${Math.max(0,Math.min(100,((val-10)/140)*100))}%`; $('gauge-brightness-val').textContent=`${val}%`; }
    else { const f=$('gauge-volume-fill'); f.style.height=`${Math.max(0,Math.min(100,(val/200)*100))}%`; f.classList.toggle('boost',val>100); $('gauge-volume-val').textContent=`${val}%`; const vi=val===0?I.volMute:I.volHigh; $('gauge-vol-icon').innerHTML=vi; $('hud-vol-ico').innerHTML=vi; $('pip-mute-btn').innerHTML=`<span class="vx-ico">${vi}</span>`; $('hud-vol-text').textContent=`${val}%`; if ($('m-vol-slider')) { $('m-vol-slider').value=String(val); $('m-vol-lbl').textContent=`${val}%`; } if ($('eq-vol-slider')) { $('eq-vol-slider').value=String(val); $('eq-vol-lbl').textContent=`${val}%`; } }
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
      const presetBtns = Object.entries(SUB_PRESETS).map(([k, p]) => `<button class="sub-preset-btn ${s.preset===k?'active':''}" data-sub-preset="${k}">${esc(p.label)}</button>`).join('');
      body.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><span class="mono" style="font-size:10.5px;color:var(--accent-1)">MULTI-SUBTITLES</span><button class="vx-btn primary sm" id="btn-load-sub">+ Open</button></div>
        <div style="display:flex;flex-direction:column;gap:5px">${list}</div>
        <div><div style="font-size:10.5px;font-weight:700;color:var(--text-dim);letter-spacing:0.08em">STYLE PRESETS</div><div class="sub-preset-grid">${presetBtns}</div></div>
        <div style="display:flex;gap:12px;flex-wrap:wrap"><label style="font-size:12px"><input type="checkbox" id="sub-en" ${s.enabled?'checked':''}/> Show</label><label style="font-size:12px"><input type="checkbox" id="sub-it" ${s.italic?'checked':''}/> Italic</label><label style="font-size:12px"><input type="checkbox" id="sub-sh" ${s.shadow?'checked':''}/> Shadow</label></div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px"><span>Sync Offset</span><span id="sub-off-v" class="mono">${Number(s.offsetSec||0).toFixed(1)}s</span></div><input class="vx-slider" type="range" id="sub-off" min="-10" max="10" step="0.1" value="${s.offsetSec||0}" style="width:100%"/></div>
        <div><div style="display:flex;justify-content:space-between;font-size:11.5px"><span>Text Size (or 2-finger pinch)</span><span id="sub-sz-v" class="mono">${s.size}px</span></div><input class="vx-slider" type="range" id="sub-size" min="14" max="56" value="${s.size}" style="width:100%"/></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div><div style="display:flex;justify-content:space-between;font-size:11px"><span>Vertical Y</span><span id="sub-pos-v" class="mono">${s.bottomPct}%</span></div><input class="vx-slider" type="range" id="sub-pos" min="3" max="82" value="${s.bottomPct}" style="width:100%"/></div>
          <div><div style="display:flex;justify-content:space-between;font-size:11px"><span>Horizontal X</span><span id="sub-posx-v" class="mono">${s.posX ?? 50}%</span></div><input class="vx-slider" type="range" id="sub-posx" min="10" max="90" value="${s.posX ?? 50}" style="width:100%"/></div>
        </div>
        <details class="sub-advanced-panel" id="sub-adv-details" ${s.advancedOpen !== false ? 'open' : ''} style="padding:10px 11px;border-radius:11px;background:var(--surface-well);border:1px solid var(--border-subtle)">
          <summary style="font-size:12px;font-weight:800;color:var(--accent-1);cursor:pointer">Advanced Subtitle Styling</summary>
          <div class="setting-row" style="padding:8px 0"><span style="font-size:11.5px;font-weight:700">Font Family</span>
            <select class="recessed-select" id="sub-font" style="font-size:11px;padding:5px 8px">
              <option value="'Segoe UI Variable','Inter',sans-serif" ${String(s.fontFamily).includes('Segoe UI')?'selected':''}>Segoe / Clean Sans</option>
              <option value="'Inter',sans-serif" ${String(s.fontFamily).includes('Inter') && !String(s.fontFamily).includes('Segoe UI')?'selected':''}>Inter</option>
              <option value="'Space Grotesk',sans-serif" ${String(s.fontFamily).includes('Space')?'selected':''}>Space Grotesk</option>
              <option value="Georgia,serif" ${String(s.fontFamily).includes('Georgia')?'selected':''}>Cinema Serif</option>
              <option value="'JetBrains Mono',monospace" ${String(s.fontFamily).includes('JetBrains')?'selected':''}>Monospace</option>
            </select>
          </div>
          <div class="setting-row" style="padding:8px 0"><span style="font-size:11.5px;font-weight:700">Align / Weight</span>
            <div style="display:flex;gap:5px">
              <select class="recessed-select" id="sub-align" style="font-size:11px;padding:5px 7px"><option value="left" ${s.align==='left'?'selected':''}>Left</option><option value="center" ${s.align==='center'?'selected':''}>Center</option><option value="right" ${s.align==='right'?'selected':''}>Right</option></select>
              <select class="recessed-select" id="sub-weight" style="font-size:11px;padding:5px 7px"><option value="500" ${s.weight==500?'selected':''}>Medium</option><option value="700" ${s.weight==700?'selected':''}>Bold</option><option value="800" ${s.weight==800?'selected':''}>Heavy</option></select>
            </div>
          </div>
          <div class="setting-row" style="padding:8px 0"><span style="font-size:11.5px;font-weight:700">Text / Dual / Outline / BG</span>
            <div style="display:flex;gap:6px;align-items:center">
              <input type="color" id="sub-color" value="${s.color}" title="Primary Text Color"/>
              <input type="color" id="sub-sec-color" value="${s.secondaryColor||'#ffe066'}" title="Secondary Dual-Sub Color"/>
              <input type="color" id="sub-outline-color" value="${s.outlineColor}" title="Text Outline Color"/>
              <input type="color" id="sub-bg-color" value="${s.bgColor}" title="Backdrop Color"/>
            </div>
          </div>
          <div style="margin-top:4px"><div style="display:flex;justify-content:space-between;font-size:11px"><span>Backdrop Opacity</span><span class="mono" id="sub-bgop-v">${Math.round((s.bgOpacity??0.58)*100)}%</span></div>
            <input class="vx-slider" type="range" id="sub-bgop" min="0" max="1" step="0.05" value="${s.bgOpacity??0.58}" style="width:100%"/>
          </div>
          <div style="margin-top:6px"><div style="display:flex;justify-content:space-between;font-size:11px"><span>Outline / Line Spacing</span><span class="mono" id="sub-adv-v">${s.outlineWidth}px • ${s.lineHeight}</span></div>
            <div style="display:flex;gap:6px"><input class="vx-slider" type="range" id="sub-outline" min="0" max="5" step="1" value="${s.outlineWidth}" style="flex:1"/><input class="vx-slider" type="range" id="sub-lineheight" min="1.1" max="1.8" step="0.05" value="${s.lineHeight}" style="flex:1"/></div>
          </div>
          <div style="margin-top:6px"><div style="display:flex;justify-content:space-between;font-size:11px"><span>Speed Factor (Drift Fix)</span><span class="mono" id="sub-spd-v">${Number(s.speedFactor||1).toFixed(2)}x</span></div>
            <input class="vx-slider" type="range" id="sub-speed" min="0.90" max="1.10" step="0.01" value="${s.speedFactor||1}" style="width:100%"/>
          </div>
          <div style="display:flex;gap:6px;margin-top:10px">
            <button class="vx-btn sm" id="sub-reset-pos" style="flex:1">Reset Position</button>
            <button class="vx-btn sm" id="sub-reset-all" style="flex:1">Reset Style</button>
          </div>
          <div style="font-size:10.5px;color:var(--text-dim);margin-top:6px">Touch / Mouse on captions: drag 1 finger anywhere (X+Y) • pinch 2 fingers (or wheel) to resize live.</div>
        </details>`;
      body.querySelectorAll('[data-sub-chk]').forEach(c=>c.onchange=async()=>{const id=c.dataset.subChk;if(c.checked){if(!pState.activeSubIds.includes(id))pState.activeSubIds.push(id);const tr=pState.subTracks.find(t=>t.id===id);if(tr)await loadTrackCues(tr);}else pState.activeSubIds=pState.activeSubIds.filter(x=>x!==id);lastSubHtml='';savePerVideoSubState();renderDrawerBody();});
      body.querySelectorAll('[data-sub-preset]').forEach(btn=>btn.onclick=()=>{const p=SUB_PRESETS[btn.dataset.subPreset];if(!p)return;Object.assign(s,p,{preset:btn.dataset.subPreset});applySubtitleStyle();persistState();renderDrawerBody();});
      $('btn-load-sub').onclick=async()=>{if(isDesktop){const p=await desktop.pickSubtitleFile();if(p){const ct=await desktop.readTextFile(p);if(ct)handleAddOrReplaceSubtitle({id:'man-'+Date.now(),name:p.split(/[\\/]/).pop(),path:p,content:ct,embedded:false});}}else $('web-sub-picker').click();};
      $('sub-adv-details')?.addEventListener('toggle', e=>{ s.advancedOpen = e.target.open; persistState(); });
      $('sub-en').onchange=e=>{s.enabled=e.target.checked;applySubtitleStyle();persistState();};
      $('sub-it').onchange=e=>{s.italic=e.target.checked;applySubtitleStyle();persistState();};
      $('sub-sh').onchange=e=>{s.shadow=e.target.checked;applySubtitleStyle();persistState();};
      $('sub-off').oninput=e=>{s.offsetSec=Number(e.target.value);$('sub-off-v').textContent=`${s.offsetSec.toFixed(1)}s`;persistState();};
      $('sub-size').oninput=e=>{s.size=Number(e.target.value);$('sub-sz-v').textContent=`${s.size}px`;applySubtitleStyle();persistState();};
      $('sub-pos').oninput=e=>{s.bottomPct=Number(e.target.value);if($('sub-pos-v'))$('sub-pos-v').textContent=`${s.bottomPct}%`;applySubtitleStyle();persistState();};
      $('sub-posx').oninput=e=>{s.posX=Number(e.target.value);if($('sub-posx-v'))$('sub-posx-v').textContent=`${s.posX}%`;applySubtitleStyle();persistState();};
      $('sub-font')?.addEventListener('change',e=>{s.fontFamily=e.target.value;applySubtitleStyle();persistState();});
      $('sub-align')?.addEventListener('change',e=>{s.align=e.target.value;applySubtitleStyle();persistState();});
      $('sub-weight')?.addEventListener('change',e=>{s.weight=Number(e.target.value);applySubtitleStyle();persistState();});
      $('sub-color')?.addEventListener('input',e=>{s.color=e.target.value;applySubtitleStyle();persistState();});
      $('sub-sec-color')?.addEventListener('input',e=>{s.secondaryColor=e.target.value;applySubtitleStyle();persistState();});
      $('sub-outline-color')?.addEventListener('input',e=>{s.outlineColor=e.target.value;applySubtitleStyle();persistState();});
      $('sub-bg-color')?.addEventListener('input',e=>{s.bgColor=e.target.value;applySubtitleStyle();persistState();});
      $('sub-bgop')?.addEventListener('input',e=>{s.bgOpacity=Number(e.target.value);if($('sub-bgop-v'))$('sub-bgop-v').textContent=`${Math.round(s.bgOpacity*100)}%`;applySubtitleStyle();persistState();});
      $('sub-speed')?.addEventListener('input',e=>{s.speedFactor=Number(e.target.value);if($('sub-spd-v'))$('sub-spd-v').textContent=`${s.speedFactor.toFixed(2)}x`;persistState();});
      const updateAdvancedSubLabel=()=>{if($('sub-adv-v'))$('sub-adv-v').textContent=`${s.outlineWidth}px • ${s.lineHeight}`;};
      $('sub-outline')?.addEventListener('input',e=>{s.outlineWidth=Number(e.target.value);updateAdvancedSubLabel();applySubtitleStyle();persistState();});
      $('sub-lineheight')?.addEventListener('input',e=>{s.lineHeight=Number(e.target.value);updateAdvancedSubLabel();applySubtitleStyle();persistState();});
      $('sub-reset-pos')?.addEventListener('click',()=>{s.bottomPct=12;s.posX=50;applySubtitleStyle();persistState();renderDrawerBody();toast('Subtitle position reset');});
      $('sub-reset-all')?.addEventListener('click',()=>{Object.assign(appState.subStyle, structuredClone(DEFAULT_STATE.subStyle));applySubtitleStyle();persistState();renderDrawerBody();toast('Subtitle style reset');});
    } else if (drawerTab==='marks') {
      const marks = currentItem ? (appState.bookmarks[currentItem.id] || []) : [];
      const markRows = marks.map(mk => `<div class="mark-row">
        <button class="mark-jump" data-jump-mark="${mk.time}">
          <span class="mono" style="color:var(--accent-1);font-weight:800">${fmtTime(mk.time)}</span>
          <span style="margin-left:6px">${esc(mk.note || 'Scene Mark')}</span>
        </button>
        <button class="vx-btn sm sq danger" data-del-mark="${esc(mk.id)}" style="width:26px;height:26px" title="Remove">${ico('close','sm')}</button>
      </div>`).join('') || '<div style="font-size:12px;color:var(--text-dim)">No bookmarks yet. Tap + Add or press <strong>Shift+B</strong> during playback.</div>';
      const sleepOpts = [[0,'Off'],[15,'15m'],[30,'30m'],[60,'60m'],[-1,'End of Ep']];
      body.innerHTML=`<div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <span class="mono" style="font-size:10.5px;color:var(--accent-1)">${ico('bookmark','sm')} SCENE BOOKMARKS</span>
            <div style="display:flex;gap:5px">
              ${marks.length ? `<button class="vx-btn sm" id="mk-export">Export</button>` : ''}
              <button class="vx-btn primary sm" id="mk-add">+ Add @ ${fmtTime(videoEl.currentTime||0)}</button>
            </div>
          </div>
          <input class="recessed-input" id="mk-note-input" placeholder="Optional label (e.g. Great scene, Quote)..." style="width:100%;margin-bottom:8px;font-size:12px"/>
          <div style="display:flex;flex-direction:column;gap:6px">${markRows}</div>
        </div>
        <div style="border-top:1px solid var(--border-subtle);padding-top:12px">
          <div class="mono" style="font-size:10.5px;color:var(--accent-1);margin-bottom:8px">${ico('moon','sm')} SLEEP TIMER</div>
          <div class="chip-row">${sleepOpts.map(([mins, lbl]) => {
            const active = (mins === -1 && pState.sleepEndOfVideo) || (mins === 0 && !pState.sleepEndOfVideo && !pState.sleepEndMs) || (mins > 0 && pState.sleepMins === mins);
            return `<button class="vx-btn sm ${active?'active':''}" data-sleep-mins="${mins}">${lbl}</button>`;
          }).join('')}</div>
          <div id="sleep-drawer-status" style="font-size:11.5px;color:var(--text-dim);margin-top:6px">${getSleepLabel()}</div>
        </div>`;
      $('mk-add')?.addEventListener('click', () => addSceneBookmark($('mk-note-input')?.value?.trim()));
      $('mk-export')?.addEventListener('click', () => {
        if (!currentItem) return;
        const txt = `${currentItem.title} — Bookmarks\n\n` + marks.map(m => `[${fmtTime(m.time)}] ${m.note || 'Scene Mark'}`).join('\n');
        const blob = new Blob([txt], { type:'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = `${currentItem.title.replace(/[^a-z0-9_-]+/gi,'_')}-bookmarks.txt`; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast('Exported bookmarks (.txt)');
      });
      body.querySelectorAll('[data-jump-mark]').forEach(b => b.onclick = () => { if (isFinite(videoEl.duration)) { videoEl.currentTime = Number(b.dataset.jumpMark); toast(`Jumped to ${fmtTime(Number(b.dataset.jumpMark))}`); } });
      body.querySelectorAll('[data-del-mark]').forEach(b => b.onclick = () => { if (!currentItem) return; appState.bookmarks[currentItem.id] = (appState.bookmarks[currentItem.id]||[]).filter(m => m.id !== b.dataset.delMark); persistState(); renderDrawerBody(); });
      body.querySelectorAll('[data-sleep-mins]').forEach(b => b.onclick = () => { setSleepTimer(Number(b.dataset.sleepMins)); renderDrawerBody(); });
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
  function addSceneBookmark(note = '') {
    if (!currentItem || !isFinite(videoEl.duration)) return toast('Open a video first');
    const id = 'mk-' + Date.now();
    const list = appState.bookmarks[currentItem.id] || [];
    list.push({ id, time: videoEl.currentTime || 0, note: note || `Mark ${list.length + 1}`, createdAt: Date.now() });
    list.sort((a, b) => a.time - b.time);
    appState.bookmarks[currentItem.id] = list;
    persistState();
    toast(`Bookmarked @ ${fmtTime(videoEl.currentTime || 0)}`);
    if (drawerOpen && drawerTab === 'marks') renderDrawerBody();
  }
  function getSleepLabel() {
    if (pState.sleepEndOfVideo) return 'Sleep: pauses at end of this episode';
    if (pState.sleepEndMs > Date.now()) {
      const s = Math.max(0, Math.ceil((pState.sleepEndMs - Date.now()) / 1000));
      return `Sleep in ${fmtTime(s)}`;
    }
    return 'Sleep timer is off';
  }
  function setSleepTimer(mins) {
    clearInterval(pState.sleepInterval); pState.sleepInterval = null;
    pState.sleepEndMs = 0; pState.sleepEndOfVideo = false; pState.sleepMins = 0;
    const pill = $('sleep-pill');
    if (mins === -1) {
      pState.sleepEndOfVideo = true;
      pill.textContent = '🌙 Sleep: End'; pill.classList.add('active');
      toast('Sleep timer set: end of video');
    } else if (mins > 0) {
      pState.sleepMins = mins;
      pState.sleepEndMs = Date.now() + mins * 60 * 1000;
      const tick = () => {
        const left = pState.sleepEndMs - Date.now();
        if (left <= 0) {
          clearInterval(pState.sleepInterval); pState.sleepInterval = null;
          pState.sleepEndMs = 0; pState.sleepMins = 0;
          pill.classList.remove('active');
          videoEl.pause();
          toast('Sleep timer paused playback 🌙', 3500);
          return;
        }
        pill.textContent = `🌙 ${fmtTime(Math.ceil(left / 1000))}`;
        pill.classList.add('active');
        if ($('sleep-drawer-status')) $('sleep-drawer-status').textContent = getSleepLabel();
      };
      tick();
      pState.sleepInterval = setInterval(tick, 1000);
      toast(`Sleep timer: ${mins} minutes`);
    } else {
      pill.classList.remove('active');
      toast('Sleep timer cleared');
    }
  }

  AetherisGestures.attach({
    surface: $('gesture-surface'), getVideo: () => videoEl, isLocked: () => pState.locked, isMiniPiP: () => miniPiPActive,
    getSettings: () => appState.gestures, getState: () => pState,
    isSubtitleGestureActive: () => isSubtitleGestureActive,
    onForwardSubtitlePointer: (type, e) => { if (forwardSubtitlePointer) forwardSubtitlePointer(type, e); },
    onTogglePlay: () => toggleVideoPlay(), onDoubleTapCenter: () => toggleFullscreen(),
    onTwoFingerUp: () => detachedOverlay.detach(appState.detachedShape || 'curved', { item: currentItem, queue: currentQueue }),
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

  // Subtitle Direct Manipulation: zero-lag 1-finger X+Y drag anywhere + generous 2-finger pinch resize!
  {
    const subPointers = new Map();
    const pill = $('sub-gesture-pill');
    let pillTimer = null;
    let mode = 'idle';
    let startX = 0, startY = 0, startBottom = 12, startPosX = 50, dragDx = 0, dragDy = 0;
    let startPinchDistance = 0, startFontSize = 24, pinchFactor = 1;

    const showSubPill = (txt) => {
      if (!pill) return;
      pill.textContent = txt; pill.classList.add('show');
      clearTimeout(pillTimer); pillTimer = setTimeout(() => pill.classList.remove('show'), 750);
    };
    const syncSubDrawerSliders = () => {
      if ($('sub-size')) $('sub-size').value = String(appState.subStyle.size);
      if ($('sub-sz-v')) $('sub-sz-v').textContent = `${appState.subStyle.size}px`;
      if ($('sub-pos')) $('sub-pos').value = String(appState.subStyle.bottomPct);
      if ($('sub-pos-v')) $('sub-pos-v').textContent = `${appState.subStyle.bottomPct}%`;
      if ($('sub-posx')) $('sub-posx').value = String(appState.subStyle.posX ?? 50);
      if ($('sub-posx-v')) $('sub-posx-v').textContent = `${appState.subStyle.posX ?? 50}%`;
    };
    const enterPinch = () => {
      mode = 'pinch';
      const pts = [...subPointers.values()];
      startPinchDistance = Math.max(12, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
      startFontSize = appState.subStyle.size;
      pinchFactor = 1;
      dragDx = 0; dragDy = 0;
    };
    const commitCurrentGesture = () => {
      if (mode === 'pinch') {
        appState.subStyle.size = Math.max(14, Math.min(56, Math.round(startFontSize * pinchFactor)));
        pinchFactor = 1;
      } else if (mode === 'drag') {
        const vp = $('video-viewport');
        const w = Math.max(260, vp.clientWidth), h = Math.max(220, vp.clientHeight);
        appState.subStyle.bottomPct = Math.max(3, Math.min(82, Math.round(startBottom - (dragDy / h) * 100)));
        appState.subStyle.posX = Math.max(10, Math.min(90, Math.round(startPosX + (dragDx / w) * 100)));
        dragDx = 0; dragDy = 0;
      }
      subtitleBox.style.transform = 'translate3d(0,0,0)';
      applySubtitleStyle();
      syncSubDrawerSliders();
      persistState();
    };

    const handleSubDown = (e) => {
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      subPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      isSubtitleGestureActive = true;
      try { subtitleBox.setPointerCapture(e.pointerId); } catch {}
      if (subPointers.size >= 2) {
        enterPinch();
        showSubPill(`Pinch • ${appState.subStyle.size}px`);
        return;
      }
      mode = 'drag';
      startX = e.clientX; startY = e.clientY;
      startBottom = Number(appState.subStyle.bottomPct ?? 12);
      startPosX = Number(appState.subStyle.posX ?? 50);
      dragDx = 0; dragDy = 0;
    };

    const handleSubMove = (e) => {
      if (!subPointers.has(e.pointerId)) return;
      e.stopPropagation();
      if (e.cancelable) e.preventDefault();
      subPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (mode === 'pinch' && subPointers.size >= 2) {
        const pts = [...subPointers.values()];
        const nowDist = Math.max(12, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));
        pinchFactor = Math.max(0.45, Math.min(2.4, nowDist / startPinchDistance));
        const livePx = Math.max(14, Math.min(56, Math.round(startFontSize * pinchFactor)));
        // Instant synchronous GPU compositor write — zero frame lag!
        subtitleBox.style.transform = `translate3d(0,0,0) scale(${pinchFactor.toFixed(3)})`;
        showSubPill(`Size ${livePx}px`);
      } else if (mode === 'drag' && subPointers.size === 1) {
        dragDx = e.clientX - startX;
        dragDy = e.clientY - startY;
        const vp = $('video-viewport');
        const nextY = Math.max(3, Math.min(82, Math.round(startBottom - (dragDy / Math.max(220, vp.clientHeight)) * 100)));
        const nextX = Math.max(10, Math.min(90, Math.round(startPosX + (dragDx / Math.max(260, vp.clientWidth)) * 100)));
        subtitleBox.style.transform = `translate3d(${dragDx.toFixed(1)}px,${dragDy.toFixed(1)}px,0)`;
        showSubPill(`X ${nextX}% • Y ${nextY}%`);
      }
    };

    const handleSubEnd = (e) => {
      if (!subPointers.has(e.pointerId)) return;
      e.stopPropagation();
      subPointers.delete(e.pointerId);
      try { subtitleBox.releasePointerCapture(e.pointerId); } catch {}
      if (mode === 'pinch') {
        commitCurrentGesture();
        mode = 'idle';
        for (const id of subPointers.keys()) { try { subtitleBox.releasePointerCapture(id); } catch {} }
        subPointers.clear();
        isSubtitleGestureActive = false;
      } else if (mode === 'drag') {
        commitCurrentGesture();
        mode = 'idle';
        isSubtitleGestureActive = subPointers.size > 0;
      } else if (subPointers.size === 0) {
        isSubtitleGestureActive = false;
      }
    };

    // Coordinate with gestures.js when 2nd touch lands outside the narrow caption text strip!
    forwardSubtitlePointer = (type, e) => {
      if (type === 'down') handleSubDown(e);
      else if (type === 'move') handleSubMove(e);
      else handleSubEnd(e);
    };

    subtitleBox.addEventListener('pointerdown', handleSubDown);
    window.addEventListener('pointermove', handleSubMove, { passive: false });
    window.addEventListener('pointerup', handleSubEnd);
    window.addEventListener('pointercancel', handleSubEnd);
    subtitleBox.addEventListener('wheel', (e) => {
      e.stopPropagation();
      e.preventDefault();
      appState.subStyle.size = Math.max(14, Math.min(56, appState.subStyle.size + (e.deltaY < 0 ? 2 : -2)));
      applySubtitleStyle();
      syncSubDrawerSliders();
      showSubPill(`Size ${appState.subStyle.size}px`);
      persistState();
    }, { passive: false });
  }

  // Interactive titlebar: OS window title tracks Now Playing; player HUD remains clean.
  // Timeline Scrubber
  { const sb=$('seekbar'),tip=$('seek-hover-tip');let d=false;const c=x=>{const r=sb.getBoundingClientRect();return Math.max(0,Math.min(1,(x-r.left)/Math.max(1,r.width)));}; sb.addEventListener('pointerdown',e=>{d=true;sb.setPointerCapture(e.pointerId);if(isFinite(videoEl.duration))videoEl.currentTime=c(e.clientX)*videoEl.duration;}); sb.addEventListener('pointermove',e=>{const f=c(e.clientX);tip.style.left=`${f*100}%`;if(isFinite(videoEl.duration))tip.textContent=fmtTime(f*videoEl.duration);if(d&&isFinite(videoEl.duration))videoEl.currentTime=f*videoEl.duration;}); sb.addEventListener('pointerup',()=>{d=false;}); }

  let lastSubHtml = '';
  videoEl.addEventListener('timeupdate', () => {
    const cur = videoEl.currentTime || 0, dur = isFinite(videoEl.duration) ? videoEl.duration : 0;
    const hudVisible = !playerStage.classList.contains('hud-hidden');
    if (hudVisible) syncTimelineHud(cur, dur);
    if (miniPiPActive && dur > 0) $('pip-progress-fill').style.width = `${((cur / dur) * 100).toFixed(1)}%`;
    if (bgVideoAudioActive) $('bg-audio-time').textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
    if (dur > 0) {
      const whole = Math.floor(cur);
      // Save resume point every 3 seconds so reopening NEVER jumps back to Ep 1 / 00:00!
      if (currentItem && whole > 0 && whole !== lastSavedSec && whole % 3 === 0) {
        lastSavedSec = whole;
        appState.resumeMap[currentItem.id] = { time: cur, duration: dur };
        recordLastPlayed(currentItem, cur);
        persistState();
      }
    }
    if (pState.abA !== null && pState.abB !== null && cur >= pState.abB) videoEl.currentTime = pState.abA;
    if (appState.subStyle.enabled && pState.activeSubIds.length) {
      const adj = cur * (appState.subStyle.speedFactor || 1.0), parts = [];
      pState.activeSubIds.forEach((id, idx) => { const cues = pState.parsedSubMap.get(id); if (!cues) return; const l = AetherisSubtitles.findActive(cues, adj, appState.subStyle.offsetSec).map(x => x.html).join('<br>'); if (l) parts.push(idx === 0 ? `<div>${l}</div>` : `<div class="sub-line-secondary" style="color:${esc(appState.subStyle.secondaryColor||'#ffe066')}">${l}</div>`); });
      const html = parts.join(''); if (html !== lastSubHtml) { lastSubHtml = html; subtitleBox.innerHTML = html; }
    } else if (lastSubHtml) { lastSubHtml = ''; subtitleBox.innerHTML = ''; }
  });
  videoEl.addEventListener('seeked', () => {
    if (currentItem && isFinite(videoEl.duration)) {
      appState.resumeMap[currentItem.id] = { time: videoEl.currentTime, duration: videoEl.duration };
      recordLastPlayed(currentItem, videoEl.currentTime);
      persistState();
    }
  });
  videoEl.addEventListener('play', () => { updateVideoPlayButtons(); scheduleHudAutoHide(); });
  videoEl.addEventListener('pause', () => {
    updateVideoPlayButtons();
    if (currentItem && isFinite(videoEl.duration) && videoEl.currentTime > 1) {
      appState.resumeMap[currentItem.id] = { time: videoEl.currentTime, duration: videoEl.duration };
      recordLastPlayed(currentItem, videoEl.currentTime);
      flushPersistState();
    }
  });
  videoEl.addEventListener('ended', () => { if (pState.sleepEndOfVideo) { pState.sleepEndOfVideo = false; $('sleep-pill').classList.remove('active'); toast('Sleep timer ended playback 🌙'); return; } if (currentQueue.length > 1 && currentQueueIndex < currentQueue.length - 1) playNextVideo(); });

  // ---- BUTTON WIRING + FLICKER-FREE SIDEBAR HOVER ENGINE ----
  const sidebarEl = $('sidebar');
  $('btn-toggle-sidebar').onclick = () => {
    appState.sidebarCollapsed = !appState.sidebarCollapsed;
    if (appState.sidebarCollapsed) {
      // Immediately collapse right under the cursor & wait for leave before hovering expands again!
      suppressSidebarHoverUntilLeave = true;
      sidebarEl.classList.remove('hover-expanded');
    } else {
      suppressSidebarHoverUntilLeave = false;
    }
    applySidebarCollapsed();
    persistState();
  };
  sidebarEl.addEventListener('pointerenter', () => {
    if (!appState.sidebarCollapsed || !appState.sidebarAutoExpandOnHover || suppressSidebarHoverUntilLeave) return;
    clearTimeout(sidebarHoverLeaveTimer);
    clearTimeout(sidebarHoverEnterTimer);
    sidebarHoverEnterTimer = setTimeout(() => {
      if (appState.sidebarCollapsed && appState.sidebarAutoExpandOnHover && !suppressSidebarHoverUntilLeave) {
        sidebarEl.classList.add('hover-expanded');
      }
    }, 65);
  });
  sidebarEl.addEventListener('pointerleave', () => {
    suppressSidebarHoverUntilLeave = false;
    clearTimeout(sidebarHoverEnterTimer);
    clearTimeout(sidebarHoverLeaveTimer);
    sidebarHoverLeaveTimer = setTimeout(() => {
      sidebarEl.classList.remove('hover-expanded');
    }, 150);
  });
  $('btn-cmd-palette')?.addEventListener('click', openCommandPalette);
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
  $('btn-detach-overlay').onclick = () => detachedOverlay.detach(appState.detachedShape || 'curved', { item: currentItem, queue: currentQueue });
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

  // ---- COMMAND PALETTE (CTRL+K — MANDATORY SMART UPGRADE!) ----
  let cmdIndex = 0, cmdFiltered = [];
  function buildCommandItems() {
    const items = [];
    const pub = getVisibleMedia(false);
    // Quick navigation & smart actions
    items.push(
      { group:'Action', label:'Open Media File(s)', sub:'Ctrl+O', icon:'openFile', run: triggerFilePicker },
      { group:'Action', label:'Toggle Collapse / Expand Sidebar', sub: appState.sidebarCollapsed ? 'Expand' : 'Collapse', icon:'panel', run: () => $('btn-toggle-sidebar').click() },
      { group:'Action', label:`Sidebar Auto-Expand on Hover: ${appState.sidebarAutoExpandOnHover ? 'ON' : 'OFF'}`, sub:'Toggle', icon:'sliders', run: () => { appState.sidebarAutoExpandOnHover = !appState.sidebarAutoExpandOnHover; applySidebarCollapsed(); persistState(); toast(`Hover auto-expand: ${appState.sidebarAutoExpandOnHover ? 'ON' : 'OFF'}`); } },
      { group:'Action', label:'Cycle Theme', sub:appState.theme, icon:'grid', run: cycleTheme },
      { group:'View', label:'Folders Library', sub:'View', icon:'folder', run: () => navigateTo('folders') },
      { group:'View', label:'All Videos', sub:'View', icon:'video', run: () => navigateTo('videos') },
      { group:'View', label:'Music & Sonic Core', sub:'View', icon:'music', run: () => navigateTo('audio') },
      { group:'View', label:'Favorites & Recorded Clips', sub:'View', icon:'star', run: () => navigateTo('playlists') },
      { group:'View', label:'Privacy Vault', sub:'View', icon:'shield', run: () => navigateTo('vault') },
      { group:'View', label:'Settings Studio', sub:'Ctrl+,', icon:'settings', run: () => navigateTo('settings') },
      { group:'View', label:'About Owner & GitHub Repos', sub:`v${appVersionLabel}`, icon:'user', run: () => navigateTo('about') }
    );
    if (playerOpen) {
      items.push(
        { group:'Player', label:`Add Scene Bookmark @ ${fmtTime(videoEl.currentTime||0)}`, sub:'Shift+B', icon:'bookmark', run: () => addSceneBookmark() },
        { group:'Player', label:'Open Advanced Subtitle Studio', sub:'Subs', icon:'subs', run: () => openDrawer('subs') },
        { group:'Player', label:'Sleep Timer: 15 Minutes', sub:'Timer', icon:'moon', run: () => setSleepTimer(15) },
        { group:'Player', label:'Sleep Timer: End of Episode', sub:'Timer', icon:'moon', run: () => setSleepTimer(-1) }
      );
    }
    // Library media
    for (const m of pub) {
      items.push({ group: m.kind === 'audio' ? 'Music' : 'Video', label: m.title, sub: m.folderName || m.ext, icon: m.kind === 'audio' ? 'music' : 'video', run: () => { if (playerOpen && currentItem?.id !== m.id) closeVideoPlayer(false); launchMediaItem(m, pub.filter(x => x.folder === m.folder && x.kind === m.kind).sort((a,b)=>naturalCompare(a.name,b.name))); } });
    }
    // Themes
    for (const t of TH.LIST) {
      items.push({ group:'Theme', label:`Theme: ${t.name}`, sub:t.desc || '', icon:'shapes', run: () => applyTheme(t.id, true) });
    }
    // GitHub Repos
    const repos = Array.isArray(githubRepoCache) && githubRepoCache.length ? githubRepoCache : DEFAULT_GITHUB_REPOS;
    for (const r of repos) {
      const url = r.html_url || `https://github.com/Almuarif17/${r.name}`;
      items.push({ group:'GitHub', label:r.name, sub:r.language || 'Repository', icon:'external', run: () => { if (isDesktop && desktop.openExternalUrl) desktop.openExternalUrl(url); else window.open(url, '_blank', 'noopener,noreferrer'); } });
    }
    return items;
  }
  function renderCommandResults() {
    const q = ($('cmd-palette-input')?.value || '').trim().toLowerCase();
    const all = buildCommandItems();
    cmdFiltered = all.filter(it => !q || it.label.toLowerCase().includes(q) || it.group.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q)).slice(0, 40);
    if (cmdIndex >= cmdFiltered.length) cmdIndex = 0;
    const host = $('cmd-palette-results');
    host.innerHTML = cmdFiltered.map((it, i) => `<button class="cmd-item ${i===cmdIndex?'selected':''}" data-cmd-idx="${i}">
      ${ico(it.icon, 'sm')}
      <span style="font-size:13px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.label)}</span>
      <span class="cmd-item-sub mono">${esc(it.group)} • ${esc(it.sub)}</span>
    </button>`).join('') || '<div class="cmd-empty">No matching command, media, theme, or repository.</div>';
    host.querySelectorAll('[data-cmd-idx]').forEach(btn => btn.onclick = () => {
      const item = cmdFiltered[Number(btn.dataset.cmdIdx)];
      closeCommandPalette();
      if (item) item.run();
    });
  }
  function openCommandPalette() {
    $('cmd-palette-backdrop').classList.add('open');
    const inp = $('cmd-palette-input'); inp.value = ''; cmdIndex = 0;
    renderCommandResults();
    setTimeout(() => inp.focus(), 10);
  }
  function closeCommandPalette() { $('cmd-palette-backdrop').classList.remove('open'); }
  $('cmd-palette-backdrop').addEventListener('click', e => { if (e.target === $('cmd-palette-backdrop')) closeCommandPalette(); });
  $('cmd-palette-input').addEventListener('input', () => { cmdIndex = 0; renderCommandResults(); });
  $('cmd-palette-input').addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeCommandPalette(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); cmdIndex = Math.min(cmdFiltered.length - 1, cmdIndex + 1); renderCommandResults(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cmdIndex = Math.max(0, cmdIndex - 1); renderCommandResults(); }
    else if (e.key === 'Enter' && cmdFiltered[cmdIndex]) { e.preventDefault(); const it = cmdFiltered[cmdIndex]; closeCommandPalette(); it.run(); }
  });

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
    if (combo === (kb.cmdPalette || 'Ctrl+KeyK')) { e.preventDefault(); $('cmd-palette-backdrop').classList.contains('open') ? closeCommandPalette() : openCommandPalette(); return; }
    if ($('cmd-palette-backdrop').classList.contains('open')) return;
    if (combo === kb.openFile) { e.preventDefault(); triggerFilePicker(); return; }
    if (combo === kb.openFolder) { e.preventDefault(); triggerFolderPicker(); return; }
    if (combo === kb.closeApp) { e.preventDefault(); if (playerOpen) closeVideoPlayer(false); else if (musicStageOpen) closeMusicStage(); else if (isDesktop) desktop.close(); return; }
    if (combo === kb.focusSearch && !playerOpen && !musicStageOpen) { e.preventDefault(); $('lib-search')?.focus(); return; }
    if (combo === kb.openSettings) { e.preventDefault(); if (playerOpen) closeVideoPlayer(false); if (musicStageOpen) closeMusicStage(); navigateTo('settings'); return; }
    if (combo === kb.openStream) { e.preventDefault(); if (playerOpen) closeVideoPlayer(false); if (musicStageOpen) closeMusicStage(); navigateTo('stream'); return; }

    if (['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return;
    if (combo === (kb.addBookmark || 'Shift+KeyB') && playerOpen) { e.preventDefault(); addSceneBookmark(); return; }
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
