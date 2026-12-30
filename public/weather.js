// Place consent and weather state are separate from the Markdown library.
const climate = (() => {
  const minute = 60000,
    refreshMs = 15 * minute,
    maxAge = 60 * minute;
  const clamp = (x, min, max) => Math.max(min, Math.min(x, max));
  const samples = {
    sun: { kind: "晴", cloud: 0.09, wind: 2, dir: 260, temp: 21 },
    clouds: { kind: "多云", cloud: 0.87, wind: 8, dir: 100, temp: 14 },
    rain: { kind: "雨", cloud: 0.98, wind: 6, dir: 250, rain: 0.78, temp: 9 },
    snow: {
      kind: "雪",
      cloud: 0.89,
      wind: 2.6,
      dir: 290,
      snow: 0.85,
      temp: -4,
    },
  };
  function decode(data) {
    const c = data.current,
      code = c.weather_code;
    const snowing = [71, 73, 75, 77, 85, 86].includes(code) || c.snowfall > 0;
    const raining =
      (code >= 51 && code <= 67) ||
      (code >= 80 && code <= 82) ||
      code >= 95 ||
      c.rain > 0 ||
      c.showers > 0;
    const rain = raining
      ? clamp(
          Math.max((c.rain || 0) + (c.showers || 0), c.precipitation || 0) *
            0.45 +
            ([65, 67, 82, 95, 96, 99].includes(code)
              ? 0.74
              : [63, 81].includes(code)
                ? 0.45
                : 0.22),
          0.16,
          1,
        )
      : 0;
    const snow = snowing
      ? clamp(
          (c.snowfall || 0) * 2 +
            ([75, 86].includes(code) ? 0.78 : code === 73 ? 0.52 : 0.28),
          0.2,
          1,
        )
      : 0;
    const cloud = clamp(
      Math.max(
        (c.cloud_cover ??
          (code === 0 ? 0 : code === 1 ? 27 : code === 2 ? 60 : 95)) / 100,
        snow || rain ? 0.7 : 0,
      ),
      0,
      1,
    );
    return {
      kind:
        snow && rain
          ? "雨夹雪"
          : snow
            ? "雪"
            : code >= 95
              ? "雷雨"
              : rain
                ? "雨"
                : code === 45 || code === 48
                  ? "雾"
                  : cloud > 0.84
                    ? "阴"
                    : cloud > 0.23
                      ? "多云"
                      : "晴",
      rain,
      snow,
      cloud,
      wind: clamp(c.wind_speed_10m || 0, 0, 35),
      dir: c.wind_direction_10m ?? 270,
      temp: c.temperature_2m,
      day: c.is_day,
      feels: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      hours: data.hours || [],
      depth: clamp((c.snow_depth || 0) * 100, 0, 150),
      time: c.time,
      stamp: Date.now(),
      zone: data.zone,
    };
  }
  // The compact widget reflects the saved location only. No previews or simulated values.
  const chip = document.getElementById("weatherChip");
  const card = document.getElementById("weatherCard");
  const refreshButton = card.querySelector("#wxRefresh");
  function glyph(kind, day = true, large = false) {
    const cloud = large ? "#f8fbff" : "currentColor";
    const sky = day
      ? '<circle cx="12" cy="12" r="5.7" fill="#FFB526"/><path d="M12 2v1.7M12 20.3V22M2 12h1.7M20.3 12H22M5 5l1.2 1.2M17.8 17.8L19 19M5 19l1.2-1.2M17.8 6.2L19 5" stroke="#FFB526" stroke-width="1.8"/>'
      : '<path d="M18.6 16.3A9.2 9.2 0 0 1 8.2 3.1a9.3 9.3 0 1 0 12.7 12.7z" fill="' +
        (large ? "#fff6d9" : "currentColor") +
        '"/>';
    const drops =
      '<path d="M7 17.8l-1.4 3M12.4 17.8L11 21M17.8 17.8l-1.4 3" stroke="' +
      (large ? "#bcf0ff" : "#4297ed") +
      '" stroke-width="1.8"/>';
    const flakes =
      '<path d="M6.5 19h.1M12 21h.1M17.5 19h.1" stroke="' +
      (large ? "white" : "#71b8ec") +
      '" stroke-width="2.7"/>';
    const body =
      '<path fill="' +
      cloud +
      '" d="M6 16.1A4.6 4.6 0 0 1 5.4 7a6.4 6.4 0 0 1 12.1 1.3A4 4 0 1 1 18 16.1Z"/>';
    let drawing = body;
    if (kind === "晴") drawing = sky;
    else if (kind === "多云")
      drawing =
        '<g transform="translate(9 -1) scale(.67)">' +
        sky +
        '</g><g transform="translate(-.7 5) scale(.91)">' +
        body +
        "</g>";
    else if (kind === "雨") drawing += drops;
    else if (kind === "雪" || kind === "雨夹雪") drawing += flakes;
    else if (kind === "雷雨")
      drawing += '<path fill="#ffc440" d="M12 12h4l-3 5h3l-7 7 2-6H8z"/>';
    else if (kind === "雾")
      drawing +=
        '<path d="M3 18.6H21M7 21.5H17" stroke="currentColor" stroke-width="1.5"/>';
    else if (!kind)
      drawing =
        '<g transform="translate(0 2)" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 16.1A4.6 4.6 0 0 1 5.4 7a6.4 6.4 0 0 1 12.1 1.3A4 4 0 1 1 18 16.1Z"/></g>';
    else drawing = '<g transform="translate(0 2)">' + body + "</g>";
    return (
      '<svg class="weatherGlyph" viewBox="0 0 24 24" stroke-linecap="round" aria-hidden="true">' +
      drawing +
      "</svg>"
    );
  }
  function placeCard() {
    const rect = chip.getBoundingClientRect();
    card.style.left =
      Math.max(10, Math.min(rect.left, innerWidth - card.offsetWidth - 10)) +
      "px";
    card.style.top =
      Math.max(
        6,
        Math.min(rect.bottom + 9, innerHeight - card.offsetHeight - 10),
      ) + "px";
  }
  let expiration;
  function showWidget() {
    const id = placeId(active),
      wx = valid(active),
      waiting = pending.has(id);
    clearTimeout(expiration);
    if (wx)
      expiration = setTimeout(
        showWidget,
        Math.max(10, maxAge - (Date.now() - wx.stamp) + 1),
      );
    const name = active
      ? active.device
        ? t("当前位置")
        : active.name
      : t("选择地点");
    const cached =
      wx && (failed.has(id) || Date.now() - wx.stamp >= refreshMs + minute);
    const summary = wx
      ? t(wx.kind) + " " + Math.round(wx.temp) + "°C"
      : waiting
        ? t("更新中…")
        : t("天气暂不可用，使用季节模拟");
    const title = active
      ? [name, summary, cached ? t("缓存") : ""].filter(Boolean).join(" · ")
      : t("设置天气地点");
    const day = wx?.day !== 0;
    chip.title = title;
    chip.setAttribute("aria-label", title);
    chip.classList.toggle("cached", !!cached);
    chip.hidden = false;
    chip.innerHTML =
      glyph(wx?.kind, day) +
      "<span>" +
      (wx ? Math.round(wx.temp) : "–") +
      "°</span>";
    chip.popoverTargetElement = active ? card : null;
    if (!active) {
      if (card.matches(":popover-open")) card.hidePopover();
      return;
    }
    card.dataset.sky = !wx
      ? "neutral"
      : !day
        ? "night"
        : wx.kind === "晴"
          ? "clear"
          : wx.kind === "雪"
            ? "snow"
            : "cloudy";
    card.querySelector("#weatherCity").textContent = name;
    refreshButton.disabled = waiting;
    const body = card.querySelector("#wxBody");
    if (!wx) {
      body.textContent = summary;
      return;
    }
    const stamp = [
      waiting ? t("更新中…") : cached ? t("缓存") : t("当地时间"),
      (wx.time || "").replace("T", " "),
    ].join(" · ");
    const hours = (wx.hours || [])
      .map((h) => {
        const kind = decode({ current: { weather_code: h.code } }).kind;
        return (
          '<div title="' +
          esc(t(kind)) +
          '"><span>' +
          esc(h.time.slice(11, 16)) +
          "</span>" +
          glyph(kind, h.day !== 0, true) +
          "<b>" +
          Math.round(h.temp) +
          "°</b></div>"
        );
      })
      .join("");
    const facts = [
      [
        t("体感"),
        Number.isFinite(wx.feels) ? Math.round(wx.feels) + "°C" : null,
      ],
      [
        t("湿度"),
        Number.isFinite(wx.humidity) ? Math.round(wx.humidity) + "%" : null,
      ],
      [
        t("风速"),
        wx.wind.toLocaleString(locale, { maximumFractionDigits: 1 }) + " m/s",
      ],
      [t("云量"), Math.round(wx.cloud * 100) + "%"],
    ]
      .filter(([, v]) => v !== null)
      .slice(0, 3);
    body.innerHTML =
      '<div class="weatherNow"><div><div class="wxDegrees">' +
      Math.round(wx.temp) +
      "<small>°C</small></div><span>" +
      esc(t(wx.kind)) +
      "</span></div>" +
      glyph(wx.kind, day, true) +
      "</div>" +
      (hours ? '<div class="wxHours">' + hours + "</div>" : "") +
      '<div class="wxFacts">' +
      facts
        .map(
          ([label, value]) =>
            "<div><span>" +
            esc(label) +
            "</span><b>" +
            esc(value) +
            "</b></div>",
        )
        .join("") +
      '</div><div class="wxStamp">' +
      esc(stamp) +
      "</div>";
    if (card.matches(":popover-open")) placeCard();
  }
  function changeLocation() {
    if (card.matches(":popover-open")) card.hidePopover();
    openSettings("weather");
    document.getElementById("cityQuery").focus();
  }
  chip.onclick = () => {
    if (!active) changeLocation();
  };
  card.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open") showWidget();
    chip.setAttribute("aria-expanded", String(event.newState === "open"));
  });
  card.addEventListener("toggle", () => {
    if (card.matches(":popover-open")) placeCard();
  });
  new ResizeObserver(() => {
    if (card.matches(":popover-open")) placeCard();
  }).observe(card);
  window.addEventListener("resize", () => {
    if (card.matches(":popover-open")) placeCard();
  });
  card.querySelector("#wxClose").onclick = () => {
    card.hidePopover();
    chip.focus();
  };
  card.querySelector("#wxPlace").onclick = changeLocation;
  refreshButton.onclick = () => request(active, true);

  function placeId(place) {
    return place ? place.lat + "," + place.lon : "";
  }
  const records = new Map(),
    pending = new Map(),
    failed = new Set();
  let active = null,
    notice = null,
    clockTimer;
  function valid(place) {
    const value = records.get(placeId(place));
    return value &&
      Date.now() - value.stamp >= 0 &&
      Date.now() - value.stamp < maxAge
      ? value
      : null;
  }
  function signal() {
    showWidget();
    notice?.();
    if (typeof topLandscape !== "undefined")
      topLandscape?.update(liveAppearance || prefs);
  }
  async function request(place, force = false) {
    const id = placeId(place);
    if (!id) return;
    if (pending.has(id)) return pending.get(id);
    const prior = valid(place);
    if (!force && prior && Date.now() - prior.stamp < refreshMs) return;
    const operation = api("weather", { lat: place.lat, lon: place.lon })
      .then((data) => {
        const wx = decode(data);
        records.set(id, wx);
        failed.delete(id);
        if (id === placeId(active)) saveCache();
      })
      .catch(() => failed.add(id))
      .finally(() => {
        pending.delete(id);
        signal();
      });
    pending.set(id, operation);
    signal();
    return operation;
  }
  function saveCache() {
    try {
      const id = placeId(active),
        value = valid(active);
      if (id && value)
        localStorage.setItem("sparkWeather", JSON.stringify({ id, value }));
      else localStorage.removeItem("sparkWeather");
    } catch {}
  }
  function tick() {
    clearTimeout(clockTimer);
    if (!active || document.hidden) return;
    showWidget();
    const last = valid(active);
    if (!last || Date.now() - last.stamp >= refreshMs) request(active);
    clockTimer = setTimeout(
      tick,
      last && Date.now() - last.stamp < refreshMs
        ? Math.max(15000, refreshMs - (Date.now() - last.stamp) + 1000)
        : refreshMs,
    );
  }
  function activate(place) {
    active = place || null;
    try {
      const saved = JSON.parse(localStorage.sparkWeather || "null");
      if (active && !valid(active) && saved?.id === placeId(active))
        records.set(saved.id, saved.value);
    } catch {}
    saveCache();
    showWidget();
    tick();
  }
  document.addEventListener("visibilitychange", tick);
  window.addEventListener("online", () => {
    if (active && !document.hidden) request(active, true);
  });
  function frame(options, state) {
    if (options.fixedWeather)
      return {
        ...samples[options.fixedWeather],
        sample: true,
        source: options.fixedWeather,
      };
    const place = options.weatherPlace,
      wx = valid(place);
    if (wx) return { ...wx, source: placeId(place) };
    // Seasonal snowfall is decorative. Real local weather always wins.
    const snow =
      options.winterSnow !== false && Math.round(state.season) % 4 === 3;
    return snow
      ? { ...samples.snow, cloud: 0.51, snow: 0.41, source: "winter" }
      : { ...samples.sun, cloud: 0.24, source: "season" };
  }
  const panelMarkup = () => {
    return (
      '<div id="weatherPanel">' +
      '<div class="weatherTop"><b>' +
      "实时天气" +
      '</b><button id="forgetCity">' +
      "移除地点" +
      "</button></div>" +
      '<div class="weatherSearch"><input maxlength="90" id="cityQuery" autocomplete="off" placeholder="' +
      "输入城市名" +
      '" aria-label="' +
      "输入城市名" +
      '"><button id="findCity">' +
      icon("search") +
      "查找" +
      '</button><button id="locateCity">' +
      icon("locate-fixed") +
      "定位" +
      "</button></div>" +
      '<div id="placeChoices"></div><div id="placeMsg" role="status"></div>' +
      '<div class="valleyPreview"><div id="liveSky"></div><span id="wxLabel"></span></div>' +
      sceneSwitch("fixedWeather", "封面天气") +
      '<div class="weatherPresets">' +
      [
        ["sun", "晴", "sun"],
        ["clouds", "多云", "cloud"],
        ["rain", "雨", "cloud-rain"],
        ["snow", "雪", "snowflake"],
      ]
        .map(
          ([key, label, i]) =>
            '<button data-sample="' +
            key +
            '">' +
            icon(i) +
            "<span>" +
            label +
            "</span></button>",
        )
        .join("") +
      "</div>" +
      '<div class="landOptions"><button id="winterSnow" role="switch">' +
      icon("snowflake") +
      "<span>" +
      "冬季模拟飘雪" +
      '</span></button><button id="refreshSky">' +
      icon("refresh-cw") +
      "<span>" +
      "刷新天气" +
      "</span></button></div>" +
      '<p class="weatherInfo">' +
      "点选天气会锁定封面。跟随实时使用所选城市的天气，无数据时按季节模拟。小组件始终显示实况。" +
      "</p>" +
      '<p class="weatherInfo">' +
      "查找会发送城市名，定位或选城会发送约 1 公里精度的坐标。保存后记住地点。" +
      ' <a target="_blank" rel="noopener noreferrer" href="https://open-meteo.com/">Open-Meteo</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.geonames.org/">GeoNames</a> · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p></div>'
    );
  };
  function setup(draft, refresh) {
    const view = document.createElement("div");
    view.className = "weatherPage";
    view.innerHTML = panelMarkup();
    const q = (s) => view.querySelector(s),
      results = q("#placeChoices"),
      query = q("#cityQuery"),
      msg = q("#placeMsg");
    const demo = scenery.mount(q("#liveSky"));
    let message = "",
      serial = 0,
      alive = true;
    function status(key) {
      message = key;
      msg.textContent = key ? t(key) : "";
    }
    function update() {
      if (view.hidden || !alive) return;
      const sample = draft.fixedWeather,
        place = draft.weatherPlace,
        id = placeId(place),
        wx = valid(place);
      const busy = pending.has(id);
      const label = place
        ? place.device
          ? t("当前位置")
          : place.name
        : t("未选择地点");
      const parts = [label];
      if (busy) parts.push(t("更新中…"));
      if (wx) {
        parts.push(
          t(wx.kind) + " " + Math.round(wx.temp) + "°C",
          wx.wind.toFixed(1) + " m/s",
          (wx.time || "").slice(11, 16),
        );
        if (failed.has(id) || Date.now() - wx.stamp >= refreshMs + minute)
          parts.push(t("缓存"));
      } else if (place && !busy) parts.push(t("天气暂不可用，使用季节模拟"));
      if (!message) msg.textContent = parts.join(" · ");
      else msg.textContent = t(message);
      q("#wxLabel").textContent = sample
        ? t("手动锁定") + " · " + t(samples[sample].kind)
        : wx
          ? t(wx.kind) + " · " + Math.round(wx.temp) + "°C"
          : t("季节模拟");
      q("#refreshSky").disabled = !place || busy;
      q("#forgetCity").hidden = !place;
      q("#winterSnow").disabled = !!place || !!sample;
      q("#winterSnow").setAttribute(
        "aria-checked",
        String(!place && !sample && draft.winterSnow !== false),
      );
      for (const b of view.querySelectorAll("[data-sample]"))
        b.setAttribute("aria-pressed", String(b.dataset.sample === sample));
      demo.update(draft);
    }
    function select(place) {
      serial++;
      results.replaceChildren();
      status("");
      draft.weatherPlace = place;
      if (place) {
        draft.southern = place.lat < 0;
        draft.landscapeMode = "always";
        request(place);
      }
      refresh();
    }
    async function search() {
      const token = ++serial,
        name = query.value.trim();
      results.replaceChildren();
      if (name.length < 2) {
        status("至少输入两个字符");
        return;
      }
      status("查找中…");
      try {
        const matches = await api("places", { name, locale });
        if (!alive || token !== serial) return;
        status(matches.length ? "选择地点" : "未找到城市");
        for (const place of matches) {
          const button = document.createElement("button");
          button.textContent = place.name;
          button.onclick = () => {
            query.value = "";
            select(place);
          };
          results.append(button);
        }
      } catch {
        if (alive && token === serial) status("查询失败，请检查网络");
      }
    }
    q("#findCity").onclick = search;
    query.onkeydown = (e) => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        search();
      }
    };
    query.oninput = () => {
      serial++;
      results.replaceChildren();
      status("");
      update();
    };
    q("#locateCity").onclick = () => {
      const token = ++serial;
      results.replaceChildren();
      const denied = () => {
        if (alive && serial === token) status("定位不可用，请手动选择城市");
      };
      if (!navigator.geolocation) return denied();
      status("定位中…");
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (token !== serial || !alive) return;
          select({
            device: true,
            lat: +coords.latitude.toFixed(2),
            lon: +coords.longitude.toFixed(2),
          });
        },
        denied,
        { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
      );
    };
    q("#forgetCity").onclick = () => {
      query.value = "";
      select(null);
    };
    q("#refreshSky").onclick = () => {
      status("");
      request(draft.weatherPlace, true);
    };
    q("#winterSnow").onclick = () => {
      draft.winterSnow = !draft.winterSnow;
      refresh();
    };
    for (const b of view.querySelectorAll("[data-sample]"))
      b.onclick = () => {
        setSceneChoice(draft, "fixedWeather", b.dataset.sample);
        refresh();
      };
    notice = update;
    return {
      view,
      update,
      currentPreset(state) {
        if (draft.fixedWeather) return draft.fixedWeather;
        const wx = frame(draft, state);
        return wx.snow ? "snow" : wx.rain ? "rain" : wx.cloud > 0.23 ? "clouds" : "sun";
      },
      reset: () => {
        draft.fixedWeather = null;
        draft.winterSnow = true;
        select(null);
      },
      dispose() {
        alive = false;
        notice = null;
        demo.stop();
      },
    };
  }
  return { setup, activate, frame, decode, showWidget };
})();
