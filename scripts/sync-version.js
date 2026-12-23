// Single-Source-of-Truth Version Synchronizer for Aetheris VX
// Reads "version" from package.json and syncs installer.nsi fallback, index.html title/badge, and logs status.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const version = String(pkg.version || '').trim();
if (!version) {
  console.error('Could not read version from package.json');
  process.exit(1);
}

const updates = [];

// 1. Sync build/installer.nsi default fallback
const nsiPath = path.join(ROOT, 'build', 'installer.nsi');
if (fs.existsSync(nsiPath)) {
  const nsi = fs.readFileSync(nsiPath, 'utf8');
  const next = nsi.replace(/!define APP_VERSION "[^"]+"/, `!define APP_VERSION "${version}"`);
  if (next !== nsi) {
    fs.writeFileSync(nsiPath, next, 'utf8');
    updates.push('build/installer.nsi');
  }
}

// 2. Sync src/renderer/index.html initial static title & sidebar badge (also dynamically updated at runtime!)
const htmlPath = path.join(ROOT, 'src', 'renderer', 'index.html');
if (fs.existsSync(htmlPath)) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const next = html
    .replace(/<title>Aetheris VX [^<]*<\/title>/, `<title>Aetheris VX v${version} — Next-Gen 3D Media &amp; Sonic Engine</title>`)
    .replace(/(id="env-badge">)v?[0-9]+\.[0-9]+\.[0-9]+([^<]*<\/div>)/, `$1v${version}$2`);
  if (next !== html) {
    fs.writeFileSync(htmlPath, next, 'utf8');
    updates.push('src/renderer/index.html');
  }
}

console.log(`[sync-version] Aetheris VX version = v${version}${updates.length ? ' • synced: ' + updates.join(', ') : ' • already in sync'}`);
