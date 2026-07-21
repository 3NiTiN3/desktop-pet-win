const { app, BrowserWindow, Tray, Menu, nativeImage, screen } = require('electron');
const path = require('path');
const { uIOhook } = require('uiohook-napi');

let tray = null;
let petWindow = null;

function createPetWindow() {
  const { bounds } = screen.getPrimaryDisplay();

  petWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    movable: false,
    focusable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    fullscreenable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  });

  petWindow.setAlwaysOnTop(true, 'screen-saver');
  petWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  // Click-through: this window never intercepts real clicks. We find out
  // about clicks separately, via the global OS-level listener below.
  petWindow.setIgnoreMouseEvents(true);

  petWindow.loadFile('pet.html');
}

function createTray() {
  // Unlike macOS, Windows tray icons need a real image -- there's no
  // text-only fallback via setTitle(). Swap tray-icon.png for your own art.
  const icon = nativeImage.createFromPath(path.join(__dirname, 'tray-icon.png'));
  tray = new Tray(icon);
  const menu = Menu.buildFromTemplate([
    { label: 'Quit', click: () => app.quit() },
  ]);
  tray.setToolTip('Desktop Pet');
  tray.setContextMenu(menu);
}

function startClickListener() {
  uIOhook.on('click', (e) => {
    if (!petWindow) return;

    // Windows global mouse hooks report coordinates that already line up
    // with Electron's screen/DIP coordinate space in the common case
    // (single monitor, standard scaling). Mixed-DPI multi-monitor setups
    // can occasionally need adjustment -- if the pet consistently lands
    // off-target on your setup, this is the first place to look.
    petWindow.webContents.send('screen-click', { x: e.x, y: e.y });
  });

  uIOhook.start();
}

app.whenReady().then(() => {
  createTray();
  createPetWindow();
  startClickListener();
});

app.on('window-all-closed', (e) => {
  // Keep running in the tray even with no windows open.
  e.preventDefault();
});

app.on('before-quit', () => {
  uIOhook.stop();
});
