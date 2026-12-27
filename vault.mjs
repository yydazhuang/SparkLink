import fs from "node:fs";
import { createHash, randomUUID } from "node:crypto";

const root = "vault",
  bin = root + "/.trash";
const hash = (s) => createHash("sha256").update(s).digest("hex");
const changed = "笔记已变化，请刷新后重试";
const invalid = "无效请求";
const duplicate = "同名文件已存在或已被修改，请保留草稿并刷新核对";
const exists = (p) => !!fs.lstatSync(p, { throwIfNoEntry: false });
const child = (parent, name) => (parent ? parent + "/" + name : name);
const parent = (p) => p.slice(0, Math.max(0, p.lastIndexOf("/")));
const leaf = (p) => p.split("/").at(-1);
function checkName(value, folder = false) {
  if (
    typeof value !== "string" ||
    !value ||
    value.trim() !== value ||
    value.length > 110 ||
    /[<>:"/\\|?*#\[\]\x00-\x1f]/.test(value) ||
    /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(value) ||
    value === "." ||
    value === ".." ||
    (folder && (/^\.|\.$/.test(value) || value.toLowerCase() === "attachments"))
  )
    throw Error(
      folder ? "文件夹名称无效或已保留" : "请检查标题，避免文件名特殊字符",
    );
}
function folderPath(relative, create = false) {
  if (typeof relative !== "string") throw Error(invalid);
  let path = root;
  if (!fs.lstatSync(path).isDirectory()) throw Error(invalid);
  for (const part of relative ? relative.split("/") : []) {
    checkName(part, true);
    path += "/" + part;
    if (create && !exists(path)) fs.mkdirSync(path);
    if (!fs.lstatSync(path, { throwIfNoEntry: false })?.isDirectory())
      throw Error(changed);
  }
  return path;
}
function reserved(name) {
  try {
    checkName(name, true);
    return false;
  } catch {
    return true;
  }
}
function walk(dir, relative, notes, folders) {
  const signature = [];
  let count = 0,
    other = 0;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = dir + "/" + f.name;
    if (f.isDirectory() && !reserved(f.name)) {
      const path = child(relative, f.name);
      const info = walk(file, path, notes, folders);
      folders.push({ path, ...info });
      count += info.count;
      other += info.other;
      signature.push([f.name, info.rev]);
    } else if (f.isFile() && f.name.endsWith(".md")) {
      const body = fs.readFileSync(file, "utf8"),
        rev = hash(body);
      notes.push({
        name: f.name.slice(0, -3),
        folder: relative,
        body,
        rev,
        modified: fs.statSync(file).mtimeMs,
      });
      signature.push([f.name, rev]);
      count++;
    } else if (relative) {
      other++;
      signature.push([f.name, fs.lstatSync(file).mtimeMs]);
    }
  }
  return { rev: hash(JSON.stringify(signature)), count, other };
}
export function library() {
  const notes = [],
    folders = [];
  walk(folderPath(""), "", notes, folders);
  folders.sort((a, b) =>
    a.path.localeCompare(b.path, "zh-CN", { numeric: true }),
  );
  return { notes, folders };
}
function indexed(folder, name, rev) {
  const file = folderPath(folder) + "/" + name + ".md";
  if (
    !fs.lstatSync(file, { throwIfNoEntry: false })?.isFile() ||
    hash(fs.readFileSync(file)) !== rev
  )
    throw Error(changed);
  return file;
}
export function save({ name, body, rev, folder = "" }) {
  checkName(name);
  if (typeof body !== "string") throw Error(invalid);
  const dir = folderPath(folder),
    path = dir + "/" + name + ".md";
  if (!rev) {
    if (
      library().notes.some((n) => n.name.toLowerCase() === name.toLowerCase())
    )
      throw Error(duplicate);
    fs.writeFileSync(path, body, { flag: "wx" });
  } else {
    if (
      !fs.lstatSync(path, { throwIfNoEntry: false })?.isFile() ||
      hash(fs.readFileSync(path)) !== rev
    )
      throw Error(duplicate);
    const tmp = dir + "/" + randomUUID() + ".tmp";
    fs.writeFileSync(tmp, body, { flag: "wx", flush: true });
    fs.renameSync(tmp, path);
  }
  return { rev: hash(body) };
}
function binDir() {
  folderPath("");
  if (!exists(bin)) fs.mkdirSync(bin);
  if (!fs.lstatSync(bin).isDirectory()) throw Error("回收站不可用");
}
function putAway(source, meta) {
  binDir();
  const id = Date.now() + "-" + randomUUID(),
    dir = bin + "/" + id;
  fs.mkdirSync(dir);
  fs.writeFileSync(dir + "/origin.json", JSON.stringify(meta), {
    flag: "wx",
    flush: true,
  });
  const dest =
    dir + "/" + (meta.kind === "folder" ? "tree" : meta.name + ".md");
  fs.renameSync(source, dest);
  return { source, dest, dir };
}
export function organize({ action, folder = "", name, to = "", rev }) {
  const data = library();
  if (action === "create") {
    checkName(name, true);
    const dest = folderPath(folder) + "/" + name;
    if (exists(dest)) throw Error("文件夹已存在");
    fs.mkdirSync(dest);
    return { path: child(folder, name) };
  }
  if (action === "move") {
    const n = data.notes.find(
      (x) => x.name === name && x.folder === folder && x.rev === rev,
    );
    if (!n) throw Error(changed);
    const source = indexed(folder, n.name, n.rev),
      dest = folderPath(to) + "/" + n.name + ".md";
    if (folder !== to) {
      if (exists(dest)) throw Error(duplicate);
      fs.renameSync(source, dest);
    }
    return { path: to };
  }
  const info = data.folders.find((d) => d.path === folder && d.rev === rev);
  if (!info) throw Error(changed);
  const path = folderPath(folder);
  if (action === "rename") {
    checkName(name, true);
    const next = child(parent(folder), name);
    if (folder !== next) {
      if (
        exists(root + "/" + next) &&
        folder.toLowerCase() !== next.toLowerCase()
      )
        throw Error("文件夹已存在");
      fs.renameSync(path, root + "/" + next);
    }
    return { path: next };
  }
  if (action === "trashFolder") {
    putAway(path, {
      kind: "folder",
      name: leaf(folder),
      folder: parent(folder),
      count: info.count,
    });
    return { path: parent(folder) };
  }
  throw Error(invalid);
}
export function removeNotes(items) {
  if (!Array.isArray(items) || !items.length) throw Error(invalid);
  const all = new Map(library().notes.map((n) => [child(n.folder, n.name), n]));
  const plan = items.map(({ name, rev, folder = "" }) => {
    const key = child(folder, name),
      n = all.get(key);
    if (!n || n.rev !== rev || n.folder !== folder || n.name !== name)
      throw Error(changed);
    all.delete(key);
    return n;
  });
  const moved = [];
  try {
    for (const n of plan)
      moved.push(
        putAway(indexed(n.folder, n.name, n.rev), {
          kind: "note",
          name: n.name,
          folder: n.folder,
        }),
      );
  } catch (e) {
    for (const { source, dest } of moved.reverse()) {
      try {
        if (!exists(source)) fs.renameSync(dest, source);
      } catch {
        /* still recoverable */
      }
    }
    throw e;
  }
  return { count: moved.length };
}
export function trashed() {
  if (!exists(bin)) return [];
  binDir();
  const out = [];
  for (const entry of fs.readdirSync(bin, { withFileTypes: true })) {
    const id = entry.name;
    if (!entry.isDirectory() || !/^\d{13}-[a-f0-9-]{36}$/.test(id)) continue;
    const dir = bin + "/" + id,
      meta = dir + "/origin.json";
    const item = {
      id,
      removed: Number(id.slice(0, 13)),
      kind: "note",
      folder: "",
    };
    if (fs.lstatSync(meta, { throwIfNoEntry: false })?.isFile()) {
      let m;
      try {
        m = JSON.parse(fs.readFileSync(meta, "utf8"));
      } catch {
        continue;
      }
      if (
        !m ||
        typeof m.folder !== "string" ||
        typeof m.name !== "string" ||
        /[\\/]/.test(m.name)
      )
        continue;
      item.folder = m.folder;
      item.name = m.name;
      if (m.kind === "folder") {
        if (
          reserved(m.name) ||
          !fs.lstatSync(dir + "/tree", { throwIfNoEntry: false })?.isDirectory()
        )
          continue;
        item.kind = "folder";
        item.count = Number(m.count) || 0;
      } else if (
        !fs
          .readdirSync(dir, { withFileTypes: true })
          .some((f) => f.isFile() && f.name === m.name + ".md")
      )
        continue;
    } else {
      const files = fs.readdirSync(dir, { withFileTypes: true });
      if (
        files.length !== 1 ||
        !files[0].isFile() ||
        !files[0].name.endsWith(".md")
      )
        continue;
      item.name = files[0].name.slice(0, -3);
    }
    item.version = trashVersion(dir);
    out.push(item);
  }
  return out.sort((a, b) => b.removed - a.removed);
}
// Snapshot the contents, including nested files, without following links.
function trashVersion(dir) {
  const entries = [];
  function scan(path) {
    for (const child of fs.readdirSync(path).sort()) {
      const file = path + "/" + child;
      const stat = fs.lstatSync(file);
      entries.push([file, stat.ino, stat.size, stat.mtimeMs, stat.mode]);
      if (stat.isDirectory()) scan(file);
    }
  }
  scan(dir);
  return hash(JSON.stringify(entries));
}
export function purgeTrash({ items, scope, confirm }) {
  if (
    confirm !== "permanent" ||
    !["all", "selected"].includes(scope) ||
    !Array.isArray(items) ||
    !items.length
  )
    throw Error(invalid);
  const entries = new Map(trashed().map((row) => [row.id, row]));
  // A later deletion in another window must never enter an earlier confirmation.
  if (scope === "all" && entries.size !== items.length) throw Error(changed);
  const plan = items.map(({ id, version }) => {
    const item = entries.get(id);
    if (!item || item.version !== version) throw Error(changed);
    entries.delete(id);
    const dir = bin + "/" + item.id;
    const contents = fs.readdirSync(dir);
    const expected = item.kind === "folder" ? "tree" : item.name + ".md";
    if (contents.some((name) => name !== expected && name !== "origin.json"))
      throw Error(changed);
    return { dir, expected, version, folder: item.kind === "folder" };
  });
  let count = 0;
  for (const { dir, expected, version, folder } of plan) {
    try {
      if (!fs.lstatSync(dir).isDirectory() || trashVersion(dir) !== version)
        throw Error(changed);
      // Only the payload inside a listed trash entry can be removed.
      if (folder) fs.rmSync(dir + "/tree", { recursive: true });
      else fs.unlinkSync(dir + "/" + expected);
      if (exists(dir + "/origin.json")) fs.unlinkSync(dir + "/origin.json");
      fs.rmdirSync(dir);
      count++;
    } catch {
      return { count, incomplete: true };
    }
  }
  return { count };
}
export function restoreNotes(ids) {
  if (!Array.isArray(ids) || !ids.length) throw Error(invalid);
  const entries = new Map(trashed().map((n) => [n.id, n]));
  const taken = new Set(library().notes.map((n) => n.name.toLowerCase()));
  const plan = ids
    .map((id) => {
      const item = entries.get(id);
      if (!item) throw Error(changed);
      entries.delete(id);
      return item;
    })
    .sort(
      (a, b) =>
        Number(b.kind === "folder") - Number(a.kind === "folder") ||
        a.folder.length - b.folder.length,
    );
  const restored = [];
  for (const { name, id, kind, folder } of plan) {
    const dir = bin + "/" + id,
      parentDir = folderPath(folder, true);
    let target = name,
      i = 2;
    if (kind === "folder") {
      while (exists(parentDir + "/" + target))
        target = name.slice(0, 100) + " (" + i++ + ")";
      const contents = [];
      walk(dir + "/tree", "", contents, []);
      if (contents.some((n) => taken.has(n.name.toLowerCase())))
        throw Error("恢复目录中有重名笔记");
      fs.renameSync(dir + "/tree", parentDir + "/" + target);
      for (const n of contents) taken.add(n.name.toLowerCase());
    } else {
      while (
        taken.has(target.toLowerCase()) ||
        exists(parentDir + "/" + target + ".md")
      )
        target = name.slice(0, 100) + " (" + i++ + ")";
      fs.renameSync(dir + "/" + name + ".md", parentDir + "/" + target + ".md");
      taken.add(target.toLowerCase());
    }
    const meta = dir + "/origin.json";
    if (exists(meta)) fs.unlinkSync(meta);
    fs.rmdirSync(dir);
    restored.push(target);
  }
  return { restored };
}

// Retention is local to this vault. Missing or invalid policy never authorizes a purge.
const policyPath = root + "/.sparklink-retention.json";
const hourMs = 3600000;
const validHours = (n) => Number.isInteger(n) && n >= 0 && n <= 36500 * 24;
export function retention() {
  const disabled = { hours: 0, revision: "off" };
  try {
    folderPath("");
    if (!fs.lstatSync(policyPath).isFile()) return disabled;
    const value = JSON.parse(fs.readFileSync(policyPath, "utf8"));
    if (
      value.schema !== 1 ||
      !validHours(value.hours) ||
      typeof value.revision !== "string" ||
      value.confirmed !== true
    )
      return disabled;
    return { hours: value.hours, revision: value.revision, unit: value.unit };
  } catch {
    return disabled;
  }
}
function due(hours, now) {
  return hours
    ? trashed()
        .filter((n) => now - n.removed >= hours * hourMs)
        .map(({ id, version }) => ({ id, version }))
    : [];
}
export function sweep(now = Date.now()) {
  const items = due(retention().hours, now);
  return items.length
    ? purgeTrash({ scope: "selected", confirm: "permanent", items })
    : { count: 0 };
}
export function setRetention(
  { hours, revision, confirm, expired, unit = "preset" },
  now = Date.now(),
) {
  if (
    !validHours(hours) ||
    !Array.isArray(expired) ||
    (hours && confirm !== "auto-purge")
  )
    throw Error(invalid);
  folderPath("");
  if (retention().revision !== revision) throw Error(changed);
  const items = due(hours, now);
  const approved = new Map(expired.map((n) => [n.id, n.version]));
  if (
    items.length !== expired.length ||
    items.some((n) => approved.get(n.id) !== n.version)
  )
    throw Error(changed);
  if (
    !["preset", "1", "24"].includes(unit) ||
    (unit === "24" && hours % 24 !== 0)
  )
    throw Error(invalid);
  const policy = {
    schema: 1,
    hours,
    unit,
    revision: randomUUID(),
    confirmed: true,
  };
  const tmp = root + "/.retention-" + randomUUID() + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(policy), { flag: "wx", flush: true });
  fs.renameSync(tmp, policyPath);
  const result = items.length
    ? purgeTrash({ scope: "selected", confirm: "permanent", items })
    : { count: 0 };
  return { ...retention(), ...result };
}
export function scheduleRetention() {
  function check() {
    try {
      const result = sweep();
      if (result.incomplete)
        console.warn("SparkLink: retention cleanup incomplete");
    } catch {
      console.warn("SparkLink: retention check failed");
    }
  }
  check();
  const timer = setInterval(check, 60000);
  timer.unref();
  return timer;
}
