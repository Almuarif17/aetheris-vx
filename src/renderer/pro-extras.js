// Aetheris VX v2.3 — Global Tooltips, Detached Resizable Overlay, Session Recorder & Extensive File Info
window.AetherisPro = (() => {
  // 1. GLOBAL AUTO-HIDING TOOLTIP ENGINE (Shows label on hover anywhere -> auto-fades after 2.2s!)
  function initTooltips() {
    const tip = document.getElementById('vx-tooltip');
    if (!tip) return;
    let hideTimer = null;
    let activeEl = null;

    function showFor(el) {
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

  // 2. DETACHED DRAGGABLE & RESIZABLE IN-APP FLOATING VIDEO OVERLAY (TWO-FINGER SWIPE UP!)
  function createDetachedOverlay({ videoEl, mainViewport, onDetached, onReturned, onClosed }) {
    const box = document.getElementById('detached-overlay');
    const slot = document.getElementById('detached-video-slot');
    const dragBar = document.getElementById('detached-drag-bar');
    const resizeHandle = document.getElementById('detached-resize-handle');
    let active = false;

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

    function detach(shape = 'curved') {
      if (active) return;
      active = true;
      applyShape(shape);
      slot.appendChild(videoEl);
      box.classList.add('active');
      if (onDetached) onDetached();
    }

    function restoreToMain() {
      if (!active) return;
      active = false;
      box.classList.remove('active');
      mainViewport.insertBefore(videoEl, mainViewport.firstChild);
      if (onReturned) onReturned();
    }

    function close() {
      if (!active) return;
      active = false;
      box.classList.remove('active');
      mainViewport.insertBefore(videoEl, mainViewport.firstChild);
      videoEl.pause();
      if (onClosed) onClosed();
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

    return { detach, restoreToMain, close, applyShape, isActive: () => active };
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
  function buildExtensiveInfoHtml(item, { resume, playMeta, fmtTime, fmtSize, esc, ico, isDesktop, videoEl, activeSubCount }) {
    const exactBytes = item.size ? `${fmtSize(item.size)} (${Number(item.size).toLocaleString()} bytes)` : '—';
    const modDate = item.mtime ? new Date(item.mtime).toLocaleString() : '—';
    const durSec = resume?.duration || item.duration || 0;
    const estBitrate = (item.size && durSec > 0) ? `${Math.round((item.size * 8) / durSec / 1000).toLocaleString()} kbps` : '—';
    const resStr = item.resolution || (videoEl && videoEl.videoWidth ? `${videoEl.videoWidth} × ${videoEl.videoHeight}` : (item.kind === 'audio' ? 'Audio Track' : 'Auto'));
    const statusText = !playMeta?.lastPlayed
      ? 'Unwatched'
      : (resume && resume.duration > 0 && resume.time / resume.duration >= 0.92 ? 'Finished' : `In Progress (${fmtTime(resume?.time || 0)})`);
    const lastPlayedStr = playMeta?.lastPlayed ? new Date(playMeta.lastPlayed).toLocaleString() : 'Never';

    const row = (k, v) => `<div style="display:grid;grid-template-columns:138px 1fr;gap:10px;padding:5px 0;font-size:12.5px"><span style="color:var(--text-dim);font-weight:600">${k}</span><span style="word-break:break-all;font-weight:600">${v}</span></div>`;

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <strong class="display-font" style="font-size:16px;color:var(--accent-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(item.title)}</strong>
        <button class="vx-btn sm sq" id="m-close">${ico('close','sm')}</button>
      </div>
      <div style="max-height:62vh;overflow-y:auto;padding-right:4px">
        <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:var(--accent-1);text-transform:uppercase;margin:6px 0 4px">File</div>
        ${row('File', esc(item.name))}
        ${row('Location', `<span class="mono" style="font-size:11.5px">${esc(item.folder || item.path || 'Local')}</span>`)}
        ${row('Size', `<span class="mono">${esc(exactBytes)}</span>`)}
        ${row('Date', esc(modDate))}
        ${item.isVaultCloaked ? row('Vault File', `<span class="mono" style="color:var(--warn)">${esc(item.cloakedPath?.split(/[\\/]/).pop() || '.avxv')}</span>`) : ''}

        <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:var(--accent-1);text-transform:uppercase;margin:14px 0 4px;border-top:1px solid var(--border-subtle);padding-top:10px">Media</div>
        ${row('Format', `<span class="badge-chip mono">${esc(item.ext)} • ${item.kind.toUpperCase()}</span>`)}
        ${item.kind === 'video' ? row('Resolution', `<span class="mono">${esc(resStr)}</span>`) : row('Artist / Album', esc([item.artist, item.album].filter(Boolean).join(' • ') || '—'))}
        ${row('Length', `<span class="mono">${durSec ? fmtTime(durSec) : '—'}</span>`)}
        ${row('Avg Bitrate', `<span class="mono">${esc(estBitrate)}</span>`)}
        ${item.kind === 'video' ? row('Subtitles', `${activeSubCount || 0} track(s)`) : ''}

        <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;color:var(--accent-1);text-transform:uppercase;margin:14px 0 4px;border-top:1px solid var(--border-subtle);padding-top:10px">Playback History</div>
        ${row('Status', esc(statusText))}
        ${row('Last Playback', esc(lastPlayedStr))}
        ${row('Play Count', `<span class="mono">${playMeta?.count || 0}</span>`)}
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px">
        ${isDesktop && item.path && !item.isDemo ? `<button class="vx-btn sm" id="m-reveal">Explorer</button><button class="vx-btn sm" id="m-rename">Rename</button>` : ''}
        <button class="vx-btn primary sm" id="m-play">${ico('play','sm')} Play</button>
      </div>`;
  }

  return { initTooltips, createDetachedOverlay, createRecorder, buildExtensiveInfoHtml };
})();
