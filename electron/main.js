// The desktop app. This file runs in Electron's "main process", which opens
// windows and talks to Windows. The dashboard itself is the same website code,
// built into dist-desktop/ and shown inside a window.
import { app, BrowserWindow, ipcMain, Menu, nativeImage, screen, session, shell, Tray } from 'electron'
import path from 'node:path'
import { APP_ORIGIN, registerScheme, serveApp } from './protocol.js'
import { loadState, saveState } from './state.js'

const APP_NAME = 'Life XP'
const here = import.meta.dirname
const iconPath = path.join(here, 'icon.ico')

// Everything you log is kept in this folder, normally
// C:\Users\you\AppData\Roaming\Life XP. It is outside the program's own folder,
// so updating or reinstalling leaves it alone. Never change this name.
// "npm run desktop" gets its own folder, so testing can't touch your real data.
app.setPath('userData', path.join(app.getPath('appData'), app.isPackaged ? APP_NAME : `${APP_NAME} (test)`))
app.setAppUserModelId('com.lifexp.desktop') // must match appId in electron-builder.yml

/** @type {BrowserWindow | null} */
let mainWindow = null
/** @type {BrowserWindow | null} */
let timerWindow = null
/** @type {Tray | null} */
let tray = null
let quitting = false
const state = loadState()

// Two copies running at once could overwrite each other's data, so a second
// one only brings the first to the front.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  registerScheme()
  app.on('second-instance', showMainWindow)
  app.on('window-all-closed', () => app.quit())
  app.on('before-quit', () => {
    quitting = true
    flushData()
  })
  app.whenReady().then(start)
}

function start() {
  serveApp(path.join(here, '..', 'dist-desktop'))
  // The app needs no camera, location or similar, so refuse every request.
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, allow) => allow(false))
  buildMenu()
  registerSettings()
  updateTray()

  const startHidden = process.argv.includes('--hidden') && state.minimiseToTray
  createMainWindow(startHidden)
  if (state.floatingTimer) createTimerWindow()
}

// Chromium saves in the background a moment after each change. This writes
// anything still waiting straight away.
function flushData() {
  if (app.isReady()) session.defaultSession.flushStorageData()
}

// ---------- Windows ----------

/** The safe settings, shared by every window. */
const webPreferences = {
  preload: path.join(here, 'preload.cjs'),
  contextIsolation: true, // the page can't reach Electron's internals
  nodeIntegration: false, // the page can't use Node, such as reading files
  sandbox: true,
  backgroundThrottling: false, // the focus timer finishes on time while hidden
}

/** @param {boolean} startHidden */
function createMainWindow(startHidden) {
  const { bounds, maximized } = state.mainWindow
  const window = new BrowserWindow({
    width: 1280,
    height: 860,
    ...(isOnScreen(bounds) ? bounds : {}),
    minWidth: 380,
    minHeight: 480,
    show: false,
    icon: iconPath,
    backgroundColor: '#1a6048',
    autoHideMenuBar: true,
    webPreferences,
  })
  mainWindow = window
  keepInsideApp(window)

  window.once('ready-to-show', () => {
    if (startHidden) return
    if (maximized) window.maximize()
    window.show()
  })
  window.on('minimize', () => {
    if (state.minimiseToTray) window.hide()
  })
  window.on('blur', flushData)
  rememberPosition(window, () => {
    // The "normal" bounds are the size to go back to after un-maximising.
    state.mainWindow = { bounds: window.getNormalBounds(), maximized: window.isMaximized() }
  })
  window.on('closed', () => {
    mainWindow = null
    app.quit() // also closes the floating timer
  })
  void window.loadURL(`${APP_ORIGIN}/`)
}

function createTimerWindow() {
  if (timerWindow) return
  const size = { width: 230, height: 270 }
  const saved = state.timerWindow && { ...state.timerWindow, ...size }
  const window = new BrowserWindow({
    ...size,
    ...(isOnScreen(saved) ? saved : cornerOfScreen(size)),
    title: 'Focus timer',
    show: false,
    icon: iconPath,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    backgroundColor: '#14171f',
    webPreferences,
  })
  timerWindow = window
  keepInsideApp(window)

  window.once('ready-to-show', () => window.showInactive()) // don't steal the keyboard
  rememberPosition(window, () => {
    const { x, y } = window.getBounds()
    state.timerWindow = { x, y }
  })
  window.on('closed', () => {
    timerWindow = null
    if (quitting || !mainWindow) return
    // Closed with its own X, so turn the setting off as well.
    state.floatingTimer = false
    saveState(state)
    announceSettings()
  })
  void window.loadURL(`${APP_ORIGIN}/?window=timer`)
}

function showMainWindow() {
  if (!mainWindow) return
  if (mainWindow.isMinimized()) mainWindow.restore()
  mainWindow.show()
  mainWindow.focus()
}

/**
 * Links to other websites open in the normal browser, never inside the app.
 * @param {BrowserWindow} window
 */
function keepInsideApp(window) {
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url)
    return { action: 'deny' }
  })
  window.webContents.on('will-navigate', (event) => {
    if (!isOurPage(event.url)) event.preventDefault()
  })
}

/**
 * Saves a window's place shortly after it stops moving, and when it closes.
 * @param {BrowserWindow} window
 * @param {() => void} readPosition
 */
function rememberPosition(window, readPosition) {
  /** @type {NodeJS.Timeout | undefined} */
  let waiting
  const save = () => {
    clearTimeout(waiting)
    if (window.isDestroyed() || window.isMinimized() || !window.isVisible()) return
    readPosition()
    saveState(state)
  }
  const saveSoon = () => {
    clearTimeout(waiting)
    waiting = setTimeout(save, 400)
  }
  window.on('resize', saveSoon)
  window.on('move', saveSoon)
  window.on('close', save)
}

/**
 * False if the saved spot was on a monitor that is no longer connected.
 * @param {Electron.Rectangle | null} bounds
 */
function isOnScreen(bounds) {
  if (!bounds) return false
  return screen.getAllDisplays().some(({ workArea }) => {
    const overlapX = Math.min(bounds.x + bounds.width, workArea.x + workArea.width) - Math.max(bounds.x, workArea.x)
    const overlapY = Math.min(bounds.y + bounds.height, workArea.y + workArea.height) - Math.max(bounds.y, workArea.y)
    return overlapX >= 100 && overlapY >= 60
  })
}

/** @param {{ width: number, height: number }} size */
function cornerOfScreen({ width, height }) {
  const { workArea } = screen.getPrimaryDisplay()
  return { x: workArea.x + workArea.width - width - 24, y: workArea.y + workArea.height - height - 24 }
}

// ---------- Tray and menu ----------

function updateTray() {
  if (!state.minimiseToTray) {
    tray?.destroy()
    tray = null
    // Without the icon there would be no way back to a hidden window.
    if (mainWindow && !mainWindow.isVisible()) showMainWindow()
    return
  }
  if (tray) return
  tray = new Tray(nativeImage.createFromPath(iconPath))
  tray.setToolTip(APP_NAME)
  tray.on('click', showMainWindow)
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: `Open ${APP_NAME}`, click: showMainWindow },
      { label: 'Show floating timer', click: () => changeSetting('floatingTimer', true) },
      { type: 'separator' },
      { label: 'Quit', click: () => app.quit() },
    ]),
  )
}

// Hidden until you press Alt. It is here for its keyboard shortcuts.
function buildMenu() {
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: 'View',
        submenu: [
          { role: 'resetZoom' },
          { role: 'zoomIn', accelerator: 'CommandOrControl+=' },
          { role: 'zoomOut' },
          { role: 'togglefullscreen' },
          ...(app.isPackaged ? [] : /** @type {const} */ ([{ role: 'reload' }, { role: 'toggleDevTools' }])),
        ],
      },
    ]),
  )
}

// ---------- Settings ----------

// A portable .exe unpacks itself into a temporary folder each time it runs.
// This variable holds the path of the real file, which is what Windows must open.
const loginItem = {
  name: APP_NAME, // also used by installer.nsh to clean up
  path: process.env.PORTABLE_EXECUTABLE_FILE ?? process.execPath,
  args: ['--hidden'],
}
const canOpenAtLogin = app.isPackaged && process.platform === 'win32'

function getSettings() {
  return {
    canOpenAtLogin,
    // Ask Windows instead of remembering, as it can be changed in Task Manager.
    openAtLogin: canOpenAtLogin && app.getLoginItemSettings(loginItem).executableWillLaunchAtLogin,
    minimiseToTray: state.minimiseToTray,
    floatingTimer: state.floatingTimer,
  }
}

/**
 * @param {unknown} name
 * @param {unknown} value
 */
function changeSetting(name, value) {
  if (typeof value !== 'boolean') return
  if (name === 'openAtLogin' && canOpenAtLogin) {
    app.setLoginItemSettings({ ...loginItem, openAtLogin: value, enabled: value })
  } else if (name === 'minimiseToTray') {
    state.minimiseToTray = value
    updateTray()
  } else if (name === 'floatingTimer') {
    state.floatingTimer = value
    if (value) createTimerWindow()
    else timerWindow?.close()
  }
  saveState(state)
  announceSettings()
}

function announceSettings() {
  mainWindow?.webContents.send('settings:changed', getSettings())
}

// The only two things a page can ask of this process. Each checks who is asking.
function registerSettings() {
  ipcMain.handle('settings:get', (event) => (isOurPage(event.senderFrame?.url) ? getSettings() : null))
  ipcMain.handle('settings:change', (event, name, value) => {
    if (isOurPage(event.senderFrame?.url)) changeSetting(name, value)
  })
}

/** @param {string | undefined} url */
function isOurPage(url) {
  return url !== undefined && url.startsWith(`${APP_ORIGIN}/`)
}
