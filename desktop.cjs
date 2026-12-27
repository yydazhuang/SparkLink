const { app, BrowserWindow, Menu, dialog, shell } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

app.setName("SparkLink");
app.setAppUserModelId("io.github.y285474315-debug.sparklink");
const profile = app.getPath("userData");
let win, server;

function focus() {
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

async function start() {
  fs.mkdirSync(profile, { recursive: true });
  // The portable runtime is temporary. Keep all relative vault paths in the profile.
  process.chdir(profile);
  const backend = await import("./server.mjs");
  server = backend.server;
  const { origin, desktopKey } = backend;
  win = new BrowserWindow({
    width: 1250, height: 835, minWidth: 420, minHeight: 520,
    show: false, autoHideMenuBar: true, backgroundColor: "#fafafa",
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  });
  const contents = win.webContents;
  const session = contents.session;
  const local = url => url?.startsWith(origin + "/");
  session.webRequest.onBeforeSendHeaders((details, done) => {
    if (!local(details.url)) return done({ cancel: true });
    details.requestHeaders["X-SparkLink-Desktop"] = desktopKey;
    done({ requestHeaders: details.requestHeaders });
  });
  contents.on("will-navigate", event => event.preventDefault());
  contents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url) && !local(url)) shell.openExternal(url).catch(() => {});
    return { action: "deny" };
  });
  const allowed = (wc, kind) => wc === contents && local(wc.getURL()) &&
    ["media", "geolocation"].includes(kind);
  session.setPermissionCheckHandler(allowed);
  session.setPermissionRequestHandler(async (wc, kind, done, details) => {
    if (!allowed(wc, kind) ||
        (kind === "media" && details.mediaTypes?.join() !== "audio")) return done(false);
    const { response } = await dialog.showMessageBox(win, {
      message: kind === "media" ? "允许 SparkLink 使用麦克风录音？" : "允许 SparkLink 使用当前位置查询天气？",
      buttons: ["允许", "取消"], defaultId: 1, cancelId: 1,
    });
    done(response === 0);
  });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "文件", submenu: [
      { label: "打开笔记目录", accelerator: "Ctrl+Shift+O",
        click: () => shell.openPath(path.join(profile, "vault")) },
      { type: "separator" }, { role: "quit", label: "退出" },
    ] },
    { label: "编辑", submenu: [
      { role: "undo", label: "撤销" }, { role: "redo", label: "重做" },
      { role: "cut", label: "剪切" }, { role: "copy", label: "复制" },
      { role: "paste", label: "粘贴" }, { role: "selectAll", label: "全选" },
    ] },
    { label: "视图", submenu: [
      { role: "zoomIn", label: "放大" }, { role: "zoomOut", label: "缩小" },
      { role: "resetZoom", label: "实际大小" }, { role: "togglefullscreen", label: "全屏" },
    ] },
  ]));
  win.once("ready-to-show", focus);
  await win.loadURL(origin + "/");
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", focus);
  app.on("window-all-closed", () => app.quit());
  app.on("will-quit", () => server?.close());
  app.whenReady().then(start).catch(error => {
    dialog.showErrorBox("SparkLink 无法启动", error.code === "EADDRINUSE"
      ? "本机端口 47632 已被占用，请关闭占用该端口的程序后重试。"
      : error.message);
    app.quit();
  });
}
