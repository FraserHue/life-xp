// The only bridge between the dashboard and the desktop. It hands the page
// three functions as window.desktop, and nothing else from Electron or Node.
// Their types are in src/desktop.ts.
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  changeSetting: (name, value) => ipcRenderer.invoke('settings:change', name, value),
  onSettingsChanged: (callback) => {
    const listener = (_event, settings) => callback(settings)
    ipcRenderer.on('settings:changed', listener)
    return () => ipcRenderer.off('settings:changed', listener)
  },
})
