// ============================================================
//  meow-electron.js — Conecta las teclas multimedia globales
//  con las funciones YA EXISTENTES de app.js
//  (playNext, playPrev, togglePlay) — sin duplicar código
// ============================================================

(function () {
  'use strict';

  if (!window.electronMedia) {
    console.log('[MeowElectron] Fuera de Electron — no se activa');
    return;
  }

  // mainAudio es `const` en app.js → no está en window,
  // pero el elemento del DOM sí se puede obtener por ID:
  const audioEl = document.getElementById('mainAudioPlayer');
  if (!audioEl) {
    console.warn('[MeowElectron] ⚠️ No se encontró #mainAudioPlayer');
    return;
  }

  // ---- 1. Teclas multimedia → funciones de app.js -------------
  window.electronMedia.onMediaKey((action) => {
    console.log('[MeowElectron] Tecla:', action);
    switch (action) {
      case 'playpause':
        if (typeof window.togglePlay === 'function') window.togglePlay();
        else audioEl.paused ? audioEl.play() : audioEl.pause();
        break;

      case 'next':
        if (typeof window.playNext === 'function') window.playNext();
        break;

      case 'prev':
        if (typeof window.playPrev === 'function') window.playPrev();
        break;

      case 'stop':
        audioEl.pause();
        audioEl.currentTime = 0;
        break;
    }
  });

  // ---- 2. Bloqueo de suspensión mientras se reproduce ---------
  audioEl.addEventListener('play',  () => window.electronMedia.notifyPlayback(true));
  audioEl.addEventListener('pause', () => window.electronMedia.notifyPlayback(false));
  audioEl.addEventListener('ended', () => window.electronMedia.notifyPlayback(false));

  console.log('[MeowElectron] ✅ Integración activa');
})();
