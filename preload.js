// ============================================================
//  preload.js — Puente seguro Electron main ↔ renderer
//  Debe estar en la misma carpeta que main.js
// ============================================================
const { contextBridge, ipcRenderer } = require('electron');

console.log('[PRELOAD] Cargando...');

contextBridge.exposeInMainWorld('electronMedia', {
  /**
   * Suscribe un callback a las teclas multimedia globales.
   * @param {(action: 'playpause'|'next'|'prev'|'stop') => void} cb
   */
  onMediaKey: (cb) => {
    if (typeof cb !== 'function') {
      console.warn('[PRELOAD] onMediaKey: callback inválido');
      return;
    }
    ipcRenderer.on('media-key', (_e, action) => cb(action));
  },

  /**
   * Informa al main si hay reproducción activa.
   * @param {boolean} isPlaying
   */
  notifyPlayback: (isPlaying) => {
    ipcRenderer.send('playback:state', !!isPlaying);
  }
});

console.log('[PRELOAD] ✅ electronMedia expuesto');
