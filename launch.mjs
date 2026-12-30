import { spawn } from "node:child_process";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const url = "http://127.0.0.1:47631/";
const check = async () => {
  try {
    const response = await fetch(url, {
      redirect: "error",
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok || !(await response.text()).includes("<title>SparkLink")) {
      throw Error("端口 47631 被其他程序占用。");
    }
    return true;
  } catch (error) {
    if (error.cause?.code === "ECONNREFUSED") return false;
    throw error;
  }
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
if (!(await check())) {
  for (const file of [
    "ai.mjs",
    "public/assistant.js",
    "weather.mjs",
    "vault.mjs",
    "public/folders.js",
    "public/studio.js",
    "public/studio.css",
    "attachments.mjs",
    "public/weather.js",
    "public/languages.js",
    "public/app.js",
    "public/index.html",
    "public/style.css",
    "public/layout.js",
    "node_modules/marked/lib/marked.umd.js",
    "node_modules/dompurify/dist/purify.min.js",
    "node_modules/lucide/dist/umd/lucide.min.js",
  ]) {
    if (!fs.existsSync(file))
      throw Error("缺少文件 " + file + "，请完整解压应用。");
  }
  const log = fs.openSync("sparklink.log", "a");
  const server = spawn(
    process.execPath,
    [fileURLToPath(new URL("./server.mjs", import.meta.url))],
    { windowsHide: true, detached: true, stdio: ["ignore", log, log] },
  );
  fs.closeSync(log);
  server.unref();
  for (let i = 0; i < 60; i++) {
    await wait(150);
    if (await check()) break;
    if (server.exitCode !== null || i === 59)
      throw Error("启动失败，请查看 sparklink.log。");
  }
}
const data = await fetch(url + "notes", { signal: AbortSignal.timeout(5000) });
if (!data.ok || !Array.isArray(await data.json()))
  throw Error("无法加载笔记，请检查 vault 目录。");
console.log("SparkLink ready: " + url);
