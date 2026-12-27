import fs from "node:fs";
import assert from "node:assert/strict";
export async function testFolders(page) {
  assert.ok(process.cwd().split(/[\\/]/).pop().startsWith(".sparklink-test-"));
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.setDefaultTimeout(7000);
  await page.goto("http://127.0.0.1:47837");
  const root = page.locator("#addFolder"),
    act = async (i) => page.click('[data-faction="' + i + '"]');
  const menu = (path) => page.click('[data-folder-menu="' + path + '"]');
  const commit = async (name) => {
    await page.fill("#folderName", name);
    await page.click("#ok");
    await page.waitForSelector("#primaryModal", { state: "hidden" });
  };
  const original = fs.readFileSync("vault/个人知识管理.md");
  await root.click();
  await commit("个人成长");
  await menu("个人成长");
  await act(1);
  await commit("专题");
  await menu("个人成长/专题");
  await act(1);
  await commit("学习方法");
  const note = page
    .locator(".fileLine [data-n]")
    .filter({ hasText: "个人知识管理" })
    .first();
  const target = page.locator('[data-dir="个人成长/专题/学习方法"]');
  await note.dragTo(target);
  await page.waitForSelector(
    '.fileLine[data-dest="个人成长/专题/学习方法"] [data-n]',
  );
  assert.ok(
    fs
      .readFileSync("vault/个人成长/专题/学习方法/个人知识管理.md")
      .equals(original),
  );
  await menu("个人成长/专题");
  await act(2);
  await commit("知识体系");
  await page.reload();
  await page.waitForSelector(
    '.fileLine[data-dest="个人成长/知识体系/学习方法"] [data-n]',
  );
  await page.click("#global");
  assert.match(await page.innerText("#stats"), /47 条连接/);
  await page.click("#return");
  await menu("个人成长/知识体系");
  await act(0);
  await page.fill("#primaryModal input", "课程规划");
  await page.fill("#primaryModal textarea", "- [ ] [[个人知识管理]]");
  await page.click("#ok");
  await page.waitForSelector("#primaryModal", { state: "hidden" });
  await page.waitForSelector("#horizon[data-sun] .flight");
  await page.check("#reader input[type=checkbox]");
  await page.waitForSelector("#reader input:enabled:checked");
  assert.ok(
    fs
      .readFileSync("vault/个人成长/知识体系/课程规划.md", "utf8")
      .includes("[x]"),
  );
  await page.hover('.fileLine[data-dest="个人成长/知识体系"]');
  await page.click('.fileLine[data-dest="个人成长/知识体系"] .trashOne');
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  await page.click("#recycleNotes");
  await page.check("#libList input");
  await page.click("#libAction");
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.ok(fs.existsSync("vault/个人成长/知识体系/课程规划.md"));
  await page.waitForSelector("#toast", { state: "hidden" });
  await menu("个人成长/知识体系");
  await page.screenshot({ path: "folders.png", animations: "disabled" });
  await act(3);
  await page.click("#ok");
  await page.waitForSelector("#primaryModal", { state: "hidden" });
  assert.ok(!fs.existsSync("vault/个人成长/知识体系"));
  await page.click("#recycleNotes");
  await page.check("#libList input");
  await page.click("#libAction");
  await page.click("#libAction");
  await page.waitForSelector("#libraryDialog", { state: "hidden" });
  assert.ok(
    fs
      .readFileSync("vault/个人成长/知识体系/学习方法/个人知识管理.md")
      .equals(original),
  );
  await note.dragTo(page.locator("#vaultRoot"));
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".fileLine")].some(
      (el) => el.dataset.dest === "" && el.innerText.includes("个人知识管理"),
    ),
  );
  assert.ok(fs.readFileSync("vault/个人知识管理.md").equals(original));
  await root.click();
  await page.fill("#folderName", "..");
  await page.click("#ok");
  await page.waitForSelector("#error:not(:empty)");
  await page.click("#cancel");
  await page.click("#manageNotes");
  await page.click("#libAll");
  await page.click("#libAction");
  await page.click("#libAction");
  await page.waitForSelector("#first");
  await page.waitForSelector("#horizon[data-sun] .flight");
  await page.waitForSelector("#toast", { state: "hidden" });
  await page.screenshot({ path: "empty-library.png", animations: "disabled" });
  await page.click("#emptyTrash");
  await page.waitForSelector("#libList input");
  assert.equal(await page.locator("#libList input").count(), 25);
  assert.deepEqual(errors, []);
  console.log(
    "PASS nested folders, drag to/from root, rename, nested save, restore file and folder, cover in empty library",
  );
}
