// ============================================================
//  main.js — Meow Audio App PC
//  + Teclas multimedia globales
//  + Bloqueo de suspensión durante reproducción
// ============================================================
const {
  app,
  BrowserWindow,
  globalShortcut,
  powerSaveBlocker,
  ipcMain
} = require('electron');
const path = require('path');

// Desactiva la aceleración por hardware para evitar el parpadeo en Arch Linux
app.disableHardwareAcceleration();

// Estado global del bloqueo de suspensión
let mediaBlockerId = null;

// ------------------------------------------------------------
//  Ventana principal
// ------------------------------------------------------------
function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 950,
    minHeight: 600,
    title: "🐱 MEOW AUDIO APP PC",
    autoHideMenuBar: true,
    backgroundColor: '#0f1015',
    icon: path.join(__dirname, 'icon-512.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')   // ← AÑADIDO
    }
  });

  win.loadFile('index.html');

  // Registrar teclas multimedia cuando la ventana exista
  registerMediaShortcuts(win);

  // Abrir DevTools en desarrollo (comenta esta línea si no la quieres)
  if (!app.isPackaged) {
    win.webContents.openDevTools({ mode: 'detach' });
  }

  return win;
}

// ------------------------------------------------------------
//  Teclas multimedia globales
// ------------------------------------------------------------
function registerMediaShortcuts(win) {
  const send = (action) => () => {
    console.log('[MEDIA] Tecla:', action);
    if (win && !win.isDestroyed()) {
      win.webContents.send('media-key', action);
    }
  };

  try {
    const results = {
      MediaPlayPause:     globalShortcut.register('MediaPlayPause',     send('playpause')),
      MediaNextTrack:     globalShortcut.register('MediaNextTrack',     send('next')),
      MediaPreviousTrack: globalShortcut.register('MediaPreviousTrack', send('prev')),
      MediaStop:          globalShortcut.register('MediaStop',          send('stop'))
    };
    for (const [key, ok] of Object.entries(results)) {
      console.log(`[MEDIA] ${key}: ${ok ? '✅' : '❌ (ya en uso por otra app)'}`);
    }
  } catch (err) {
    console.warn('[MEDIA] ⚠️ Error registrando atajos:', err.message);
  }
}

// ------------------------------------------------------------
//  IPC: bloqueo de suspensión mientras suena música
// ------------------------------------------------------------
ipcMain.on('playback:state', (_e, isPlaying) => {
  if (isPlaying && mediaBlockerId === null) {
    mediaBlockerId = powerSaveBlocker.start('prevent-app-suspension');
    console.log('[MEDIA] 🔒 Suspensión bloqueada');
  } else if (!isPlaying && mediaBlockerId !== null) {
    powerSaveBlocker.stop(mediaBlockerId);
    mediaBlockerId = null;
    console.log('[MEDIA] 🔓 Suspensión liberada');
  }
});

// ------------------------------------------------------------
//  Ciclo de vida de la app
// ------------------------------------------------------------
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (mediaBlockerId !== null) {
    powerSaveBlocker.stop(mediaBlockerId);
    mediaBlockerId = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
