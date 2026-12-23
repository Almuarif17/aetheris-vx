const { app, BrowserWindow, ipcMain, dialog, shell, screen, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const os = require('os');
const { spawn, execFile } = require('child_process');
const { promisify } = require('util');
const execFileAsync = promisify(execFile);
const crypto = require('crypto');
const { Transform } = require('stream');
const embeddedSubs = require('./embedded-subs');

// .avxv Vault Header XOR Scramble Key (first 64KB scrambled so external players cannot open or thumbnail)
const AVXV_KEY = Buffer.from('AetherisVX-Vault-Shield-2026-Key!', 'utf8');
const AVXV_SCRAMBLE_BYTES = 65536;

function xorScrambleInPlace(buf, fileOffset) {
  if (fileOffset >= AVXV_SCRAMBLE_BYTES) return buf;
  const limit = Math.min(buf.length, AVXV_SCRAMBLE_BYTES - fileOffset);
  for (let i = 0; i < limit; i++) {
    buf[i] ^= AVXV_KEY[(fileOffset + i) % AVXV_KEY.length];
  }
  return buf;
}

function toggleFileHeaderScramble(filePath) {
  const fd = fs.openSync(filePath, 'r+');
  try {
    const stat = fs.fstatSync(fd);
    const len = Math.min(AVXV_SCRAMBLE_BYTES, stat.size);
    if (len <= 0) return;
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, 0);
    xorScrambleInPlace(buf, 0);
    fs.writeSync(fd, buf, 0, len, 0);
  } finally {
    fs.closeSync(fd);
  }
}

function createAvxvUnscrambleStream(startOffset) {
  let cursor = startOffset;
  return new Transform({
    transform(chunk, _, cb) {
      if (cursor < AVXV_SCRAMBLE_BYTES) {
        const copy = Buffer.from(chunk);
        xorScrambleInPlace(copy, cursor);
        cursor += copy.length;
        cb(null, copy);
      } else {
        cursor += chunk.length;
        cb(null, chunk);
      }
    }
  });
}

let autoUpdater = null;
try {
  ({ autoUpdater } = require('electron-updater'));
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
} catch {
  autoUpdater = null;
}

// Early boot GPU Backend Selector (Fixes Windows 11 24H2/25H2 ANGLE D3D11 multi-second video hangs!)
function readBootPrefsSync() {
  try {
    const p = path.join(app.getPath('userData'), 'aetheris-vx-state.json');
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8')) || {};
  } catch {}
  return {};
}
const bootPrefs = readBootPrefsSync();
const gpuMode = bootPrefs.gpuBackend || 'auto'; // auto | gl | d3d11on12 | software

if (gpuMode === 'software') {
  app.disableHardwareAcceleration();
} else {
  if (gpuMode === 'gl') app.commandLine.appendSwitch('use-angle', 'gl');
  else if (gpuMode === 'd3d11on12') app.commandLine.appendSwitch('use-angle', 'd3d11on12');
  app.commandLine.appendSwitch('enable-gpu-rasterization');
  app.commandLine.appendSwitch('enable-zero-copy');
  app.commandLine.appendSwitch('disable-renderer-backgrounding');
  app.commandLine.appendSwitch('enable-features', 'PlatformHEVCDecoderSupport,VaapiVideoDecoder,HardwareMediaKeyHandling,MediaSessionService');
}
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Broad Video & Audio Format Support (40+ extensions!)
const VIDEO_EXTS = new Set([
  '.mp4', '.mkv', '.webm', '.avi', '.mov', '.wmv', '.flv', '.m4v',
  '.3gp', '.3g2', '.ts', '.m2ts', '.mts', '.mpg', '.mpeg', '.ogv',
  '.vob', '.divx', '.xvid', '.asf', '.rmvb', '.f4v', '.hevc'
]);
const AUDIO_EXTS = new Set([
  '.mp3', '.flac', '.wav', '.aac', '.m4a', '.ogg', '.opus', '.wma',
  '.aiff', '.aif', '.alac', '.ape', '.amr', '.mka', '.ac3', '.dts', '.wv', '.oga', '.weba'
]);
const SUB_EXTS = new Set([
  '.srt', '.vtt', '.ass', '.ssa', '.smi', '.sub', '.sbv', '.mpl', '.txt'
]);

const MIME_MAP = {
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mkv': 'video/x-matroska',
  '.webm': 'video/webm', '.mov': 'video/quicktime', '.avi': 'video/x-msvideo',
  '.wmv': 'video/x-ms-wmv', '.flv': 'video/x-flv', '.3gp': 'video/3gpp',
  '.ts': 'video/mp2t', '.m2ts': 'video/mp2t', '.mpg': 'video/mpeg', '.mpeg': 'video/mpeg',
  '.ogv': 'video/ogg', '.mp3': 'audio/mpeg', '.flac': 'audio/flac', '.wav': 'audio/wav',
  '.aac': 'audio/aac', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.oga': 'audio/ogg',
  '.opus': 'audio/opus', '.weba': 'audio/webm', '.aiff': 'audio/aiff', '.aif': 'audio/aiff',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png'
};

let mainWindow = null;
let mediaServer = null;
let mediaServerPort = 0;
let mediaTokenMap = new Map();
let mediaTokenSecret = crypto.randomBytes(16).toString('hex');
let customFfmpegPath = '';
let savedBoundsBeforePiP = null;
let isMiniPiP = false;
let initialFiles = [];

let lanServer = null;
let lanInfo = { active: false, url: '', folder: '', uploaded: [], sharedFiles: [] };

function getUnpackedDemoDir() {
  const packed = path.join(process.resourcesPath || '', 'app.asar.unpacked', 'demo');
  if (fs.existsSync(packed)) return packed;
  return path.join(__dirname, '..', 'demo');
}

function getStateFilePath() {
  return path.join(app.getPath('userData'), 'aetheris-vx-state.json');
}

function extractMediaArgs(argv) {
  const found = [];
  for (const arg of argv.slice(1)) {
    if (!arg || arg.startsWith('-')) continue;
    const ext = path.extname(arg).toLowerCase();
    if ((VIDEO_EXTS.has(ext) || AUDIO_EXTS.has(ext) || ext === '.avxv') && fs.existsSync(arg)) found.push(path.resolve(arg));
  }
  return found;
}

function resolveFfmpegBinary(overridePath) {
  // Pure path lookup — never spawn a blocking child process just to probe a codec binary.
  const binName = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  const dirs = String(process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const candidates = [overridePath, customFfmpegPath];
  if (process.platform === 'win32') candidates.push('C:\\ffmpeg\\bin\\ffmpeg.exe', path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'ffmpeg.exe'));
  for (const dir of dirs) candidates.push(path.join(dir, binName));
  for (const bin of candidates) if (bin && fs.existsSync(bin)) return bin;
  return null;
}

function registerMediaToken(filePath, knownSize = -1) {
  const abs = path.resolve(filePath);
  const token = crypto.createHash('sha256').update(mediaTokenSecret + abs).digest('hex').slice(0, 24);
  mediaTokenMap.set(token, { path: abs, size: knownSize, ext: path.extname(abs).toLowerCase() });
  return token;
}

function startLocalMediaServer() {
  return new Promise((resolve) => {
    mediaServer = http.createServer(async (req, res) => {
      try {
        if (req.socket) req.socket.setNoDelay(true);
        const parsed = new URL(req.url, 'http://127.0.0.1');
        const token = parsed.searchParams.get('t');
        const mode = parsed.searchParams.get('mode') || 'HW';
        const seekSec = parseFloat(parsed.searchParams.get('start') || '0') || 0;
        const entry = mediaTokenMap.get(token);

        if (!entry || !entry.path) { res.writeHead(404); res.end('Not found'); return; }
        const filePath = entry.path;

        if (mode === 'TRANSCODE') {
          const ff = resolveFfmpegBinary();
          if (!ff) { res.writeHead(503); res.end('FFmpeg not configured'); return; }
          const isAudioOnly = AUDIO_EXTS.has(entry.ext);
          const args = ['-hide_banner', '-loglevel', 'error'];
          if (seekSec > 0) args.push('-ss', String(seekSec));
          if (isAudioOnly) {
            args.push('-i', filePath, '-c:a', 'aac', '-b:a', '256k', '-f', 'adts', 'pipe:1');
            res.writeHead(200, { 'Content-Type': 'audio/aac', 'Cache-Control': 'no-store' });
          } else {
            args.push(
              '-i', filePath,
              '-c:v', 'libx264', '-preset', 'ultrafast', '-tune', 'zerolatency', '-crf', '22',
              '-c:a', 'aac', '-b:a', '192k', '-ac', '2',
              '-movflags', 'frag_keyframe+empty_moov+default_base_moof',
              '-f', 'mp4', 'pipe:1'
            );
            res.writeHead(200, { 'Content-Type': 'video/mp4', 'Cache-Control': 'no-store' });
          }
          const proc = spawn(ff, args);
          proc.stdout.pipe(res);
          req.on('close', () => { try { proc.kill('SIGKILL'); } catch {} });
          return;
        }

        // Cached async stat — ZERO blocking sync I/O on every Range seek!
        let total = entry.size;
        if (total < 0) {
          try {
            const st = await fs.promises.stat(filePath);
            total = entry.size = st.size;
          } catch { res.writeHead(404); res.end('Not found'); return; }
        }
        const ext = entry.ext;
        const isAvxv = ext === '.avxv';
        const hintExt = parsed.searchParams.get('ext') ? ('.' + parsed.searchParams.get('ext').toLowerCase()) : '.mp4';
        const mime = isAvxv ? (MIME_MAP[hintExt] || 'video/mp4') : (MIME_MAP[ext] || 'application/octet-stream');
        const range = req.headers.range;

        if (range) {
          const match = /bytes=(\d*)-(\d*)/.exec(range);
          const start = match && match[1] ? parseInt(match[1], 10) : 0;
          const end = match && match[2] ? Math.min(parseInt(match[2], 10), total - 1) : Math.min(start + 8 * 1024 * 1024 - 1, total - 1);
          if (start >= total || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${total}` }); res.end(); return; }
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${total}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1,
            'Content-Type': mime,
            'Cache-Control': 'no-cache',
            'Access-Control-Allow-Origin': '*'
          });
          const stream = fs.createReadStream(filePath, { start, end, highWaterMark: 512 * 1024 });
          req.on('close', () => stream.destroy());
          res.on('close', () => stream.destroy());
          stream.on('error', () => { try { res.end(); } catch {} });
          if (isAvxv) stream.pipe(createAvxvUnscrambleStream(start)).pipe(res);
          else stream.pipe(res);
        } else {
          res.writeHead(200, { 'Content-Length': total, 'Accept-Ranges': 'bytes', 'Content-Type': mime, 'Access-Control-Allow-Origin': '*' });
          const stream = fs.createReadStream(filePath, { highWaterMark: 512 * 1024 });
          req.on('close', () => stream.destroy());
          res.on('close', () => stream.destroy());
          stream.on('error', () => { try { res.end(); } catch {} });
          if (isAvxv) stream.pipe(createAvxvUnscrambleStream(0)).pipe(res);
          else stream.pipe(res);
        }
      } catch (err) { res.writeHead(500); res.end(String(err.message || err)); }
    });
    mediaServer.listen(0, '127.0.0.1', () => { mediaServerPort = mediaServer.address().port; resolve(mediaServerPort); });
  });
}

function getLocalLanIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) { if (net.family === 'IPv4' && !net.internal) return net.address; }
  }
  return '127.0.0.1';
}

function emitUpdateStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('updater:status', payload);
}

function setupUpdaterEvents() {
  if (!autoUpdater) return;
  autoUpdater.on('checking-for-update', () => emitUpdateStatus({ state: 'checking', message: 'Checking update feed for delta patches...' }));
  autoUpdater.on('update-available', (info) => emitUpdateStatus({ state: 'available', version: info.version, message: `Update v${info.version} available (Delta Blockmap ready)` }));
  autoUpdater.on('update-not-available', () => emitUpdateStatus({ state: 'up-to-date', message: `Running latest version (v${app.getVersion()})` }));
  autoUpdater.on('download-progress', (p) => emitUpdateStatus({ state: 'downloading', percent: Math.round(p.percent || 0), message: `Downloading delta patch: ${Math.round(p.percent || 0)}%` }));
  autoUpdater.on('update-downloaded', (info) => emitUpdateStatus({ state: 'downloaded', version: info.version, message: `v${info.version} ready to install over existing app!` }));
  autoUpdater.on('error', (err) => emitUpdateStatus({ state: 'error', message: String(err && err.message ? err.message : err) }));
}

function createWindow() {
  const winOpts = {
    width: 1400, height: 880, minWidth: 320, minHeight: 180,
    title: 'Aetheris VX',
    frame: false,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#070b15',
      symbolColor: '#7b90ad',
      height: 30
    },
    backgroundColor: '#04070f',
    icon: path.join(__dirname, '..', 'assets', 'icon-256.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: false }
  };
  if (process.platform === 'win32' && bootPrefs.win11Mica) {
    winOpts.backgroundMaterial = 'mica';
  }
  mainWindow = new BrowserWindow(winOpts);

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  const emitState = () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    mainWindow.webContents.send('win:state', {
      maximized: mainWindow.isMaximized(),
      fullscreen: mainWindow.isFullScreen(),
      alwaysOnTop: mainWindow.isAlwaysOnTop(),
      minimized: mainWindow.isMinimized(),
      miniPiP: isMiniPiP
    });
  };
  mainWindow.on('maximize', emitState);
  mainWindow.on('unmaximize', emitState);
  mainWindow.on('enter-full-screen', emitState);
  mainWindow.on('leave-full-screen', emitState);
  mainWindow.on('minimize', emitState);
  mainWindow.on('restore', emitState);
  mainWindow.on('show', emitState);
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_, argv) => {
    const files = extractMediaArgs(argv);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      for (const f of files) mainWindow.webContents.send('app:open-file', f);
    }
  });
  app.whenReady().then(async () => {
    initialFiles = extractMediaArgs(process.argv);
    await startLocalMediaServer();
    setupUpdaterEvents();
    createWindow();
  });
}

app.on('window-all-closed', () => {
  if (lanServer) { try { lanServer.close(); } catch {} }
  if (mediaServer) { try { mediaServer.close(); } catch {} }
  if (process.platform !== 'darwin') app.quit();
});

// ---- UPDATER & APP META IPC ----
ipcMain.handle('app:version', () => app.getVersion());
ipcMain.handle('app:meta', () => {
  let feedUrl = 'https://github.com/Almuarif17/aetheris-vx/releases/latest/download/';
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
    if (pkg.build?.publish?.[0]?.url) feedUrl = pkg.build.publish[0].url;
  } catch {}
  return {
    name: 'Aetheris VX',
    version: app.getVersion(),
    repo: 'Almuarif17/aetheris-vx',
    repoUrl: 'https://github.com/Almuarif17/aetheris-vx',
    releaseUrl: 'https://github.com/Almuarif17/aetheris-vx/releases/latest',
    feedUrl
  };
});
ipcMain.handle('updater:check', async (_, feedUrl) => {
  if (!autoUpdater) return { ok: false, message: 'Updater unavailable' };
  const cleanUrl = String(feedUrl || 'https://github.com/Almuarif17/aetheris-vx/releases/latest/download/').trim();
  if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
    return { ok: false, message: 'Enter a valid HTTPS GitHub Releases or update server URL first.' };
  }
  try {
    // Write a dynamic writable app-update.yml in userData so ENOENT can NEVER happen
    const cfgPath = path.join(app.getPath('userData'), 'app-update.yml');
    const normalizedUrl = cleanUrl.endsWith('/') ? cleanUrl : (cleanUrl + '/');
    fs.writeFileSync(cfgPath, `provider: generic\nurl: ${normalizedUrl}\nupdaterCacheDirName: aetheris-vx-updater\n`, 'utf8');
    autoUpdater.updateConfigPath = cfgPath;
    autoUpdater.setFeedURL({ provider: 'generic', url: normalizedUrl });
    await autoUpdater.checkForUpdates();
    return { ok: true };
  } catch (err) {
    const msg = String(err && err.message ? err.message : err);
    emitUpdateStatus({ state: 'error', message: msg });
    return { ok: false, message: msg };
  }
});
ipcMain.handle('updater:download', async () => { if (!autoUpdater) return false; await autoUpdater.downloadUpdate(); return true; });
ipcMain.handle('updater:install', () => { if (autoUpdater) autoUpdater.quitAndInstall(false, true); });

// ---- WINDOW IPC ----
ipcMain.handle('fs:copy-paths-to-clipboard', (_, paths) => {
  const safePaths = Array.isArray(paths) ? paths.filter(p => typeof p === 'string' && p.length < 4096) : [];
  if (!safePaths.length) return false;
  clipboard.writeText(safePaths.join('\n'));
  return true;
});
ipcMain.handle('fs:copy-file-objects', async (_, paths) => {
  const safePaths = Array.isArray(paths) ? paths.filter(p => typeof p === 'string' && fs.existsSync(p)) : [];
  if (!safePaths.length) return { ok: false, reason: 'no-files' };
  if (process.platform === 'win32') {
    try {
      const escaped = safePaths.map(p => `'${p.replace(/'/g, "''")}'`).join(',');
      await execFileAsync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Set-Clipboard -LiteralPath @(${escaped})`], { timeout: 6000 });
      return { ok: true, mode: 'file-drop' };
    } catch {}
  }
  clipboard.writeText(safePaths.join('\n'));
  return { ok: true, mode: 'paths' };
});
ipcMain.handle('shell:open-external', async (_, rawUrl) => {
  try {
    const u = new URL(String(rawUrl || ''));
    if (!['https:', 'http:', 'mailto:'].includes(u.protocol)) return false;
    await shell.openExternal(u.toString());
    return true;
  } catch { return false; }
});
ipcMain.handle('win:set-titlebar-theme', (_, { color, symbolColor, title }) => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (title) mainWindow.setTitle(String(title));
  if (process.platform === 'win32' && mainWindow.setTitleBarOverlay && color && symbolColor) {
    try { mainWindow.setTitleBarOverlay({ color, symbolColor, height: 30 }); } catch {}
  }
});
ipcMain.handle('win:minimize', () => mainWindow && mainWindow.minimize());
ipcMain.handle('win:maximize', () => { if (!mainWindow) return; mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize(); });
ipcMain.handle('win:close', () => mainWindow && mainWindow.close());
ipcMain.handle('win:fullscreen', (_, flag) => { if (!mainWindow) return false; mainWindow.setFullScreen(Boolean(flag)); return mainWindow.isFullScreen(); });
ipcMain.handle('win:is-fullscreen', () => (mainWindow ? mainWindow.isFullScreen() : false));
ipcMain.handle('win:always-on-top', (_, flag) => { if (!mainWindow) return false; mainWindow.setAlwaysOnTop(Boolean(flag), 'floating'); return mainWindow.isAlwaysOnTop(); });
ipcMain.handle('win:mini-pip', (_, enable) => {
  if (!mainWindow) return false;
  if (enable && !isMiniPiP) {
    if (mainWindow.isFullScreen()) mainWindow.setFullScreen(false);
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    savedBoundsBeforePiP = mainWindow.getBounds();
    const display = screen.getPrimaryDisplay().workArea;
    mainWindow.setAlwaysOnTop(true, 'floating');
    mainWindow.setBounds({ x: display.x + display.width - 442, y: display.y + display.height - 258, width: 420, height: 236 }, true);
    isMiniPiP = true;
  } else if (!enable && isMiniPiP) {
    mainWindow.setAlwaysOnTop(false);
    if (savedBoundsBeforePiP) mainWindow.setBounds(savedBoundsBeforePiP, true);
    isMiniPiP = false;
  }
  mainWindow.webContents.send('win:state', { maximized: mainWindow.isMaximized(), fullscreen: mainWindow.isFullScreen(), alwaysOnTop: mainWindow.isAlwaysOnTop(), minimized: mainWindow.isMinimized(), miniPiP: isMiniPiP });
  return isMiniPiP;
});

ipcMain.handle('app:initial-files', () => initialFiles);

ipcMain.handle('fs:drives', () => {
  const drives = [];
  if (process.platform === 'win32') {
    for (let code = 67; code <= 90; code++) {
      const letter = String.fromCharCode(code) + ':\\';
      try { if (fs.existsSync(letter)) drives.push({ name: `Local Drive (${letter.slice(0, 2)})`, path: letter }); } catch {}
    }
  } else {
    drives.push({ name: 'Home Volume', path: os.homedir() });
  }
  return drives;
});

ipcMain.handle('fs:default-folders', () => {
  const list = [];
  for (const [label, p] of [['Videos', app.getPath('videos')], ['Downloads', app.getPath('downloads')], ['Music', app.getPath('music')], ['Desktop', app.getPath('desktop')]]) {
    if (p && fs.existsSync(p)) list.push({ label, path: p });
  }
  return list;
});

ipcMain.handle('dialog:pick-folder', async () => {
  const res = await dialog.showOpenDialog(mainWindow, { title: 'Add Media Folder', properties: ['openDirectory', 'multiSelections'] });
  return res.canceled ? [] : res.filePaths;
});
ipcMain.handle('dialog:pick-media', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Open Video or Audio Files',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'All Media Files', extensions: [...VIDEO_EXTS, ...AUDIO_EXTS].map(e => e.slice(1)) }, { name: 'All Files', extensions: ['*'] }]
  });
  return res.canceled ? [] : res.filePaths;
});
ipcMain.handle('dialog:pick-subtitle', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Load External Subtitle', properties: ['openFile'],
    filters: [{ name: 'Subtitle Files', extensions: [...SUB_EXTS].map(e => e.slice(1)) }, { name: 'All Files', extensions: ['*'] }]
  });
  return res.canceled || !res.filePaths[0] ? null : res.filePaths[0];
});
ipcMain.handle('dialog:pick-codec', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Custom Codec (ffmpeg.exe)', properties: ['openFile'],
    filters: [{ name: 'FFmpeg Executable', extensions: process.platform === 'win32' ? ['exe'] : ['*'] }]
  });
  if (res.canceled || !res.filePaths[0]) return null;
  customFfmpegPath = res.filePaths[0];
  return customFfmpegPath;
});

async function scanDirectoryAsync(rootPath, maxDepth = 4) {
  // Bounded parallel breadth-first scan: responsive during large-library imports without
  // flooding the disk with thousands of simultaneous metadata requests.
  const results = [];
  const queue = [{ path: rootPath, depth: 0 }];
  let cursor = 0;
  const workerCount = Math.min(4, Math.max(1, os.cpus().length - 1));

  const worker = async () => {
    while (cursor < queue.length) {
      const job = queue[cursor++];
      let entries = [];
      try { entries = await fs.promises.readdir(job.path, { withFileTypes: true }); } catch { continue; }
      const media = [];
      for (const entry of entries) {
        if (entry.name.startsWith('.') || entry.name === '$RECYCLE.BIN' || entry.name === 'System Volume Information') continue;
        const full = path.join(job.path, entry.name);
        if (entry.isDirectory() && job.depth < maxDepth) queue.push({ path: full, depth: job.depth + 1 });
        else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase();
          if (VIDEO_EXTS.has(ext) || AUDIO_EXTS.has(ext)) media.push({ entry, full, ext });
        }
      }

      // Keep metadata I/O in small batches; never block the Electron main event loop.
      for (let i = 0; i < media.length; i += 32) {
        const batch = media.slice(i, i + 32);
        const rows = await Promise.all(batch.map(async ({ entry, full, ext }) => {
          try {
            const st = await fs.promises.stat(full);
            const token = registerMediaToken(full, st.size);
            return {
              id: crypto.createHash('md5').update(full).digest('hex'),
              name: entry.name, title: entry.name.replace(/\.[^.]+$/, ''),
              path: full, previewUrl: `http://127.0.0.1:${mediaServerPort}/stream?t=${token}&mode=HW`,
              folder: path.dirname(full), folderName: path.basename(path.dirname(full)) || path.dirname(full),
              ext: ext.slice(1).toUpperCase(), kind: VIDEO_EXTS.has(ext) ? 'video' : 'audio',
              size: st.size, mtime: st.mtimeMs
            };
          } catch { return null; }
        }));
        for (const row of rows) if (row) results.push(row);
      }
    }
  };

  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

ipcMain.handle('fs:scan-folders', async (_, folders) => {
  const seen = new Set(), items = [];
  for (const folder of folders || []) {
    for (const item of await scanDirectoryAsync(folder, 4)) {
      if (!seen.has(item.path)) { seen.add(item.path); items.push(item); }
    }
  }
  return items;
});
ipcMain.handle('fs:read-text', async (_, filePath) => {
  if (!filePath) return null;
  try { return await fs.promises.readFile(filePath, 'utf8'); } catch { return null; }
});
ipcMain.handle('fs:find-subs', async (_, videoPath) => {
  if (!videoPath) return [];
  const dir = path.dirname(videoPath), base = path.basename(videoPath, path.extname(videoPath)).toLowerCase();
  try {
    const names = await fs.promises.readdir(dir);
    return names.filter(name => {
      const ext = path.extname(name).toLowerCase();
      return SUB_EXTS.has(ext) && name.toLowerCase().startsWith(base);
    }).map(name => ({ name, path: path.join(dir, name), ext: path.extname(name).slice(1).toUpperCase(), embedded: false }));
  } catch { return []; }
});

// Non-blocking Async Embedded Subtitles IPC (ZERO Main-Process freezing!)
ipcMain.handle('media:list-embedded-subs', async (_, videoPath) => {
  return embeddedSubs.listEmbeddedSubtitles(videoPath, resolveFfmpegBinary());
});
ipcMain.handle('media:extract-embedded-sub', async (_, { videoPath, track }) => {
  return embeddedSubs.extractEmbeddedSubtitle(videoPath, track, resolveFfmpegBinary());
});

ipcMain.handle('media:stream-url', async (_, { filePath, mode }) => {
  if (!filePath) return null;
  try {
    const stat = await fs.promises.stat(filePath);
    if (!stat.isFile()) return null;
    const token = registerMediaToken(filePath, stat.size);
    return `http://127.0.0.1:${mediaServerPort}/stream?t=${token}&mode=${encodeURIComponent(mode === 'TRANSCODE' ? 'TRANSCODE' : (mode || 'HW'))}`;
  } catch { return null; }
});
ipcMain.handle('media:probe-codec', (_, customPath) => {
  if (customPath) customFfmpegPath = customPath;
  const bin = resolveFfmpegBinary(customPath);
  return { available: Boolean(bin), path: bin || '' };
});

ipcMain.handle('media:probe-file', async (_, filePath) => {
  if (!filePath) return null;
  let stat;
  try { stat = await fs.promises.stat(filePath); } catch { return null; }
  const result = { path:filePath, size:stat.size, created:stat.birthtimeMs, modified:stat.mtimeMs, ext:path.extname(filePath).slice(1).toUpperCase(), duration:0, format:'', bitRate:0, videoCodec:'', audioCodec:'', width:0, height:0, channels:0, sampleRate:0 };
  const ff = resolveFfmpegBinary(customFfmpegPath);
  if (!ff) return result;
  let probe = ff;
  if (path.isAbsolute(ff)) probe = path.join(path.dirname(ff), process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe');
  else probe = process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe';
  try {
    const { stdout } = await execFileAsync(probe, [
      '-v','error','-show_entries',
      'format=format_name,duration,bit_rate:stream=codec_type,codec_name,width,height,bit_rate,channels,sample_rate',
      '-of','json',filePath
    ], { encoding:'utf8', timeout:4500, maxBuffer:2*1024*1024 });
    const j = JSON.parse(stdout || '{}'), f = j.format || {};
    result.format = f.format_name || '';
    result.duration = Number(f.duration) || 0;
    result.bitRate = Number(f.bit_rate) || 0;
    for (const st of j.streams || []) {
      if (st.codec_type === 'video' && !result.videoCodec) { result.videoCodec=st.codec_name||''; result.width=Number(st.width)||0; result.height=Number(st.height)||0; if (!result.bitRate) result.bitRate=Number(st.bit_rate)||0; }
      else if (st.codec_type === 'audio' && !result.audioCodec) { result.audioCodec=st.codec_name||''; result.channels=Number(st.channels)||0; result.sampleRate=Number(st.sample_rate)||0; if (!result.bitRate) result.bitRate=Number(st.bit_rate)||0; }
    }
  } catch {}
  return result;
});

ipcMain.handle('app:relaunch', () => {
  app.relaunch();
  app.exit(0);
});

ipcMain.handle('media:demos', async () => {
  const demoDir = getUnpackedDemoDir();
  const defs = [
    { file: 'Aetheris_3D_Showcase_1080p.mp4', title: 'Aetheris 3D Showcase', kind: 'video', res: '1080p', dur: 24, thumb: 'Aetheris_3D_Showcase_1080p.jpg' },
    { file: 'Prism_Nebula_Motion.mp4', title: 'Prism Nebula Motion', kind: 'video', res: 'HD', dur: 14 },
    { file: 'Solaris_Calibration_HDR.mp4', title: 'Solaris Calibration HDR', kind: 'video', res: 'HD', dur: 14 },
    { file: 'Midnight_Plasma_Pulse.mp3', title: 'Midnight Plasma Pulse', artist: 'Aetheris Sonic Core', album: 'Obsidian Sessions', kind: 'audio', res: 'MP3 192k', dur: 36 },
    { file: 'Astral_Prism_Drift.mp3', title: 'Astral Prism Drift', artist: 'Aetheris Sonic Core', album: 'Obsidian Sessions', kind: 'audio', res: 'MP3 192k', dur: 32 }
  ];
  const out = [];
  for (const d of defs) {
    const vp = path.join(demoDir, d.file);
    try {
      const st = await fs.promises.stat(vp);
      const tok = registerMediaToken(vp, st.size);
      const thumbPath = d.thumb ? path.join(demoDir, d.thumb) : '';
      let thumbUrl = '';
      if (thumbPath) {
        try { const ts = await fs.promises.stat(thumbPath); thumbUrl = `http://127.0.0.1:${mediaServerPort}/stream?t=${registerMediaToken(thumbPath, ts.size)}`; } catch {}
      }
      out.push({
        id: 'demo-' + d.file, name: d.file, title: d.title, artist: d.artist || '', album: d.album || '',
        path: vp, previewUrl: `http://127.0.0.1:${mediaServerPort}/stream?t=${tok}&mode=HW`,
        folder: demoDir, folderName: d.kind === 'audio' ? 'Aetheris Sonic Sessions' : 'Aetheris Showcase',
        ext: path.extname(d.file).slice(1).toUpperCase(), kind: d.kind,
        size: st.size, mtime: st.mtimeMs, duration: d.dur, resolution: d.res, isDemo: true, thumbUrl
      });
    } catch {}
  }
  return out;
});

ipcMain.handle('fs:reveal', (_, fp) => { if (fp && fs.existsSync(fp)) shell.showItemInFolder(fp); });
ipcMain.handle('fs:rename', (_, { oldPath, newName }) => {
  if (!oldPath || !fs.existsSync(oldPath)) throw new Error('File not found');
  const clean = path.basename(newName).trim(); if (!clean) throw new Error('Invalid name');
  const np = path.join(path.dirname(oldPath), clean); fs.renameSync(oldPath, np); return np;
});
ipcMain.handle('fs:trash', async (_, fp) => { if (!fp || !fs.existsSync(fp)) return false; await shell.trashItem(fp); return true; });
ipcMain.handle('fs:stats', async (_, fp) => {
  if (!fp) return null;
  try { const st = await fs.promises.stat(fp); return { path:fp, size:st.size, created:st.birthtimeMs, modified:st.mtimeMs, ext:path.extname(fp).slice(1).toUpperCase() }; }
  catch { return null; }
});
ipcMain.handle('fs:save-screenshot', async (_, { dataUrl, baseName }) => {
  const dir = path.join(app.getPath('pictures'), 'Aetheris VX');
  await fs.promises.mkdir(dir, { recursive:true });
  const safe = (baseName || 'frame').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,48);
  const stamp = new Date().toISOString().replace(/[:.]/g,'-').slice(0,19);
  const out = path.join(dir, `${safe}_${stamp}.png`);
  await fs.promises.writeFile(out, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
  return out;
});

// Dedicated System Folder for Session Recordings (Videos/Aetheris VX Recordings)
function getRecordingsDir() {
  const dir = path.join(app.getPath('videos'), 'Aetheris VX Recordings');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

ipcMain.handle('fs:save-recording', async (_, { buffer, baseName }) => {
  const dir = getRecordingsDir();
  const safe = (baseName || 'clip').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,42);
  const stamp = new Date().toISOString().replace(/[:.]/g,'-').slice(0,19);
  const fileName = `${safe}_REC_${stamp}.webm`, out = path.join(dir,fileName);
  await fs.promises.writeFile(out, Buffer.from(buffer));
  const st = await fs.promises.stat(out), tok = registerMediaToken(out, st.size);
  return { id:crypto.createHash('md5').update(out).digest('hex'), name:fileName, title:fileName.replace(/\.[^.]+$/,''), path:out, previewUrl:`http://127.0.0.1:${mediaServerPort}/stream?t=${tok}&mode=HW`, folder:dir, folderName:'Aetheris VX Recordings', ext:'WEBM', kind:'video', size:st.size, mtime:st.mtimeMs, isRecording:true };
});

ipcMain.handle('fs:get-recordings', async () => {
  const dir = getRecordingsDir();
  return (await scanDirectoryAsync(dir,1)).map(x => ({ ...x, isRecording:true }));
});

ipcMain.handle('fs:parental-folders', () => {
  const list = [];
  for (const [label, key] of [['Downloads','downloads'],['Videos','videos'],['Music','music'],['Documents','documents'],['Desktop','desktop'],['Pictures','pictures']]) {
    try { const p = app.getPath(key); if (p && fs.existsSync(p)) list.push({ label, path: p, parental: true }); } catch {}
  }
  return list;
});

ipcMain.handle('fs:copy-files', async (_, { filePaths, destFolder }) => {
  if (!destFolder) throw new Error('Destination folder required');
  await fs.promises.mkdir(destFolder,{recursive:true});
  const copied=[];
  for (const src of filePaths || []) {
    try {
      const st=await fs.promises.stat(src); if (!st.isFile()) continue;
      let target=path.join(destFolder,path.basename(src));
      try { await fs.promises.access(target); const ext=path.extname(src),base=path.basename(src,ext); target=path.join(destFolder,`${base}_copy_${Date.now().toString().slice(-4)}${ext}`); } catch {}
      await fs.promises.copyFile(src,target); copied.push(target);
    } catch {}
  }
  return copied;
});

ipcMain.handle('fs:move-files', async (_, { filePaths, destFolder }) => {
  if (!destFolder) throw new Error('Destination folder required');
  await fs.promises.mkdir(destFolder,{recursive:true});
  const moved=[];
  for (const src of filePaths || []) {
    try {
      await fs.promises.access(src);
      let target=path.join(destFolder,path.basename(src));
      if (path.resolve(src)===path.resolve(target)) continue;
      try { await fs.promises.access(target); const ext=path.extname(src),base=path.basename(src,ext); target=path.join(destFolder,`${base}_${Date.now().toString().slice(-4)}${ext}`); } catch {}
      try { await fs.promises.rename(src,target); } catch { await fs.promises.copyFile(src,target); await fs.promises.unlink(src); }
      moved.push({oldPath:src,newPath:target});
    } catch {}
  }
  return moved;
});

// Real Disk-Level .avxv Vault Cloaking (Random Letters + .avxv + 64KB Header Scramble!)
ipcMain.handle('vault:cloak', (_, filePath) => {
  if (!filePath || !fs.existsSync(filePath)) throw new Error('File not found');
  const dir = path.dirname(filePath);
  const origName = path.basename(filePath);
  const origExt = path.extname(filePath).slice(1).toUpperCase() || 'MP4';
  const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let rnd = '';
  const bytes = crypto.randomBytes(18);
  for (let i = 0; i < 18; i++) rnd += letters[bytes[i] % letters.length];
  const cloakedPath = path.join(dir, `${rnd}.avxv`);
  toggleFileHeaderScramble(filePath);
  fs.renameSync(filePath, cloakedPath);
  return { cloakedPath, originalName: origName, originalExt: origExt };
});

ipcMain.handle('vault:restore', (_, { cloakedPath, originalName }) => {
  if (!cloakedPath || !fs.existsSync(cloakedPath)) throw new Error('Vault file not found');
  const dir = path.dirname(cloakedPath);
  const restoredPath = path.join(dir, path.basename(originalName || ('restored_' + Date.now() + '.mp4')));
  toggleFileHeaderScramble(cloakedPath);
  fs.renameSync(cloakedPath, restoredPath);
  return restoredPath;
});

ipcMain.handle('vault:hash', (_, text) => {
  return crypto.createHash('sha256').update('AetherisVX::Salt::2026::' + String(text || '').trim()).digest('hex');
});

ipcMain.handle('state:load', async () => {
  try { const p = getStateFilePath(); const raw = await fs.promises.readFile(p, 'utf8'); const d = JSON.parse(raw); if (d.customCodecPath) customFfmpegPath = d.customCodecPath; return d; } catch {}
  return {};
});
ipcMain.handle('state:save', async (_, state) => {
  try { if (state && state.customCodecPath) customFfmpegPath = state.customCodecPath; await fs.promises.writeFile(getStateFilePath(), JSON.stringify(state), 'utf8'); return true; } catch { return false; }
});
ipcMain.on('state:save-sync', (event, state) => {
  try { if (state && state.customCodecPath) customFfmpegPath = state.customCodecPath; fs.writeFileSync(getStateFilePath(), JSON.stringify(state), 'utf8'); event.returnValue = true; } catch { event.returnValue = false; }
});

// ---- LAN Wi-Fi Transfer (Supports Folder Drop + Direct Selected-File Beam!) ----
ipcMain.handle('lan:start', (_, arg) => {
  if (lanServer) { try { lanServer.close(); } catch {} lanServer = null; }
  const targetFolder = typeof arg === 'string' ? arg : (arg && arg.targetFolder);
  const sharedPaths = (arg && Array.isArray(arg.sharedFiles)) ? arg.sharedFiles.filter(p => typeof p === 'string' && fs.existsSync(p)) : [];
  const dropDir = targetFolder && fs.existsSync(targetFolder) ? targetFolder : path.join(app.getPath('downloads'), 'Aetheris_Transfers');
  fs.mkdirSync(dropDir, { recursive: true });
  return new Promise((resolve) => {
    lanServer = http.createServer((req, res) => {
      if (req.method === 'GET' && req.url === '/') {
        const files = fs.readdirSync(dropDir).filter(f => !f.startsWith('.')).slice(0, 40);
        const sharedHtml = sharedPaths.map((fp, i) => `<li><a href="/dl-shared/${i}">${path.basename(fp).replace(/[<>&]/g, '')}</a> <span style="opacity:.65;font-size:12px">(Ready to download)</span></li>`).join('');
        const listHtml = files.map(f => `<li><a href="/dl/${encodeURIComponent(f)}">${f.replace(/[<>&]/g, '')}</a></li>`).join('');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aetheris VX — Wi-Fi Drop</title>
          <style>body{font-family:system-ui;background:#04070f;color:#f0f7ff;padding:24px;max-width:560px;margin:auto}.card{background:#0c1324;border:1px solid #22446e;border-radius:18px;padding:22px;margin-bottom:16px}h1{margin:0 0 8px;color:#00e5ff}button{background:linear-gradient(135deg,#00e5ff,#8b5cf6);border:0;color:#04101d;padding:12px 20px;border-radius:11px;font-weight:800;width:100%;margin-top:12px;cursor:pointer}input[type=file]{width:100%;padding:12px;background:#070c18;border:1px dashed #00e5ff66;border-radius:11px;color:#fff}a{color:#00e5ff;font-weight:700}li{margin:8px 0}</style></head>
          <body>
          ${sharedPaths.length ? `<div class="card"><h1>Shared Media Ready</h1><p>Tap any file below to download straight to this device:</p><ul>${sharedHtml}</ul></div>` : ''}
          <div class="card"><h1>Aetheris VX • Wi-Fi Drop</h1><p>Send videos or music directly to your Windows 11 PC.</p>
          <input id="f" type="file" multiple><button onclick="go()">Send to PC</button><p id="st"></p><h3>Transfer Folder</h3><ul>${listHtml || '<li>Empty</li>'}</ul></div>
          <script>async function go(){const files=document.getElementById('f').files;const st=document.getElementById('st');for(const file of files){st.textContent='Sending '+file.name+'...';await fetch('/upload?name='+encodeURIComponent(file.name),{method:'POST',body:file});}st.textContent='Done!';location.reload();}</script></body></html>`);
        return;
      }
      if (req.method === 'POST' && req.url.startsWith('/upload')) {
        const u = new URL(req.url, 'http://localhost');
        const safeName = path.basename(u.searchParams.get('name') || ('transfer_' + Date.now() + '.mp4'));
        const outPath = path.join(dropDir, safeName);
        const ws = fs.createWriteStream(outPath); req.pipe(ws);
        ws.on('finish', () => { lanInfo.uploaded.unshift({ name: safeName, path: outPath, time: Date.now() }); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true })); });
        return;
      }
      if (req.method === 'GET' && req.url.startsWith('/dl-shared/')) {
        const idx = Number(req.url.slice('/dl-shared/'.length));
        const target = sharedPaths[idx];
        if (target && fs.existsSync(target)) {
          const safeName = path.basename(target).replace(/"/g, '');
          const st = fs.statSync(target);
          res.writeHead(200, { 'Content-Disposition': `attachment; filename="${safeName}"`, 'Content-Length': st.size });
          fs.createReadStream(target).pipe(res);
          return;
        }
      }
      if (req.method === 'GET' && req.url.startsWith('/dl/')) {
        const safeName = path.basename(decodeURIComponent(req.url.slice(4)));
        const target = path.join(dropDir, safeName);
        if (fs.existsSync(target)) { res.writeHead(200, { 'Content-Disposition': `attachment; filename="${safeName}"` }); fs.createReadStream(target).pipe(res); return; }
      }
      res.writeHead(404); res.end('Not found');
    });
    lanServer.listen(0, '0.0.0.0', () => {
      const baseUrl = `http://${getLocalLanIP()}:${lanServer.address().port}`;
      lanInfo = {
        active: true,
        url: baseUrl,
        folder: dropDir,
        uploaded: [],
        sharedFiles: sharedPaths.map((fp, i) => ({ name: path.basename(fp), url: `${baseUrl}/dl-shared/${i}` }))
      };
      resolve(lanInfo);
    });
  });
});
ipcMain.handle('lan:stop', () => { if (lanServer) { try { lanServer.close(); } catch {} lanServer = null; } lanInfo.active = false; return lanInfo; });
ipcMain.handle('lan:status', () => lanInfo);
