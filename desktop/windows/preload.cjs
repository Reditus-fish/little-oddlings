const {contextBridge, ipcRenderer} = require('electron');

contextBridge.exposeInMainWorld('oddlingsDesktop', {
  postMessage: message => ipcRenderer.send('oddlings:pet', message)
});
