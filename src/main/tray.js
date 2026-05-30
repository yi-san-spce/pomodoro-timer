const { Tray, Menu, nativeImage } = require('electron');
const path = require('path');

let tray = null;
let trayMenu = null;
let isPlayStateRunning = false;

function createTrayIcon() {
  // Try loading from file first
  const iconPath = path.join(__dirname, '..', '..', 'assets', 'tray-icon.png');
  try {
    const img = nativeImage.createFromPath(iconPath);
    if (!img.isEmpty()) return img.resize({ width: 16, height: 16 });
  } catch (e) { /* fall through */ }

  // Fallback: generate a simple 16x16 red circle icon from SVG
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="7" fill="#ff6b6b"/>
    <circle cx="6" cy="6" r="2" fill="#ffaaaa" opacity="0.5"/>
  </svg>`;
  const buf = Buffer.from(svg);
  return nativeImage.createFromBuffer(buf, { width: 16, height: 16 });
}

function setupTray(mainWindow) {
  const trayImage = createTrayIcon();

  tray = new Tray(trayImage);
  tray.setToolTip('🍅 番茄钟');

  buildMenu(mainWindow);

  // Double-click restores window
  tray.on('double-click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.focus();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });
}

function buildMenu(mainWindow) {
  const alwaysOnTop = mainWindow ? mainWindow.isAlwaysOnTop() : false;

  const template = [
    {
      label: isPlayStateRunning ? '⏸ 暂停' : '▶ 开始',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
          mainWindow.webContents.executeJavaScript(
            `window.__trayTogglePlay && window.__trayTogglePlay()`
          );
        }
      },
    },
    {
      label: '⏭ 跳过',
      click: () => {
        if (mainWindow) {
          mainWindow.webContents.executeJavaScript(
            `window.__traySkip && window.__traySkip()`
          );
        }
      },
    },
    { type: 'separator' },
    {
      label: alwaysOnTop ? '📌 窗口置顶 ✓' : '📌 窗口置顶 ✗',
      click: () => {
        if (mainWindow) {
          const newState = !mainWindow.isAlwaysOnTop();
          mainWindow.setAlwaysOnTop(newState);
          buildMenu(mainWindow); // rebuild to update label
        }
      },
    },
    { type: 'separator' },
    {
      label: '显示窗口',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: '退出',
      click: () => {
        const { app } = require('electron');
        app.quit();
      },
    },
  ];

  trayMenu = Menu.buildFromTemplate(template);
  tray.setContextMenu(trayMenu);
}

function updateTrayPlayState(isRunning) {
  isPlayStateRunning = isRunning;
  const win = require('electron').BrowserWindow.getAllWindows()[0];
  if (win) {
    buildMenu(win);
  }
}

module.exports = { setupTray, updateTrayPlayState };
