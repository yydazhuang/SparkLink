import fs from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
const root = process.cwd(),
  temp = fs.mkdtempSync(path.join(root, ".sparklink-test-"));
for (const name of [
  "public",
  "ai.mjs",
  "demo.mjs",
  "smoke.mjs",
  "weather.mjs",
  "vault.mjs",
  "attachments.mjs",
])
  fs.cpSync(name, path.join(temp, name), { recursive: true });
fs.mkdirSync(path.join(temp, "vault"));

for (const name of [
  "server.mjs",
  "smoke.mjs",
  "graph-motion.mjs",
  "studio-test.mjs",
  "trash-test.mjs",
  "folder-test.mjs",
])
  fs.writeFileSync(
    path.join(temp, name),
    fs.readFileSync(name, "utf8").replaceAll("47631", "47837"),
  );
for (const file of [
  "marked/lib/marked.umd.js",
  "dompurify/dist/purify.min.js",
  "lucide/dist/umd/lucide.min.js",
]) {
  const source = path.join("node_modules", file);
  fs.cpSync(source, path.join(temp, source));
}
process.chdir(temp);
execFileSync(process.execPath, ["demo.mjs"]);
let server = spawn(process.execPath, ["server.mjs"], {
  stdio: ["ignore", "pipe", "inherit"],
});
try {
  await new Promise((res, rej) => {
    server.stdout.once("data", res);
    server.on("exit", rej);
  });
  if (process.argv.includes("--ai")) {
    const { testAssistant } = await import(pathToFileURL(path.join(root, "ai-test.mjs")).href);
    await testAssistant();
  } else if (process.argv.includes("--folders")) {
    const { chromium } = await import("playwright-core");
    const { testFolders } = await import(
      pathToFileURL(path.join(temp, "folder-test.mjs")).href
    );
    const browser = await chromium.launch({ channel: "msedge" });
    try {
      await testFolders(
        await browser.newPage({ viewport: { width: 1440, height: 900 } }),
      );
    } finally {
      await browser.close();
    }
  } else if (process.argv.includes("--trash")) {
    const { chromium } = await import("playwright-core");
    const { testTrash } = await import(
      pathToFileURL(path.join(temp, "trash-test.mjs")).href
    );
    const browser = await chromium.launch({ channel: "msedge" });
    try {
      await testTrash(
        await browser.newPage({ viewport: { width: 1440, height: 900 } }),
      );
    } finally {
      await browser.close();
    }
  } else if (process.argv.includes("--studio")) {
    const { chromium } = await import("playwright-core");
    const { testStudio } = await import(
      pathToFileURL(path.join(temp, "studio-test.mjs")).href
    );
    const browser = await chromium.launch({
      channel: "msedge",
      args: [
        "--use-fake-device-for-media-stream",
        "--use-fake-ui-for-media-stream",
      ],
    });
    try {
      await testStudio(
        await browser.newPage({ viewport: { width: 1440, height: 900 } }),
      );
    } finally {
      await browser.close();
    }
  } else if (process.argv.includes("--motion")) {
    const { chromium } = await import("playwright-core");
    const { testMotion } = await import(
      pathToFileURL(path.join(temp, "graph-motion.mjs")).href
    );
    const browser = await chromium.launch({ channel: "msedge" });
    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
      });
      page.setDefaultTimeout(6500);
      page.on("pageerror", (err) => console.error(err));
      await testMotion(page);
    } finally {
      await browser.close();
    }
  } else await import(pathToFileURL(path.join(temp, "smoke.mjs")).href);
} finally {
  if (server.exitCode === null)
    await new Promise((resolve) => {
      server.once("close", resolve);
      server.kill();
    });
  process.chdir(root);
  for (const name of [
    "ai-settings",
    "ai-plan",
    "drift",
    "mindmap",
    "timeline",
    "map-mobile",
    "timeline-mobile",
    "capture",
    "capture-mobile",
    "retention",
    "folders",
    "empty-library",
    "widget",
    "widget-mobile",
    "scenery",
    "scenery-lock",
    "weather",
    "rain",
    "weather-mobile",
    "cycle",
    "cycle-mobile",
    "preview",
    "english",
    "language",
    "language-mobile",
    "night",
    "mobile",
    "graph",
    "graph-hover",
    "editor",
    "assistant",
    "appearance",
    "sage",
    "mobile-settings",
    "chinese",
    "ink",
    "claude",
    "chatgpt",
    "cartoon",
    "warm",
    "washi",
  ])
    if (fs.existsSync(path.join(temp, name + ".png")))
      fs.copyFileSync(path.join(temp, name + ".png"), name + ".png");
  if (
    path.dirname(temp) === root &&
    path.basename(temp).startsWith(".sparklink-test-")
  )
    await fs.promises.rm(temp, { recursive: true, maxRetries: 3 });
}
