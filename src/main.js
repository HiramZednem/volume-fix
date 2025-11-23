const { app, BrowserWindow, ipcMain } = require("electron");
const { fork } = require("child_process");
const path = require("path");

let win;

app.whenReady().then(() => {
  win = new BrowserWindow({
    width: 120,
    height:60,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    focusable: false,
     webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.setPosition(0, 200);

  win.loadFile(path.join(__dirname, "screens","counter", "index.html"));

  // 👇 Lanzar script del micro como proceso hijo
  const micProcess = fork("./regulador-volumen.js");

  micProcess.on("message", (msg) => {
    if (msg.type === "db" && win) {
      win.webContents.send("db", msg.value);
    }
  });
});
