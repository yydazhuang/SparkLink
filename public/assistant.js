const copilot = (() => {
  let config = { provider: "off", model: "", scope: "none", base: "" };
  let review, pending;
  const enabled = () => config.provider !== "off";
  const manage = () => $("#aiMode").value === "manage";
  const scopes = { none: "仅问题", current: "当前笔记", matches: "当前及匹配笔记" };
  async function init() {
    config = await api("ai/config");
    if (config.locked) toast(t("请重新配置 AI"));
    // Migrate a previous local Ollama selection, never switch to a cloud provider.
    if (!config.locked && !enabled() && localStorage.model) {
      config = await api("ai/config", {
        revision: config.revision, provider: "ollama", scope: "matches", model: localStorage.model,
      });
      localStorage.removeItem("model");
    }
    bar();
  }
  function bar() {
    const field = $("#ask textarea");
    $("#quickAsk input").placeholder = enabled()
      ? config.model + " · " + t(scopes[config.scope]) + "  /" + (locale.startsWith("zh") ? "管理" : "manage")
      : t("向 SparkLink 提问…");
    field.placeholder = manage() ? t("例如，整理成一篇新笔记") : t("向知识库提问…");
    $("#aiMode").options[0].textContent = t("问答");
    $("#aiMode").options[1].textContent = t("管理笔记");
    const setup = $("#aiSetup");
    setup.innerHTML = icon("settings-2") + t(enabled() ? "AI 设置" : "连接 AI");
    setup.onclick = () => openSettings("assistant");
    $("#aiMode").onchange = () => {
      if (manage() && !enabled()) openSettings("assistant");
      else field.focus();
      bar();
      icons();
    };
    $("#engine").innerHTML = icon("sparkles") + "<span>" + esc(enabled()
      ? config.model + " · " + t(scopes[config.scope]) : t("本地检索")) + "</span>";
    $("#engine").title = config.base || (enabled() ? "Ollama" : t("本地检索"));
    const button = $("#aiReview");
    if (button && review) button.onclick = review;
    $("#ask button[type=submit]").disabled = !!pending;
  }
  const panel = '<div id="aiSettings">' +
    '<div class="aiProviders"><button data-ai="off">本地检索</button>' +
    '<button data-ai="ollama">Ollama</button><button data-ai="api">OpenAI 兼容</button></div>' +
    '<p id="aiOffline">仅在本机搜索。切换到此模式并保存会清除 AI 配置。</p>' +
    '<div id="aiInputs"><div id="aiRemote">' +
    '<label>API Base URL<input id="aiBase" type="url" placeholder="https://api.openai.com/v1" autocomplete="off" spellcheck="false"></label>' +
    '<label>API Key<input id="aiKey" type="password" autocomplete="new-password" spellcheck="false"></label>' +
    '<label id="clearKey"><input type="checkbox">清除已存密钥</label></div>' +
    '<label>模型名称<input type="text" id="model" autocomplete="off" spellcheck="false"></label>' +
    '<label>发送范围<select id="aiScope"><option value="none"></option><option value="current"></option><option value="matches"></option></select></label>' +
    '<p id="aiNotice"></p><div class="aiCheck"><button id="aiTest">测试连接</button><small id="aiStatus" role="status"></small></div>' +
    '<small id="aiStorage"></small></div></div>';

  function settings() {
    const { revision, base, model, hasKey, persistent } = config;
    let provider = config.provider, dirty = false, testId = 0;
    const root = $("#aiSettings"), baseInput = $("#aiBase"), secret = $("#aiKey"),
      clear = $("#clearKey input"), scope = $("#aiScope"), field = $("#model"),
      status = $("#aiStatus"), test = $("#aiTest");
    baseInput.value = base || "https://api.openai.com/v1";
    field.value = model;
    scope.value = config.scope;
    function input() {
      return { revision, provider, base: baseInput.value.trim(), model: field.value.trim(),
        key: secret.value, clear: clear.checked, scope: scope.value };
    }
    function labels() {
      const remote = provider === "api";
      root.querySelectorAll("[data-ai]").forEach(b =>
        b.setAttribute("aria-pressed", String(b.dataset.ai === provider)));
      $("#aiInputs").hidden = provider === "off";
      $("#aiOffline").hidden = provider !== "off";
      $("#aiRemote").hidden = !remote;
      const reuse = hasKey && baseInput.value.trim() === base;
      $("#clearKey").hidden = !reuse;
      secret.placeholder = reuse && !clear.checked ? t("已保存，留空保留") : t("本机服务可留空");
      field.placeholder = remote ? t("填写服务商提供的模型 ID") : "qwen3:8b";
      for (const option of scope.options) option.textContent = t(scopes[option.value]);
      $("#aiNotice").textContent = t(scope.value === "none" ? "仅发送问题，不附带笔记。" :
        scope.value === "current" ? "发送问题、当前笔记标题和前 3000 字。" :
        "发送问题、当前及最多五篇匹配笔记的标题和各自前 3000 字。");
      $("#aiStorage").textContent = t(persistent ? "配置在本机加密保存。测试仅发送 OK 请求。" :
        "配置仅在本次服务运行期间有效。测试仅发送 OK 请求。");
    }
    function change() {
      dirty = true;
      testId++;
      test.disabled = false;
      status.textContent = "";
      labels();
    }
    root.oninput = change;
    root.querySelectorAll("[data-ai]").forEach(b => b.onclick = () => {
      if (provider === b.dataset.ai) return;
      provider = b.dataset.ai;
      field.value = provider === config.provider ? model : "";
      scope.value = provider === config.provider ? config.scope : provider === "ollama" ? "current" : "none";
      secret.value = "";
      clear.checked = false;
      change();
    });
    baseInput.addEventListener("input", () => { secret.value = ""; });
    clear.onchange = () => { if (clear.checked) secret.value = ""; };
    test.onclick = async () => {
      const id = ++testId;
      test.disabled = true;
      status.textContent = t("正在连接…");
      try {
        await api("ai/test", input());
        if (testId === id) status.textContent = t("连接成功，请保存");
      } catch (e) {
        if (testId === id) status.textContent = e.message;
      } finally {
        if (testId === id) test.disabled = false;
      }
    };
    dialog.addEventListener("close", () => { secret.value = ""; }, { once: true });
    labels();
    return { labels, async save() {
      if (!dirty) return;
      config = await api("ai/config", input());
      localStorage.removeItem("model");
      if (!enabled()) $("#aiMode").value = "ask";
      output = "";
      review = pending = null;
    } };
  }
  function planHTML(plan, scope) {
    const target = scope.find(n => n.name === plan.name);
    const move = plan.action === "move";
    const label = t(move ? "移动笔记" : plan.action === "create" ? "新建笔记" : "追加内容");
    review = () => {
      if (move) {
        folders.movePicker(target);
        const picker = $("#folderChoice");
        if ([...picker.options].some(o => o.value === plan.folder)) picker.value = plan.folder;
        else $("#error").textContent = t("请选择已有文件夹");
      } else if (plan.action === "create") editor(null, plan.name, plan.body);
      else editor(target, "", "\n\n" + plan.body);
    };
    return '<div class="aiPlan"><small>' + t("待确认") + " · " + label + "</small><b>" +
      esc(plan.name) + "</b><pre>" + esc(move ? "→ " + (plan.folder || t("根目录")) : plan.body) +
      '</pre><button class="primary" id="aiReview">' + t("查看并确认") + "</button></div>";
  }
  async function ask(q, hits, sources) {
    if (pending) return;
    if (manage() && !enabled()) {
      $("#ask textarea").value = q;
      assistant();
      openSettings("assistant");
      return;
    }
    const title = "<h3>" + esc(q) + "</h3>";
    output = title + (enabled() ? t("正在思考…") : sources || t("未匹配到原文，请换一个关键词。"));
    const note = cur, request = {};
    const scope = [...new Set([cur, ...hits])].filter(Boolean)
      .slice(0, { none: 0, current: 1, matches: 6 }[config.scope]);
    review = null;
    if (enabled()) pending = request;
    assistant();
    detail.scrollTop = 0;
    if (!enabled()) return;
    const before = output;
    try {
      const result = await api("ask", {
        locale, mode: $("#aiMode").value, revision: config.revision, question: q,
        notes: scope.map(n => ({ name: n.name, body: n.body.slice(0, 3000) })),
      });
      if (pending !== request || note !== cur || output !== before) return;
      output = title + markdown(result.answer) +
        (result.plan ? planHTML(result.plan, scope) : "") +
        (scope.length ? "<hr>" + t("提供给模型的笔记") + scope.map(n => item(n)).join("") : "");
    } catch (e) {
      if (pending !== request || note !== cur || output !== before) return;
      output = title + esc(e.message) + "<hr>" + sources;
      if (!$("#ask textarea").value) $("#ask textarea").value = q;
    } finally {
      if (pending === request) pending = null;
      if (ai) render();
    }
  }
  return { init, settings, bar, panel, ask, busy: () => !!pending };
})();
