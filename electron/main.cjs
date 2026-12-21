const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const APP_TITLE = 'Hükümdar — Dünya Haritası Strateji Oyunu';
const SAVE_FILE_NAME = 'hukumdar_save_v7.json';

let mainWindow = null;

// Ensure single desktop game instance on Windows
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function getSaveFilePath() {
  return path.join(app.getPath('userData'), SAVE_FILE_NAME);
}

function resolveWindowIcon() {
  const candidates = [
    path.join(__dirname, 'assets', 'icon.ico'),
    path.join(__dirname, 'assets', 'icon.png'),
    path.join(__dirname, '..', 'public', 'favicon.ico'),
  ];
  for (const iconPath of candidates) {
    if (fs.existsSync(iconPath)) return iconPath;
  }
  return undefined;
}

function createMainWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1120,
    minHeight: 700,
    title: APP_TITLE,
    icon: resolveWindowIcon(),
    backgroundColor: '#0d1824',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: !app.isPackaged,
    },
  });

  if (app.isPackaged) {
    Menu.setApplicationMenu(null);
  }

  // Block external browser popups; keep gameplay self-contained inside desktop window
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) {
      shell.openExternal(url).catch(() => {});
    }
    return { action: 'deny' };
  });

  // Prevent accidental reload or pinch-zoom breakage in packaged desktop mode
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
      return;
    }
    if (app.isPackaged) {
      const blockedReload =
        input.key === 'F5' ||
        ((input.control || input.meta) && input.key.toLowerCase() === 'r');
      if (blockedReload) {
        event.preventDefault();
      }
    }
  });

  win.once('ready-to-show', () => {
    win.show();
    win.focus();
  });

  const devUrl = process.env.ELECTRON_START_URL;
  if (devUrl) {
    win.loadURL(devUrl);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  win.on('closed', () => {
    mainWindow = null;
  });

  mainWindow = win;
}

// Native Desktop IPC Bridge
ipcMain.handle('desktop:get-info', () => ({
  isDesktop: true,
  platform: process.platform,
  version: app.getVersion(),
  isFullscreen: mainWindow ? mainWindow.isFullScreen() : false,
}));

ipcMain.handle('desktop:toggle-fullscreen', () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});

ipcMain.handle('desktop:quit', () => {
  app.quit();
});

ipcMain.handle('desktop:read-save', () => {
  try {
    const filePath = getSaveFilePath();
    if (!fs.existsSync(filePath)) return null;
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
});

ipcMain.handle('desktop:write-save', (_event, rawJson) => {
  try {
    if (typeof rawJson !== 'string' || rawJson.length > 25_000_000) return false;
    fs.writeFileSync(getSaveFilePath(), rawJson, 'utf8');
    return true;
  } catch {
    return false;
  }
});

app.whenReady().then(() => {
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
