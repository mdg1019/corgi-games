import { app, BrowserWindow, Menu, ipcMain, nativeImage } from "electron"
import { spawn } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const isDev = !app.isPackaged

function handleSquirrelEvent() {
  if (process.platform !== "win32") return false

  const squirrelEvent = process.argv[1]
  if (!squirrelEvent?.startsWith("--squirrel-")) return false

  const updateExe = path.resolve(path.dirname(process.execPath), "..", "Update.exe")
  const exeName = path.basename(process.execPath)

  const spawnUpdate = (args: string[]) => {
    try {
      spawn(updateExe, args, { detached: true })
    } catch {
      // Ignore spawn failures and let the app exit normally.
    }
  }

  switch (squirrelEvent) {
    case "--squirrel-install":
    case "--squirrel-updated":
      spawnUpdate(["--createShortcut", exeName])
      setTimeout(() => app.quit(), 1000)
      return true
    case "--squirrel-uninstall":
      spawnUpdate(["--removeShortcut", exeName])
      setTimeout(() => app.quit(), 1000)
      return true
    case "--squirrel-obsolete":
      app.quit()
      return true
    default:
      return false
  }
}

const isSquirrelStartup = handleSquirrelEvent()

function createWindow() {
  const devIconPath = path.join(app.getAppPath(), "assets/corgi.png")
  const iconImage =
    fs.existsSync(devIconPath) ? nativeImage.createFromPath(devIconPath) : null

  const win = new BrowserWindow({
    width: 1200,
    height: 1024,
    minWidth: 1200,
    minHeight: 1024,
    icon: iconImage && !iconImage.isEmpty() ? iconImage : undefined,

    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.cjs"),
    },
  })

  if (iconImage && !iconImage.isEmpty()) {
    win.setIcon(iconImage)
  }

  if (isDev) {
    win.loadURL("http://localhost:5173")
    win.webContents.openDevTools()
  } else {
    win.loadFile(path.join(__dirname, "../index.html"))
  }
}

if (!isSquirrelStartup) {
  app.whenReady().then(() => {
    ipcMain.handle("app:quit", () => {
      app.quit()
    })
    Menu.setApplicationMenu(null)
    createWindow()

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit()
  })
}
