import { upload, serveAttachment } from "./attachments.mjs";
import { searchPlaces, getWeather } from "./weather.mjs";
import { createAssistant } from "./ai.mjs";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import {
  library,
  organize,
  save,
  removeNotes,
  trashed,
  purgeTrash,
  retention,
  setRetention,
  scheduleRetention,
  restoreNotes,
} from "./vault.mjs";
import { fileURLToPath } from "node:url";
const here = fileURLToPath(new URL(".", import.meta.url));
const desktop = !!process.versions.electron;
if (!desktop) process.chdir(here);
if (!fs.existsSync("vault")) fs.mkdirSync("vault");
const assistant = await createAssistant(desktop ? (await import("electron")).safeStorage : null);
export const desktopKey = desktop ? randomUUID() : "";
const port = desktop ? 47632 : 47631,
  host = "127.0.0.1:" + port;
export const origin = "http://" + host;
const files = {
  "/assistant.js": "public/assistant.js",
  "/folders.js": "public/folders.js",
  "/studio.js": "public/studio.js",
  "/studio.css": "public/studio.css",
  "/weather.js": "public/weather.js",
  "/languages.js": "public/languages.js",
  "/layout.js": "public/layout.js",
  "/": "public/index.html",
  "/app.js": "public/app.js",
  "/style.css": "public/style.css",
  "/icons.js": "node_modules/lucide/dist/umd/lucide.min.js",
  "/md.js": "node_modules/marked/lib/marked.umd.js",
  "/clean.js": "node_modules/dompurify/dist/purify.min.js",
};
export const server = http
  .createServer(async (req, res) => {
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; media-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    );
    res.setHeader("Cache-Control", "no-store");
    const json = (data) => {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    try {
      if (
        (desktop && req.headers["x-sparklink-desktop"] !== desktopKey) ||
        req.headers.host !== host ||
        (req.headers.origin && req.headers.origin !== "http://" + host)
      )
        throw Error("仅限本机访问");
      if (
        (req.method === "GET" || req.method === "HEAD") &&
        req.url.startsWith("/attachments/")
      )
        return await serveAttachment(req, res);
      if (
        req.method === "POST" &&
        req.url === "/attachments" &&
        req.headers.origin &&
        req.headers["content-type"] === "application/octet-stream"
      )
        return json(await upload(req));
      if (req.method === "GET" && Object.hasOwn(files, req.url)) {
        const file = files[req.url];
        res.setHeader(
          "Content-Type",
          (file.endsWith(".js")
            ? "text/javascript"
            : file.endsWith(".css")
              ? "text/css"
              : "text/html") + "; charset=utf-8",
        );
        return res.end(fs.readFileSync(path.join(here, file)));
      }
      if (req.method === "GET" && req.url === "/ai/config") return json(assistant.info());
      if (req.method === "GET" && req.url === "/retention")
        return json({ ...retention(), now: Date.now() });
      if (req.method === "GET" && req.url === "/trash") return json(trashed());
      if (req.method === "GET" && req.url === "/notes")
        return json(library().notes);
      if (req.method === "GET" && req.url === "/library")
        return json(library());
      if (
        req.method !== "POST" ||
        req.headers["content-type"] !== "application/json" ||
        !req.headers.origin
      )
        throw Error("无效请求");
      let raw = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        raw += part;
        if (raw.length > 4000000) throw Error("文件过大");
      }
      const data = JSON.parse(raw);
      if (req.url === "/places") return json(await searchPlaces(data));
      if (req.url === "/weather") return json(await getWeather(data));
      if (req.url === "/retention") return json(setRetention(data));
      if (req.url === "/trash") return json(removeNotes(data.items));
      if (req.url === "/trash/purge") return json(purgeTrash(data));
      if (req.url === "/restore") return json(restoreNotes(data.ids));
      if (req.url === "/organize") return json(organize(data));
      if (req.url === "/save") return json(save(data));
      if (req.url === "/ai/config") return json(await assistant.configure(data));
      if (req.url === "/ai/test") return json(await assistant.configure(data, true));
      if (req.url === "/ask") return json(await assistant.ask(data));
      throw Error("未知请求");
    } catch (e) {
      res.statusCode = 400;
      json({ error: e.message });
    }
  })
  .listen(port, "127.0.0.1");
await once(server, "listening");
scheduleRetention();
if (!desktop) console.log("SparkLink " + origin);
