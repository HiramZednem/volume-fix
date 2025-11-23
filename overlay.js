const { app, BrowserWindow, ipcMain } = require("electron");
const { fork } = require("child_process");

let win;

app.whenReady().then(() => {
  win = new BrowserWindow({
    width: 300,
    height: 80,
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

  win.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(`
  <body style="background:rgba(0,0,0,0.3);color:white;font-size:32px;display:flex;align-items:center;justify-content:center;">
    <div id="db">-- dB</div>

    <script>
      const { ipcRenderer } = require("electron");

      ipcRenderer.on("db", (_, val) => {
        document.getElementById("db").textContent = val + " dB";
      });
    </script>
  </body>
`));

  // 👇 Lanzar script del micro como proceso hijo
  const micProcess = fork("./regulador-volumen.js");

  micProcess.on("message", (msg) => {
    if (msg.type === "db" && win) {
      win.webContents.send("db", msg.value);
    }
  });
});
