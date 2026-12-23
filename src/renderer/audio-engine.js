// Aetheris VX v2.1 — Dual-Bus Pro Web Audio API DSP Engine
// Supports both Video Cinema Bus & Dedicated Persistent Music Sonic Bus
// Features: Smooth Fade-In / Fade-Out, 10-Band EQ, 200% Boost, Night Mode, Bar & 360° Radial Visualizers

window.AetherisAudio = (() => {
  const FREQS = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
  const PRESETS = {
    'Flat':           [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    'Cinema 3D':      [4, 5, 3, 1, -1, 0, 2, 4, 5, 4],
    'Bass Forge':     [7, 6, 4, 2, 0, -1, 0, 1, 2, 2],
    'Vocal Clarity':  [-2, -1, 0, 2, 4, 5, 4, 2, 0, -1],
    'Electronic':     [5, 4, 1, 0, -2, 1, 3, 4, 5, 5],
    'Rock Arena':     [4, 3, 2, -1, -2, 0, 2, 4, 5, 4],
    'Classical Hall': [0, 1, 1, 0, 0, 0, 1, 2, 3, 3],
    'Late Night':     [-3, -2, 0, 2, 3, 3, 2, 1, -1, -2]
  };

  let ctx = null;
  const attachedEls = new WeakMap(); // mediaEl -> { source, fadeGain }
  const fadeState = new WeakMap();   // mediaEl -> { gen, timer }
  let filters = [];
  let masterGain = null;
  let compressor = null;
  let analyser = null;
  let bands = [...PRESETS['Flat']];
  let volumePercent = 100;
  let nightMode = false;
  let eqEnabled = true;
  let vizAnimId = null;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();

    filters = FREQS.map((freq, idx) => {
      const f = ctx.createBiquadFilter();
      f.type = idx === 0 ? 'lowshelf' : (idx === FREQS.length - 1 ? 'highshelf' : 'peaking');
      f.frequency.value = freq;
      f.Q.value = 1.2;
      f.gain.value = eqEnabled ? bands[idx] : 0;
      return f;
    });

    masterGain = ctx.createGain();
    masterGain.gain.value = volumePercent / 100;

    compressor = ctx.createDynamicsCompressor();
    applyCompressorSettings();

    analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.82;

    let node = filters[0];
    for (let i = 1; i < filters.length; i++) {
      node.connect(filters[i]);
      node = filters[i];
    }
    node.connect(masterGain);
    masterGain.connect(compressor);
    compressor.connect(analyser);
    analyser.connect(ctx.destination);
    return ctx;
  }

  function init(mediaEl) {
    if (!mediaEl) return;
    try {
      ensureContext();
      if (attachedEls.has(mediaEl)) return;
      const source = ctx.createMediaElementSource(mediaEl);
      const fadeGain = ctx.createGain();
      fadeGain.gain.value = 1.0;
      source.connect(fadeGain);
      fadeGain.connect(filters[0]);
      mediaEl.volume = 1.0;
      attachedEls.set(mediaEl, { source, fadeGain });
    } catch (err) {
      console.warn('AetherisAudio native fallback:', err);
    }
  }

  function cancelFade(mediaEl) {
    const st = fadeState.get(mediaEl);
    if (st) {
      st.gen += 1;
      if (st.timer) { clearTimeout(st.timer); st.timer = null; }
      return st;
    }
    const created = { gen: 1, timer: null };
    fadeState.set(mediaEl, created);
    return created;
  }

  // Smooth Fade-In for Music (zero pops/clicks, cancels any pending fadeOut!)
  function fadeIn(mediaEl, durationSec = 0.65) {
    cancelFade(mediaEl);
    init(mediaEl);
    const bus = attachedEls.get(mediaEl);
    if (!bus || !ctx || ctx.state !== 'running') {
      if (bus && ctx) {
        try { bus.fadeGain.gain.cancelScheduledValues(ctx.currentTime); bus.fadeGain.gain.setValueAtTime(1.0, ctx.currentTime); } catch {}
      }
      mediaEl.play().catch(() => {});
      return;
    }
    const now = ctx.currentTime;
    bus.fadeGain.gain.cancelScheduledValues(now);
    bus.fadeGain.gain.setValueAtTime(Math.max(0.01, Math.min(1, bus.fadeGain.gain.value || 0.01)), now);
    mediaEl.play().catch(() => {});
    bus.fadeGain.gain.linearRampToValueAtTime(1.0, now + Math.max(0.05, durationSec));
  }

  // Smooth Fade-Out for Music before pausing or switching tracks (race-safe & cancellable!)
  function fadeOut(mediaEl, durationSec = 0.35, onDone) {
    const st = cancelFade(mediaEl);
    const myGen = st.gen;
    const bus = attachedEls.get(mediaEl);
    if (!bus || !ctx || ctx.state !== 'running' || mediaEl.paused) {
      mediaEl.pause();
      if (bus && ctx) { try { bus.fadeGain.gain.cancelScheduledValues(ctx.currentTime); bus.fadeGain.gain.setValueAtTime(1.0, ctx.currentTime); } catch {} }
      if (onDone) onDone();
      return;
    }
    const now = ctx.currentTime;
    const dur = Math.max(0.05, durationSec);
    bus.fadeGain.gain.cancelScheduledValues(now);
    bus.fadeGain.gain.setValueAtTime(Math.max(0.001, bus.fadeGain.gain.value), now);
    bus.fadeGain.gain.linearRampToValueAtTime(0.001, now + dur);
    st.timer = setTimeout(() => {
      st.timer = null;
      if (st.gen !== myGen) return; // Cancelled by newer Play/Switch!
      mediaEl.pause();
      if (ctx) { try { bus.fadeGain.gain.cancelScheduledValues(ctx.currentTime); bus.fadeGain.gain.setValueAtTime(1.0, ctx.currentTime); } catch {} }
      if (onDone) onDone();
    }, Math.round(dur * 1000) + 15);
  }

  function applyCompressorSettings() {
    if (!compressor || !ctx) return;
    if (nightMode) {
      compressor.threshold.setValueAtTime(-28, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(8, ctx.currentTime);
    } else {
      compressor.threshold.setValueAtTime(-4, ctx.currentTime);
      compressor.knee.setValueAtTime(8, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
    }
  }

  function needsDsp() {
    if (volumePercent > 100 || nightMode) return true;
    if (eqEnabled && bands.some(v => Math.abs(v) > 0.01)) return true;
    return false;
  }

  function isAttached(mediaEl) { return attachedEls.has(mediaEl); }

  function setVolumePercent(pct, mediaEl) {
    volumePercent = Math.max(0, Math.min(200, Math.round(pct)));
    // LAZY WEB AUDIO DSP: Keep native OS audio when <=100% & flat EQ (ZERO pause/resume stutter!)
    if (mediaEl && !attachedEls.has(mediaEl) && !needsDsp()) {
      mediaEl.volume = volumePercent / 100;
      return volumePercent;
    }
    if (mediaEl && !attachedEls.has(mediaEl)) init(mediaEl);
    if (masterGain && ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      masterGain.gain.setTargetAtTime(volumePercent / 100, ctx.currentTime, 0.015);
      if (mediaEl) mediaEl.volume = 1.0;
    } else if (mediaEl) {
      mediaEl.volume = Math.min(1, volumePercent / 100);
    }
    return volumePercent;
  }

  function setBand(index, db) {
    const val = Math.max(-12, Math.min(12, Number(db) || 0));
    bands[index] = val;
    if (filters[index] && ctx) filters[index].gain.setTargetAtTime(eqEnabled ? val : 0, ctx.currentTime, 0.02);
  }

  function setBands(arr) {
    if (!Array.isArray(arr) || arr.length !== FREQS.length) return;
    arr.forEach((v, i) => setBand(i, v));
  }

  function applyPreset(name) {
    if (PRESETS[name]) { setBands(PRESETS[name]); return [...PRESETS[name]]; }
    return [...bands];
  }

  function setEqEnabled(flag) {
    eqEnabled = Boolean(flag);
    if (ctx) filters.forEach((f, i) => f.gain.setTargetAtTime(eqEnabled ? bands[i] : 0, ctx.currentTime, 0.02));
  }

  function setNightMode(flag) {
    nightMode = Boolean(flag);
    applyCompressorSettings();
  }

  // Bar Visualizer (for EQ Drawer)
  function startVisualizer(canvas, getAccentColors) {
    stopVisualizer();
    if (!canvas) return;
    const c = canvas.getContext('2d');
    const data = new Uint8Array(analyser ? analyser.frequencyBinCount : 64);

    function draw() {
      vizAnimId = requestAnimationFrame(draw);
      if (document.hidden) return;
      const w = canvas.width, h = canvas.height;
      c.clearRect(0, 0, w, h);
      if (analyser) analyser.getByteFrequencyData(data); else data.fill(8);
      const [colA, colB] = getAccentColors ? getAccentColors() : ['#00e5ff', '#8b5cf6'];
      const bars = 28, gap = 4, barW = (w - gap * (bars - 1)) / bars;
      for (let i = 0; i < bars; i++) {
        const raw = data[Math.floor((i / bars) * (data.length * 0.72))] || 0;
        const mag = Math.max(4, (raw / 255) * (h - 12));
        const x = i * (barW + gap), y = h - mag;
        const grad = c.createLinearGradient(x, h, x, y);
        grad.addColorStop(0, colB); grad.addColorStop(0.65, colA); grad.addColorStop(1, '#ffffff');
        c.fillStyle = grad;
        c.fillRect(x, y, barW, mag);
      }
    }
    draw();
  }

  // 360° Radial Holographic Sonic Ring Visualizer (for the new Native-Style Music Stage!)
  function startRadialVisualizer(canvas, getAccentColors, isPlayingFn) {
    stopVisualizer();
    if (!canvas) return;
    const c = canvas.getContext('2d');
    const data = new Uint8Array(analyser ? analyser.frequencyBinCount : 64);
    let rot = 0;

    function draw() {
      vizAnimId = requestAnimationFrame(draw);
      if (document.hidden) return;
      const w = canvas.width, h = canvas.height;
      const cx = w / 2, cy = h / 2;
      const baseR = Math.min(w, h) * 0.27;
      c.clearRect(0, 0, w, h);

      const playing = isPlayingFn ? isPlayingFn() : true;
      if (analyser && playing) analyser.getByteFrequencyData(data);
      else data.fill(14);
      if (playing) rot += 0.008;

      const [colA, colB] = getAccentColors ? getAccentColors() : ['#00e5ff', '#8b5cf6'];

      // Pulsing energy halo
      const bass = (data[2] + data[4] + data[6]) / 765;
      const halo = c.createRadialGradient(cx, cy, baseR * 0.5, cx, cy, baseR * (1.7 + bass * 0.55));
      halo.addColorStop(0, colA + '38');
      halo.addColorStop(0.55, colB + '1c');
      halo.addColorStop(1, 'transparent');
      c.fillStyle = halo;
      c.beginPath(); c.arc(cx, cy, baseR * 2.2, 0, Math.PI * 2); c.fill();

      // 64 Mirrored Radial 3D Frequency Spikes (balanced 360° halo instead of lopsided bass spikes!)
      const rays = 64, half = rays / 2;
      for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * Math.PI * 2 + rot;
        const mirrorIdx = i < half ? i : (rays - 1 - i);
        const raw = data[Math.floor((mirrorIdx / half) * (data.length * 0.65))] || 0;
        const len = 8 + (raw / 255) * (baseR * 0.64);
        const x1 = cx + Math.cos(angle) * (baseR + 6);
        const y1 = cy + Math.sin(angle) * (baseR + 6);
        const x2 = cx + Math.cos(angle) * (baseR + 6 + len);
        const y2 = cy + Math.sin(angle) * (baseR + 6 + len);

        c.strokeStyle = i % 2 === 0 ? colA : colB;
        c.lineWidth = 3.2;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      }

      // Inner Machined Obsidian Disc Ring
      c.strokeStyle = colA + 'aa';
      c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy, baseR + 2, 0, Math.PI * 2); c.stroke();
    }
    draw();
  }

  function stopVisualizer() {
    if (vizAnimId) { cancelAnimationFrame(vizAnimId); vizAnimId = null; }
  }

  return {
    FREQS, PRESETS, init, fadeIn, fadeOut, needsDsp, isAttached,
    setVolumePercent, getVolumePercent: () => volumePercent,
    setBand, setBands, getBands: () => [...bands], applyPreset,
    setEqEnabled, setNightMode, startVisualizer, startRadialVisualizer, stopVisualizer
  };
})();
