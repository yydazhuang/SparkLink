// Exercise the actual release executable twice with an isolated, disposable profile.
const { chromium } = require("playwright-core");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
const version = require("./package.json").version;
const exe = path.resolve("dist", "SparkLink-" + version + "-Windows-x64.exe");
const profile = fs.mkdtempSync(path.resolve(".sparklink-test-desktop-"));
const portFile = path.join(profile, "DevToolsActivePort");
const name = "桌面版测试 " + Date.now();
const body = "重启后依然保留 [[灵感]]";
const file = path.join(profile, "vault", name + ".md");

async function run(first) {
  fs.rmSync(portFile, { force: true });
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^(path$|node_|electron_|npm_)/i.test(key)) delete env[key];
  }
  env.Path = process.env.SystemRoot + "\\System32";
  const child = spawn(exe, ["--user-data-dir=" + profile, "--remote-debugging-port=0"], {
    cwd: profile, env, windowsHide: true, stdio: "ignore",
  });
  const closed = once(child, "exit");
  let browser;
  try {
    for (let i = 0; i < 450 && !fs.existsSync(portFile) && child.exitCode === null; i++) await delay(100);
    assert.ok(fs.existsSync(portFile), "Desktop failed to open the isolated test profile");
    const port = parseInt(fs.readFileSync(portFile, "utf8"));
    browser = await chromium.connectOverCDP("http://127.0.0.1:" + port);
    const context = browser.contexts()[0];
    const page = context.pages()[0] || await context.waitForEvent("page", { timeout: 15000 });
    page.setDefaultTimeout(15000);
    await page.waitForSelector("#horizon[data-weather]");
    assert.equal(await page.evaluate(() => typeof require), "undefined");
    assert.ok(fs.existsSync(path.join(profile, "vault")));
    const external = await fetch("http://127.0.0.1:47632/library");
    assert.equal(external.status, 400);
    if (first) {
      await page.click("#create");
      await page.fill("dialog input", name);
      await page.fill("dialog textarea", body);
      await page.click("#ok");
      await page.waitForSelector("#primaryModal", { state: "hidden" });
      await page.evaluate(() => localStorage.setItem("test-desktop", "persistent"));
    } else {
      assert.equal(await page.evaluate(() => localStorage.getItem("test-desktop")), "persistent");
    }
    assert.ok(fs.readFileSync(file, "utf8").includes(body));
    await page.getByText(name, { exact: true }).first().waitFor();
    console.log(first ? "Portable app saved a Markdown note" : "Portable app restored note and preferences");
  } finally {
    if (browser) {
      for (const page of browser.contexts()[0].pages()) await page.close();
      await browser.close();
      const [code] = await closed;
      assert.equal(code, 0);
    }
  }
}

(async () => {
  await run(true);
  await run(false);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
