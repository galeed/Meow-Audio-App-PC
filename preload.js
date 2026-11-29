const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronMedia', {
  onMediaKey: (cb) => ipcRenderer.on('media-key', (_e, action) => cb(action)),
  notifyPlayback: (isPlaying) => ipcRenderer.send('playback:state', isPlaying)
});
