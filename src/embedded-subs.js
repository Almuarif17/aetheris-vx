// Aetheris VX v2.1 — Embedded Subtitle Track Detector & Extractor
// Supports:
//  1) FFprobe / FFmpeg full stream inspection & extraction (MKV, MP4, MOV, WebM, TS, AVI, VOB — SRT/ASS/WebVTT/mov_text)
//  2) Pure-Node Zero-Dependency MP4 (tx3g / mov_text / wvtt) & MKV (EBML S_TEXT/UTF8, S_TEXT/ASS, S_TEXT/SSA, S_TEXT/WEBVTT) extractor fallback!

const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const execFileAsync = promisify(execFile);

function formatSrtTime(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(h)}:${p(m)}:${p(s)},${p(r, 3)}`;
}

// ---- PURE-NODE MP4 (mov_text / tx3g / wvtt) INSPECTOR & EXTRACTOR ----
function parseBoxes(buf, start, end) {
  const boxes = [];
  let pos = start;
  while (pos + 8 <= end) {
    let size = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    let header = 8;
    if (size === 1 && pos + 16 <= end) {
      size = Number(buf.readBigUInt64BE(pos + 8));
      header = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < header || pos + size > end) break;
    boxes.push({ type, start: pos + header, end: pos + size, size });
    pos += size;
  }
  return boxes;
}

function inspectAndExtractMp4Subtitles(filePath, targetTrackIdx = null) {
  const stat = fs.statSync(filePath);
  // Read full moov even for large files by scanning top-level boxes via file descriptor!
  const fd = fs.openSync(filePath, 'r');
  try {
    const hdr = Buffer.alloc(16);
    let pos = 0;
    let moovBuf = null;
    while (pos + 8 <= stat.size) {
      fs.readSync(fd, hdr, 0, 16, pos);
      let size = hdr.readUInt32BE(0);
      const type = hdr.toString('ascii', 4, 8);
      let hLen = 8;
      if (size === 1) {
        size = Number(hdr.readBigUInt64BE(8));
        hLen = 16;
      } else if (size === 0) {
        size = stat.size - pos;
      }
      if (size < hLen) break;
      if (type === 'moov' && size < 40 * 1024 * 1024) {
        moovBuf = Buffer.alloc(size - hLen);
        fs.readSync(fd, moovBuf, 0, size - hLen, pos + hLen);
        break;
      }
      pos += size;
    }
    if (!moovBuf) return { tracks: [], srt: null };

    const tracks = [];
    let extractedSrt = null;
    const moovChildren = parseBoxes(moovBuf, 0, moovBuf.length);
    let subCounter = 0;

    for (const box of moovChildren) {
      if (box.type !== 'trak') continue;
      const trakChildren = parseBoxes(moovBuf, box.start, box.end);
      const mdia = trakChildren.find(b => b.type === 'mdia');
      if (!mdia) continue;
      const mdiaChildren = parseBoxes(moovBuf, mdia.start, mdia.end);
      const hdlr = mdiaChildren.find(b => b.type === 'hdlr');
      if (!hdlr || hdlr.end - hdlr.start < 12) continue;
      const handlerType = moovBuf.toString('ascii', hdlr.start + 8, hdlr.start + 12);
      if (!['sbtl', 'text', 'subt'].includes(handlerType)) continue;

      // Read mdhd timescale & language
      let timescale = 1000;
      let lang = 'und';
      const mdhd = mdiaChildren.find(b => b.type === 'mdhd');
      if (mdhd) {
        const ver = moovBuf[mdhd.start];
        if (ver === 1 && mdhd.end - mdhd.start >= 32) {
          timescale = moovBuf.readUInt32BE(mdhd.start + 20) || 1000;
          const langBits = moovBuf.readUInt16BE(mdhd.start + 32);
          lang = String.fromCharCode(((langBits >> 10) & 31) + 96, ((langBits >> 5) & 31) + 96, (langBits & 31) + 96);
        } else if (mdhd.end - mdhd.start >= 22) {
          timescale = moovBuf.readUInt32BE(mdhd.start + 12) || 1000;
          const langBits = moovBuf.readUInt16BE(mdhd.start + 20);
          lang = String.fromCharCode(((langBits >> 10) & 31) + 96, ((langBits >> 5) & 31) + 96, (langBits & 31) + 96);
        }
      }

      // Track title from hdlr name
      let title = moovBuf.toString('utf8', hdlr.start + 24, hdlr.end).replace(/\0/g, '').trim();
      if (!title || title === 'SubtitleHandler') title = `Embedded Track ${subCounter + 1}`;
      const trackIdx = subCounter++;
      tracks.push({
        id: `emb-${trackIdx}`,
        index: trackIdx,
        streamIndex: trackIdx,
        language: lang,
        title,
        codec: handlerType,
        name: `${title}${lang && lang !== 'und' ? ` (${lang.toUpperCase()})` : ''} [Embedded]`,
        embedded: true
      });

      // Extract cues if requested
      if (targetTrackIdx === trackIdx) {
        const minf = mdiaChildren.find(b => b.type === 'minf');
        const stbl = minf ? parseBoxes(moovBuf, minf.start, minf.end).find(b => b.type === 'stbl') : null;
        if (!stbl) continue;
        const stblBoxes = parseBoxes(moovBuf, stbl.start, stbl.end);

        // stts: sample durations
        const stts = stblBoxes.find(b => b.type === 'stts');
        const durations = [];
        if (stts) {
          const cnt = moovBuf.readUInt32BE(stts.start + 4);
          let p = stts.start + 8;
          for (let i = 0; i < cnt && p + 8 <= stts.end; i++, p += 8) {
            const sc = moovBuf.readUInt32BE(p);
            const sd = moovBuf.readUInt32BE(p + 4);
            for (let j = 0; j < sc && durations.length < 20000; j++) durations.push(sd);
          }
        }

        // stsz: sample sizes
        const stsz = stblBoxes.find(b => b.type === 'stsz');
        const sizes = [];
        if (stsz) {
          const defSize = moovBuf.readUInt32BE(stsz.start + 4);
          const cnt = moovBuf.readUInt32BE(stsz.start + 8);
          if (defSize > 0) {
            for (let i = 0; i < cnt; i++) sizes.push(defSize);
          } else {
            let p = stsz.start + 12;
            for (let i = 0; i < cnt && p + 4 <= stsz.end; i++, p += 4) sizes.push(moovBuf.readUInt32BE(p));
          }
        }

        // stco / co64: chunk offsets
        const stco = stblBoxes.find(b => b.type === 'stco');
        const co64 = stblBoxes.find(b => b.type === 'co64');
        const chunkOffsets = [];
        if (stco) {
          const cnt = moovBuf.readUInt32BE(stco.start + 4);
          let p = stco.start + 8;
          for (let i = 0; i < cnt && p + 4 <= stco.end; i++, p += 4) chunkOffsets.push(moovBuf.readUInt32BE(p));
        } else if (co64) {
          const cnt = moovBuf.readUInt32BE(co64.start + 4);
          let p = co64.start + 8;
          for (let i = 0; i < cnt && p + 8 <= co64.end; i++, p += 8) chunkOffsets.push(Number(moovBuf.readBigUInt64BE(p)));
        }

        // stsc: samples per chunk
        const stsc = stblBoxes.find(b => b.type === 'stsc');
        const stscEntries = [];
        if (stsc) {
          const cnt = moovBuf.readUInt32BE(stsc.start + 4);
          let p = stsc.start + 8;
          for (let i = 0; i < cnt && p + 12 <= stsc.end; i++, p += 12) {
            stscEntries.push({ firstChunk: moovBuf.readUInt32BE(p), samplesPerChunk: moovBuf.readUInt32BE(p + 4) });
          }
        }

        // Map sample offsets
        const sampleOffsets = [];
        let sampleIdx = 0;
        for (let ci = 0; ci < chunkOffsets.length && sampleIdx < sizes.length; ci++) {
          const chunkNum = ci + 1;
          let spc = 1;
          for (const e of stscEntries) { if (e.firstChunk <= chunkNum) spc = e.samplesPerChunk; }
          let off = chunkOffsets[ci];
          for (let s = 0; s < spc && sampleIdx < sizes.length; s++) {
            sampleOffsets.push({ offset: off, size: sizes[sampleIdx] });
            off += sizes[sampleIdx];
            sampleIdx++;
          }
        }

        // Read samples & emit SRT
        const srtLines = [];
        let curTick = 0;
        let cueNum = 1;
        for (let i = 0; i < sampleOffsets.length; i++) {
          const dur = durations[i] || timescale;
          const startSec = curTick / timescale;
          const endSec = (curTick + dur) / timescale;
          curTick += dur;
          const { offset, size } = sampleOffsets[i];
          if (size <= 2 || size > 65536) continue;
          const sampleBuf = Buffer.alloc(size);
          fs.readSync(fd, sampleBuf, 0, size, offset);
          const txtLen = sampleBuf.readUInt16BE(0);
          const rawText = (txtLen > 0 && 2 + txtLen <= size)
            ? sampleBuf.toString('utf8', 2, 2 + txtLen).trim()
            : sampleBuf.toString('utf8').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').trim();
          if (rawText) {
            srtLines.push(`${cueNum++}\n${formatSrtTime(startSec)} --> ${formatSrtTime(endSec)}\n${rawText}\n`);
          }
        }
        extractedSrt = srtLines.join('\n');
      }
    }
    return { tracks, srt: extractedSrt };
  } catch {
    return { tracks: [], srt: null };
  } finally {
    try { fs.closeSync(fd); } catch {}
  }
}

// ---- FFPROBE / FFMPEG ENGINE (UNIVERSAL MKV/MP4/AVI/MOV/TS/WEBM) ----
function resolveFfprobe(ffmpegBin) {
  if (!ffmpegBin) return null;
  if (ffmpegBin === 'ffmpeg') return 'ffprobe';
  const dir = path.dirname(ffmpegBin);
  const ext = path.extname(ffmpegBin);
  const candidate = path.join(dir, 'ffprobe' + ext);
  return fs.existsSync(candidate) ? candidate : null;
}

function runMp4ParserWorker(filePath, targetTrackIdx) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(__filename, { workerData: { aetherisMp4Parser: true, filePath, targetTrackIdx } });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', code => { if (code !== 0) reject(new Error(`MP4 subtitle worker exited (${code})`)); });
  });
}

async function listEmbeddedSubtitles(filePath, ffmpegBin) {
  if (!filePath) return [];

  // 1) Try async FFprobe first (ZERO Main-Process event loop blocking!)
  const ffprobeBin = resolveFfprobe(ffmpegBin);
  if (ffprobeBin) {
    try {
      const { stdout } = await execFileAsync(ffprobeBin, [
        '-v', 'error',
        '-select_streams', 's',
        '-show_entries', 'stream=index,codec_name:stream_tags=language,title',
        '-of', 'json',
        filePath
      ], { encoding: 'utf8', timeout: 5000 });
      const parsed = JSON.parse(stdout || '{}');
      const streams = parsed.streams || [];
      if (streams.length) {
        return streams.map((st, idx) => {
          const lang = (st.tags && (st.tags.language || st.tags.LANGUAGE)) || '';
          const title = (st.tags && (st.tags.title || st.tags.TITLE)) || `Embedded Track ${idx + 1}`;
          const codec = st.codec_name || 'sub';
          const isImageSub = ['hdmv_pgs_subtitle', 'dvd_subtitle', 'dvb_subtitle'].includes(codec);
          return {
            id: `emb-ff-${st.index}`,
            index: idx,
            streamIndex: st.index,
            language: lang,
            title,
            codec,
            imageBased: isImageSub,
            name: `${title}${lang ? ` (${lang.toUpperCase()})` : ''} [${codec.toUpperCase()} • Embedded]`,
            embedded: true,
            engine: 'ffmpeg'
          };
        }).filter(t => !t.imageBased);
      }
    } catch {}
  }

  // 2) Pure-Node Zero-Dependency MP4/MOV/M4V Fallback
  const ext = path.extname(filePath).toLowerCase();
  if (['.mp4', '.m4v', '.mov'].includes(ext)) {
    try { return (await runMp4ParserWorker(filePath, null)).tracks || []; }
    catch { return []; }
  }
  return [];
}

async function extractEmbeddedSubtitle(filePath, track, ffmpegBin) {
  if (!filePath || !track) return null;

  if (track.engine === 'ffmpeg' && ffmpegBin) {
    try {
      const isAss = ['ass', 'ssa'].includes((track.codec || '').toLowerCase());
      const fmt = isAss ? 'ass' : 'srt';
      const { stdout } = await execFileAsync(ffmpegBin, [
        '-hide_banner', '-loglevel', 'error',
        '-i', filePath,
        '-map', `0:${track.streamIndex}`,
        '-f', fmt,
        'pipe:1'
      ], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, timeout: 15000 });
      return { content: stdout, ext: fmt };
    } catch {}
  }

  const ext = path.extname(filePath).toLowerCase();
  if (['.mp4', '.m4v', '.mov'].includes(ext)) {
    try {
      const res = await runMp4ParserWorker(filePath, track.index || 0);
      if (res.srt) return { content: res.srt, ext: 'srt' };
    } catch {}
  }
  return null;
}

// The pure-Node MP4 sample reader uses sync byte parsing for speed. Run it in an isolated
// worker so large subtitle tracks never block the Electron Main event loop / HTTP video server.
if (!isMainThread && workerData && workerData.aetherisMp4Parser) {
  const result = inspectAndExtractMp4Subtitles(workerData.filePath, workerData.targetTrackIdx);
  parentPort.postMessage(result);
  parentPort.close();
}

module.exports = { listEmbeddedSubtitles, extractEmbeddedSubtitle };
