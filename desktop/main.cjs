'use strict';
const {app, BrowserWindow, Menu, shell} = require('electron');
const path = require('node:path');
const fs = require('node:fs');

let gameWindow;
const GAME_HTML = path.join(__dirname, 'game', 'index.html');

function openGame() {
  if (!fs.existsSync(GAME_HTML)) {
    throw new Error('No se encuentra el juego local (game/index.html). Descarga el ejecutable completo.');
  }
  gameWindow = new BrowserWindow({
    title: 'Después del Timbre',
    width: 1400,
    height: 900,
    minWidth: 850,
    minHeight: 575,
    backgroundColor: '#080c0e',
    show: false,
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      devTools: false,
      spellcheck: false,
      backgroundThrottling: false
    }
  });

  // Los siete finales, campanadas y guardados son exactamente el juego offline.
  gameWindow.loadFile(GAME_HTML);
  gameWindow.once('ready-to-show', () => gameWindow?.show());
  gameWindow.webContents.on('did-fail-load', (_ev, code, message, url, mainFrame) => {
    if (mainFrame) {
      console.error('Error cargando el juego:', code, message, url);
      if (process.env.DDT_DESKTOP_SMOKE === '1') { process.exitCode = 1; app.quit(); }
    }
  });

  // No exponer Node.js al HTML ni abrir ventanas web con privilegios.
  gameWindow.webContents.setWindowOpenHandler(({url}) => {
    if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url);
    return {action: 'deny'};
  });
  gameWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      gameWindow.setFullScreen(!gameWindow.isFullScreen());
    }
  });
  if (process.env.DDT_DESKTOP_SMOKE === '1') {
    gameWindow.webContents.once('did-finish-load', () => {
      gameWindow.webContents.executeJavaScript(
        "Boolean(document.getElementById('intro-skip') || document.getElementById('hud-stage'))"
      ).then(ok => { if (!ok) process.exitCode = 1; app.quit(); },
              () => {process.exitCode = 1; app.quit();});
    });
  }
  gameWindow.on('closed', () => {gameWindow = null;});
}

// La identidad gráfica debe coincidir entre taskbar, Dock y título de ventana.
app.setName('Después del Timbre');
if (process.platform === 'win32') app.setAppUserModelId('es.rubensteamgames.despuesdeltimbre');
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  if (process.platform === 'darwin' && app.dock) app.dock.setIcon(path.join(__dirname, 'assets', 'icon.png'));
  openGame();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) openGame(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
