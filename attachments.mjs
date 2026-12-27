import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { pipeline } from "node:stream/promises";

const types = {
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  weba: "audio/webm",
  m4a: "audio/mp4",
  flac: "audio/flac",
  aac: "audio/aac",
};
const directory = "vault/attachments";
const limit = 200 * 1024 * 1024;
function folder() {
  if (!fs.existsSync(directory)) fs.mkdirSync(directory);
  if (!fs.lstatSync(directory).isDirectory()) throw Error("附件目录不可用");
}
export async function upload(req) {
  const ext = req.headers["x-format"];
  if (typeof ext !== "string" || !Object.hasOwn(types, ext))
    throw Error("不支持的格式");
  const length = Number(req.headers["content-length"]);
  if (!Number.isSafeInteger(length) || length < 1 || length > limit)
    throw Error("附件不能超过 200 MB");
  folder();
  const file = randomUUID() + "." + ext;
  const path = directory + "/" + file;
  const fd = await fs.promises.open(path, "wx");
  let written = 0;
  try {
    for await (const chunk of req) {
      written += chunk.length;
      if (written > limit) throw Error("附件不能超过 200 MB");
      await fd.writeFile(chunk);
    }
    if (written !== length) throw Error("附件保存失败");
    await fd.close();
    return { path: "attachments/" + file };
  } catch (err) {
    await fd.close();
    await fs.promises.unlink(path).catch(() => {});
    throw err;
  }
}
export async function serveAttachment(req, res) {
  const match = /^\/attachments\/([0-9a-f-]{36}\.([a-z0-9]+))$/.exec(req.url);
  if (!match || !Object.hasOwn(types, match[2])) {
    res.writeHead(404).end();
    return;
  }
  folder();
  const path = directory + "/" + match[1];
  const stat = fs.lstatSync(path, { throwIfNoEntry: false });
  if (!stat?.isFile()) {
    res.writeHead(404).end();
    return;
  }
  const size = stat.size;
  let start = 0,
    end = size - 1;
  const range = req.headers.range;
  if (range) {
    const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!parts || (!parts[1] && !parts[2])) {
      res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
      return;
    }
    if (parts[1]) {
      start = Number(parts[1]);
      if (parts[2]) end = Math.min(end, Number(parts[2]));
    } else start = Math.max(0, size - Number(parts[2]));
    if (start > end || !Number.isSafeInteger(start)) {
      res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
      return;
    }
    res.statusCode = 206;
    res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
  }
  res.setHeader("Content-Type", types[match[2]]);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Content-Length", end - start + 1);
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  await pipeline(fs.createReadStream(path, { start, end }), res).catch(() =>
    res.destroy(),
  );
}
