// Idle motion uses the same SVG geometry as the spring solver. Pausing the
// local clock preserves the precise layout under the pointer and during drag.
const studio = (() => {
  const motionPref = matchMedia("(prefers-reduced-motion: reduce)");
  let effect = null;
  function watch(svg) {
    effect?.disconnect();
    effect = null;
    if (svg) effect = drift(svg, () => liveAppearance || prefs);
  }
  function drift(svg, options, preview = false) {
    const points = new Map();
    for (const el of svg.querySelectorAll("g[data-n]")) {
      const { e: x, f: y } = el.transform.baseVal.getItem(0).matrix;
      const seed = Number(el.dataset.n) * 2.39996323;
      points.set(el.dataset.n, { el, x, y, seed });
    }
    const lines = Array.from(svg.querySelectorAll("line[data-from]"), (el) => ({
      el,
      a: points.get(el.dataset.from),
      b: points.get(el.dataset.to),
    }));
    let visible = false,
      raf = 0,
      last = 0,
      phase = 0,
      fade = 0,
      previous = 0;
    const size = svg.classList.contains("mini") ? 0.46 : 1;
    function position(amp) {
      for (const p of points.values()) {
        const { seed: s, x, y } = p;
        const wave = phase * (0.9 + 0.18 * Math.sin(s));
        p.px =
          x +
          amp *
            (0.72 * Math.sin(wave + s) +
              0.24 * Math.cos(wave * 0.47 + s * 1.6));
        p.py =
          y +
          amp *
            (0.74 * Math.cos(wave * 0.84 + s * 1.17) +
              0.2 * Math.sin(wave * 0.56 - s));
        p.el.setAttribute("transform", "translate(" + p.px + " " + p.py + ")");
      }
      for (const { el, a, b } of lines) {
        el.setAttribute("x1", a.px);
        el.setAttribute("y1", a.py);
        el.setAttribute("x2", b.px);
        el.setAttribute("y2", b.py);
      }
    }
    function loop(now) {
      raf = 0;
      if (!visible || document.hidden || !svg.isConnected) return;
      const opts = options();
      if (now - last >= 30) {
        const dt = Math.min(0.06, (now - last) / 1000);
        last = now;
        if (!activeSprings.has(svg) && drag?.svg !== svg) {
          const amp = motionPref.matches ? 0 : opts.floatAmount;
          if (!amp) {
            if (previous !== 0) position(0);
            previous = 0;
            fade = 0;
            return;
          }
          if (
            !svg.hasAttribute("data-hover") &&
            (!preview || !svg.matches(":hover"))
          ) {
            phase += dt * opts.floatRate * 0.01;
            fade = Math.min(1, fade + dt * 1.8);
            position((amp * size * fade) / (svg === graph ? scale : 1));
            previous = amp;
          }
        }
      }
      raf = requestAnimationFrame(loop);
    }
    function wake() {
      if (visible && !document.hidden && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    observer.observe(svg);
    motionPref.addEventListener("change", wake);
    document.addEventListener("visibilitychange", wake);
    return {
      wake,
      disconnect() {
        observer.disconnect();
        cancelAnimationFrame(raf);
        document.removeEventListener("visibilitychange", wake);
        motionPref.removeEventListener("change", wake);
      },
    };
  }
  function settings(draft, slider, refresh) {
    const panel = document.createElement("div");
    panel.className = "graphOptions";
    const pts = [
      [63, 58],
      [135, 112],
      [228, 74],
      [332, 92],
      [398, 54],
      [426, 128],
      [223, 152],
      [112, 34],
      [302, 148],
    ];
    panel.innerHTML =
      '<div class="driftSample"><svg viewBox="0 0 485 190" aria-hidden="true">' +
      [
        [0, 1],
        [0, 7],
        [1, 7],
        [1, 2],
        [1, 6],
        [2, 7],
        [2, 6],
        [2, 3],
        [3, 4],
        [3, 5],
        [3, 8],
        [4, 5],
        [5, 8],
        [6, 8],
      ]
        .map(
          ([a, b]) =>
            '<line data-from="' +
            a +
            '" data-to="' +
            b +
            '" x1="' +
            pts[a][0] +
            '" y1="' +
            pts[a][1] +
            '" x2="' +
            pts[b][0] +
            '" y2="' +
            pts[b][1] +
            '"/>',
        )
        .join("") +
      pts
        .map(
          ([x, y], i) =>
            '<g data-n="' +
            i +
            '" transform="translate(' +
            x +
            " " +
            y +
            ')"><circle r="' +
            [5, 8, 12, 9, 6, 6, 5, 6, 7][i] +
            '" fill="' +
            groupColor(i) +
            '"/></g>',
        )
        .join("") +
      "</svg></div>" +
      slider("floatAmount", "漂浮幅度", 0, 12, "px") +
      slider("floatRate", "漂浮速度", 25, 250, "%") +
      '<p class="cycleHint">悬停时暂停，幅度为 0 时关闭。</p><p class="cycleHint" id="motionNote">系统已启用减少动态效果，漂浮已暂停。</p>';
    const demo = drift(panel.querySelector("svg"), () => draft, true);
    const fields = panel.querySelectorAll("input");
    for (const field of fields) {
      field.step = field.id === "floatRate" ? 5 : 1;
      field.oninput = () => {
        draft[field.id] = Number(field.value);
        refresh();
      };
    }
    function update() {
      panel.querySelector("#motionNote").hidden = !motionPref.matches;
      for (const field of fields) {
        field.value = draft[field.id];
        field.nextElementSibling.value =
          field.id === "floatAmount"
            ? field.value + " px"
            : (Number(field.value) / 100).toFixed(2) + "×";
        field.style.setProperty(
          "--level",
          (100 * (field.value - field.min)) / (field.max - field.min) + "%",
        );
      }
      demo.wake();
      effect?.wake();
    }
    return { panel, update, dispose: demo.disconnect };
  }
  const fence = String.fromCharCode(96).repeat(3);
  const layouts = ["right", "both", "down"];
  const paints = [
    "#398574",
    "#527fcc",
    "#9b65bf",
    "#d97741",
    "#cc577a",
    "#697682",
  ];
  function readTree(text) {
    const nodes = [],
      stack = [];
    for (const line of text.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const m = /^( *)- (.+)$/.exec(line);
      if (!m || m[1].length % 2 || m[1].length > 24 || nodes.length >= 180)
        return null;
      const depth = m[1].length / 2;
      if (depth > stack.length || (!depth && nodes.length)) return null;
      const n = { text: m[2].trim(), children: [] };
      const meta = /\s+<!--sl:(\{.*\})-->$/.exec(n.text);
      if (meta) {
        let opts;
        try {
          opts = JSON.parse(meta[1]);
        } catch {
          return null;
        }
        if (typeof opts.color === "string" && /^#[a-f\d]{6}$/i.test(opts.color))
          n.color = opts.color;
        if (
          Array.isArray(opts.move) &&
          opts.move.length === 2 &&
          opts.move.every((x) => Number.isFinite(x) && Math.abs(x) < 100000)
        )
          n.move = opts.move;
        if (!depth && layouts.includes(opts.layout)) n.layout = opts.layout;
        if (typeof opts.date === "string" && validStamp(opts.date))
          n.date = opts.date;
        n.text = n.text.slice(0, meta.index);
      }
      const link = /(?:^|\s+)\[\[([^\[\]|#\n]+)\]\]$/.exec(n.text);
      if (link) {
        n.link = link[1].trim();
        n.text = n.text.slice(0, link.index) || n.link;
      }
      if (depth) stack[depth - 1].children.push(n);
      stack[depth] = n;
      stack.length = depth + 1;
      nodes.push(n);
    }
    return nodes[0] || null;
  }
  function treeText(node, indent = "") {
    const opts = {};
    for (const k of ["layout", "move", "color", "date"])
      if (node[k]) opts[k] = node[k];
    const meta = Object.keys(opts).length
      ? " <!--sl:" + JSON.stringify(opts) + "-->"
      : "";
    return [
      indent +
        "- " +
        node.text.trim() +
        (node.link ? " [[" + node.link + "]]" : "") +
        meta,
      ...node.children.map((n) => treeText(n, indent + "  ")),
    ].join("\n");
  }
  function mapsOf(text) {
    const out = [];
    for (const match of text.matchAll(
      /^```mindmap[ \t]*\r?\n([\s\S]*?)^```[ \t]*\r?$/gm,
    )) {
      const root = readTree(match[1]);
      const flat = [];
      function walk(n) {
        flat.push(n);
        n.children.forEach(walk);
      }
      if (root) walk(root);
      out.push({ match, root, flat });
    }
    return out;
  }
  function diagram(root, selected) {
    const nodes = [],
      down = root.layout === "down",
      both = root.layout === "both";
    const rowSize = [];
    function visit(node, parent, depth, side, color) {
      const p = {
        node,
        parent,
        depth,
        side,
        color: node.color || color,
        index: nodes.length,
      };
      nodes.push(p);
      const parts = [];
      let line = "",
        width = 0;
      for (const ch of node.text || t("分支")) {
        const units = ch.charCodeAt(0) > 255 ? 2 : 1;
        if (width + units > 17) {
          parts.push(line);
          line = "";
          width = 0;
        }
        line += ch;
        width += units;
      }
      parts.push(line);
      p.parts = parts;
      p.badge = !!(node.link || node.date);
      p.height = Math.max(40, parts.length * 19 + 16) + (p.badge ? 20 : 0);
      rowSize[depth] = Math.max(rowSize[depth] || 0, p.height);
      p.kids = node.children.map((child, i) =>
        visit(
          child,
          p,
          depth + 1,
          depth ? side : both && i % 2 ? -1 : 1,
          depth ? p.color : paints[i % paints.length],
        ),
      );
      p.span = Math.max(
        down ? 164 : p.height + 20,
        p.kids.reduce((sum, c) => sum + c.span, 0),
      );
      return p;
    }
    const origin = visit(root, null, 0, 1, "var(--p)");
    const level = [0];
    for (let i = 1; i < rowSize.length; i++)
      level[i] = level[i - 1] + (rowSize[i - 1] + rowSize[i]) / 2 + 50;
    function place(p, cross, ox, oy) {
      p.baseX = down ? cross : p.side * p.depth * 192;
      p.baseY = down ? level[p.depth] : cross;
      p.x = p.baseX + ox + (p.node.move?.[0] || 0);
      p.y = p.baseY + oy + (p.node.move?.[1] || 0);
      for (const side of [1, -1]) {
        const children = p.kids.filter((n) => n.side === side);
        let start = cross - children.reduce((sum, c) => sum + c.span, 0) / 2;
        for (const child of children) {
          place(child, start + child.span / 2, p.x - p.baseX, p.y - p.baseY);
          start += child.span;
        }
      }
    }
    place(origin, 0, 0, 0);
    const x = Math.min(...nodes.map((n) => n.x - 92)),
      y = Math.min(...nodes.map((n) => n.y - n.height / 2 - 24));
    const w = Math.max(...nodes.map((n) => n.x + 92)) - x,
      h = Math.max(...nodes.map((n) => n.y + n.height / 2 + 24)) - y;
    function curve(p) {
      const a = p.parent,
        dx = p.x - a.x,
        dy = p.y - a.y;
      const vertical = down
        ? Math.abs(dy) > 0.27 * Math.abs(dx)
        : Math.abs(dy) > 1.28 * Math.abs(dx);
      if (vertical) {
        const u = a.y + (Math.sign(dy) * a.height) / 2,
          v = p.y - (Math.sign(dy) * p.height) / 2,
          m = (u + v) / 2;
        return (
          "M" +
          a.x +
          " " +
          u +
          " C" +
          a.x +
          " " +
          m +
          " " +
          p.x +
          " " +
          m +
          " " +
          p.x +
          " " +
          v
        );
      }
      const u = a.x + Math.sign(dx) * 70,
        v = p.x - Math.sign(dx) * 70,
        m = (u + v) / 2;
      return (
        "M" +
        u +
        " " +
        a.y +
        " C" +
        m +
        " " +
        a.y +
        " " +
        m +
        " " +
        p.y +
        " " +
        v +
        " " +
        p.y
      );
    }
    const edges = nodes
      .slice(1)
      .map(
        (p) =>
          '<path d="' +
          curve(p) +
          '" stroke="' +
          p.color +
          '" fill="none" stroke-width="2" opacity=".8"/>',
      )
      .join("");
    const shapes = nodes
      .map((p) => {
        const n = p.node,
          root = !p.parent,
          hit = n === selected,
          ref = n.link && byName(n.link);
        const attrs = selected
          ? 'data-branch="' + p.index + '"'
          : ref
            ? 'data-n="' + ref.i + '"'
            : n.link
              ? 'data-new="' + esc(n.link) + '"'
              : "";
        const tag = [
          n.link ? "↗ " + n.link : "",
          n.date?.slice(n.link ? 5 : 0, 10),
        ]
          .filter(Boolean)
          .join(" · ");
        const short =
          Array.from(tag).length > 14
            ? Array.from(tag).slice(0, 13).join("") + "…"
            : tag;
        const fg = !root
          ? "var(--ink)"
          : !n.color
            ? "var(--paper)"
            : parseInt(n.color.slice(1, 3), 16) * 0.299 +
                  parseInt(n.color.slice(3, 5), 16) * 0.587 +
                  parseInt(n.color.slice(5), 16) * 0.114 >
                155
              ? "#172130"
              : "white";
        return (
          '<g transform="translate(' +
          p.x +
          " " +
          p.y +
          ')" ' +
          attrs +
          " " +
          (attrs ? 'tabindex="0" role="button"' : "") +
          ' aria-label="' +
          esc(n.text + " " + tag) +
          '"><title>' +
          esc([n.text, n.link, n.date].filter(Boolean).join(" · ")) +
          "</title>" +
          '<rect x="-70" y="' +
          -p.height / 2 +
          '" width="140" height="' +
          p.height +
          '" rx="12" fill="' +
          (root ? p.color : "color-mix(in srgb," + p.color + " 9%,var(--bg))") +
          '" stroke="' +
          p.color +
          '" stroke-width="' +
          (hit ? 2.8 : 1.5) +
          '"/>' +
          (hit
            ? '<rect x="-75" y="' +
              (-p.height / 2 - 5) +
              '" width="150" height="' +
              (p.height + 10) +
              '" rx="16" fill="none" stroke="' +
              p.color +
              '" opacity=".34" stroke-width="2" pointer-events="none"/>'
            : "") +
          p.parts
            .map(
              (line, i) =>
                '<text text-anchor="middle" y="' +
                ((i - (p.parts.length - 1) / 2) * 19 + 5 - (p.badge ? 10 : 0)) +
                '" fill="' +
                fg +
                '" font-weight="' +
                (root ? 600 : 450) +
                '">' +
                esc(line) +
                "</text>",
            )
            .join("") +
          (tag
            ? '<text class="nodeBadge" text-anchor="middle" y="' +
              (p.height / 2 - 10) +
              '" fill="' +
              fg +
              '">' +
              esc(short) +
              "</text>"
            : "") +
          "</g>"
        );
      })
      .join("");
    return {
      nodes,
      box: { x, y, w, h },
      html:
        '<svg class="mapDrawing" width="' +
        w +
        '" height="' +
        h +
        '" viewBox="' +
        [x, y, w, h].join(" ") +
        '">' +
        edges +
        shapes +
        "</svg>",
    };
  }
  function openMap(field, title, requestIndex) {
    const blocks = mapsOf(field.value);
    const found =
      requestIndex != null
        ? blocks[requestIndex]
        : blocks.find(
            ({ match: m }) =>
              field.selectionStart >= m.index &&
              field.selectionStart <= m.index + m[0].length,
          );
    let root = found
      ? found.root
      : {
          text: title.value.trim() || t("中心主题"),
          layout: "both",
          children: [1, 2].map((i) => ({
            text: t("分支") + " " + i,
            children: [],
          })),
        };
    if (!root) {
      $("#error").textContent = t("请检查导图缩进");
      return;
    }
    const from = found ? found.match.index : field.selectionStart,
      to = found ? from + found.match[0].length : field.selectionEnd;
    const box = $("#mapMaker");
    let selected = root,
      layout,
      pan = { x: 0, y: 0, z: 1 },
      gesture = null;
    const button = (id, symbol, key, label = false) =>
      '<button type="button" id="' +
      id +
      '" title="' +
      t(key) +
      '" aria-label="' +
      t(key) +
      '">' +
      icon(symbol) +
      (label ? t(key) : "") +
      "</button>";
    box.innerHTML =
      '<div class="row"><h2>' +
      t("思维导图") +
      '</h2><div class="mapHead">' +
      button("mapUndo", "undo-2", "撤销") +
      button("mapRedo", "redo-2", "重做") +
      button("mapClose", "x", "关闭") +
      "</div></div>" +
      '<div class="mapTools"><select id="mapLayout" aria-label="' +
      t("布局") +
      '">' +
      layouts
        .map(
          (key, i) =>
            '<option value="' +
            key +
            '">' +
            t(["向右", "双侧", "向下"][i]) +
            "</option>",
        )
        .join("") +
      "</select>" +
      button("arrange", "network", "重新排列") +
      '<div class="swatches">' +
      paints
        .map(
          (c) =>
            '<button class="paint" data-paint="' +
            c +
            '" style="--paint:' +
            c +
            '" aria-label="' +
            c +
            '"></button>',
        )
        .join("") +
      '<input type="color" id="nodeColor" title="' +
      t("自定义") +
      '" aria-label="' +
      t("自定义") +
      '">' +
      button("autoColor", "rotate-ccw", "默认颜色") +
      "</div>" +
      '<div class="mapHead">' +
      button("less", "minus", "缩小") +
      '<button id="fitMap" title="' +
      t("适应画布") +
      '"></button>' +
      button("more", "plus", "放大") +
      "</div></div>" +
      '<div class="mapStage"></div><div class="branchEdit"><input id="branchName" aria-label="' +
      t("节点名称") +
      '" maxlength="180">' +
      button("child", "plus", "子节点", true) +
      button("sibling", "list-plus", "同级节点", true) +
      button("cutBranch", "trash-2", "删除分支") +
      "</div>" +
      '<div class="mapProperties"><div>' +
      icon("link-2") +
      '<select id="nodeLink" aria-label="' +
      t("关联笔记") +
      '"></select></div><div>' +
      icon("calendar-days") +
      '<input type="datetime-local" id="nodeDate" aria-label="' +
      t("事件时间") +
      '" title="' +
      t("事件时间") +
      '">' +
      button("clearDate", "x", "清除时间") +
      "</div></div>" +
      '<div class="row"><small id="mapTip">' +
      t("拖动分支，按住 Shift 只移动当前点。") +
      '</small><button id="applyMap" class="primary">' +
      t("插入导图") +
      "</button></div>";
    const stage = box.querySelector(".mapStage"),
      input = $("#branchName"),
      pick = $("#nodeLink");
    const undo = [],
      redo = [];
    function snapshot() {
      return {
        tree: structuredClone(root),
        index: layout.nodes.findIndex((p) => p.node === selected),
      };
    }
    function remember() {
      undo.push(snapshot());
      if (undo.length > 45) undo.shift();
      redo.length = 0;
    }
    function restore(src, dest) {
      if (!src.length) return;
      dest.push(snapshot());
      const snap = src.pop();
      root = snap.tree;
      const p = diagram(root).nodes[snap.index];
      choose(p?.node || root, false);
      fit();
    }
    function camera() {
      const svg = stage.querySelector("svg");
      if (!svg) return;
      const w = stage.clientWidth / pan.z,
        h = stage.clientHeight / pan.z;
      svg.setAttribute(
        "viewBox",
        [pan.x - w / 2, pan.y - h / 2, w, h].join(" "),
      );
      $("#fitMap").textContent = Math.round(pan.z * 100) + "%";
    }
    function fit() {
      const b = layout.box;
      pan = {
        x: b.x + b.w / 2,
        y: b.y + b.h / 2,
        z: Math.min(1.12, stage.clientWidth / b.w, stage.clientHeight / b.h),
      };
      camera();
    }
    function zoom(factor) {
      pan.z = Math.max(0.08, Math.min(2.5, pan.z * factor));
      camera();
    }
    function paintMap() {
      layout = diagram(root, selected);
      stage.innerHTML = layout.html;
      camera();
      const current = layout.nodes.find((p) => p.node === selected);
      $("#cutBranch").disabled = $("#sibling").disabled = !current.parent;
      $("#child").disabled = current.depth >= 12 || layout.nodes.length >= 180;
      $("#sibling").disabled ||= layout.nodes.length >= 180;
      $("#applyMap").disabled = layout.nodes.some(
        (p) => !p.node.text.trim() || p.node.text.includes(fence),
      );
      $("#mapUndo").disabled = !undo.length;
      $("#mapRedo").disabled = !redo.length;
      $("#mapLayout").value = root.layout || "right";
      $("#nodeColor").value = current.color.startsWith("#")
        ? current.color
        : getComputedStyle(document.body).getPropertyValue("--accent").trim() ||
          paints[0];
      box
        .querySelectorAll("[data-paint]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String(selected.color === b.dataset.paint),
          ),
        );
      return current;
    }
    function choose(node, focus = true) {
      if (node !== selected && !selected.text.trim()) selected.text = t("分支");
      selected = node;
      input.value = node.text;
      const p = paintMap();
      pick.replaceChildren(new Option(t("关联笔记"), ""));
      for (const note of notes)
        if (note.name !== title.value.trim())
          pick.add(new Option(note.name, note.name));
      if (node.link && ![...pick.options].some((o) => o.value === node.link))
        pick.add(new Option(node.link, node.link));
      pick.value = node.link || "";
      $("#nodeDate").value = node.date || "";
      if (focus) {
        if (
          Math.abs(p.x - pan.x) + 75 > stage.clientWidth / pan.z / 2 ||
          Math.abs(p.y - pan.y) + p.height / 2 > stage.clientHeight / pan.z / 2
        ) {
          pan.x = p.x;
          pan.y = p.y;
          camera();
        }
        input.focus();
        input.select();
      }
    }
    function arrange() {
      remember();
      root.layout = $("#mapLayout").value;
      for (const p of layout.nodes) delete p.node.move;
      paintMap();
      fit();
    }
    $("#mapLayout").onchange = arrange;
    $("#arrange").onclick = arrange;
    $("#mapUndo").onclick = () => restore(undo, redo);
    $("#mapRedo").onclick = () => restore(redo, undo);
    $("#less").onclick = () => zoom(0.8);
    $("#more").onclick = () => zoom(1.25);
    $("#fitMap").onclick = fit;
    stage.onwheel = (e) => {
      e.preventDefault();
      zoom(e.deltaY > 0 ? 0.9 : 1 / 0.9);
    };
    stage.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      const target = e.target.closest("[data-branch]");
      const node = target ? layout.nodes[+target.dataset.branch].node : null;
      gesture = {
        id: e.pointerId,
        node,
        x: e.clientX,
        y: e.clientY,
        origin: node?.move || [0, 0],
        kids:
          e.shiftKey && node
            ? node.children.map((child) => [child, child.move || [0, 0]])
            : [],
        pan: { ...pan },
      };
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove = (e) => {
      const a = gesture;
      if (!a || e.pointerId !== a.id) return;
      const dx = (e.clientX - a.x) / a.pan.z,
        dy = (e.clientY - a.y) / a.pan.z;
      if (!a.moved && Math.hypot(dx, dy) * a.pan.z < 4) return;
      if (!a.moved && a.node) {
        remember();
        choose(a.node, false);
      }
      a.moved = true;
      stage.classList.add("moving");
      if (a.node) {
        a.node.move = [
          Math.round(a.origin[0] + dx),
          Math.round(a.origin[1] + dy),
        ];
        for (const [child, pos] of a.kids)
          child.move = [Math.round(pos[0] - dx), Math.round(pos[1] - dy)];
        paintMap();
      } else {
        pan.x = a.pan.x - dx;
        pan.y = a.pan.y - dy;
        camera();
      }
    };
    stage.onpointerup = (e) => {
      if (gesture?.id !== e.pointerId) return;
      const a = gesture;
      gesture = null;
      stage.classList.remove("moving");
      if (!a.moved && a.node) choose(a.node);
    };
    stage.onlostpointercapture = stage.onpointercancel = () => {
      gesture = null;
      stage.classList.remove("moving");
    };
    stage.onkeydown = (e) => {
      const g = e.target.closest("[data-branch]");
      if (g && e.key === "Enter") choose(layout.nodes[+g.dataset.branch].node);
    };
    function setProp(key, value) {
      remember();
      if (value) selected[key] = value;
      else delete selected[key];
      paintMap();
    }
    box
      .querySelectorAll("[data-paint]")
      .forEach((b) => (b.onclick = () => setProp("color", b.dataset.paint)));
    $("#nodeColor").onchange = (e) => setProp("color", e.target.value);
    $("#autoColor").onclick = () => setProp("color", "");
    pick.onchange = () => setProp("link", pick.value);
    $("#nodeDate").onchange = (e) => setProp("date", e.target.value);
    $("#clearDate").onclick = () => {
      $("#nodeDate").value = "";
      setProp("date", "");
    };
    input.oninput = () => {
      remember();
      selected.text = input.value;
      paintMap();
    };
    input.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        $("#child").click();
      }
    };
    function add(parent, after = null) {
      remember();
      const child = {
        text: t("分支") + " " + (parent.children.length + 1),
        children: [],
      };
      parent.children.splice(
        after ? parent.children.indexOf(after) + 1 : parent.children.length,
        0,
        child,
      );
      choose(child);
    }
    $("#child").onclick = () => add(selected);
    $("#sibling").onclick = () =>
      add(layout.nodes.find((p) => p.node === selected).parent.node, selected);
    $("#cutBranch").onclick = () => {
      if (selected.children.length && !confirm(t("删除分支及全部子节点？")))
        return;
      remember();
      const parent = layout.nodes.find((p) => p.node === selected).parent.node;
      parent.children.splice(parent.children.indexOf(selected), 1);
      choose(parent);
    };
    $("#mapClose").onclick = () => box.close();
    $("#applyMap").onclick = () => {
      const value = fence + "mindmap\n" + treeText(root) + "\n" + fence;
      const body = found ? value : (from ? "\n\n" : "") + value + "\n\n";
      if (!title.readOnly && !title.value.trim() && root.text !== t("中心主题"))
        title.value = root.text.trim();
      field.setRangeText(body, from, to, "end");
      box.close();
      field.oninput();
      preview(field);
    };
    const ro = new ResizeObserver(camera);
    box.addEventListener(
      "close",
      () => {
        ro.disconnect();
        box.replaceChildren();
      },
      { once: true },
    );
    icons();
    box.showModal();
    choose(root);
    fit();
    ro.observe(stage);
  }
  function validStamp(v) {
    if (!/^\d{4}-\d\d-\d\d(?:T(?:[01]\d|2[0-3]):[0-5]\d)?$/.test(v))
      return false;
    const day = v.slice(0, 10),
      d = new Date(day + "T12:00:00Z");
    return Number.isFinite(+d) && d.toISOString().slice(0, 10) === day;
  }
  function localStamp(ms) {
    const date = new Date(ms);
    return new Date(+date - date.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  }
  function indexNote(n) {
    n.mapRefs = [];
    n.events = [];
    for (const { flat } of mapsOf(n.body)) {
      for (const node of flat) {
        if (node.link && node.link !== n.name)
          n.mapRefs.push({ name: node.link, label: node.text });
        if (node.date)
          n.events.push({
            time: node.date,
            label: node.text,
            link: node.link,
            kind: "map",
          });
      }
    }
    const prose = n.body
      .replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*\r?$/gm, "")
      .replace(/`[^`\n]*`/g, "");
    for (const rawLine of prose.split(/\r?\n/)) {
      const line = rawLine
        .replace(
          /(\d{4})年(\d{1,2})月(\d{1,2})日/,
          (_, y, m, d) =>
            y + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0"),
        )
        .replace(/(\d{4}-\d\d-\d\d) (\d):/, "$1 0$2:");
      const m =
        /^\s*(?:(?:[-*+] |#{1,6} )\s*)?\[?(\d{4}-\d\d-\d\d)(?:[ T](\d\d:\d\d))?\]?(?:\s+|[：:])(.+)$/u.exec(
          line,
        );
      if (!m) continue;
      const time = m[1] + (m[2] ? "T" + m[2] : "");
      if (validStamp(time))
        n.events.push({
          time,
          kind: "event",
          label: m[3].trim().replace(/^[·—-]\s*/, ""),
        });
    }
    if (validStamp(n.name) && n.name.length === 10)
      n.events.push({ time: n.name, kind: "daily", label: n.name });
    return [
      ...new Set(
        [
          ...Array.from(prose.matchAll(/\[\[([^\]\n]+)\]\]/g), (m) =>
            m[1].split(/[|#]/)[0].trim(),
          ),
          ...n.mapRefs.map((r) => r.name),
        ].filter(Boolean),
      ),
    ];
  }
  function eventEditor(field, title) {
    const box = $("#eventMaker");
    box.innerHTML =
      '<div class="row"><h2>' +
      t("记录事件") +
      '</h2><button id="eventClose" title="' +
      t("关闭") +
      '">' +
      icon("x") +
      '</button></div><input id="eventTime" type="datetime-local" aria-label="' +
      t("事件时间") +
      '"><input id="eventLabel" maxlength="360" placeholder="' +
      t("事件内容") +
      '"><div class="row"><small>' +
      t("保存笔记后显示在时间轴") +
      '</small><button id="insertStamp" class="primary">' +
      t("插入") +
      "</button></div>";
    const date = $("#eventTime"),
      label = $("#eventLabel");
    date.value = localStamp(Date.now());
    $("#eventClose").onclick = () => box.close();
    const insert = () => {
      const value = label.value.trim();
      if (!date.value || !validStamp(date.value)) {
        date.focus();
        return;
      }
      if (!value) {
        label.focus();
        return;
      }
      const a = field.selectionStart;
      field.setRangeText(
        (a && field.value[a - 1] !== "\n" ? "\n" : "") +
          "- [" +
          date.value.replace("T", " ") +
          "] " +
          value +
          "\n",
        a,
        field.selectionEnd,
        "end",
      );
      if (!title.value.trim() && !title.readOnly)
        title.value =
          date.value.slice(0, 10) +
          " " +
          value.replace(/[<>:"/\\|?*#\[\]]/g, "").slice(0, 60);
      box.close();
      field.oninput();
      field.focus();
    };
    $("#insertStamp").onclick = insert;
    label.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) insert();
    };
    box.onclose = () => box.replaceChildren();
    icons();
    box.showModal();
    label.focus();
  }
  let latest = true,
    scope = "all",
    term = "";
  function timeline() {
    const host = $("#timeline");
    const rows = [];
    for (const note of notes) {
      for (const ev of note.events) rows.push({ ...ev, note });
      rows.push({
        time: localStamp(note.modified),
        kind: "file",
        label: note.name,
        note,
      });
    }
    const names = {
      file: "笔记更新",
      map: "导图节点",
      daily: "每日笔记",
      event: "笔记事件",
    };
    const symbols = {
      file: "file-pen-line",
      map: "git-fork",
      daily: "calendar-days",
      event: "flag",
    };
    host.innerHTML =
      '<div class="timelineBar"><div class="row"><h2>' +
      t("时间轴") +
      '</h2><button id="addEvent">' +
      icon("plus") +
      t("记录事件") +
      "</button></div>" +
      '<div class="timelineControls"><div class="timeScope">' +
      [
        ["all", "全部"],
        ["events", "事件"],
        ["files", "笔记更新"],
      ]
        .map(
          ([k, label]) =>
            '<button data-scope="' + k + '">' + t(label) + "</button>",
        )
        .join("") +
      '</div><input id="timeSearch" type="search" placeholder="' +
      t("搜索时间轴") +
      '"><button id="reverseTime" title="' +
      t("切换排序") +
      '"></button></div></div><div id="timeRows"></div>';
    const search = $("#timeSearch");
    search.value = term;
    function list() {
      for (const b of host.querySelectorAll("[data-scope]"))
        b.setAttribute("aria-pressed", String(b.dataset.scope === scope));
      $("#reverseTime").innerHTML = icon(
        latest ? "arrow-down-wide-narrow" : "arrow-up-wide-narrow",
      );
      const data = rows.filter(
        (e) =>
          (scope === "all" || (scope === "files") === (e.kind === "file")) &&
          [e.label, e.note.name, e.time, e.link]
            .join(" ")
            .toLowerCase()
            .includes(term.toLowerCase()),
      );
      data.sort(
        (a, b) =>
          a.time.localeCompare(b.time) * (latest ? -1 : 1) ||
          a.note.i - b.note.i,
      );
      let day = "",
        html = "";
      for (const ev of data) {
        const date = ev.time.slice(0, 10);
        if (day !== date) {
          day = date;
          html +=
            '<h3 class="timelineDate">' +
            new Date(day + "T12:00:00").toLocaleDateString(locale, {
              year: "numeric",
              month: "long",
              day: "numeric",
              weekday: "short",
            }) +
            "</h3>";
        }
        const n = ev.note,
          linked = byName(ev.link);
        html +=
          '<div class="timelineItem ' +
          ev.kind +
          '"><time datetime="' +
          ev.time +
          '">' +
          (ev.time.slice(11) || "—") +
          '</time><span class="eventIcon">' +
          icon(symbols[ev.kind]) +
          '</span><div class="eventInfo"><small>' +
          t(names[ev.kind]) +
          "</small>" +
          '<button class="eventJump" data-n="' +
          n.i +
          '">' +
          esc(ev.label) +
          "</button>" +
          (ev.kind === "map" || ev.kind === "event"
            ? '<button class="eventSource" data-n="' +
              n.i +
              '">' +
              icon("file-text") +
              esc(n.name) +
              "</button>"
            : "") +
          (linked
            ? '<button class="eventSource" data-n="' +
              linked.i +
              '">' +
              icon("link-2") +
              esc(linked.name) +
              "</button>"
            : "") +
          '</div><div class="eventActions"><button class="expandEvent" aria-expanded="false" title="' +
          t("预览") +
          '" data-excerpt="' +
          n.i +
          '">' +
          icon("eye") +
          '</button><button class="eventGraph" title="' +
          t("局部图谱") +
          '" data-local="' +
          n.i +
          '">' +
          icon("waypoints") +
          '</button></div><div class="eventExcerpt" hidden></div></div>';
      }
      $("#timeRows").innerHTML =
        html ||
        '<p class="muted">' + t("没有记录，点击上方按钮添加事件。") + "</p>";
      $("#timeRows").onclick = (e) => {
        const b = e.target.closest("[data-excerpt]");
        if (!b) return;
        const panel = b.closest(".timelineItem").querySelector(".eventExcerpt");
        panel.hidden = !panel.hidden;
        b.setAttribute("aria-expanded", String(!panel.hidden));
        if (!panel.hidden)
          panel.innerHTML = markdown(notes[+b.dataset.excerpt].body);
        else panel.replaceChildren();
      };
      icons();
    }
    host.querySelectorAll("[data-scope]").forEach(
      (b) =>
        (b.onclick = () => {
          scope = b.dataset.scope;
          host.scrollTop = 0;
          list();
        }),
    );
    $("#reverseTime").onclick = () => {
      latest = !latest;
      host.scrollTop = 0;
      list();
    };
    search.oninput = () => {
      term = search.value;
      host.scrollTop = 0;
      list();
    };
    $("#addEvent").onclick = () => {
      editor();
      $("#insert-event").click();
    };
    list();
  }
  function preview(field) {
    if (!$(".compose").classList.contains("split")) $("#split").click();
    const el = $("#preview");
    el.scrollTop = el.scrollHeight;
    field.focus();
  }
  const mediaPath =
    /^attachments\/[0-9a-f-]{36}\.(jpg|png|gif|webp|avif|mp4|webm|mov|mp3|wav|ogg|weba|m4a|flac|aac)$/;
  const formats = {
    image: "jpg,jpeg,png,webp,avif,gif",
    video: "mp4,webm,mov",
    audio: "mp3,wav,ogg,m4a,aac,flac,weba,webm",
  };
  function format(file) {
    const ext = (file.name || "").split(".").pop().toLowerCase();
    if (file.type.startsWith("audio/webm")) return "weba";
    if (ext === "jpeg") return "jpg";
    return Object.values(formats).some((f) => f.split(",").includes(ext))
      ? ext
      : null;
  }
  async function upload(file, ext) {
    if (!ext) throw Error(t("不支持的格式"));
    if (!file.size || file.size > 200 * 1024 * 1024)
      throw Error(t("附件不能超过 200 MB"));
    const r = await fetch("/attachments", {
      method: "POST",
      headers: { "Content-Type": "application/octet-stream", "X-Format": ext },
      body: file,
    });
    const result = await r.json();
    if (!r.ok || !mediaPath.test(result.path))
      throw Error(t(result.error || "附件保存失败"));
    return result.path;
  }
  function renderer() {
    const r = new marked.Renderer(),
      defaultCode = r.code;
    r.image = ({ href, text }) =>
      mediaPath.test(href)
        ? '<a href="' + href + '">' + esc(text || t("图片")) + "</a>"
        : esc(text || "");
    r.code = function (token) {
      if (token.lang !== "mindmap") return defaultCode.call(this, token);
      return '<pre data-mm="1"><code>' + esc(token.text) + "</code></pre>";
    };
    return r;
  }
  function embeds(el) {
    el.querySelectorAll("a[href]").forEach((a) => {
      const src = a.getAttribute("href"),
        ext = mediaPath.exec(src)?.[1];
      if (!ext) return;
      const kind = formats.image.split(",").includes(ext)
        ? "img"
        : formats.video.split(",").includes(ext)
          ? "video"
          : "audio";
      const box = document.createElement("span");
      box.className = "embeddedFile";
      const main = document.createElement(kind);
      main.setAttribute("src", "/" + src);
      if (kind === "img") {
        main.alt = a.textContent;
        main.loading = "lazy";
      } else {
        main.controls = true;
        main.preload = "metadata";
        main.setAttribute("playsinline", "");
      }
      const link = document.createElement("a");
      link.href = "/" + src;
      link.textContent = a.textContent || t("附件");
      link.download = link.textContent;
      link.title = t("下载附件");
      a.replaceWith(box);
      box.append(main, link);
    });
    el.querySelectorAll("pre[data-mm]").forEach((pre, i) => {
      const root = readTree(pre.textContent);
      if (!root) return;
      const box = document.createElement("div");
      box.className = "mapBlock";
      box.innerHTML =
        '<div class="mapStage">' +
        diagram(root).html +
        '</div><button class="mapSize" title="' +
        t("放大") +
        '">' +
        icon("expand") +
        '</button><button data-open-map="' +
        i +
        '">' +
        icon("git-fork") +
        t("编辑导图") +
        '</button><button class="mapGraph">' +
        icon("waypoints") +
        t("局部图谱") +
        "</button>";
      pre.replaceWith(box);
    });
  }
  function attach(field, title) {
    const actions = [
      ["image", "image", "图片"],
      ["video", "video", "视频"],
      ["audio", "headphones", "音频"],
      ["record", "mic", "录音"],
      ["map", "git-fork", "思维导图"],
      ["event", "calendar-plus", "记录事件"],
    ];
    $(".compose").insertAdjacentHTML(
      "beforebegin",
      '<div class="captureTools">' +
        actions
          .map(
            ([id, symbol, label]) =>
              '<button id="insert-' +
              id +
              '" type="button">' +
              icon(symbol) +
              "<span>" +
              t(label) +
              "</span></button>",
          )
          .join("") +
        '</div><div id="captureStatus" aria-live="polite"></div>',
    );
    const status = $("#captureStatus"),
      picker = $("#mediaPicker"),
      save = $("#ok"),
      cancel = $("#cancel"),
      record = $("#insert-record");
    let busy = false,
      rec = null,
      stream = null,
      timer = 0,
      waiting = false;
    const controls = [
      ...dialog.querySelectorAll(".captureTools button, [data-bar], #recover"),
    ];
    function lock(value, canStop = false) {
      busy = value;
      save.disabled = value;
      cancel.disabled = value && !waiting;
      controls.forEach((b) => (b.disabled = value));
      if (canStop) record.disabled = false;
      field.readOnly = value;
    }
    function clear() {
      clearInterval(timer);
      if (rec && rec.state !== "inactive") rec.stop();
      stream?.getTracks().forEach((track) => track.stop());
      stream = null;
    }
    function cleanup() {
      clear();
      if (field.isConnected)
        dialog.querySelectorAll("video,audio").forEach((el) => el.pause());
      window.removeEventListener("pagehide", clear);
      dialog.removeEventListener("cancel", block);
      picker.onchange = null;
    }
    function block(e) {
      if (busy && !waiting) e.preventDefault();
    }
    dialog.addEventListener("cancel", block);
    dialog.addEventListener("close", cleanup, { once: true });
    window.addEventListener("pagehide", clear);
    function insert(path, name) {
      const safe = name.replace(/[\[\]\\\r\n]/g, " ").trim() || t("附件");
      const start = field.selectionStart;
      const code = (start ? "\n\n" : "") + "![" + safe + "](" + path + ")\n\n";
      field.setRangeText(code, start, field.selectionEnd, "end");
      field.oninput();
    }
    async function add(files, kind) {
      if (busy || !files.length) return;
      lock(true);
      status.textContent = t("正在添加…");
      try {
        for (const file of files) {
          const ext = format(file);
          const path = await upload(
            file,
            kind === "audio" && ext === "webm" ? "weba" : ext,
          );
          insert(path, file.name);
        }
        status.textContent = "";
      } catch (e) {
        status.textContent = e.message;
      } finally {
        lock(false);
        preview(field);
      }
    }
    for (const key of Object.keys(formats))
      $("#insert-" + key).onclick = () => {
        picker.value = "";
        picker.accept = formats[key]
          .split(",")
          .map((ext) => "." + ext)
          .join(",");
        picker.onchange = () => add([...picker.files], key);
        picker.click();
      };
    field.addEventListener("paste", (e) => {
      if (e.clipboardData.files.length) {
        e.preventDefault();
        add([...e.clipboardData.files]);
      }
    });
    field.ondragover = (e) => {
      if (e.dataTransfer.types.includes("Files")) e.preventDefault();
    };
    field.ondrop = (e) => {
      if (e.dataTransfer.files.length) {
        e.preventDefault();
        add([...e.dataTransfer.files]);
      }
    };
    record.onclick = async () => {
      if (rec?.state === "recording") {
        record.disabled = true;
        rec.stop();
        return;
      }
      if (busy) return;
      waiting = true;
      lock(true);
      status.textContent = t("等待麦克风授权…");
      try {
        if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
          throw Error();
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!dialog.open || !field.isConnected) {
          clear();
          return;
        }
        waiting = false;
        const type = [
          "audio/webm;codecs=opus",
          "audio/mp4",
          "audio/ogg;codecs=opus",
        ].find((s) => MediaRecorder.isTypeSupported(s));
        if (!type) throw Error();
        rec = new MediaRecorder(stream, { mimeType: type });
        const chunks = [];
        let length = 0;
        rec.ondataavailable = (e) => {
          if (e.data.size) {
            chunks.push(e.data);
            length += e.data.size;
            if (length >= 198 * 1024 * 1024 && rec.state === "recording")
              rec.stop();
          }
        };
        rec.onstop = async () => {
          clear();
          if (!dialog.open || !field.isConnected) return;
          record.classList.remove("recording");
          record.innerHTML = icon("mic") + "<span>" + t("录音") + "</span>";
          icons();
          lock(true);
          status.textContent = t("正在添加…");
          const ext = type.includes("mp4")
            ? "m4a"
            : type.includes("ogg")
              ? "ogg"
              : "weba";
          const sound = new Blob(chunks, { type });
          try {
            if (!sound.size) throw Error(t("录音失败"));
            const path = await upload(sound, ext);
            insert(
              path,
              t("录音") +
                "-" +
                new Date().toISOString().slice(0, 19).replaceAll(":", "-") +
                "." +
                ext,
            );
            status.textContent = "";
          } catch (e) {
            status.textContent = e.message + " ";
            if (sound.size) {
              const keep = document.createElement("a");
              keep.href = URL.createObjectURL(sound);
              keep.download = "recording." + ext;
              keep.textContent = t("下载录音");
              status.append(keep);
              dialog.addEventListener(
                "close",
                () => URL.revokeObjectURL(keep.href),
                { once: true },
              );
            }
          } finally {
            rec = null;
            lock(false);
            preview(field);
          }
        };
        rec.start(1000);
        lock(true, true);
        const start = Date.now();
        const tick = () => {
          const s = Math.floor((Date.now() - start) / 1000);
          record.querySelector("span").textContent =
            t("停止") +
            " " +
            String(Math.floor(s / 60)).padStart(2, "0") +
            ":" +
            String(s % 60).padStart(2, "0");
        };
        status.textContent = "";
        record.classList.add("recording");
        record.innerHTML = icon("square") + "<span></span>";
        icons();
        tick();
        timer = setInterval(tick, 500);
      } catch {
        waiting = false;
        clear();
        lock(false);
        status.textContent = t("请允许麦克风访问，或导入音频文件。");
      }
    };
    $("#insert-event").onclick = () => eventEditor(field, title);
    $("#insert-map").onclick = () => openMap(field, title);
    field.openMindMap = (index) => {
      if (!busy) openMap(field, title, index);
    };
  }
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Enter" &&
      e.target.closest(".mapDrawing [role=button]:not([data-branch])")
    )
      e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  document.addEventListener("click", (e) => {
    const resize = e.target.closest(".mapSize");
    if (resize) {
      const wide = resize.closest(".mapBlock").classList.toggle("naturalSize");
      resize.innerHTML = icon(wide ? "minimize-2" : "expand");
      resize.title = t(wide ? "适应画布" : "放大");
      icons();
      return;
    }
    if (e.target.closest("#reader .mapGraph")) {
      showGraph(1);
      return;
    }
    const local = e.target.closest("[data-local]");
    if (local) {
      const next = notes[+local.dataset.local];
      if (cur !== next) {
        if (cur) trail.push(cur.name);
        future = [];
        output = "";
        cur = next;
      }
      showGraph(1);
      return;
    }
    const b = e.target.closest("[data-open-map]");
    if (!b) return;
    if (b.closest("#reader")) editor(cur);
    if (b.closest("#preview") || b.closest("#reader"))
      $("dialog textarea")?.openMindMap?.(+b.dataset.openMap);
  });
  return {
    attach,
    indexNote,
    timeline,
    renderer,
    embeds,
    settings,
    watch,
    isMedia: (src) => mediaPath.test(src),
    resume: () => effect?.wake(),
  };
})();
