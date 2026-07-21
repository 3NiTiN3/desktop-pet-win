const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('petAPI', {
  onScreenClick: (callback) => {
    ipcRenderer.on('screen-click', (_event, coords) => callback(coords));
  },
});
