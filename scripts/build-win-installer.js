const { execFileSync, spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = PKG.version;
const DIST = path.join(ROOT, 'dist');
const UNPACKED = path.join(DIST, 'win-unpacked');
const ICON = path.join(ROOT, 'assets', 'icon.ico');
const NSI = path.join(ROOT, 'build', 'installer.nsi');
const OUT_NAME = `Aetheris-VX-Setup-${VERSION}-Win11-x64.exe`;
const OUT_EXE = path.join(DIST, OUT_NAME);
const BLOCKMAP = OUT_EXE + '.blockmap';
const LATEST_YML = path.join(DIST, 'latest.yml');

console.log(`\n=== Building Aetheris VX v${VERSION} Windows 11 x64 Setup Installer ===\n`);

// 1. Package unpacked Windows x64 Electron payload via electron-builder
const ebRes = spawnSync('npx', ['electron-builder', '--win', 'dir', '--x64', '--publish', 'never'], {
  cwd: ROOT,
  stdio: 'inherit'
});
if (ebRes.status !== 0) process.exit(ebRes.status || 1);

// The `dir` target does not trigger electron-builder's NSIS updater metadata hook.
// The custom NSIS script below packages this directory as-is, so create the
// runtime metadata electron-updater reads from resources/app-update.yml.
const genericPublish = (PKG.build.publish || []).find((entry) => entry.provider === 'generic' && entry.url);
if (!genericPublish) {
  console.error('ERROR: configure a generic publish URL in package.json before building updates.');
  process.exit(1);
}
const resourcesDir = path.join(UNPACKED, 'resources');
const updaterConfigPath = path.join(resourcesDir, 'app-update.yml');
fs.mkdirSync(resourcesDir, { recursive: true });
fs.writeFileSync(updaterConfigPath, [
  'provider: generic',
  `url: ${JSON.stringify(genericPublish.url)}`,
  `updaterCacheDirName: ${JSON.stringify(`${PKG.name}-updater`)}`,
  ''
].join('\n'), 'utf8');
console.log(`Wrote electron-updater configuration: ${updaterConfigPath}`);

// 2. Locate Linux-native makensis in electron-builder cache
const nsisRoot = path.join(os.homedir(), '.cache', 'electron-builder', 'nsis', 'nsis-3.0.4.1');
const makensis = path.join(nsisRoot, 'linux', 'makensis');
if (!fs.existsSync(makensis)) {
  console.error('ERROR: makensis not found at', makensis);
  process.exit(1);
}

console.log('\n=== Compiling Modern UI 2 NSIS Setup Wizard (LZMA Solid) ===\n');
execFileSync(makensis, [
  '-V2',
  `-DOUT_FILE=${OUT_EXE}`,
  `-DUNPACKED_DIR=${UNPACKED}`,
  `-DICON_FILE=${ICON}`,
  NSI
], {
  cwd: ROOT,
  env: { ...process.env, NSISDIR: nsisRoot },
  stdio: 'inherit'
});

// 3. Generate Differential Blockmap + latest.yml for Incremental Delta Updates!
console.log('\n=== Generating Differential .blockmap & latest.yml for Delta Updates ===\n');
const appBuilder = path.join(ROOT, 'node_modules', 'app-builder-bin', 'linux', 'x64', 'app-builder');
let sha512 = '';
let size = fs.statSync(OUT_EXE).size;

if (fs.existsSync(appBuilder)) {
  const bmOut = execFileSync(appBuilder, ['blockmap', '--input', OUT_EXE, '--output', BLOCKMAP], { encoding: 'utf8' });
  try {
    const parsed = JSON.parse(bmOut.trim());
    sha512 = parsed.sha512 || '';
    size = parsed.size || size;
  } catch {}
}
if (!sha512) {
  sha512 = crypto.createHash('sha512').update(fs.readFileSync(OUT_EXE)).digest('base64');
}

const yml = [
  `version: ${VERSION}`,
  `files:`,
  `  - url: ${OUT_NAME}`,
  `    sha512: ${sha512}`,
  `    size: ${size}`,
  `path: ${OUT_NAME}`,
  `sha512: ${sha512}`,
  `releaseDate: '${new Date().toISOString()}'`,
  ``
].join('\n');
fs.writeFileSync(LATEST_YML, yml, 'utf8');

console.log(`\nSUCCESS!`);
console.log(`  Setup Installer : ${OUT_EXE} (${(size / (1024 * 1024)).toFixed(1)} MB)`);
console.log(`  Delta Blockmap  : ${BLOCKMAP} (${fs.existsSync(BLOCKMAP) ? (fs.statSync(BLOCKMAP).size / 1024).toFixed(1) + ' KB' : 'N/A'})`);
console.log(`  Release Manifest: ${LATEST_YML}\n`);
