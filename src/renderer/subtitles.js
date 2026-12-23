// Aetheris VX — Multi-Format Subtitle Engine
// Supports: SRT, WebVTT, ASS/SSA (styled), SAMI (.smi), MicroDVD (.sub), SubViewer (.sbv), MPL2 (.mpl), TMPlayer (.txt)

window.AetherisSubtitles = (() => {
  function toSeconds(h, m, s, ms) {
    return (parseInt(h, 10) || 0) * 3600 +
           (parseInt(m, 10) || 0) * 60 +
           (parseInt(s, 10) || 0) +
           (parseInt(ms, 10) || 0) / 1000;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatAssText(raw) {
    let text = raw.replace(/\\N/g, '\n').replace(/\\n/g, '\n').replace(/\\h/g, ' ');
    let styles = [];
    let isItalic = false;
    let isBold = false;
    let isUnderline = false;

    text = text.replace(/\{([^}]*)\}/g, (_, tags) => {
      const cMatch = /\\1?c&H([0-9A-Fa-f]{6})&/.exec(tags);
      if (cMatch) {
        const bgr = cMatch[1];
        const rgb = '#' + bgr.slice(4, 6) + bgr.slice(2, 4) + bgr.slice(0, 2);
        styles.push(`color:${rgb}`);
      }
      if (/\\i1/.test(tags)) isItalic = true;
      if (/\\b1/.test(tags)) isBold = true;
      if (/\\u1/.test(tags)) isUnderline = true;
      return '';
    });

    let safe = escapeHtml(text.trim()).replace(/\n/g, '<br>');
    if (isBold) safe = `<b>${safe}</b>`;
    if (isItalic) safe = `<i>${safe}</i>`;
    if (isUnderline) safe = `<u>${safe}</u>`;
    if (styles.length) safe = `<span style="${styles.join(';')}">${safe}</span>`;
    return safe;
  }

  function sanitizeRichHtml(raw) {
    // Allow only safe basic subtitle tags: <i>, <b>, <u>, <font color="...">, <br>
    let out = raw.replace(/\r/g, '').trim();
    const placeholders = [];
    out = out.replace(/<(\/?)(i|b|u|br)\s*\/?>/gi, (_, slash, tag) => {
      const idx = placeholders.length;
      placeholders.push(`<${slash}${tag.toLowerCase()}>`);
      return `__SUBTAG_${idx}__`;
    });
    out = out.replace(/<font[^>]*color=["']?([#a-zA-Z0-9]+)["']?[^>]*>/gi, (_, col) => {
      const idx = placeholders.length;
      placeholders.push(`<span style="color:${col}">`);
      return `__SUBTAG_${idx}__`;
    });
    out = out.replace(/<\/font>/gi, () => {
      const idx = placeholders.length;
      placeholders.push('</span>');
      return `__SUBTAG_${idx}__`;
    });
    // Strip remaining unknown tags
    out = out.replace(/<[^>]+>/g, '');
    out = escapeHtml(out).replace(/\n/g, '<br>');
    out = out.replace(/__SUBTAG_(\d+)__/g, (_, i) => placeholders[Number(i)] || '');
    // Optional MX Player "/" italic line convention
    if (out.startsWith('/')) {
      out = `<i>${out.slice(1)}</i>`;
    }
    return out;
  }

  function parseSrtOrVtt(content) {
    const cues = [];
    const cleaned = content.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const blocks = cleaned.split(/\n{2,}/);
    const timeRe = /(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{2,3})\s*-->\s*(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{2,3})/;

    for (const block of blocks) {
      const lines = block.trim().split('\n');
      if (!lines.length) continue;
      let timeIdx = -1;
      for (let i = 0; i < Math.min(3, lines.length); i++) {
        if (timeRe.test(lines[i])) { timeIdx = i; break; }
      }
      if (timeIdx === -1) continue;
      const m = timeRe.exec(lines[timeIdx]);
      const start = toSeconds(m[1] || 0, m[2], m[3], m[4].padEnd(3, '0'));
      const end = toSeconds(m[5] || 0, m[6], m[7], m[8].padEnd(3, '0'));
      const rawText = lines.slice(timeIdx + 1).join('\n').trim();
      if (!rawText) continue;
      cues.push({ start, end, html: sanitizeRichHtml(rawText), text: rawText });
    }
    return cues;
  }

  function parseAss(content) {
    const cues = [];
    const lines = content.replace(/^\uFEFF/, '').replace(/\r/g, '').split('\n');
    let textIdx = 9;
    let startIdx = 1;
    let endIdx = 2;
    let inEvents = false;

    for (const line of lines) {
      const t = line.trim();
      if (/^\[Events\]/i.test(t)) { inEvents = true; continue; }
      if (t.startsWith('[') && !/^\[Events\]/i.test(t)) { inEvents = false; continue; }
      if (!inEvents) continue;

      if (/^Format:/i.test(t)) {
        const cols = t.slice(7).split(',').map(c => c.trim().toLowerCase());
        const si = cols.indexOf('start');
        const ei = cols.indexOf('end');
        const ti = cols.indexOf('text');
        if (si >= 0) startIdx = si;
        if (ei >= 0) endIdx = ei;
        if (ti >= 0) textIdx = ti;
        continue;
      }
      if (/^Dialogue:/i.test(t)) {
        const body = t.slice(9).trim();
        const parts = [];
        let cur = '';
        let commas = 0;
        for (let i = 0; i < body.length; i++) {
          if (body[i] === ',' && commas < textIdx) {
            parts.push(cur.trim());
            cur = '';
            commas++;
          } else {
            cur += body[i];
          }
        }
        parts.push(cur);
        const sm = /(\d+):(\d{2}):(\d{2})\.(\d{2})/.exec(parts[startIdx] || '');
        const em = /(\d+):(\d{2}):(\d{2})\.(\d{2})/.exec(parts[endIdx] || '');
        if (!sm || !em) continue;
        const start = toSeconds(sm[1], sm[2], sm[3], parseInt(sm[4], 10) * 10);
        const end = toSeconds(em[1], em[2], em[3], parseInt(em[4], 10) * 10);
        const rawText = parts[textIdx] || '';
        const html = formatAssText(rawText);
        if (html) cues.push({ start, end, html, text: rawText.replace(/\{[^}]*\}/g, '') });
      }
    }
    return cues;
  }

  function parseSami(content) {
    const cues = [];
    const syncRe = /<SYNC\s+Start=(\d+)[^>]*>([\s\S]*?)(?=<SYNC|<\/BODY|$)/gi;
    let m;
    while ((m = syncRe.exec(content)) !== null) {
      const start = parseInt(m[1], 10) / 1000;
      const raw = m[2].replace(/&nbsp;/gi, '').replace(/<P[^>]*>/gi, '').replace(/<\/P>/gi, '\n').trim();
      if (cues.length && cues[cues.length - 1].end === null) {
        cues[cues.length - 1].end = start;
      }
      if (raw) {
        cues.push({ start, end: null, html: sanitizeRichHtml(raw), text: raw });
      }
    }
    for (const c of cues) {
      if (c.end === null) c.end = c.start + 4;
    }
    return cues;
  }

  function parseSbv(content) {
    const cues = [];
    const blocks = content.replace(/^\uFEFF/, '').replace(/\r/g, '').split(/\n{2,}/);
    const re = /(\d+):(\d{2}):(\d{2})\.(\d{3}),(\d+):(\d{2}):(\d{2})\.(\d{3})/;
    for (const b of blocks) {
      const lines = b.trim().split('\n');
      const m = re.exec(lines[0] || '');
      if (!m) continue;
      const start = toSeconds(m[1], m[2], m[3], m[4]);
      const end = toSeconds(m[5], m[6], m[7], m[8]);
      const raw = lines.slice(1).join('\n').trim();
      if (raw) cues.push({ start, end, html: sanitizeRichHtml(raw), text: raw });
    }
    return cues;
  }

  function parseMicroDvdOrMpl(content, fps = 23.976) {
    const cues = [];
    const lines = content.replace(/^\uFEFF/, '').replace(/\r/g, '').split('\n');
    const subRe = /^\{(\d+)\}\{(\d+)\}(.+)$/;
    const mplRe = /^\[(\d+)\]\[(\d+)\](.+)$/;
    const tmRe = /^(\d{2}):(\d{2}):(\d{2}):(.+)$/;

    for (const line of lines) {
      const t = line.trim();
      let m = subRe.exec(t);
      if (m) {
        const start = parseInt(m[1], 10) / fps;
        const end = parseInt(m[2], 10) / fps;
        const raw = m[3].replace(/\|/g, '\n');
        cues.push({ start, end, html: sanitizeRichHtml(raw), text: raw });
        continue;
      }
      m = mplRe.exec(t);
      if (m) {
        const start = parseInt(m[1], 10) / 10;
        const end = parseInt(m[2], 10) / 10;
        const raw = m[3].replace(/\|/g, '\n');
        cues.push({ start, end, html: sanitizeRichHtml(raw), text: raw });
        continue;
      }
      m = tmRe.exec(t);
      if (m) {
        const start = toSeconds(m[1], m[2], m[3], 0);
        const raw = m[4].replace(/\|/g, '\n');
        cues.push({ start, end: start + 4, html: sanitizeRichHtml(raw), text: raw });
      }
    }
    return cues;
  }

  function parse(content, filename = '') {
    if (!content) return [];
    const ext = (filename.split('.').pop() || '').toLowerCase();
    let cues = [];
    if (ext === 'ass' || ext === 'ssa' || /\[Script Info\]/i.test(content)) {
      cues = parseAss(content);
    } else if (ext === 'smi' || /<SAMI>/i.test(content)) {
      cues = parseSami(content);
    } else if (ext === 'sbv') {
      cues = parseSbv(content);
    } else if (ext === 'sub' || ext === 'mpl' || ext === 'txt') {
      cues = parseMicroDvdOrMpl(content);
      if (!cues.length) cues = parseSrtOrVtt(content);
    } else {
      cues = parseSrtOrVtt(content);
    }
    cues.sort((a, b) => a.start - b.start);
    // Prefix maximum end-time lets the hot playback loop find active lines in O(log n + overlaps)
    // instead of scanning every subtitle cue on each timeupdate (big anime subtitles can have 50K cues).
    let maxEnd = -Infinity;
    const prefixMaxEnd = new Array(cues.length);
    for (let i = 0; i < cues.length; i++) {
      maxEnd = Math.max(maxEnd, Number(cues[i].end) || cues[i].start);
      prefixMaxEnd[i] = maxEnd;
    }
    Object.defineProperty(cues, '_prefixMaxEnd', { value: prefixMaxEnd, enumerable: false });
    return cues;
  }

  function upperBoundStart(cues, value) {
    let lo = 0, hi = cues.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (cues[mid].start <= value) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function findActive(cues, timeSec, offsetSec = 0) {
    if (!cues || !cues.length) return [];
    const t = timeSec - offsetSec;
    const prefix = cues._prefixMaxEnd;
    const idx = upperBoundStart(cues, t) - 1;
    if (idx < 0) return [];
    const active = [];
    // Backtrack only while an earlier subtitle could still overlap this timestamp.
    for (let i = idx; i >= 0 && (!prefix || prefix[i] >= t); i--) {
      const c = cues[i];
      if (t >= c.start && t <= c.end) active.push(c);
    }
    active.reverse();
    return active;
  }

  function findAdjacentCue(cues, timeSec, offsetSec, direction) {
    if (!cues || !cues.length) return null;
    const t = timeSec - offsetSec;
    if (direction > 0) {
      const idx = upperBoundStart(cues, t + 0.15);
      return idx < cues.length ? Math.max(0, cues[idx].start + offsetSec) : null;
    }
    const idx = upperBoundStart(cues, t - 0.6) - 1;
    return idx >= 0 ? Math.max(0, cues[idx].start + offsetSec) : null;
  }

  return { parse, findActive, findAdjacentCue };
})();
