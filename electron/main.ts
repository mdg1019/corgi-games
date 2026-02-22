import { app, BrowserWindow, Menu, nativeImage } from "electron"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const isDev = !app.isPackaged

function createWindow() {
  const devIconPath = path.join(app.getAppPath(), "assets/corgi.png")
  const iconImage =
    fs.existsSync(devIconPath) ? nativeImage.createFromPath(devIconPath) : null

  const win = new BrowserWindow({
    width: 1200,
    height: 1024,
    // Runtime window icon (mostly Windows/Linux)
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

app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  createWindow()

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit()
})
