const { app, BaseWindow, WebContentsView, ipcMain, protocol, net, screen, Menu } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const fs = require('node:fs')
protocol.registerSchemesAsPrivileged([
  { scheme: 'hem47', privileges: { standard: true, secure: true, supportFetchAPI: true } },
])
const origin = 'hem47://game/'
app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  const root = path.resolve(__dirname, 'site')
  const preference = path.join(app.getPath('userData'), 'display.json')
  protocol.handle('hem47', (request) => {
    const url = new URL(request.url)
    const file = path.resolve(
      root,
      '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname),
    )
    if (url.host !== 'game' || !file.startsWith(root + path.sep)) return new Response('', { status: 403 })
    return net.fetch(pathToFileURL(file).href)
  })
  const view = new WebContentsView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  })
  const wc = view.webContents
  wc.setWindowOpenHandler(() => ({ action: 'deny' }))
  wc.on('will-navigate', (e, url) => {
    if (!url.startsWith(origin)) e.preventDefault()
  })
  wc.on('will-attach-webview', (e) => e.preventDefault())
  let win,
    normal = { width: 1280, height: 760 },
    mode = 'window'
  function display(next) {
    const old = win
    if (old) {
      if (mode === 'window') normal = old.getNormalBounds()
      old.contentView.removeChildView(view)
    }
    const bounds =
      next === 'border'
        ? screen.getDisplayMatching(old?.getBounds() || screen.getPrimaryDisplay().bounds).bounds
        : normal
    mode = next
    win = new BaseWindow({
      ...bounds,
      frame: mode !== 'border',
      fullscreen: mode === 'fullscreen',
      title: 'HẺM 47',
      backgroundColor: '#09282b',
      icon: path.join(root, 'icon-512.png'),
    })
    const host = win
    const resize = () => {
      if (host === win) {
        const [width, height] = host.getContentSize()
        view.setBounds({ x: 0, y: 0, width, height })
      }
    }
    host.contentView.addChildView(view)
    host.on('resize', resize)
    host.on('closed', () => {
      if (win === host) wc.close()
    })
    resize()
    old?.destroy()
    wc.focus()
  }
  function remember() {
    try {
      fs.writeFileSync(preference, JSON.stringify({ mode }))
    } catch {}
  }
  let initial = 'window'
  try {
    const { mode } = JSON.parse(fs.readFileSync(preference, 'utf8'))
    if (['border', 'fullscreen'].includes(mode)) initial = mode
  } catch {}
  if (process.argv.includes('--safe-display')) initial = 'window'
  display(initial)
  let rollback, previous
  function revert() {
    clearTimeout(rollback)
    rollback = null
    if (!win.isDestroyed()) display(previous)
  }
  screen.on('display-metrics-changed', () => {
    if (mode === 'border' && !win.isDestroyed())
      win.setBounds(screen.getDisplayMatching(win.getBounds()).bounds)
  })
  ipcMain.handle('display', (e, action) => {
    if (e.senderFrame !== wc.mainFrame || !e.senderFrame.url.startsWith(origin)) return
    if (action === 'quit') app.quit()
    if (rollback && action === 'keep') {
      clearTimeout(rollback)
      rollback = null
      remember()
    } else if (rollback && action === 'revert') revert()
    else if (!rollback && (action === 'fullscreen' || action === 'border')) {
      previous = mode
      display(mode === action ? 'window' : action)
      rollback = setTimeout(revert, 15000)
    }
  })
  wc.loadURL(origin)
})
app.on('window-all-closed', () => app.quit())
