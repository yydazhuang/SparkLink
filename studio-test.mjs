import assert from "node:assert/strict";
import fs from "node:fs";

export async function testStudio(page) {
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  page.setDefaultTimeout(8500);
  await page.goto("http://127.0.0.1:47631");
  await page.waitForSelector(".sheet h1");
  await page.click("#global");
  const first = page.locator("#graph g[data-n]").first();
  const transform = () => first.getAttribute("transform");
  const drift0 = await transform();
  await page.waitForFunction(
    (x) =>
      document.querySelector("#graph g[data-n]").getAttribute("transform") !==
      x,
    drift0,
  );
  const box = await first.locator("circle").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForSelector("#graph[data-hover]");
  const frozen = await transform();
  await page.waitForTimeout(350);
  assert.equal(await transform(), frozen);
  await page.mouse.move(0, 0);
  await page.waitForFunction(
    (x) =>
      document.querySelector("#graph g[data-n]").getAttribute("transform") !==
      x,
    frozen,
  );
  await page.click("#motionSetup");
  await page.fill("#floatRate", "170");
  await page.fill("#floatAmount", "7");
  await page.screenshot({ path: "drift.png", animations: "disabled" });
  await page.click("#ok");
  await page.reload();
  await page.waitForSelector(".sheet h1");
  await page.click("#styleButton");
  await page.click("[data-page=motion]");
  assert.equal(await page.inputValue("#floatAmount"), "7");
  assert.equal(await page.inputValue("#floatRate"), "170");
  await page.click("#cancel");
  console.log("idle, pause and preferences OK");
  await page.click("#methods");
  await page.click('[data-start="map"]');
  await page.fill("#branchName", "城市漫游");
  const branch = async (i, text) => {
    await page.click('[data-branch="' + i + '"] rect');
    await page.fill("#branchName", text);
  };
  await branch(1, "旧城街巷");
  await page.click("#child");
  await page.fill("#branchName", "晨间市集");
  await page.click("#sibling");
  await page.fill("#branchName", "沿河散步");
  await branch(4, "声音采集");
  await page.click("#child");
  await page.fill("#branchName", "雨落屋檐");
  await page.click("#sibling");
  await page.fill("#branchName", "电车经过");
  await page.click("#sibling");
  await page.click("#cutBranch");
  for (const layout of ["down", "right", "both"]) {
    await page.selectOption("#mapLayout", layout);
    assert.equal(await page.locator("#mapMaker [data-branch]").count(), 7);
  }
  await page.click('[data-branch="1"] rect');
  await page.selectOption("#nodeLink", "知识图谱");
  await page.fill("#nodeDate", "2026-04-12T09:30");
  await page.click('[data-paint="#398574"]');
  const branchBox = async (i) =>
    page
      .locator('[data-branch="' + i + '"] rect')
      .first()
      .boundingBox();
  const [b, c] = await Promise.all([branchBox(1), branchBox(2)]);
  const { mouse } = page;
  await mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await mouse.down();
  await mouse.move(b.x + b.width / 2 + 10, b.y + b.height / 2 - 60, {
    steps: 8,
  });
  await mouse.up();
  assert.ok((await branchBox(1)).y < b.y - 55);
  assert.ok((await branchBox(2)).y < c.y - 55);
  await page.click("#mapUndo");
  await page.click("#mapRedo");
  const movedY = await page.locator('[data-branch="1"]').getAttribute("transform");
  const movedChild = await branchBox(2);
  const movedParent = await branchBox(1);
  await page.keyboard.down("Shift");
  await mouse.move(movedParent.x + 25, movedParent.y + 15);
  await mouse.down();
  await mouse.move(movedParent.x + 25, movedParent.y + 50, { steps: 5 });
  await mouse.up();
  await page.keyboard.up("Shift");
  assert.ok(Math.abs((await branchBox(2)).y - movedChild.y) < 2);
  assert.ok((await branchBox(1)).y - movedParent.y > 32);
  await page.click("#mapUndo");
  await page.click('[data-branch="4"] rect');
  await page.selectOption("#nodeLink", "灵感捕捉");
  await page.fill("#nodeDate", "2026-04-13T17:45");
  await page.click('[data-paint="#527fcc"]');
  await page.mouse.move(0, 0);
  await page.screenshot({ path: "mindmap.png", animations: "disabled" });
  await page.click("#applyMap");
  await page.waitForSelector("#preview .mapDrawing");
  assert.equal(await page.inputValue("dialog.editing input"), "城市漫游");
  await page.fill("dialog.editing input", "旅行手记");
  await page.click("#insert-event");
  await page.fill("#eventLabel", "整理沿途的录音和照片");
  await page.fill("#eventTime", "2026-04-14T20:15");
  await page.click("#insertStamp");
  assert.equal(await page.locator("#preview .mapDrawing g").count(), 7);
  const insert = async (key, name, mimeType, base64) => {
    const picker = page.waitForEvent("filechooser");
    await page.click("#insert-" + key);
    await (
      await picker
    ).setFiles({ name, mimeType, buffer: Buffer.from(base64, "base64") });
    await page.waitForSelector("#ok:enabled");
  };
  const { img, video } = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 440;
    canvas.height = 186;
    const c = canvas.getContext("2d");
    const grad = c.createLinearGradient(0, 0, 0, 186);
    grad.addColorStop(0, "#afccea");
    grad.addColorStop(1, "#ffebbe");
    const draw = (x) => {
      c.fillStyle = grad;
      c.fillRect(0, 0, 440, 186);
      c.fillStyle = "#fff6d6";
      c.beginPath();
      c.arc(x, 67, 28, 0, 7);
      c.fill();
      for (let k = 0; k < 3; k++) {
        c.fillStyle = ["#9da69a", "#658079", "#315c52"][k];
        c.beginPath();
        c.moveTo(0, 186);
        for (let i = 0; i <= 440; i++)
          c.lineTo(i, 106 + 24 * k + Math.sin(i / 58 + k) * 27);
        c.lineTo(440, 186);
        c.fill();
      }
    };
    draw(280);
    const img = canvas.toDataURL().split(",")[1];
    document.body.append(canvas);
    const stream = canvas.captureStream(0),
      r = new MediaRecorder(stream, {
        mimeType: "video/webm;codecs=vp8",
        videoBitsPerSecond: 250000,
      });
    const buffer = [];
    r.ondataavailable = (e) => buffer.push(e.data);
    const done = new Promise((resolve) => (r.onstop = resolve));
    r.start();
    for (let i = 0; i < 16; i++) {
      draw(240 + i * 7);
      stream.getVideoTracks()[0].requestFrame();
      await new Promise((resolve) => setTimeout(resolve, 85));
    }
    r.stop();
    await done;
    stream.getTracks().forEach((t) => t.stop());
    const bytes = new Uint8Array(await new Blob(buffer).arrayBuffer());
    canvas.remove();
    return { img, video: btoa(String.fromCharCode(...bytes)) };
  });
  await insert("image", "远山.png", "image/png", img);
  await page.waitForFunction(
    () => document.querySelector("#preview img")?.naturalWidth === 440,
  );
  await insert("video", "山间日落.webm", "video/webm", video);
  await page.waitForTimeout(600);
  await page.waitForFunction(
    () => document.querySelector("#preview video")?.videoWidth === 440,
    null,
    { timeout: 3000 },
  );
  await page.click("#insert-record");
  await page.waitForSelector("#insert-record.recording");
  await page.waitForTimeout(1250);
  await page.click("#insert-record");
  await page.waitForSelector("#preview audio");
  await page.waitForFunction(
    () => document.querySelector("#preview audio").readyState > 0,
  );
  await page.screenshot({ path: "capture.png", animations: "disabled" });
  await page.click("#ok");
  await page.waitForSelector("dialog.editing", { state: "hidden" });
  await page.reload();
  await page.waitForSelector("#reader .mapDrawing");
  await page.waitForFunction(
    () =>
      document.querySelector("#reader video").videoWidth > 0 &&
      document.querySelector("#reader img").naturalWidth > 0 &&
      document.querySelector("#reader audio").readyState > 0,
  );
  for (const selector of ["#reader audio", "#reader video"]) {
    const player = page.locator(selector);
    await player.evaluate((el) => {
      el.muted = true;
      return el.play();
    });
    await page.waitForFunction(
      (s) => document.querySelector(s).currentTime > 0,
      selector,
    );
    await player.evaluate((el) => el.pause());
  }
  const media = await page.locator("#reader video").getAttribute("src");
  const res = await page.request.get("http://127.0.0.1:47631" + media, {
    headers: { Range: "bytes=0-7" },
  });
  assert.equal(res.status(), 206);
  assert.equal((await res.body()).length, 8);
  const audioFile = fs
    .readdirSync("vault/attachments")
    .find((f) => /\.(weba|m4a|ogg)$/.test(f));
  assert.ok(audioFile);
  await page.click("#reader [data-open-map]");
  await page.waitForSelector("#mapMaker[open]");
  assert.equal(await page.inputValue("#mapLayout"), "both");
  assert.equal(await page.locator('[data-branch="1"]').getAttribute("transform"),movedY);
  await page.click('[data-branch="4"] rect');
  assert.equal(await page.inputValue("#nodeLink"), "灵感捕捉");
  assert.equal(await page.inputValue("#nodeDate"), "2026-04-13T17:45");
  assert.equal(await page.inputValue("#nodeColor"), "#527fcc");
  await page.click('[data-branch="0"] rect');
  await page.fill("#branchName", "旅行计划");
  await page.click("#applyMap");
  const picker = page.waitForEvent("filechooser");
  await page.click("#insert-audio");
  await (await picker).setFiles("vault/attachments/" + audioFile);
  await page.waitForFunction(
    () => document.querySelectorAll("#preview audio").length === 2,
  );
  await page.click("#ok");
  await page.waitForSelector("dialog.editing", { state: "hidden" });
  assert.match(fs.readFileSync("vault/旅行手记.md", "utf8"), /旅行计划/);
  assert.equal(await page.locator("#reader audio").count(), 2);
  const body = fs.readFileSync("vault/旅行手记.md", "utf8");
  assert.ok(body.includes('"move":['));
  assert.ok(body.includes("[[知识图谱]]"));
  await page.click("#reader .mapGraph");
  await page.waitForSelector("#graph line.mapEdge");
  assert.equal(await page.locator("#graph line.mapEdge").count(), 2);
  await page.click("#timeMode");
  await page.click('[data-scope="events"]');
  assert.equal(await page.locator(".timelineItem.map").count(), 2);
  assert.equal(await page.locator(".timelineItem.event").count(), 1);
  assert.equal(await page.locator(".timelineItem.file").count(), 0);
  await page.click("#reverseTime");
  assert.match(
    await page.locator(".timelineItem").first().innerText(),
    /旧城街巷/,
  );
  await page.locator(".expandEvent").first().click();
  await page.waitForSelector(".eventExcerpt:not([hidden]) .mapDrawing");
  await page.locator(".expandEvent").first().click();
  await page.mouse.move(0, 0);
  await page.waitForSelector("#toast", { state: "hidden" });
  await page.screenshot({ path: "timeline.png", animations: "disabled" });
  await page.fill("#timeSearch", "声音");
  assert.equal(await page.locator(".timelineItem").count(), 1);
  await page.fill("#timeSearch", "");
  await page.click(".timelineItem.event .eventJump");
  await page.click("#reader .mapDrawing g[data-n] rect");
  assert.equal(await page.innerText(".sheet h1"), "知识图谱");
  assert.ok((await page.innerText("#detail")).includes("旅行手记"));
  await page.click("#prev");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#edit");
  await page.screenshot({ path: "capture-mobile.png", animations: "disabled" });
  await page.click("#insert-map");
  await page.waitForSelector("#mapMaker[open]");
  await page.screenshot({ path: "map-mobile.png", animations: "disabled" });
  assert.ok(
    await page
      .locator("#mapMaker")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await page.click("#mapClose");
  await page.click("#cancel");
  await page.click("#sidebar");
  await page.click("#global");
  await page.click("#timeMode");
  await page.screenshot({
    path: "timeline-mobile.png",
    animations: "disabled",
  });
  assert.ok(
    await page
      .locator("#timeline")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await page.locator(".eventGraph").first().click();
  await page.waitForSelector("#graph line.mapEdge");
  const parsed = await page.evaluate(() => {
    const n = {
      name: "dates",
      body: "- 2024年2月29日 9:45 测试\n- 2025-02-29 错误日期\n```js\n2024-02-10 非事件\n[[普通代码]]\n```\n```mindmap\n- 原版导图\n  - 节点 [[标题]]\n```",
    };
    return [studio.indexNote(n), n.events.map((e) => e.time)];
  });
  assert.deepEqual(parsed, [["标题"], ["2024-02-29T09:45"]]);
  assert.deepEqual(errors, []);
  console.log(
    "mind map, image, audio upload, video, range requests, fake microphone and persistence OK",
  );
}
