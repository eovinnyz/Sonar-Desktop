// Sonar para Windows: abre o site do Sonar numa janela própria.
// Para trocar o endereço, mude SONAR_URL abaixo.
const { app, BrowserWindow, shell, Menu, globalShortcut, session } = require('electron');
const path = require('path');
const fs = require('fs');

const SONAR_URL = 'https://eovinnyz.github.io/Sonar-App/';

// Teclas de mídia do teclado/fone funcionam com a Media Session do Sonar
app.commandLine.appendSwitch('enable-features', 'HardwareMediaKeyHandling,MediaSessionService');
// Deixa a música tocar sem exigir clique antes
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

if (!app.requestSingleInstanceLock()) app.quit();

let win;
const stateFile = () => path.join(app.getPath('userData'), 'janela.json');
function lerEstado() {
  try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch (e) { return {}; }
}
function salvarEstado() {
  if (!win || win.isDestroyed()) return;
  try {
    const b = win.getNormalBounds();
    fs.writeFileSync(stateFile(), JSON.stringify({ ...b, max: win.isMaximized() }));
  } catch (e) {}
}

function criarJanela() {
  const s = lerEstado();
  win = new BrowserWindow({
    width: s.width || 1360, height: s.height || 840, x: s.x, y: s.y,
    minWidth: 900, minHeight: 600,
    backgroundColor: '#161719',
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#101113', symbolColor: '#ffffff', height: 44 },
    title: 'Sonar',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false }
  });
  if (s.max) win.maximize();

  // Parece um Chrome comum (sem a palavra "Electron")
  const ua = win.webContents.getUserAgent().replace(/\s?Electron\/\S+/, '').replace(/\s?sonar-desktop\/\S+/, '');
  win.webContents.setUserAgent(ua);

  win.loadURL(SONAR_URL);
  win.webContents.on('did-fail-load', (_e, code, _d, url, isMain) => {
    if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'));
  });

  // Links para fora do Sonar abrem no navegador padrão
  win.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const h = new URL(url).hostname;
      if (h.endsWith('eovinnyz.github.io')) return { action: 'allow' };
      // Login do Google abre numa janelinha DENTRO do app (assim ela consegue voltar a conta para o Sonar)
      if (h === 'accounts.google.com' || h.endsWith('.google.com') || h.endsWith('.gstatic.com')) {
        return { action: 'allow', overrideBrowserWindowOptions: { parent: win, width: 520, height: 700, autoHideMenuBar: true, title: 'Entrar com o Google' } };
      }
    } catch (e) {}
    shell.openExternal(url);
    return { action: 'deny' };
  });

  win.on('close', salvarEstado);
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  // O Google recusa login em navegador "embutido": tira "Electron" do user agent de todas as janelas, inclusive a do login
  session.defaultSession.webRequest.onBeforeSendHeaders((details, cb) => {
    const h = details.requestHeaders;
    if (h['User-Agent']) h['User-Agent'] = h['User-Agent'].replace(/\s?Electron\/\S+/, '').replace(/\s?sonar-desktop\/\S+/, '');
    cb({ requestHeaders: h });
  });
  criarJanela();
  // F11 tela cheia, Ctrl+R recarregar
  globalShortcut.register('F11', () => { if (win && win.isFocused()) win.setFullScreen(!win.isFullScreen()); });
  globalShortcut.register('CommandOrControl+R', () => { if (win && win.isFocused()) win.loadURL(SONAR_URL); });
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) criarJanela(); });
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
