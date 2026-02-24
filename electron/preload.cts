import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("api", {
    hello: () => "Hello from Electron!",
    quit: () => ipcRenderer.invoke("app:quit"),
});
