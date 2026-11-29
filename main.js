const { app, BrowserWindow, globalShortcut, powerSaveBlocker, ipcMain } = require('electron');

let blockerId = null;

function registerMediaKeys(win) {
  const send = (action) => () => win.webContents.send('media-key', action);

  globalShortcut.register('MediaPlayPause', send('playpause'));
  globalShortcut.register('MediaNextTrack', send('next'));
  globalShortcut.register('MediaPreviousTrack', send('prev'));
  globalShortcut.register('MediaStop', send('stop'));
}

// Evita que el sistema suspenda mientras hay reproducción
ipcMain.on('playback:state', (_e, isPlaying) => {
  if (isPlaying && blockerId === null) {
    blockerId = powerSaveBlocker.start('prevent-app-suspension');
  } else if (!isPlaying && blockerId !== null) {
    powerSaveBlocker.stop(blockerId);
    blockerId = null;
  }
});

app.whenReady().then(() => {
  const win = new BrowserWindow({ /* tus opciones actuales */ });
  registerMediaKeys(win);
});

app.on('will-quit', () => globalShortcut.unregisterAll());
function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 950,
    minHeight: 600,
    title: "🐱 MEOW AUDIO APP PC",
    autoHideMenuBar: true,
    backgroundColor: '#0f1015', // <--- AÑADE ESTO
    icon: path.join(__dirname, 'icon-512.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Carga tu archivo HTML principal
  win.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
