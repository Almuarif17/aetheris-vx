const { execFileSync, spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = PKG.version;
// Ensure NSIS fallback and index.html initial metadata always match package.json
try { execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'sync-version.js')], { stdio: 'inherit' }); } catch {}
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

// 1b. Strip unused Chromium locale .pak files (keep en-US.pak only — saves ~15-20 MB unpacked!)
const localesDir = path.join(UNPACKED, 'locales');
if (fs.existsSync(localesDir)) {
  let removedCount = 0;
  for (const f of fs.readdirSync(localesDir)) {
    if (f !== 'en-US.pak') {
      try { fs.unlinkSync(path.join(localesDir, f)); removedCount++; } catch {}
    }
  }
  console.log(`Stripped ${removedCount} unused Electron locale files (kept en-US.pak)`);
}

// 1c. Guarantee resources/app-update.yml exists inside unpacked payload for electron-updater!
const resourcesDir = path.join(UNPACKED, 'resources');
fs.mkdirSync(resourcesDir, { recursive: true });
const publishUrl = (PKG.build && PKG.build.publish && PKG.build.publish[0] && PKG.build.publish[0].url)
  || 'https://github.com/Almuarif17/aetheris-vx/releases/latest/download/';
const appUpdateYml = [
  `provider: generic`,
  `url: ${publishUrl}`,
  `updaterCacheDirName: aetheris-vx-updater`,
  ``
].join('\n');
fs.writeFileSync(path.join(resourcesDir, 'app-update.yml'), appUpdateYml, 'utf8');
console.log('Generated resources/app-update.yml ->', publishUrl);

// 2. Locate Linux-native makensis (electron-builder cache or system /usr/bin/makensis)
const nsisRoot = path.join(os.homedir(), '.cache', 'electron-builder', 'nsis', 'nsis-3.0.4.1');
const cachedMakensis = path.join(nsisRoot, 'linux', 'makensis');
const useCached = fs.existsSync(cachedMakensis);
const makensis = useCached ? cachedMakensis : 'makensis';
const nsisEnv = useCached ? { ...process.env, NSISDIR: nsisRoot } : { ...process.env };

console.log('\n=== Compiling Modern UI 2 NSIS Setup Wizard (Per-File LZMA for Optimal Delta Patches) ===\n');
execFileSync(makensis, [
  '-V2',
  `-DAPP_VERSION=${VERSION}`,
  `-DOUT_FILE=${OUT_EXE}`,
  `-DUNPACKED_DIR=${UNPACKED}`,
  `-DICON_FILE=${ICON}`,
  NSI
], {
  cwd: ROOT,
  env: nsisEnv,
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
