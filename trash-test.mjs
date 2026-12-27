import assert from "node:assert/strict";
import fs from "node:fs";
export async function testTrash(page) {
  assert.ok(process.cwd().split(/[\\/]/).pop().startsWith(".sparklink-test-"));
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(7000);
  await page.goto("http://127.0.0.1:47837");
  await page.waitForSelector("#manageNotes");
  const count = () =>
    fs.readdirSync("vault").filter((f) => f.endsWith(".md")).length;
  const original = fs.readFileSync("vault/个人知识管理.md", "utf8");
  const one = page
    .locator("#tree .noteRow")
    .filter({ hasText: "个人知识管理" })
    .first();
  await one.hover();
  await one.locator(".trashOne").click();
  await page.waitForSelector(".libRefs");
  assert.ok((await page.innerText(".libRefs")).includes("卡片笔记法"));
  await page.click("#libBack");
  assert.equal(count(), 24);
  await one.locator("button[data-n]").click({ button: "right" });
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.equal(count(), 23);
  assert.ok(!fs.existsSync("vault/个人知识管理.md"));
  await page.click("#global");
  assert.match(await page.innerText("#stats"), /23 个节点/);
  await page.click("#recycleNotes");
  await page.check("#libList input");
  await page.click("#libAction");
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.equal(fs.readFileSync("vault/个人知识管理.md", "utf8"), original);
  assert.match(await page.innerText("#stats"), /24 个节点/);
  await page.click("#return");
  await page.click("#manageNotes");
  await page.selectOption("#libGroup", "1");
  await page.click("#libAll");
  assert.equal(await page.locator("#libList input:checked").count(), 5);
  await page.click("#libAction");
  fs.appendFileSync("vault/学习方法.md", "\nchanged");
  await page.click("#libAction");
  await page.waitForSelector("#libError:not(:empty)");
  assert.equal(count(), 24);
  await page.reload();
  await page.waitForSelector("#manageNotes");
  await page.click("#manageNotes");
  await page.fill("#libSearch", "知识");
  await page.click("#libAll");
  const selected = await page.locator("#libList input:checked").count();
  assert.ok(selected > 1);
  await page.click("#libAction");
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.equal(count(), 24 - selected);
  fs.writeFileSync("vault/个人知识管理.md", "new version", { flag: "wx" });
  await page.click("#recycleNotes");
  await page.waitForSelector("#libList input");
  await page.click("#libAll");
  await page.click("#libAction");
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.equal(count(), 25);
  assert.equal(fs.readFileSync("vault/个人知识管理.md", "utf8"), "new version");
  assert.equal(fs.readFileSync("vault/个人知识管理 (2).md", "utf8"), original);
  await page.click("#manageNotes");
  await page.click("#libAll");
  await page.click("#libAction");
  await page.click("#libAction");
  await page.waitForSelector("#first");
  assert.equal(count(), 0);
  await page.click("#recycleNotes");
  await page.waitForSelector("#libList input");
  await page.click("#libAll");
  await page.click("#libAction");
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  await page.waitForSelector("#reader .sheet article");
  assert.equal(count(), 25);
  // The remaining operations are confined to this test's disposable vault.
  const { library, organize, removeNotes, trashed, purgeTrash } =
    await import("./vault.mjs");
  const stash = (name) =>
    removeNotes([library().notes.find((n) => n.name === name)]);
  const binCount = () => fs.readdirSync("vault/.trash").length;
  fs.mkdirSync("vault/attachments");
  fs.writeFileSync("vault/attachments/keep.txt", "kept");
  fs.mkdirSync("vault/试验目录/子目录", { recursive: true });
  fs.writeFileSync("vault/试验目录/子目录/旧记录.md", "nested");
  const folder = library().folders.find((f) => f.path === "试验目录");
  organize({ action: "trashFolder", folder: folder.path, rev: folder.rev });
  stash("学习方法");
  stash("知识图谱");
  assert.equal(binCount(), 3);
  await page.click("#recycleNotes");
  await page.waitForSelector("#libList input");
  await page.fill("#libSearch", "试验目录");
  await page.click("#emptyBin");
  assert.equal(await page.locator(".libNames>div").count(), 3);
  assert.ok((await page.innerText(".purgeWarning")).includes("3"));
  await page.click("#libBack");
  assert.equal(binCount(), 3);
  await page.check("#libList input");
  await page.click("#purgeChosen");
  assert.equal(await page.locator(".libNames>div").count(), 1);
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.equal(binCount(), 2);
  assert.ok(trashed().every((row) => row.kind === "note"));
  const snapshot = trashed();
  assert.throws(() => purgeTrash({ scope: "all", items: snapshot }));
  stash("创作实践");
  assert.throws(() =>
    purgeTrash({ scope: "all", confirm: "permanent", items: snapshot }),
  );
  assert.equal(binCount(), 3);
  await page.click("#recycleNotes");
  await page.waitForSelector("#libList input");
  await page.click("#emptyBin");
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.equal(binCount(), 0);
  assert.equal(count(), 22);
  assert.equal(fs.readFileSync("vault/attachments/keep.txt", "utf8"), "kept");
  await page.click("#recycleNotes");
  await page.waitForSelector("#libList p");
  assert.ok(await page.isDisabled("#emptyBin"));
  assert.ok(await page.isDisabled("#purgeChosen"));
  console.log(
    "PASS: cancel filtered clear, selected folder purge, stale snapshot, complete clear and empty state",
  );
  const { retention, setRetention, sweep } = await import("./vault.mjs");
  assert.equal(retention().hours, 0);
  await page.click("#libClose");
  stash("卡片笔记法");
  const first = trashed()[0];
  const hour = 3600000;
  const past = String(Date.now() - 8 * 24 * hour) + first.id.slice(13);
  fs.renameSync("vault/.trash/" + first.id, "vault/.trash/" + past);
  stash("双向链接");
  assert.equal(sweep().count, 0);
  await page.click("#recycleNotes");
  await page.waitForSelector("#keepPreset");
  assert.equal(await page.inputValue("#keepPreset"), "0");
  for (const days of ["90", "30", "7"])
    await page.selectOption("#keepPreset", days);
  assert.match(await page.innerText("#keepInfo"), /1 项/);
  page.once("dialog", (d) => d.dismiss());
  await page.click("#keepApply");
  assert.equal(binCount(), 2);
  await page.selectOption("#keepPreset", "custom");
  await page.fill("#keepNumber", "0");
  assert.ok(await page.isDisabled("#keepApply"));
  await page.fill("#keepNumber", "48");
  await page.selectOption("#keepUnit", "1");
  await page.mouse.move(0, 0);
  await page.screenshot({ path: "retention.png", animations: "disabled" });
  page.once("dialog", (d) => d.accept());
  await page.click("#keepApply");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.equal(retention().hours, 48);
  assert.equal(binCount(), 1);
  const deadline = trashed()[0].removed + 48 * hour;
  assert.equal(sweep(deadline - 1).count, 0);
  assert.equal(sweep(deadline).count, 1);
  await page.click("#recycleNotes");
  await page.waitForSelector("#keepNumber");
  assert.equal(await page.inputValue("#keepNumber"), "48");
  await page.selectOption("#keepPreset", "0");
  await page.click("#keepApply");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.equal(retention().hours, 0);
  assert.throws(() =>
    setRetention({ hours: -1, revision: retention().revision, expired: [] }),
  );
  assert.throws(() =>
    setRetention({ hours: 168, revision: retention().revision, expired: [] }),
  );
  for (const days of [7, 30, 90]) {
    const stamp = Date.now();
    fs.writeFileSync("vault/TTL.md", "test", { flag: "wx" });
    stash("TTL");
    const revision = retention().revision;
    setRetention(
      { hours: days * 24, revision, confirm: "auto-purge", expired: [] },
      stamp,
    );
    assert.throws(() => setRetention({ hours: 0, revision, expired: [] }));
    const at = trashed()[0].removed + days * 24 * hour;
    assert.equal(sweep(at - 1).count, 0);
    assert.equal(sweep(at).count, 1);
  }
  assert.equal(fs.readFileSync("vault/attachments/keep.txt", "utf8"), "kept");
  assert.deepEqual(errors, []);
  console.log(
    "PASS: never, 7/30/90 days, custom hours, cancel, confirmation, persistence and expiry boundaries",
  );
  console.log(
    "PASS: cancel, backlinks, trash, graph refresh, revision conflict, batch, restore without overwriting, empty library",
  );
}
