// Folder paths are relative to the current vault. Tags remain a separate view.
const folders = (() => {
  let dirs = [],
    selected = "",
    tagView = localStorage.libraryView === "tags";
  const expanded = new Set(JSON.parse(localStorage.expandedFolders || "[]"));
  const treeNode = document.querySelector("#tree");
  const pop = document.querySelector("#folderMenu");
  const parent = (p) => p.split("/").slice(0, -1).join("/");
  const leaf = (p) => p.split("/").at(-1);
  const within = (path, base) => path === base || path.startsWith(base + "/");
  function keep() {
    localStorage.expandedFolders = JSON.stringify([...expanded]);
    localStorage.libraryView = tagView ? "tags" : "folders";
  }
  function reveal(path) {
    selected = path || "";
    while (path) {
      expanded.add(path);
      path = parent(path);
    }
    keep();
  }
  function init(rows) {
    dirs = rows;
    const paths = new Set(rows.map((d) => d.path));
    if (!paths.has(selected)) selected = "";
    for (const path of expanded) if (!paths.has(path)) expanded.delete(path);
  }
  const inputOptions = (target) =>
    ["", ...dirs.map((d) => d.path)]
      .map(
        (path) =>
          '<option value="' +
          esc(path) +
          '" ' +
          (target === path ? "selected" : "") +
          ">" +
          esc(path || t("根目录")) +
          "</option>",
      )
      .join("");
  const tool = (id, key, symbol) =>
    '<button id="' +
    id +
    '" title="' +
    t(key) +
    '" aria-label="' +
    t(key) +
    '">' +
    icon(symbol) +
    "</button>";
  function header() {
    return (
      '<div class="libraryHeading" data-dest=""><h4>' +
      t("笔记库") +
      " " +
      notes.length +
      "</h4>" +
      tool("addFolder", "新建文件夹", "folder-plus") +
      tool(
        "tagView",
        tagView ? "文件夹" : "标签分组",
        tagView ? "folders" : "tags",
      ) +
      tool("manageNotes", "管理笔记", "list-checks") +
      tool("recycleNotes", "回收站", "trash-2") +
      "</div>"
    );
  }
  function html() {
    const children = new Map(),
      pages = new Map();
    for (const d of dirs) {
      const key = parent(d.path);
      if (!children.has(key)) children.set(key, []);
      children.get(key).push(d);
    }
    for (const n of notes) {
      if (!pages.has(n.folder)) pages.set(n.folder, []);
      pages.get(n.folder).push(n);
    }
    function rows(base, level) {
      const depth = Math.min(7, level);
      let inner = "";
      for (const d of children.get(base) || []) {
        const path = esc(d.path),
          open = expanded.has(d.path);
        inner +=
          '<div class="folderLine' +
          (selected === d.path ? " chosenFolder" : "") +
          '" data-dest="' +
          path +
          '" style="--indent:' +
          depth +
          '"><button data-dir="' +
          path +
          '" aria-expanded="' +
          open +
          '" title="' +
          path +
          '">' +
          icon(open ? "chevron-down" : "chevron-right") +
          icon(open ? "folder-open" : "folder") +
          "<span>" +
          esc(leaf(d.path)) +
          "</span><small>" +
          d.count +
          '</small></button><button data-folder-menu="' +
          path +
          '" title="' +
          t("文件夹选项") +
          '">' +
          icon("ellipsis") +
          "</button></div>";
        if (open) inner += rows(d.path, level + 1);
      }
      const local = pages.get(base) || [];
      inner += local
        .map(
          (n) =>
            '<div class="fileLine" style="--indent:' +
            depth +
            '" data-dest="' +
            esc(base) +
            '">' +
            noteRow(n) +
            "</div>",
        )
        .join("");
      if (!inner && base)
        inner =
          '<div class="emptyDir" data-dest="' +
          esc(base) +
          '" style="--indent:' +
          depth +
          '">' +
          t("拖动笔记到这里") +
          "</div>";
      return inner;
    }
    if (tagView) return "";
    return (
      (dirs.length
        ? '<button id="vaultRoot" class="' +
          (!selected ? "chosenFolder" : "") +
          '" data-dest="">' +
          icon("hard-drive") +
          t("根目录") +
          "</button>"
        : "") + rows("", 0)
    );
  }
  function refreshTree() {
    $("#search").value = "";
    tagView = false;
    keep();
    tree();
  }
  function entry(parentDir = "", rename = null) {
    modal(
      t(rename ? "重命名" : "新建文件夹"),
      '<p class="folderTrail">' +
        esc(parentDir || t("根目录")) +
        '</p><input id="folderName" placeholder="' +
        t("文件夹名称") +
        '" maxlength="110">',
      t(rename ? "重命名" : "创建"),
      async () => {
        const name = $("#folderName").value.trim();
        const result = await api(
          "organize",
          rename
            ? { action: "rename", folder: rename.path, rev: rename.rev, name }
            : { action: "create", folder: parentDir, name },
        );
        if (rename) {
          for (const p of [...expanded])
            if (within(p, rename.path)) {
              expanded.delete(p);
              expanded.add(result.path + p.slice(rename.path.length));
            }
        }
        await load();
        reveal(result.path);
        refreshTree();
        treeNode
          .querySelector(".chosenFolder")
          ?.scrollIntoView({ block: "nearest" });
      },
    );
    const input = $("#folderName");
    input.value = rename ? leaf(rename.path) : "";
    input.focus();
    input.select();
    input.onkeydown = (e) => {
      if (!e.isComposing && e.key === "Enter") {
        e.preventDefault();
        $("#ok").click();
      }
    };
  }
  function trash(d) {
    const inside = notes.filter((n) => within(n.folder, d.path));
    const names = new Set(inside.map((n) => n.name));
    const affected = notes.filter(
      (n) => !names.has(n.name) && n.links.some((s) => names.has(s)),
    );
    modal(
      t("移到回收站"),
      '<h3 class="folderTrail">' +
        esc(d.path) +
        "</h3><p>" +
        t("将整个文件夹和子文件夹移入回收站，可恢复。") +
        "</p><p>" +
        t("笔记") +
        " " +
        inside.length +
        " · " +
        t("子文件夹") +
        " " +
        dirs.filter((x) => x.path.startsWith(d.path + "/")).length +
        "</p>" +
        (d.other ? "<p>" + t("也包括其他文件") + " " + d.other + "</p>" : "") +
        (affected.length
          ? '<div class="libRefs"><b>' +
            t("以下笔记的引用会暂时失效") +
            "</b><div>" +
            affected.map((n) => esc(n.name)).join(" · ") +
            "</div></div>"
          : ""),
      t("移到回收站"),
      async () => {
        await api("organize", {
          action: "trashFolder",
          folder: d.path,
          rev: d.rev,
        });
        if (inside.includes(cur)) {
          $("#reader").scrollTop = 0;
          full = false;
          ai = false;
        }
        for (const n of inside) stars.delete(n.name);
        localStorage.savedNotes = JSON.stringify([...stars]);
        filter = -1;
        await load();
        reveal(parent(d.path));
        refreshTree();
        localStorage.recent = JSON.stringify(history);
        localStorage.lastNote = cur?.name || "";
        toast(t("已移到回收站") + " · " + leaf(d.path));
      },
    );
    $("#ok").classList.add("libDanger");
    $("#cancel").focus();
  }
  function menu(path, button) {
    const d = dirs.find((row) => row.path === path);
    if (!d) return;
    const actions = [
      [
        "file-plus",
        "新建笔记",
        () => {
          reveal(path);
          tree();
          editor(null, "", "", path);
        },
      ],
      ["folder-plus", "新建子文件夹", () => entry(path)],
      ["pencil", "重命名", () => entry(parent(path), d)],
      ["trash-2", "移到回收站", () => trash(d)],
    ];
    pop.innerHTML =
      "<strong>" +
      esc(leaf(path)) +
      "</strong>" +
      actions
        .map(
          ([symbol, key], i) =>
            '<button data-faction="' +
            i +
            '">' +
            icon(symbol) +
            t(key) +
            "</button>",
        )
        .join("");
    pop.onclick = (e) => {
      const b = e.target.closest("[data-faction]");
      if (b) {
        pop.hidePopover();
        actions[+b.dataset.faction][2]();
      }
    };
    icons();
    const r = button.getBoundingClientRect();
    pop.showPopover();
    pop.style.left =
      Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.right - 28)) +
      "px";
    pop.style.top =
      Math.max(8, Math.min(innerHeight - pop.offsetHeight - 8, r.top + 20)) +
      "px";
  }
  async function move(note, path) {
    if (note.folder === path) return;
    await api("organize", {
      action: "move",
      name: note.name,
      rev: note.rev,
      folder: note.folder,
      to: path,
    });
    await load();
    reveal(path);
    refreshTree();
    toast(t("已移动至") + " · " + (path || t("根目录")));
  }
  function movePicker(note) {
    modal(
      t("移动笔记"),
      '<p class="folderTrail">' +
        esc(note.name) +
        '</p><select id="folderChoice">' +
        inputOptions(note.folder) +
        "</select>",
      t("移动"),
      () => move(note, $("#folderChoice").value),
    );
  }
  treeNode.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (b.id === "addFolder") entry();
    if (b.id === "vaultRoot") {
      reveal("");
      tree();
    }
    if (b.id === "tagView") {
      tagView = !tagView;
      keep();
      tree();
    }
    if (d.dir != null) {
      selected = d.dir;
      if (expanded.has(selected)) expanded.delete(selected);
      else expanded.add(selected);
      keep();
      tree();
    }
    if (d.folderMenu != null) menu(d.folderMenu, b);
    if (d.moveIndex != null) movePicker(notes[+d.moveIndex]);
  });
  treeNode.addEventListener("contextmenu", (e) => {
    const folder = e.target.closest(".folderLine");
    if (folder) {
      e.preventDefault();
      menu(folder.dataset.dest, folder);
    }
  });
  let source = null,
    target = null,
    busy = false;
  function end() {
    target?.classList.remove("overFolder");
    target = null;
    source = null;
    treeNode.classList.remove("movingFile");
  }
  treeNode.addEventListener("dragstart", (e) => {
    const row = e.target.closest("[data-fileindex]");
    if (!row || busy) {
      e.preventDefault();
      return;
    }
    source = notes[+row.dataset.fileindex];
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", "[[" + source.name + "]]");
    treeNode.classList.add("movingFile");
  });
  treeNode.addEventListener("dragover", (e) => {
    if (!source) return;
    const hit = e.target.closest("[data-dest]");
    if (target !== hit) {
      target?.classList.remove("overFolder");
      target = hit;
    }
    if (!hit || source.folder === hit.dataset.dest) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    hit.classList.add("overFolder");
    const rect = treeNode.getBoundingClientRect();
    if (e.clientY < rect.top + 32) treeNode.scrollTop -= 14;
    if (e.clientY > rect.bottom - 32) treeNode.scrollTop += 14;
  });
  treeNode.addEventListener("dragleave", (e) => {
    if (!treeNode.contains(e.relatedTarget)) {
      target?.classList.remove("overFolder");
      target = null;
    }
  });
  treeNode.addEventListener("dragend", end);
  treeNode.addEventListener("drop", async (e) => {
    if (!source) return;
    e.preventDefault();
    const hit = e.target.closest("[data-dest]"),
      note = source;
    end();
    if (!hit || busy) return;
    busy = true;
    try {
      await move(note, hit.dataset.dest);
    } catch (error) {
      toast(error.message);
    } finally {
      busy = false;
    }
  });
  return {
    init,
    header,
    html,
    entry,
    reveal,
    selected: () => selected,
    isTags: () => tagView,
    options: inputOptions,
    has: () => dirs.length > 0,
    movePicker,
  };
})();
