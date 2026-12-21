const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hukumdarDesktop', {
  isDesktop: true,
  platform: process.platform,
  getInfo: () => ipcRenderer.invoke('desktop:get-info'),
  toggleFullscreen: () => ipcRenderer.invoke('desktop:toggle-fullscreen'),
  quitApp: () => ipcRenderer.invoke('desktop:quit'),
  readSave: () => ipcRenderer.invoke('desktop:read-save'),
  writeSave: (rawJson) => ipcRenderer.invoke('desktop:write-save', rawJson),
});
