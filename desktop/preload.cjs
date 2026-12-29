const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('hem47', {
  confirmMode: (keep) => ipcRenderer.invoke('display', keep ? 'keep' : 'revert'),
  quit: () => ipcRenderer.invoke('display', 'quit'),
  toggle: () => ipcRenderer.invoke('display', 'fullscreen'),
  border: () => ipcRenderer.invoke('display', 'border'),
})
