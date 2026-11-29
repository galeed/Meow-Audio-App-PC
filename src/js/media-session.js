// media-session.js — Integración con el panel de control multimedia del SO
// Requiere: elemento <audio> ya existente en el DOM

export function initMediaSession(audioEl, callbacks = {}) {
  if (!('mediaSession' in navigator)) {
    console.warn('[MediaSession] No soportado en este entorno');
    return;
  }

  const {
    getTrackInfo = () => null,   // () => { title, artist, album, cover }
    onNext = () => {},
    onPrev = () => {},
    onStop = () => {}
  } = callbacks;

  const updateMetadata = () => {
    const info = getTrackInfo();
    if (!info) return;

    const artworks = info.cover
      ? [96, 128, 192, 256, 384, 512].map(size => ({
          src: info.cover,
          sizes: `${size}x${size}`,
          type: 'image/png'
        }))
      : [];

    navigator.mediaSession.metadata = new MediaMetadata({
      title: info.title || 'Desconocido',
      artist: info.artist || 'Desconocido',
      album: info.album || 'Meow Audio',
      artwork: artworks
    });
  };

  // Sincronizar metadata
  audioEl.addEventListener('loadedmetadata', updateMetadata);
  audioEl.addEventListener('play', () => {
    updateMetadata();
    navigator.mediaSession.playbackState = 'playing';
  });
  audioEl.addEventListener('pause', () => {
    navigator.mediaSession.playbackState = 'paused';
  });

  // Sincronizar posición con la barra del sistema
  const syncPosition = () => {
    if (!audioEl.duration || !isFinite(audioEl.duration)) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: audioEl.duration,
        playbackRate: audioEl.playbackRate,
        position: audioEl.currentTime
      });
    } catch (e) { /* ignorar */ }
  };
  audioEl.addEventListener('timeupdate', () => {
    // throttle: solo cada ~1s
    if (!syncPosition._last || Date.now() - syncPosition._last > 900) {
      syncPosition._last = Date.now();
      syncPosition();
    }
  });

  // Acciones del panel de notificaciones / teclas multimedia
  const handlers = {
    play: () => audioEl.play(),
    pause: () => audioEl.pause(),
    previoustrack: onPrev,
    nexttrack: onNext,
    stop: () => { audioEl.pause(); audioEl.currentTime = 0; onStop(); },
    seekbackward: (d) => { audioEl.currentTime = Math.max(0, audioEl.currentTime - (d.seekOffset || 10)); },
    seekforward: (d) => { audioEl.currentTime = Math.min(audioEl.duration || 0, audioEl.currentTime + (d.seekOffset || 10)); },
    seekto: (d) => { if (d.seekTime != null) audioEl.currentTime = d.seekTime; }
  };

  for (const [action, fn] of Object.entries(handlers)) {
    try { navigator.mediaSession.setActionHandler(action, fn); } catch (_) {}
  }
}
