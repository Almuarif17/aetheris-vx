// Aetheris VX v2.3 — Global Tooltips, Detached Resizable Overlay, Session Recorder & Extensive File Info
window.AetherisPro = (() => {
  // 1. GLOBAL AUTO-HIDING TOOLTIP ENGINE (Shows label on hover anywhere -> auto-fades after 2.2s!)
  function initTooltips() {
    const tip = document.getElementById('vx-tooltip');
    if (!tip) return;
    let hideTimer = null;
    let activeEl = null;

    function showFor(el) {
      if (el.closest('#sidebar:not(.collapsed)') || el.closest('#sidebar.hover-expanded')) return;
      const text = el.getAttribute('data-tip') || el.getAttribute('title');
      if (!text) return;
      if (el.hasAttribute('title')) {
        el.setAttribute('data-tip', text);
        el.removeAttribute('title'); // prevent sluggish OS default tooltip overlap
      }
      activeEl = el;
      tip.textContent = text;
      const r = el.getBoundingClientRect();
      tip.classList.add('visible');
      const tw = tip.offsetWidth || 120;
      const th = tip.offsetHeight || 28;
      let left = r.left + r.width / 2 - tw / 2;
      let top = r.top - th - 8;
      if (top < 8) top = r.bottom + 8;
      left = Math.max(8, Math.min(window.innerWidth - tw - 8, left));
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;

      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { tip.classList.remove('visible'); }, 2200);
    }

    document.addEventListener('pointerover', (e) => {
      const target = e.target.closest('[data-tip],[title]');
      if (target && target !== activeEl) showFor(target);
    });
    document.addEventListener('pointerout', (e) => {
      if (activeEl && !activeEl.contains(e.relatedTarget)) {
        activeEl = null;
        clearTimeout(hideTimer);
        tip.classList.remove('visible');
      }
    });
    document.addEventListener('pointerdown', () => {
      clearTimeout(hideTimer);
      tip.classList.remove('visible');
    });
  }

  // 2. DETACHED DRAGGABLE & RESIZABLE IN-APP OVERLAY WITH AN INDEPENDENT VIDEO ELEMENT.
  // The overlay remains playing while the user browses or starts a different main-stage video.
  function createDetachedOverlay({ videoEl, mainViewport, onDetached, onDetachedProgress, onReturned, onClosed }) {
    const box = document.getElementById('detached-overlay');
    const slot = document.getElementById('detached-video-slot');
    const dragBar = document.getElementById('detached-drag-bar');
    const resizeHandle = document.getElementById('detached-resize-handle');
    let active = false;
    let detachedVideo = null;
    let snapshot = null;
    let detachedVolume = 1.0;
    let detachedMuted = false;

    function setControlIcon(id, key) {
      const btn = document.getElementById(id);
      const svg = window.VXIcons && window.VXIcons[key];
      if (btn && svg) btn.innerHTML = `<span class="vx-ico sm">${svg}</span>`;
    }
    function syncDetachedControls() {
      if (!detachedVideo) return;
      setControlIcon('det-play-btn', detachedVideo.paused ? 'play' : 'pause');
      setControlIcon('det-mute-btn', detachedVideo.muted ? 'volMute' : 'volHigh');
    }
    function toggleDetachedPlayback() {
      if (!detachedVideo) return;
      if (detachedVideo.paused) detachedVideo.play().catch(() => {});
      else detachedVideo.pause();
      syncDetachedControls();
    }
    function toggleDetachedMute() {
      if (!detachedVideo) return;
      detachedVideo.muted = !detachedVideo.muted;
      syncDetachedControls();
    }
    function setDetachedVolume(percent) {
      if (!detachedVideo) return;
      detachedVolume = Math.max(0, Math.min(100, Number(percent) || 0));
      detachedVideo.volume = detachedVolume / 100;
      detachedVideo.muted = detachedVolume <= 0;
      syncDetachedControls();
    }

    function applyShape(shape) {
      box.classList.remove('ov-rect', 'ov-curved', 'ov-rounded', 'ov-circular');
      const map = { rectangular: 'ov-rect', curved: 'ov-curved', rounded: 'ov-rounded', circular: 'ov-circular' };
      box.classList.add(map[shape] || 'ov-curved');
      if (shape === 'circular') {
        const s = Math.min(box.offsetWidth || 260, 300);
        box.style.width = `${s}px`;
        box.style.height = `${s}px`;
      }
    }

    function captureState() {
      if (!detachedVideo) return snapshot;
      return {
        ...(snapshot || {}),
        currentTime: detachedVideo.currentTime || snapshot?.currentTime || 0,
        duration: isFinite(detachedVideo.duration) ? detachedVideo.duration : (snapshot?.duration || 0),
        wasPlaying: !detachedVideo.paused || (detachedVideo.readyState < 2 && Boolean(snapshot?.wasPlaying))
      };
    }

    function destroyDetachedVideo() {
      if (!detachedVideo) return;
      detachedVideo.pause();
      detachedVideo.removeAttribute('src');
      detachedVideo.load();
      detachedVideo.remove();
      detachedVideo = null;
    }

    function detach(shape = 'curved', meta = {}) {
      if (active) return;
      const src = videoEl.currentSrc || videoEl.src;
      if (!src) return;
      snapshot = {
        item: meta.item || null,
        queue: meta.queue || [],
        currentTime: videoEl.currentTime || 0,
        duration: isFinite(videoEl.duration) ? videoEl.duration : 0,
        wasPlaying: !videoEl.paused
      };
      active = true;
      applyShape(shape);
      detachedVideo = videoEl.cloneNode(false);
      detachedVideo.removeAttribute('id');
      detachedVideo.controls = false;
      detachedVideo.autoplay = false;
      detachedVideo.muted = videoEl.muted;
      detachedVideo.volume = videoEl.volume;
      detachedVideo.playbackRate = videoEl.playbackRate;
      detachedVideo.playsInline = true;
      detachedVideo.preload = 'auto';
      detachedVideo.style.width = '100%';
      detachedVideo.style.height = '100%';
      detachedVideo.style.objectFit = 'contain';
      detachedVideo.style.pointerEvents = 'none';
      slot.appendChild(detachedVideo);
      box.classList.add('active');
      detachedVideo.addEventListener('loadedmetadata', () => {
        if (!active || !detachedVideo) return;
        const t = snapshot?.currentTime || 0;
        if (isFinite(detachedVideo.duration) && t > 0 && t < detachedVideo.duration) detachedVideo.currentTime = t;
        if (snapshot?.wasPlaying) detachedVideo.play().catch(() => {});
      }, { once: true });
      detachedVideo.volume = videoEl.volume;
      detachedVideo.muted = videoEl.muted;
      detachedVolume = Math.round((videoEl.volume || 1) * 100);
      detachedMuted = Boolean(videoEl.muted);
      detachedVideo.addEventListener('timeupdate', () => {
        if (active && onDetachedProgress) onDetachedProgress(captureState());
      });
      detachedVideo.addEventListener('play', () => { if (snapshot) snapshot.wasPlaying = true; syncDetachedControls(); });
      detachedVideo.addEventListener('pause', () => { if (snapshot) snapshot.wasPlaying = false; syncDetachedControls(); });
      detachedVideo.addEventListener('volumechange', syncDetachedControls);
      // Keep the detached stage on the same shared EQ / 200% DSP bus if the user has enabled it.
      if (window.AetherisAudio) {
        window.AetherisAudio.init(detachedVideo);
        window.AetherisAudio.setVolumePercent(window.AetherisAudio.getVolumePercent(), detachedVideo);
      }
      detachedVideo.src = src;
      detachedVideo.load();
      videoEl.pause();
      if (snapshot.wasPlaying) detachedVideo.play().catch(() => {});
      syncDetachedControls();
      if (onDetached) onDetached(captureState());
    }

    function restoreToMain() {
      if (!active) return;
      const state = captureState();
      active = false;
      box.classList.remove('active');
      destroyDetachedVideo();
      if (onReturned) onReturned(state);
    }

    function close() {
      if (!active) return;
      const state = captureState();
      active = false;
      box.classList.remove('active');
      destroyDetachedVideo();
      if (onClosed) onClosed(state);
    }

    // Drag anywhere on screen
    let dragging = false, ox = 0, oy = 0;
    dragBar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      const r = box.getBoundingClientRect();
      ox = e.clientX - r.left; oy = e.clientY - r.top;
      dragBar.setPointerCapture(e.pointerId);
    });
    dragBar.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const maxX = window.innerWidth - box.offsetWidth - 8;
      const maxY = window.innerHeight - box.offsetHeight - 8;
      box.style.left = `${Math.max(8, Math.min(maxX, e.clientX - ox))}px`;
      box.style.top = `${Math.max(36, Math.min(maxY, e.clientY - oy))}px`;
      box.style.right = 'auto'; box.style.bottom = 'auto';
    });
    dragBar.addEventListener('pointerup', () => { dragging = false; });

    // Resize handle with STRICT MAX 55% SCREEN LIMIT (never swallows full screen!)
    let resizing = false, rsx = 0, rsy = 0, rsw = 0, rsh = 0;
    resizeHandle.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      resizing = true;
      rsx = e.clientX; rsy = e.clientY;
      rsw = box.offsetWidth; rsh = box.offsetHeight;
      resizeHandle.setPointerCapture(e.pointerId);
    });
    resizeHandle.addEventListener('pointermove', (e) => {
      if (!resizing) return;
      const maxW = Math.round(window.innerWidth * 0.55);
      const maxH = Math.round(window.innerHeight * 0.55);
      const nw = Math.max(200, Math.min(maxW, rsw + (e.clientX - rsx)));
      const nh = box.classList.contains('ov-circular')
        ? nw
        : Math.max(130, Math.min(maxH, rsh + (e.clientY - rsy)));
      box.style.width = `${nw}px`;
      box.style.height = `${nh}px`;
    });
    resizeHandle.addEventListener('pointerup', () => { resizing = false; });

    document.getElementById('det-return-btn').onclick = restoreToMain;
    document.getElementById('det-close-btn').onclick = close;

    return {
      detach, restoreToMain, close, applyShape, isActive: () => active,
      togglePlayback: toggleDetachedPlayback, toggleMute: toggleDetachedMute, setVolume: setDetachedVolume,
      getSnapshot: captureState
    };
  }

  // 3. CLEAN VIDEO SESSION CLIP RECORDER (NO HUD/TIMER IN RECORDED VIDEO!)
  function createRecorder({ videoEl, isDesktop, desktop, toast, onSaved }) {
    let mediaRecorder = null, chunks = [], timerInt = null, startMs = 0, recording = false;
    const pill = document.getElementById('rec-pill');
    const lbl = document.getElementById('rec-timer');

    function fmtRec(sec) {
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      return `REC ${m}:${s}`;
    }

    function startNow(item, startAtSec = null) {
      if (recording) return;
      if (startAtSec !== null && isFinite(videoEl.duration)) {
        videoEl.currentTime = Math.max(0, Math.min(videoEl.duration, startAtSec));
      }
      const stream = videoEl.captureStream ? videoEl.captureStream() : (videoEl.mozCaptureStream ? videoEl.mozCaptureStream() : null);
      if (!stream) return toast('Recording stream unsupported on this source');

      chunks = [];
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm';
      mediaRecorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3500000 });
      mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      mediaRecorder.onstop = async () => {
        recording = false;
        clearInterval(timerInt);
        pill.classList.remove('active');
        const blob = new Blob(chunks, { type: 'video/webm' });
        if (blob.size < 100) return;
        const baseName = item ? item.title : 'Aetheris_Clip';
        if (isDesktop && desktop.saveRecording) {
          const ab = await blob.arrayBuffer();
          const savedItem = await desktop.saveRecording(ab, baseName);
          toast(`Recording saved to Videos\\Aetheris VX Recordings`);
          if (onSaved) onSaved(savedItem);
        } else {
          const url = URL.createObjectURL(blob);
          const recItem = {
            id: 'rec-' + Date.now(),
            name: `${baseName}_REC.webm`,
            title: `${baseName} (Recorded Clip)`,
            url, previewUrl: url,
            folder: 'Aetheris VX Recordings', folderName: 'Aetheris VX Recordings',
            ext: 'WEBM', kind: 'video', size: blob.size, mtime: Date.now(), isRecording: true
          };
          toast('Recording saved to Favorites → Recorded Clips!');
          if (onSaved) onSaved(recItem);
        }
      };

      recording = true;
      startMs = Date.now();
      lbl.textContent = 'REC 00:00';
      pill.classList.add('active');
      if (videoEl.paused) videoEl.play().catch(() => {});
      mediaRecorder.start(250);
      timerInt = setInterval(() => {
        lbl.textContent = fmtRec(Math.floor((Date.now() - startMs) / 1000));
      }, 500);
      toast('Recording started (HUD & timer excluded from clip)');
    }

    function stop() {
      if (recording && mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    }

    document.getElementById('btn-stop-rec').onclick = stop;
    return { startNow, stop, isRecording: () => recording };
  }

  // 4. EXTENSIVE MX-STYLE FILE PROPERTIES HTML BUILDER (Matches & Exceeds Screenshot #2!)
  function buildExtensiveInfoHtml(item, { resume, playMeta, probe, fmtTime, fmtSize, esc, ico, isDesktop, videoEl, activeSubCount }) {
    const exactBytes = item.size ? `${fmtSize(item.size)} (${Number(item.size).toLocaleString()} bytes)` : (probe?.size ? `${fmtSize(probe.size)} (${Number(probe.size).toLocaleString()} bytes)` : '—');
    const modDate = item.mtime ? new Date(item.mtime).toLocaleString() : (probe?.modified ? new Date(probe.modified).toLocaleString() : '—');
    const durSec = resume?.duration || probe?.duration || item.duration || 0;
    const bitRate = Number(probe?.bitRate || 0);
    const estBitrate = bitRate ? `${Math.round(bitRate / 1000).toLocaleString()} kbps` : ((item.size && durSec > 0) ? `${Math.round((item.size * 8) / durSec / 1000).toLocaleString()} kbps` : '—');
    const resStr = probe?.width && probe?.height ? `${probe.width} × ${probe.height}` : (item.resolution || (videoEl && videoEl.videoWidth ? `${videoEl.videoWidth} × ${videoEl.videoHeight}` : (item.kind === 'audio' ? 'Audio Track' : '—')));
    const statusText = !playMeta?.lastPlayed
      ? 'Unwatched'
      : (resume && resume.duration > 0 && resume.time / resume.duration >= 0.92 ? 'Finished' : `In Progress (${fmtTime(resume?.time || 0)})`);
    const lastPlayedStr = playMeta?.lastPlayed ? new Date(playMeta.lastPlayed).toLocaleString() : 'Never';

    const row = (k, v) => `<div style="display:grid;grid-template-columns:138px 1fr;gap:10px;padding:5px 0;font-size:12.5px"><span style="color:var(--text-dim);font-weight:600">${k}</span><span style="word-break:break-all;font-weight:600">${v}</span></div>`;
    const aspectStr = (probe?.width && probe?.height)
      ? `${(probe.width / probe.height).toFixed(2)}:1`
      : (videoEl && videoEl.videoWidth && videoEl.videoHeight ? `${(videoEl.videoWidth / videoEl.videoHeight).toFixed(2)}:1` : '');
    const playPct = (resume && resume.duration > 0) ? Math.min(100, Math.round((resume.time / resume.duration) * 100)) : 0;

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <strong class="display-font" style="font-size:16px;color:var(--accent-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(item.title)}</strong>
        <button class="vx-btn sm sq" id="m-close">${ico('close','sm')}</button>
      </div>
      <div style="max-height:62vh;overflow-y:auto;padding-right:4px">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:var(--accent-1);text-transform:uppercase;margin:6px 0 4px">File</div>
        ${row('File', esc(item.name))}
        ${row('Location', `<span class="mono" style="font-size:11.5px">${esc(item.folder || item.path || 'Local Library')}</span>`)}
        ${row('Size', `<span class="mono">${esc(exactBytes)}</span>`)}
        ${row('Modified', esc(modDate))}
        ${item.isVaultCloaked ? row('Vault File', `<span class="mono" style="color:var(--warn)">${esc(item.cloakedPath?.split(/[\\/]/).pop() || '.avxv')}</span>`) : ''}

        <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:var(--accent-1);text-transform:uppercase;margin:14px 0 4px;border-top:1px solid var(--border-subtle);padding-top:10px">Media</div>
        ${row('Format', `<span class="badge-chip mono">${esc(probe?.format || item.ext)} • ${item.kind.toUpperCase()}</span>`)}
        ${item.kind === 'video' ? row('Resolution', `<span class="mono">${esc(resStr)}${aspectStr ? ` (${aspectStr})` : ''}</span>`) : row('Artist / Album', esc([item.artist, item.album].filter(Boolean).join(' • ') || '—'))}
        ${probe?.videoCodec ? row('Video Codec', `<span class="mono">${esc(probe.videoCodec)}${probe?.fps ? ` • ${probe.fps} fps` : ''}</span>`) : ''}
        ${probe?.audioCodec ? row('Audio Codec', `<span class="mono">${esc(probe.audioCodec)}${probe.channels ? ` • ${probe.channels} ch` : ''}${probe.sampleRate ? ` • ${Math.round(probe.sampleRate/1000)} kHz` : ''}</span>`) : ''}
        ${row('Length', `<span class="mono">${durSec ? fmtTime(durSec) : '—'}</span>`)}
        ${row('Avg Bitrate', `<span class="mono">${esc(estBitrate)}</span>`)}
        ${item.kind === 'video' ? row('Subtitles', `${activeSubCount || 0} track(s)`) : ''}

        <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:var(--accent-1);text-transform:uppercase;margin:14px 0 4px;border-top:1px solid var(--border-subtle);padding-top:10px">Playback History</div>
        ${row('Status', esc(statusText))}
        ${resume && resume.duration > 0 ? row('Progress', `<div style="display:flex;align-items:center;gap:8px"><div style="flex:1;height:5px;border-radius:99px;background:rgba(255,255,255,0.12);overflow:hidden"><div style="width:${playPct}%;height:100%;background:var(--accent-1)"></div></div><span class="mono" style="font-size:11.5px">${playPct}%</span></div>`) : ''}
        ${row('Last Playback', esc(lastPlayedStr))}
        ${row('Play Count', `<span class="mono">${playMeta?.count || 0}</span>`)}
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:16px">
        <button class="vx-btn sm" id="m-share" data-tip="Open Share & Send options">${ico('share','sm')} Share / Send</button>
        ${isDesktop && item.path && !item.isDemo ? `<button class="vx-btn sm" id="m-reveal">Explorer</button><button class="vx-btn sm" id="m-rename">Rename</button>` : ''}
        <button class="vx-btn primary sm" id="m-play">${ico('play','sm')} Play</button>
      </div>`;
  }

  // 5. FLAGSHIP SHARE & SEND SHEET (Selection Bar + Info Modal)
  function buildShareModalHtml(items, { fmtSize, esc, ico, isDesktop, canNativeShare }) {
    const first = items[0];
    const totalBytes = items.reduce((a, b) => a + (b.size || 0), 0);
    const subtitle = items.length === 1
      ? `${first.ext || first.kind.toUpperCase()}${first.size ? ' • ' + fmtSize(first.size) : ''}${first.folder ? ' • ' + first.folder : ''}`
      : `${items.length} selected items • ${fmtSize(totalBytes)}`;
    const hasRealPaths = items.some(x => x.path && !x.isDemo);

    const tile = (id, iconName, title, desc, disabled = false) => `
      <button class="share-tile${disabled ? ' disabled' : ''}" id="${id}" ${disabled ? 'disabled' : ''}>
        <span class="share-tile-ico">${ico(iconName, 'md')}</span>
        <span class="share-tile-copy"><strong>${esc(title)}</strong><small>${esc(desc)}</small></span>
      </button>`;

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px">
        <div style="min-width:0">
          <strong class="display-font" style="font-size:17px;color:var(--accent-1);display:flex;align-items:center;gap:8px">${ico('share','sm')} Share &amp; Send</strong>
          <div style="font-size:12px;color:var(--text-dim);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(items.length === 1 ? first.title : `${items.length} Media Files`)} • ${esc(subtitle)}</div>
        </div>
        <button class="vx-btn sm sq" id="sh-close">${ico('close','sm')}</button>
      </div>
      <div class="share-preview-strip">
        ${items.slice(0, 4).map(it => `<span class="badge-chip mono" style="max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.name)}</span>`).join('')}
        ${items.length > 4 ? `<span class="badge-chip">+${items.length - 4} more</span>` : ''}
      </div>
      <div class="share-actions-grid">
        ${tile('sh-native', 'share', 'System Share', canNativeShare ? 'Nearby, Mail, WhatsApp, Apps' : 'Not supported in this window', !canNativeShare)}
        ${tile('sh-qr', 'wifi', 'Beam via Wi-Fi QR', isDesktop ? 'Direct download link on phone/PC' : 'Desktop feature — preview info', false)}
        ${tile('sh-copy-file', 'copy', isDesktop ? 'Copy File(s)' : 'Copy Name(s)', isDesktop && hasRealPaths ? 'Paste directly in WhatsApp / Explorer' : 'Copy media title(s) to clipboard', false)}
        ${tile('sh-copy-path', 'folder', 'Copy Location Path', hasRealPaths ? 'Full path(s) to clipboard' : 'Copy media link / filename', false)}
        ${tile('sh-copy-meta', 'info', 'Copy File Summary', 'Title, size, format, path & duration', false)}
        ${tile('sh-email', 'mail', 'Email Draft', 'Opens mail client with details', false)}
        ${tile('sh-explorer', 'drive', 'Show in Explorer', isDesktop && hasRealPaths ? 'Reveal & drag to any app' : 'Desktop app only', !(isDesktop && hasRealPaths))}
        ${tile('sh-download', 'download', items.length === 1 ? 'Save / Export Copy' : 'Export File List', items.length === 1 ? 'Download a local copy' : 'Download .txt manifest of selection', false)}
      </div>
      <div id="sh-qr-area" style="margin-top:12px"></div>`;
  }

  return { initTooltips, createDetachedOverlay, createRecorder, buildExtensiveInfoHtml, buildShareModalHtml };
})();
