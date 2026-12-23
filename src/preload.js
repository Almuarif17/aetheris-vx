const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('aetherisDesktop', {
  isDesktop: true,
  platform: process.platform,
  arch: process.arch,

  // App Version & Delta Auto-Updater
  getAppVersion: () => ipcRenderer.invoke('app:version'),
  getAppMeta: () => ipcRenderer.invoke('app:meta'),
  checkForUpdates: (feedUrl) => ipcRenderer.invoke('updater:check', feedUrl),
  downloadUpdate: () => ipcRenderer.invoke('updater:download'),
  installUpdateNow: () => ipcRenderer.invoke('updater:install'),
  onUpdateStatus: (cb) => ipcRenderer.on('updater:status', (_, payload) => cb(payload)),

  // Window controls & Native Windows 11 Titlebar Overlay Sync
  setTitleBarTheme: (opts) => ipcRenderer.invoke('win:set-titlebar-theme', opts),
  minimize: () => ipcRenderer.invoke('win:minimize'),
  maximize: () => ipcRenderer.invoke('win:maximize'),
  close: () => ipcRenderer.invoke('win:close'),
  openExternalUrl: (url) => ipcRenderer.invoke('shell:open-external', url),
  copyPaths: (paths) => ipcRenderer.invoke('fs:copy-paths-to-clipboard', paths),
  copyFileObjects: (paths) => ipcRenderer.invoke('fs:copy-file-objects', paths),
  setFullscreen: (flag) => ipcRenderer.invoke('win:fullscreen', flag),
  isFullscreen: () => ipcRenderer.invoke('win:is-fullscreen'),
  setAlwaysOnTop: (flag) => ipcRenderer.invoke('win:always-on-top', flag),
  toggleMiniPiP: (enable) => ipcRenderer.invoke('win:mini-pip', enable),
  onWindowState: (cb) => ipcRenderer.on('win:state', (_, data) => cb(data)),

  // Startup / Open-with args
  onOpenFile: (cb) => ipcRenderer.on('app:open-file', (_, filePath) => cb(filePath)),
  getInitialFiles: () => ipcRenderer.invoke('app:initial-files'),

  // Filesystem & Media Library
  getSystemDrives: () => ipcRenderer.invoke('fs:drives'),
  getDefaultFolders: () => ipcRenderer.invoke('fs:default-folders'),
  pickFolder: () => ipcRenderer.invoke('dialog:pick-folder'),
  pickMediaFiles: () => ipcRenderer.invoke('dialog:pick-media'),
  pickSubtitleFile: () => ipcRenderer.invoke('dialog:pick-subtitle'),
  pickCustomCodec: () => ipcRenderer.invoke('dialog:pick-codec'),
  scanFolders: (folders) => ipcRenderer.invoke('fs:scan-folders', folders),
  readTextFile: (filePath) => ipcRenderer.invoke('fs:read-text', filePath),
  findCompanionSubtitles: (videoPath) => ipcRenderer.invoke('fs:find-subs', videoPath),
  listEmbeddedSubtitles: (videoPath) => ipcRenderer.invoke('media:list-embedded-subs', videoPath),
  extractEmbeddedSubtitle: (videoPath, track) => ipcRenderer.invoke('media:extract-embedded-sub', { videoPath, track }),
  getStreamUrl: (filePath, mode) => ipcRenderer.invoke('media:stream-url', { filePath, mode }),
  probeCodecStatus: (customPath) => ipcRenderer.invoke('media:probe-codec', customPath),
  probeMediaFile: (filePath) => ipcRenderer.invoke('media:probe-file', filePath),
  relaunchApp: () => ipcRenderer.invoke('app:relaunch'),
  getDemoMediaList: () => ipcRenderer.invoke('media:demos'),

  // File Management, Copy/Cut, Vault (.avxv) & Recordings
  revealInExplorer: (filePath) => ipcRenderer.invoke('fs:reveal', filePath),
  renameFile: (oldPath, newName) => ipcRenderer.invoke('fs:rename', { oldPath, newName }),
  trashFile: (filePath) => ipcRenderer.invoke('fs:trash', filePath),
  copyFiles: (filePaths, destFolder) => ipcRenderer.invoke('fs:copy-files', { filePaths, destFolder }),
  moveFiles: (filePaths, destFolder) => ipcRenderer.invoke('fs:move-files', { filePaths, destFolder }),
  getParentalFolders: () => ipcRenderer.invoke('fs:parental-folders'),
  getFileStats: (filePath) => ipcRenderer.invoke('fs:stats', filePath),
  saveScreenshot: (dataUrl, baseName) => ipcRenderer.invoke('fs:save-screenshot', { dataUrl, baseName }),
  saveRecording: (arrayBuffer, baseName) => ipcRenderer.invoke('fs:save-recording', { buffer: Buffer.from(arrayBuffer), baseName }),
  getRecordings: () => ipcRenderer.invoke('fs:get-recordings'),
  vaultCloakFile: (filePath) => ipcRenderer.invoke('vault:cloak', filePath),
  vaultRestoreFile: (cloakedPath, originalName) => ipcRenderer.invoke('vault:restore', { cloakedPath, originalName }),
  hashSecret: (text) => ipcRenderer.invoke('vault:hash', text),
  getPathForFile: (file) => {
    try { return webUtils && webUtils.getPathForFile ? webUtils.getPathForFile(file) : file.path || ''; }
    catch { return file.path || ''; }
  },

  // Persistent State
  loadState: () => ipcRenderer.invoke('state:load'),
  saveState: (state) => ipcRenderer.invoke('state:save', state),
  saveStateSync: (state) => ipcRenderer.sendSync('state:save-sync', state),

  // LAN File Transfer Server
  startLanShare: (opts) => ipcRenderer.invoke('lan:start', opts),
  stopLanShare: () => ipcRenderer.invoke('lan:stop'),
  getLanStatus: () => ipcRenderer.invoke('lan:status')
});
