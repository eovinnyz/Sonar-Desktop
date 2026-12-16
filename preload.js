// Avisa o site que está rodando no app de Windows (liga a barra de título própria)
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('SonarDesktop', { titlebar: true });
