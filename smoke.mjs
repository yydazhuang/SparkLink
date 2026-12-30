import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(9000);
page.setDefaultNavigationTimeout(30000);
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e);
});
const name = "测试" + Date.now(),
  file = "vault/" + name + ".md";
try {
  const wxPage = await browser.newPage({
    viewport: { width: 1280, height: 850 },
    permissions: ["geolocation"],
    geolocation: { latitude: 48.85331, longitude: 2.34803 },
  });
  wxPage.setDefaultTimeout(5500);
  wxPage.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  const calls = [];
  let offlineTest = false;
  await wxPage.route("**/places", (r) =>
    r.fulfill({ json: [{ lat: 48.85, lon: 2.35, name: "Paris · France" }] }),
  );
  await wxPage.route("**/weather", (r) => {
    calls.push(r.request().postDataJSON());
    if (offlineTest) return r.abort();
    return r.fulfill({
      json: {
        hours: [15, 16, 17, 18, 19].map((hour, i) => ({
          time: "2026-12-14T" + hour + ":00",
          temp: [3, 4, 4, 3, 2][i],
          code: [63, 61, 3, 2, 0][i],
          day: hour < 17 ? 1 : 0,
        })),
        current: {
          time: "2026-12-14T14:00",
          temperature_2m: 3.4,
          apparent_temperature: 1.2,
          relative_humidity_2m: 86,
          is_day: 1,
          weather_code: 63,
          rain: 0.5,
          showers: 0,
          snowfall: 0,
          snow_depth: 0,
          wind_speed_10m: 6.2,
          wind_direction_10m: 270,
          cloud_cover: 97,
        },
      },
    });
  });
  await wxPage.goto("http://127.0.0.1:47631");
  await wxPage.waitForSelector("#horizon[data-weather]");
  const openWeather = async () => {
    await wxPage.click("#styleButton");
    await wxPage.click('[data-page="weather"]');
  };
  assert.equal(await wxPage.innerText("#weatherChip"), "–°");
  await wxPage.click("#weatherChip");
  await wxPage.waitForSelector('dialog[data-page="weather"]');
  assert.equal(calls.length, 0);
  const trial = async (sample, kind) => {
    await wxPage.click('[data-sample="' + sample + '"]');
    await wxPage.waitForSelector('#liveSky[data-weather="' + kind + '"]');
  };
  await trial("rain", "雨");
  await wxPage.screenshot({ path: "rain.png", animations: "disabled" });
  await trial("snow", "雪");
  const startSnow = await wxPage.getAttribute("#liveSky", "data-snow-level");
  await wxPage.waitForFunction(
    (start) =>
      Number(document.querySelector("#liveSky").dataset.snowLevel) >
      Number(start),
    startSnow,
  );
  await wxPage.screenshot({ path: "weather.png", animations: "disabled" });
  await trial("sun", "晴");
  await trial("clouds", "多云");
  assert.equal(calls.length, 0);
  await wxPage.click('[data-lock="fixedWeather"] [data-follow="live"]');
  await wxPage.fill("#cityQuery", "Paris");
  await wxPage.click("#findCity");
  await wxPage.click("#placeChoices button");
  await wxPage.waitForSelector('#liveSky[data-weather="雨"]');
  await wxPage.click("#ok");
  assert.deepEqual(calls, [{ lat: 48.85, lon: 2.35 }]);
  await wxPage.reload();
  await wxPage.waitForSelector('#horizon[data-weather="雨"]');
  assert.equal(await wxPage.innerText("#weatherChip"), "3°");
  // Cover locks must survive reload, independent of location and of one another.
  const live = key => wxPage.click('[data-lock="' + key + '"] [data-follow="live"]');
  const coverAt = async (weather, minute, season) => {
    let target = '#horizon[data-weather="' + weather + '"]';
    if (minute != null) target += '[data-minute="' + minute + '"]';
    if (season != null) target += '[data-season="' + season + '"]';
    await wxPage.waitForSelector(target);
  };
  const saveReload = async () => {
    await wxPage.click("#ok");
    await wxPage.waitForSelector("#primaryModal", { state: "hidden" });
    await wxPage.reload();
    await wxPage.waitForSelector("#horizon[data-weather]");
  };
  await openWeather();
  await trial("snow", "雪");
  await wxPage.click('[data-page="landscape"]');
  await wxPage.fill("#fixedTime", "00:00");
  await wxPage.click('[data-quarter="0"]');
  await wxPage.screenshot({ path: "scenery-lock.png", animations: "disabled" });
  await saveReload();
  await coverAt("雪", 0, "0.00");
  assert.equal(await wxPage.innerText("#weatherChip"), "3°");
  await openWeather();
  await wxPage.click("#refreshSky");
  await wxPage.waitForFunction(() => !document.querySelector("#refreshSky").disabled);
  await coverAt("雪", 0, "0.00");
  await live("fixedWeather");
  await saveReload();
  await coverAt("雨", 0, "0.00");
  await openWeather();
  await wxPage.click('[data-page="landscape"]');
  await wxPage.fill("#timePreview", "90");
  await wxPage.click('[data-quarter="3"]');
  await saveReload();
  await coverAt("雨", 90, "3.00");
  await openWeather();
  await trial("sun", "晴");
  await wxPage.click('[data-page="landscape"]');
  await live("fixedSeason");
  await live("fixedMinute");
  await wxPage.click("#cancel");
  await coverAt("雨", 90, "3.00");
  await openWeather();
  await wxPage.click('[data-page="landscape"]');
  await live("fixedMinute");
  await saveReload();
  await coverAt("雨", null, "3.00");
  assert.equal(await wxPage.evaluate(() => JSON.parse(localStorage.sparkAppearance).fixedMinute), null);
  await openWeather();
  await wxPage.click('[data-page="landscape"]');
  await live("fixedSeason");
  await saveReload();
  assert.equal(await wxPage.evaluate(() => JSON.parse(localStorage.sparkAppearance).fixedSeason), null);
  await wxPage.click("#weatherChip");
  await wxPage.waitForSelector("#weatherCard:popover-open");
  assert.equal(await wxPage.locator(".wxHours>div").count(), 5);
  assert.match(await wxPage.innerText("#wxBody"), /86%/);
  await wxPage.mouse.move(0, 0);
  await wxPage.screenshot({ path: "widget.png", animations: "disabled" });
  await wxPage.keyboard.press("Escape");
  await wxPage.waitForSelector("#weatherCard", { state: "hidden" });
  await wxPage.click("#weatherChip");
  await wxPage.click("#weatherChip");
  await wxPage.waitForSelector("#weatherCard", { state: "hidden" });
  await wxPage.setViewportSize({ width: 390, height: 844 });
  await wxPage.waitForSelector("#sidebar");
  await wxPage.click("#weatherChip");
  await wxPage.waitForSelector("#weatherCard:popover-open");
  const bounds = await wxPage.locator("#weatherCard").boundingBox();
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 390 && bounds.y >= 55);
  await wxPage.screenshot({
    path: "widget-mobile.png",
    animations: "disabled",
  });
  await wxPage.mouse.click(382, 540);
  await wxPage.waitForSelector("#weatherCard", { state: "hidden" });
  await wxPage.setViewportSize({ width: 1280, height: 850 });
  await openWeather();
  offlineTest = true;
  await wxPage.click("#refreshSky");
  await wxPage.waitForFunction(() =>
    document.querySelector("#placeMsg").innerText.includes("缓存"),
  );
  await wxPage.evaluate(() => {
    const cached = JSON.parse(localStorage.sparkWeather);
    cached.value.stamp -= 3660000;
    localStorage.sparkWeather = JSON.stringify(cached);
  });
  await wxPage.reload();
  await openWeather();
  await wxPage.waitForFunction(() =>
    document.querySelector("#placeMsg").innerText.includes("天气暂不可用"),
  );
  offlineTest = false;
  assert.equal(await wxPage.innerText("#weatherChip"), "–°");
  await wxPage.click("#forgetCity");
  await wxPage.click("#ok");
  await openWeather();
  await wxPage.click("#locateCity");
  await wxPage.waitForSelector('#liveSky[data-weather="雨"]');
  await wxPage.click("#refreshSky");
  await wxPage.waitForFunction(
    () => !document.querySelector("#refreshSky").disabled,
  );
  assert.deepEqual(calls.at(-1), { lat: 48.85, lon: 2.35 });
  await wxPage.click("#cancel");
  await wxPage.reload();
  await openWeather();
  assert.ok(await wxPage.isHidden("#forgetCity"));
  const sims = await wxPage.evaluate(() => {
    const clock = { season: 3 };
    const rain = climate.decode({
      current: { weather_code: 65, temperature_2m: 7 },
    });
    const snow = climate.decode({
      current: { weather_code: 75, temperature_2m: -1 },
    });
    return [
      climate.frame({}, clock).kind,
      climate.frame({ winterSnow: false }, clock).kind,
      scenery.snowLevel(0.2, snow, 10) > 0.2,
      scenery.snowLevel(0.8, rain, 10) < 0.8,
      scenery.windX({ dir: 90, wind: 3 }) < 0,
      scenery.windX({ dir: 270, wind: 3 }) > 0,
    ];
  });
  assert.deepEqual(sims, ["雪", "晴", true, true, true, true]);
  await wxPage.setViewportSize({ width: 390, height: 844 });
  await trial("snow", "雪");
  await wxPage.screenshot({
    path: "weather-mobile.png",
    animations: "disabled",
  });
  assert.ok(
    await wxPage
      .locator(".settingsBody")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await wxPage.close();
  // Test automatic transitions on a separate clock without changing the computer time.
  const timed = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    timezoneId: "Asia/Shanghai",
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  timed.on("pageerror", (e) => errors.push(e.message));
  timed.setDefaultTimeout(4000);
  await timed.clock.install({ time: new Date("2026-05-04T18:59:30+08:00") });
  await timed.goto("http://127.0.0.1:47631");
  await timed.waitForSelector(".sheet h1");
  const phase = async (key) =>
    timed.waitForSelector('body[data-phase="' + key + '"]');
  const pick = async (key) =>
    timed.click('.cycleModes [data-value="' + key + '"]');
  const openCycle = async () => {
    await timed.click("#styleButton");
    await timed.click('[data-page="rhythm"]');
  };
  await openCycle();
  await pick("dark");
  await phase("night");
  await timed.fill("#nightWarmth", "36");
  await timed.fill("#nightLight", "91");
  await pick("light");
  await phase("day");
  await pick("auto");
  await timed.emulateMedia({ colorScheme: "dark" });
  await phase("night");
  await timed.emulateMedia({ colorScheme: "light" });
  await phase("day");
  await pick("custom");
  await timed.fill("#nightStart", "07:00");
  assert.ok(await timed.isDisabled("#ok"));
  await timed.fill("#nightStart", "19:00");
  await phase("day");
  await timed.mouse.move(0, 0);
  await timed.screenshot({ path: "cycle.png", animations: "disabled" });
  await timed.click("#ok");
  await timed.clock.fastForward(35000);
  await phase("night");
  await timed.reload();
  await phase("night");
  await timed.waitForSelector(".sheet h1");
  await timed.click("#theme");
  await timed.waitForSelector('dialog[data-page="rhythm"]');
  assert.equal(await timed.inputValue("#nightWarmth"), "36");
  await timed.fill("#nightStart", "06:00");
  await timed.fill("#dayStart", "18:00");
  await phase("day");
  await timed.keyboard.press("Escape");
  await phase("night");
  await timed.clock.fastForward(5 * 3600000);
  await phase("night");
  await timed.clock.fastForward(7 * 3600000);
  await phase("day");
  await timed.setViewportSize({ width: 390, height: 844 });
  await openCycle();
  await timed.screenshot({ path: "cycle-mobile.png", animations: "disabled" });
  await timed.selectOption("#language", "fr");
  assert.equal(await timed.innerText('[data-value="dark"]'), "Nuit");
  assert.ok(
    await timed
      .locator(".settingsBody")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await timed.close();
  await page.goto("http://127.0.0.1:47631");
  await page.waitForSelector(".sheet article");

  await page.waitForSelector(
    "#horizon[data-current=landscape][data-sun] .flight",
    { state: "visible" },
  );
  await page.screenshot({ animations: "disabled", path: "preview.png" });
  const wingPrint = () =>
    page.locator("#horizon .flight").evaluate((c) => c.toDataURL());
  const wingStart = await wingPrint();
  await page.waitForFunction(
    (s) => document.querySelector("#horizon .flight").toDataURL() !== s,
    wingStart,
  );
  await page.click("#styleButton");
  await page.click('[data-page="landscape"]');
  await page.click('[data-quarter="2"]');
  await page.waitForSelector('#valleyDemo[data-season="2.00"]');
  await page.screenshot({ path: "scenery.png", animations: "disabled" });
  await page.fill("#timePreview", "90");
  await page.waitForSelector('#valleyDemo[data-sun="moon"]');
  await page.click("#fastDay");
  await page.waitForFunction(
    () => Number(document.querySelector("#timePreview").value) > 90,
  );
  await page.click("#fastDay");
  await page.click("#realTime");
  await page.click('[data-value="still"]');
  await page.waitForSelector("#horizon .cover");
  await page.click("#cancel");
  await page.waitForSelector("#horizon .flight");
  const orbit = await page.evaluate(() => {
    const opts = { scheme: "light" };
    const sample = (m, h, southern = false) =>
      scenery.clock(new Date(2026, m, 15, h), { ...opts, southern });
    const dawn = sample(6, 7),
      noon = sample(6, 12),
      dusk = sample(6, 17);
    return [
      dawn.p < noon.p && noon.p < dusk.p,
      noon.altitude > dawn.altitude && noon.altitude > dusk.altitude,
      sample(6, 0).night,
      new Set([0, 3, 6, 9].map((m) => sample(m, 12).colors[3])).size,
      Math.round(sample(6, 12, true).season * 10) -
        Math.round(noon.season * 10),
    ];
  });
  assert.deepEqual(orbit, [true, true, true, 4, 20]);
  const locks = await page.evaluate(() => {
    const july = new Date(2026, 6, 15, 12, 10);
    const january = new Date(2027, 0, 15, 6, 20);
    return Array.from({ length: 8 }, (_, mask) => {
      const opts = {
        fixedMinute: mask & 1 ? 0 : null,
        fixedSeason: mask & 2 ? 0 : null,
        fixedWeather: mask & 4 ? "rain" : null,
      };
      return [july, january].map(date => {
        const state = scenery.clock(date, opts);
        return [state.minute, Math.round(state.season), climate.frame(opts, state).kind];
      });
    });
  });
  locks.forEach(([july, january], mask) => {
    assert.deepEqual(july, [mask & 1 ? 0 : 730, mask & 2 ? 0 : 1, mask & 4 ? "雨" : "晴"]);
    assert.deepEqual(january, [mask & 1 ? 0 : 380, mask & 2 ? 0 : 3, mask & 4 ? "雨" : mask & 2 ? "晴" : "雪"]);
  });
  const switchStyle = async (id) => {
    await page.click("#styleButton");
    await page.click('[data-style-id="' + id + '"]');
    await page.click("#ok");
    await page.waitForSelector('body[data-style="' + id + '"]');
  };
  await page.click("#styleButton");
  await page.click('[data-page="materials"]');
  await page.fill("#transparency", "95");
  await page.click("#ok");
  await page.click("#styleButton");
  const ids = await page
    .locator(".themeCard")
    .evaluateAll((bs) => bs.map((b) => b.dataset.styleId));
  assert.equal(ids.length, 16);
  for (const id of ids) {
    await page.click('[data-style-id="' + id + '"]');
    await page.waitForSelector('body[data-style="' + id + '"]');
    assert.ok(
      await page.locator('[data-style-id="' + id + '"] svg.art').isVisible(),
    );
  }
  await page.click("#peek");
  await page.waitForSelector("dialog.peeking");
  await page.click("#peek");
  await page.keyboard.press("Escape");
  await page.waitForSelector("body[data-style=liquid]");
  for (const id of [
    "chinese",
    "ink",
    "claude",
    "chatgpt",
    "cartoon",
    "warm",
    "washi",
  ]) {
    await switchStyle(id);
    await page.mouse.move(0, 0);
    await page.screenshot({ path: id + ".png", animations: "disabled" });
  }
  await page.reload();
  await page.waitForSelector("body[data-style=washi] .sheet h1");
  await switchStyle("liquid");
  await page.click("#styleButton");
  await page.click('[data-page="materials"]');
  assert.equal(await page.inputValue("#transparency"), "95");
  await page.click("#resetAppearance");
  await page.click("#ok");
  await page.waitForSelector("#primaryModal", { state: "hidden" });
  const initialArticle = await page.innerText(".sheet article");
  await page.click("#styleButton");
  assert.equal(await page.locator("#language option").count(), 7);
  for (const [lang, label] of Object.entries({
    "zh-TW": "儲存",
    ja: "保存",
    ko: "저장",
    fr: "Enregistrer",
    es: "Guardar",
    en: "Save",
  })) {
    await page.selectOption("#language", lang);
    assert.equal(await page.innerText("#ok"), label);
    assert.equal(await page.getAttribute("html", "lang"), lang);
    assert.equal(await page.innerText(".sheet article"), initialArticle);
    assert.equal(await page.innerText(".sheet h1"), "个人知识管理");
    const unlocalized = await page.locator("#primaryModal").innerText();
    if (!["ja", "zh-TW"].includes(lang))
      assert.doesNotMatch(
        unlocalized
          .replace("简体中文", "")
          .replace("繁體中文", "")
          .replace("日本語", ""),
        /[一-鿿]/,
      );
  }
  await page.click("#ok");
  await page.waitForSelector("#primaryModal", { state: "hidden" });
  await page.reload();
  await page.waitForSelector('html[lang="en"] .sheet h1');
  await page.waitForSelector("#horizon[data-sun] .flight");
  await page.screenshot({ path: "english.png", animations: "disabled" });
  assert.equal(await page.innerText("#global"), "Graph view");
  assert.ok(await page.locator("#crumb").isHidden());
  assert.ok(await page.locator(".sheet h1").isVisible());
  await page.click("#global");
  await page.waitForSelector("#graph text");
  assert.ok(await page.locator("#weatherChip").isHidden());
  assert.match(await page.innerText("#stats"), /nodes.*links/);
  await page.click("#return");
  assert.ok(await page.locator("#crumb").isHidden());
  await page.click("#agent");
  await page.click('[data-task="2"]');
  assert.match(await page.innerText("#detail"), /Broken links/);
  await page.click("#noteTab");
  await page.click("#daily");
  assert.match(await page.inputValue("dialog textarea"), /Today’s plan/);
  await page.click("#cancel");
  await page.click("#edit");
  assert.equal(await page.innerText("dialog h2"), "Edit note");
  await page.click("#cancel");
  await page.click("#styleButton");
  await page.screenshot({ path: "language.png", animations: "disabled" });
  await page.selectOption("#language", "fr");
  await page.keyboard.press("Escape");
  await page.waitForSelector('html[lang="en"]');
  await page.click("#styleButton");
  await page.selectOption("#language", "zh-CN");
  await page.click("#ok");
  await page.hover("#create");
  await page.waitForFunction(
    () =>
      document.querySelector("#create").style.getPropertyValue("--shine-x") !==
      "",
  );
  await page.mouse.move(0, 0);
  await page.click("#styleButton");
  await page.screenshot({ animations: "disabled", path: "appearance.png" });
  assert.equal(await page.locator(".themeCard").count(), 16);
  await page.click('[data-page="materials"]');
  const pref = async (v) => page.click('[data-value="' + v + '"]');
  assert.equal(await page.inputValue("#transparency"), "85");
  await page.fill("#transparency", "100");
  assert.equal(
    await page.locator("#transparency + output").innerText(),
    "100%",
  );
  assert.ok(
    await page.locator(".sampleBar").evaluate((el) => {
      const style = getComputedStyle(el);
      return (
        style.backgroundImage !== "none" &&
        (style.backgroundColor.endsWith(" / 0)") ||
          style.backgroundColor === "rgba(0, 0, 0, 0)")
      );
    }),
  );
  await pref("sage");
  await pref("frost");
  await page.fill("#blur", "27");
  await page.fill("#transparency", "45");
  await page.click("#reflection");
  await page.click("#ok");
  await page.waitForSelector("#primaryModal", { state: "hidden" });
  await page.reload();
  await page.waitForSelector(
    "body[data-glass=frost][data-tone=sage].noShine .sheet h1",
  );
  await page.screenshot({ animations: "disabled", path: "sage.png" });
  await page.click("#settings");
  await page.click('[data-page="materials"]');
  assert.equal(await page.inputValue("#blur"), "27");
  assert.equal(await page.inputValue("#transparency"), "45");
  for (const tone of ["ocean", "iris", "sand", "graphite"]) await pref(tone);
  await pref("solid");
  await page.waitForSelector("body.opaque");
  assert.ok(await page.isDisabled("#blur"));
  await page.keyboard.press("Escape");
  await page.waitForSelector("body[data-tone=sage]:not(.opaque)");
  await page.click("#settings");
  await page.click('[data-page="materials"]');
  await page.click("#resetAppearance");
  await page.click("#ok");
  await page.waitForSelector("body[data-glass=clear][data-tone=graphite]");
  await page.fill("#quickAsk input", "知识图谱");
  await page.click("#send");
  await page.waitForSelector("#detail [data-n]");
  await page.click("#noteTab");
  await page.click("#edit");
  await page.click("#split");
  await page.waitForSelector("#split[aria-pressed=true]");
  await page.screenshot({ path: "editor.png", animations: "disabled" });
  await page.click("#cancel");
  await page.click("#aiTab");
  await page.screenshot({ path: "assistant.png", animations: "disabled" });
  await page.click("#noteTab");
  await page.click("#star");
  await page.click("#theme");
  assert.equal(
    await page
      .locator("body")
      .evaluate((el) => getComputedStyle(el).getPropertyValue("--p").trim()),
    "#b2b5ba",
  );
  await page.screenshot({ animations: "disabled", path: "night.png" });
  await page.click("#theme");
  await page.click("#command");
  await page.click("#cancel");
  await page.click(".sheet [data-n]");
  await page.click("#prev");
  assert.equal(await page.innerText(".sheet h1"), "个人知识管理");
  await page.click("#daily");
  await page.waitForSelector("dialog[open]");
  await page.click("#cancel");
  await page.click("#global");
  await page.waitForSelector("#graph text");
  await page.mouse.move(0, 0);
  await page.screenshot({ animations: "disabled", path: "graph.png" });
  const hoverNode = async (root, name) => {
    await page
      .locator(root + " g[data-n]")
      .filter({ has: page.getByText(name, { exact: true }) })
      .locator("circle")
      .hover();
    assert.equal(
      await page.locator(root + " .origin text").textContent(),
      name,
    );
    assert.equal(
      await page.locator(root + " line.connected").count(),
      await page.locator(root + " g.connected").count(),
    );
  };
  await hoverNode("#graph", "永久笔记");
  assert.deepEqual(
    (await page.locator("#graph g.connected text").allTextContents()).sort(),
    ["卡片笔记法", "双向链接", "原子化笔记"].sort(),
  );
  await page.screenshot({ animations: "disabled", path: "graph-hover.png" });
  await page.mouse.move(0, 0);
  assert.equal(await page.locator("#graph[data-hover]").count(), 0);
  await page.click("#mode button:nth-child(2)");
  await hoverNode("#graph", "个人知识管理");
  assert.equal(await page.locator("#graph line.connected").count(), 6);
  await hoverNode("#graph", "学习方法");
  assert.equal(await page.locator("#graph line.connected").count(), 1);
  await page.mouse.move(0, 0);
  console.log(await page.innerText("#stats"));
  await page.click("#aiTab");
  await page.click('[data-task="1"]');
  await page.click("[data-add]");
  await page.click("#cancel");
  await page.click('[data-task="3"]');
  assert.ok(
    (await page.inputValue("dialog textarea")).includes("[[个人知识管理]]"),
  );
  await page.click("#cancel");
  await page.click('[data-task="2"]');
  assert.ok((await page.innerText("#detail")).includes("断链"));
  await page.setInputFiles("#files", {
    name: "个人知识管理.md",
    mimeType: "text/markdown",
    buffer: Buffer.from("test"),
  });
  await page.waitForSelector("dialog[open]");
  assert.ok(
    (await page.innerText("dialog")).includes("跳过同名、过大或无效文件 1"),
  );
  await page.click("#ok");
  await page.fill("#ask textarea", "知识图谱");
  await page.click("#ask button[type=submit]");
  await page.waitForSelector("#detail [data-n]");
  await page.click("#create");
  await page.fill("dialog input", name);
  await page.fill("dialog textarea", "[[知识图");
  await page.click("#suggest button");
  await page.click("#split");
  await page.waitForSelector("#preview a");
  await page.fill("dialog textarea", "#自定义\n\n- [ ] 测试任务 [[知识图谱]]");
  await page.click("#cancel");
  await page.click("#create");
  await page.click("#recover");
  assert.equal(await page.inputValue("dialog input"), name);
  await page.click("#ok");
  await page.waitForSelector("#primaryModal", { state: "hidden" });
  await page.waitForSelector(".sheet input[type=checkbox]");
  await page.click("#tagView");
  assert.ok((await page.innerText("#tree")).includes("自定义"));
  await page.click("#tagView");
  await page.check(".sheet input[type=checkbox]");
  await page.waitForSelector(".sheet input[type=checkbox]:checked:enabled");
  assert.ok(fs.readFileSync(file, "utf8").includes("[x]"));
  await page.reload();
  await page.fill("#search", name);
  await page.click("#tree button");
  await page.click("#edit");
  await page.fill("dialog textarea", "更新 [[知识图谱]]");
  await page.click("#ok");
  await page.waitForSelector("#primaryModal", { state: "hidden" });
  assert.equal(fs.readFileSync(file, "utf8"), "更新 [[知识图谱]]");
  await page.click("#edit");
  fs.writeFileSync(file, "外部修改");
  await page.click("#ok");
  await page.waitForSelector("#error:not(:empty)");
  assert.equal(fs.readFileSync(file, "utf8"), "外部修改");
  assert.deepEqual(errors, []);
  await page.click("#cancel");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector(".sheet h1");
  await page.waitForSelector("#horizon[data-sun] .flight");
  await page.screenshot({ animations: "disabled", path: "mobile.png" });
  assert.ok(await page.locator("#crumb").isHidden());
  assert.ok(await page.locator(".sheet h1").isVisible());
  await page.click("#styleButton");
  await page.screenshot({
    path: "mobile-settings.png",
    animations: "disabled",
  });
  assert.ok(
    await page
      .locator("#primaryModal")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await page.selectOption("#language", "es");
  await page.click('[data-page="materials"]');
  await page.screenshot({
    path: "language-mobile.png",
    animations: "disabled",
  });
  await page.click("#cancel");
  await page.click("#sidebar");
  await page.click("#collapse");
  await page.click("#panel");
  await page.click("#close");
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  if (fs.existsSync(file)) fs.unlinkSync(file);
  await browser.close();
}
