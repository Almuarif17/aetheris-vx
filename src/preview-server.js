const http = require('http');
const fs = require('fs');
const path = require('path');
const embeddedSubs = require('./embedded-subs');

const PORT = Number(process.env.PORT || 4173);
const ROOT = path.join(__dirname, 'renderer');
const PKG_PATH = path.join(__dirname, '..', 'package.json');
const DEMO_DIR = path.join(__dirname, '..', 'demo');
const ASSETS_DIR = path.join(__dirname, '..', 'assets');
const DIST_DIR = path.join(__dirname, '..', 'dist');

function readAppMeta() {
  try {
    const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
    const publishUrl = (pkg.build && pkg.build.publish && pkg.build.publish[0] && pkg.build.publish[0].url)
      || 'https://github.com/Almuarif17/aetheris-vx/releases/latest/download/';
    return {
      name: (pkg.build && pkg.build.productName) || 'Aetheris VX',
      version: String(pkg.version || '2.5.0'),
      repo: 'Almuarif17/aetheris-vx',
      repoUrl: 'https://github.com/Almuarif17/aetheris-vx',
      releaseUrl: 'https://github.com/Almuarif17/aetheris-vx/releases/latest',
      feedUrl: publishUrl
    };
  } catch {
    return {
      name: 'Aetheris VX',
      version: '2.5.0',
      repo: 'Almuarif17/aetheris-vx',
      repoUrl: 'https://github.com/Almuarif17/aetheris-vx',
      releaseUrl: 'https://github.com/Almuarif17/aetheris-vx/releases/latest',
      feedUrl: 'https://github.com/Almuarif17/aetheris-vx/releases/latest/download/'
    };
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.yml': 'text/yaml; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg', '.srt': 'text/plain; charset=utf-8',
  '.exe': 'application/vnd.microsoft.portable-executable', '.blockmap': 'application/octet-stream'
};

function serveFile(req, res, filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) { res.writeHead(404); res.end('Not Found'); return; }
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  const range = req.headers.range;

  if (range && ['.mp4', '.mkv', '.webm', '.mp3', '.flac'].includes(ext)) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    const start = match && match[1] ? parseInt(match[1], 10) : 0;
    const end = match && match[2] ? Math.min(parseInt(match[2], 10), stat.size - 1) : Math.min(start + 2 * 1024 * 1024 - 1, stat.size - 1);
    res.writeHead(206, { 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Content-Type': mime });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }
  const headers = { 'Content-Type': mime, 'Content-Length': stat.size, 'Accept-Ranges': 'bytes' };
  if (ext === '.exe') headers['Content-Disposition'] = `attachment; filename="${path.basename(filePath)}"`;
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const parsed = new URL(req.url || '/', 'http://127.0.0.1');
  const urlPath = decodeURIComponent(parsed.pathname);

  if (urlPath === '/api/app-meta') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(readAppMeta()));
    return;
  }

  if (urlPath === '/api/exe-info') {
    const meta = readAppMeta();
    const setupName = `Aetheris-VX-Setup-${meta.version}-Win11-x64.exe`;
    const setupPath = path.join(DIST_DIR, setupName);
    const exists = fs.existsSync(setupPath);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({
      exists, name: setupName, version: meta.version,
      hasBlockmap: fs.existsSync(setupPath + '.blockmap'),
      size: exists ? fs.statSync(setupPath).size : 0,
      downloadUrl: exists ? `/dist/${setupName}` : ''
    }));
    return;
  }

  if (urlPath === '/api/embedded-subs') {
    const file = path.basename(parsed.searchParams.get('file') || '');
    const full = path.join(DEMO_DIR, file);
    if (!fs.existsSync(full)) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"tracks":[]}'); return; }
    (async () => {
      const tracks = await embeddedSubs.listEmbeddedSubtitles(full, null);
      const extractIdx = parsed.searchParams.get('extract');
      if (extractIdx !== null && tracks[Number(extractIdx)]) {
        const ex = await embeddedSubs.extractEmbeddedSubtitle(full, tracks[Number(extractIdx)], null);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ track: tracks[Number(extractIdx)], ...(ex || {}) }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ tracks }));
    })().catch(() => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"tracks":[]}'); });
    return;
  }

  if (urlPath.startsWith('/demo/')) return serveFile(req, res, path.join(DEMO_DIR, path.basename(urlPath)));
  if (urlPath.startsWith('/assets/')) return serveFile(req, res, path.join(ASSETS_DIR, path.basename(urlPath)));
  if (urlPath.startsWith('/dist/')) return serveFile(req, res, path.join(DIST_DIR, path.basename(urlPath)));

  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const target = path.join(ROOT, rel);
  if (!target.startsWith(ROOT)) { res.writeHead(403); res.end('Forbidden'); return; }
  serveFile(req, res, target);
});

const initialMeta = readAppMeta();
server.listen(PORT, '0.0.0.0', () => console.log(`${initialMeta.name} v${initialMeta.version} Live Preview ready on http://0.0.0.0:${PORT}`));
