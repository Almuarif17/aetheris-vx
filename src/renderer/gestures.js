// Aetheris VX v2.1 — Precision PC + Touch MX-Style Gesture Controller
// NEW: Transparent Click-and-Hold Speed Scroller (Starts at 1.0x in center; drag UP or scroll wheel UP -> 2x -> 3x -> 4x -> 5x!)
// PLUS: Top 14% / Bottom 14% Edge-Click HUD Reveal, Double-Click ±10s, Horizontal Scrub, Vertical Brightness/200% Volume, Pinch/Ctrl+Wheel Zoom

window.AetherisGestures = (() => {
  const SPEED_LADDER = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 5.0];

  function attach(options) {
    const {
      surface, getVideo, isLocked, isMiniPiP, getSettings, getState,
      isSubtitleGestureActive, onForwardSubtitlePointer,
      onTogglePlay, onDoubleTapCenter, onRevealEdgeHud, onSeekDelta, onSeekAbsolute,
      onVolumeChange, onBrightnessChange, onZoomChange, onPanChange,
      onHoldSpeedStart, onHoldSpeedChange, onHoldSpeedEnd,
      onTwoFingerUp, onTwoFingerSeek,
      onScrubPreview, onScrubEnd, onRipple, onActivity
    } = options;

    let pointerDown = false;
    let pointerId = null;
    let startX = 0, startY = 0, lastX = 0, lastY = 0;
    let mode = 'idle'; // idle | edge | hold-speed | scrub | volume | brightness | pan | pinch
    let holdTimer = null;
    let singleTapTimer = null;
    let lastTapTime = 0, lastTapZone = '';
    let seekAccum = 0, seekAccumTimer = null;
    let initialVal = 0, scrubTargetTime = 0;
    let holdSpeedIndex = 1; // index 1 => 1.0x in SPEED_LADDER
    let holdAnchorY = 0;

    const activeTouches = new Map();
    let initialPinchDist = 0, initialPinchZoom = 1;
    let twoFingerStartMid = null, twoFingerTriggered = false;
    let trackpadHorizAccum = 0, trackpadHorizLast = 0;

    function getZone(clientX, clientY) {
      const rect = surface.getBoundingClientRect();
      const relX = (clientX - rect.left) / Math.max(1, rect.width);
      const relY = (clientY - rect.top) / Math.max(1, rect.height);
      if (relY <= 0.14 || relY >= 0.86) return 'edge';
      if (relX < 0.28) return 'left';
      if (relX > 0.72) return 'right';
      return 'center';
    }

    function clearHoldTimer() { if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } }

    surface.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (isLocked() || (isMiniPiP && isMiniPiP())) return;
      // Coordinate with direct subtitle drag/pinch so a 2nd finger near captions resizes subtitles instead of zooming video!
      if (isSubtitleGestureActive && isSubtitleGestureActive()) {
        if (onForwardSubtitlePointer) onForwardSubtitlePointer('down', e);
        return;
      }

      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size === 2) {
        clearHoldTimer(); mode = 'two-finger';
        const pts = [...activeTouches.values()];
        initialPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        initialPinchZoom = getState().zoom || 1;
        twoFingerStartMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        twoFingerTriggered = false;
        return;
      }

      const zone = getZone(e.clientX, e.clientY);
      if (zone === 'edge') { mode = 'edge'; onRevealEdgeHud(); return; }

      pointerDown = true;
      pointerId = e.pointerId;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      mode = 'idle';
      try { surface.setPointerCapture(e.pointerId); } catch {}

      const settings = getSettings();
      // Click & Hold anywhere in side or center -> Transparent 1x -> 2x -> 3x -> 4x -> 5x Speed Scroller!
      if (settings.holdToSpeed !== false) {
        clearHoldTimer();
        holdTimer = setTimeout(() => {
          if (!pointerDown || mode !== 'idle') return;
          mode = 'hold-speed';
          holdAnchorY = lastY;
          holdSpeedIndex = 1; // Starts right at 1.0x in the middle!
          onHoldSpeedStart(SPEED_LADDER[holdSpeedIndex], SPEED_LADDER);
        }, 230);
      }
    });

    surface.addEventListener('pointermove', (e) => {
      if (isLocked() || (isMiniPiP && isMiniPiP())) return;
      if (isSubtitleGestureActive && isSubtitleGestureActive()) {
        if (onForwardSubtitlePointer) onForwardSubtitlePointer('move', e);
        return;
      }

      if (activeTouches.has(e.pointerId)) activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (mode === 'two-finger' && activeTouches.size === 2) {
        const pts = [...activeTouches.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const midX = (pts[0].x + pts[1].x) / 2, midY = (pts[0].y + pts[1].y) / 2;
        const mdx = midX - twoFingerStartMid.x, mdy = midY - twoFingerStartMid.y;
        const pinchDelta = Math.abs(dist - initialPinchDist);

        if (!twoFingerTriggered && mdy < -65 && Math.abs(mdy) > Math.abs(mdx) * 1.4 && pinchDelta < 45) {
          twoFingerTriggered = true;
          if (onTwoFingerUp) onTwoFingerUp();
          return;
        }
        if (!twoFingerTriggered && Math.abs(mdx) > 55 && Math.abs(mdx) > Math.abs(mdy) * 1.4 && pinchDelta < 45) {
          twoFingerTriggered = true;
          if (onTwoFingerSeek) onTwoFingerSeek(mdx > 0 ? 1 : -1);
          return;
        }
        if (!twoFingerTriggered && pinchDelta > 28 && initialPinchDist > 10) {
          onZoomChange(Math.max(0.5, Math.min(4.0, initialPinchZoom * (dist / initialPinchDist))));
        }
        return;
      }

      if (!pointerDown || e.pointerId !== pointerId) {
        // Every movement over video re-exposes the title, orientation, subtitle & player controls briefly.
        onActivity();
        return;
      }

      // While holding for speed, dragging UP climbs 1x -> 2x -> 3x -> 4x -> 5x! Dragging DOWN steps back!
      if (mode === 'hold-speed') {
        const dyHold = holdAnchorY - e.clientY; // positive when moving UP
        const stepOffset = Math.round(dyHold / 36); // every 36px upward = next speed notch
        const nextIdx = Math.max(0, Math.min(SPEED_LADDER.length - 1, 1 + stepOffset));
        if (nextIdx !== holdSpeedIndex) {
          holdSpeedIndex = nextIdx;
          onHoldSpeedChange(SPEED_LADDER[holdSpeedIndex]);
        }
        lastX = e.clientX; lastY = e.clientY;
        return;
      }

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const dist = Math.hypot(dx, dy);

      if (mode === 'edge') return;

      if (mode === 'idle' && dist > 14) {
        clearHoldTimer();
        const st = getState();
        const video = getVideo();
        if ((st.zoom || 1) > 1.05 && !e.shiftKey) mode = 'pan';
        else if (Math.abs(dx) > Math.abs(dy) * 1.25) {
          mode = 'scrub';
          initialVal = video ? video.currentTime : 0;
          scrubTargetTime = initialVal;
        } else {
          const rect = surface.getBoundingClientRect();
          if ((startX - rect.left) < rect.width * 0.5) { mode = 'brightness'; initialVal = st.brightness; }
          else { mode = 'volume'; initialVal = st.volume; }
        }
      }

      if (mode === 'pan') onPanChange(e.clientX - lastX, e.clientY - lastY);
      else if (mode === 'scrub') {
        const video = getVideo();
        const dur = video && isFinite(video.duration) ? video.duration : 0;
        if (dur > 0) {
          const rect = surface.getBoundingClientRect();
          const span = Math.min(180, Math.max(30, dur * 0.45));
          scrubTargetTime = Math.max(0, Math.min(dur, initialVal + (dx / Math.max(240, rect.width)) * span));
          onScrubPreview(scrubTargetTime, scrubTargetTime - initialVal);
        }
      } else if (mode === 'brightness') {
        const rect = surface.getBoundingClientRect();
        onBrightnessChange(Math.max(10, Math.min(150, Math.round(initialVal + (-dy / Math.max(180, rect.height * 0.65)) * 120))));
      } else if (mode === 'volume') {
        const rect = surface.getBoundingClientRect();
        onVolumeChange(Math.max(0, Math.min(200, Math.round(initialVal + (-dy / Math.max(180, rect.height * 0.65)) * 200))));
      }

      lastX = e.clientX; lastY = e.clientY;
    });

    function finishPointer(e, canceled) {
      if (isSubtitleGestureActive && isSubtitleGestureActive()) {
        if (onForwardSubtitlePointer) onForwardSubtitlePointer(canceled ? 'cancel' : 'up', e);
        activeTouches.delete(e.pointerId);
        pointerDown = false;
        mode = 'idle';
        clearHoldTimer();
        return;
      }
      activeTouches.delete(e.pointerId);
      if (mode === 'edge') { mode = 'idle'; return; }
      if (mode === 'two-finger') { if (activeTouches.size < 2) mode = 'idle'; pointerDown = false; return; }
      if (!pointerDown || e.pointerId !== pointerId) return;
      clearHoldTimer();
      pointerDown = false;
      try { surface.releasePointerCapture(e.pointerId); } catch {}

      if (mode === 'hold-speed') { onHoldSpeedEnd(); mode = 'idle'; return; }
      if (mode === 'scrub') { onSeekAbsolute(scrubTargetTime); onScrubEnd(); mode = 'idle'; return; }
      if (mode === 'brightness' || mode === 'volume' || mode === 'pan' || canceled) { mode = 'idle'; return; }

      const now = performance.now();
      const zone = getZone(e.clientX, e.clientY);
      const settings = getSettings();
      const step = settings.normalSeekSec || settings.doubleTapSeek || 10;

      if (now - lastTapTime < 260 && zone === lastTapZone) {
        if (singleTapTimer) { clearTimeout(singleTapTimer); singleTapTimer = null; }
        if (zone === 'center') {
          // Double-tap center -> Toggle Fullscreen Mode!
          if (onDoubleTapCenter) onDoubleTapCenter();
          lastTapTime = 0; lastTapZone = '';
        } else if (zone === 'left' || zone === 'right') {
          const delta = zone === 'right' ? step : -step;
          seekAccum = (Math.sign(seekAccum) === Math.sign(delta) ? seekAccum : 0) + delta;
          clearTimeout(seekAccumTimer);
          seekAccumTimer = setTimeout(() => { seekAccum = 0; }, 750);
          onSeekDelta(delta, seekAccum, zone);
          onRipple(e.clientX, e.clientY, zone === 'right' ? `+${Math.abs(seekAccum)}s` : `-${Math.abs(seekAccum)}s`);
          lastTapTime = now; lastTapZone = zone;
        }
      } else {
        lastTapTime = now; lastTapZone = zone;
        if (singleTapTimer) clearTimeout(singleTapTimer);
        // Short 220ms window allows Double-Tap Center = Fullscreen & Double-Tap Side = Seek cleanly
        singleTapTimer = setTimeout(() => {
          singleTapTimer = null;
          if (settings.tapAction === 'hud') onRevealEdgeHud();
          else onTogglePlay();
        }, 220);
      }
      mode = 'idle';
    }

    surface.addEventListener('pointerup', (e) => finishPointer(e, false));
    surface.addEventListener('pointercancel', (e) => finishPointer(e, true));

    // Wheel: If currently holding for speed -> SCROLLS SPEED 1x -> 2x -> 3x -> 4x -> 5x!
    // Otherwise: Ctrl+Wheel = Zoom, Left = Brightness, Right = Volume!
    surface.addEventListener('wheel', (e) => {
      if (isLocked()) return;
      e.preventDefault();
      if (mode === 'hold-speed') {
        const dir = e.deltaY < 0 ? 1 : -1;
        const nextIdx = Math.max(0, Math.min(SPEED_LADDER.length - 1, holdSpeedIndex + dir));
        if (nextIdx !== holdSpeedIndex) {
          holdSpeedIndex = nextIdx;
          onHoldSpeedChange(SPEED_LADDER[holdSpeedIndex]);
        }
        return;
      }
      // Trackpad Two-Finger Horizontal Swipe -> Fine Seek (Shift + Arrow equivalent!)
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5 && Math.abs(e.deltaX) > 4) {
        const now = performance.now();
        if (now - trackpadHorizLast > 350) trackpadHorizAccum = 0;
        trackpadHorizLast = now;
        trackpadHorizAccum += e.deltaX;
        if (Math.abs(trackpadHorizAccum) >= 48) {
          const dir = trackpadHorizAccum > 0 ? 1 : -1;
          trackpadHorizAccum = 0;
          if (onTwoFingerSeek) onTwoFingerSeek(dir);
        }
        return;
      }
      const st = getState();
      if (e.ctrlKey || e.metaKey) {
        onZoomChange(Math.max(0.5, Math.min(4.0, Number(((st.zoom || 1) + (e.deltaY < 0 ? 0.12 : -0.12)).toFixed(2)))));
        return;
      }
      const rect = surface.getBoundingClientRect();
      const step = e.deltaY < 0 ? 5 : -5;
      if ((e.clientX - rect.left) < rect.width * 0.5) onBrightnessChange(Math.max(10, Math.min(150, st.brightness + step)));
      else onVolumeChange(Math.max(0, Math.min(200, st.volume + step)));
    }, { passive: false });
  }

  return { attach, SPEED_LADDER };
})();
