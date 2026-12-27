import assert from "node:assert/strict";

export async function testMotion(page) {
  const mouse = page.mouse;
  const positions = async (root) =>
    page.locator(root).evaluate((svg) => {
      const positions = {};
      for (const el of svg.querySelectorAll("g[data-n]")) {
        const box = el.querySelector("circle").getBoundingClientRect();
        positions[el.querySelector("text").textContent] = [
          box.x + box.width / 2,
          box.y + box.height / 2,
        ];
      }
      return positions;
    });
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const pull = async (root, source, neighbor, dx, dy, far = null) => {
    await mouse.move(0, 0);
    const before = await positions(root);
    const [x, y] = before[source];
    await mouse.move(x, y);
    await mouse.down();
    await mouse.move(x + dx, y + dy, { steps: 9 });
    await page.waitForFunction(
      ({ root, name, original }) => {
        const el = [...document.querySelectorAll(root + " g[data-n]")].find(
          (g) => g.querySelector("text").textContent === name,
        );
        const b = el.querySelector("circle").getBoundingClientRect();
        return (
          Math.hypot(
            b.x + b.width / 2 - original[0],
            b.y + b.height / 2 - original[1],
          ) > 4
        );
      },
      { root, name: neighbor, original: before[neighbor] },
    );
    await page.waitForTimeout(240); // allow the connected nodes to settle under tension
    const pulled = await positions(root);
    const moved = distance(pulled[neighbor], before[neighbor]);
    assert.ok(
      distance(pulled[source], [x + dx, y + dy]) < 1,
      "grabbed node should follow the cursor",
    );
    assert.ok(
      moved > Math.hypot(dx, dy) * 0.14,
      "neighbor should follow visibly",
    );
    if (far)
      assert.ok(
        distance(pulled[far], before[far]) < moved,
        "distant node moved too far",
      );
    assert.ok(
      await page.locator(root).evaluate((svg) => {
        const matches = (id, x, y) => {
          const matrix = svg
            .querySelector('g[data-n="' + id + '"]')
            .transform.baseVal.getItem(0).matrix;
          return Math.hypot(matrix.e - x, matrix.f - y) < 0.01;
        };
        return [...svg.querySelectorAll("line[data-from]")].every(
          (l) =>
            matches(l.dataset.from, l.x1.baseVal.value, l.y1.baseVal.value) &&
            matches(l.dataset.to, l.x2.baseVal.value, l.y2.baseVal.value),
        );
      }),
      "lines must stay attached",
    );
    await mouse.up();
    const immediate = await positions(root);
    assert.ok(
      distance(immediate[source], before[source]) > 2,
      "release must not snap",
    );
    await mouse.move(0, 0);
    await page.waitForFunction(
      (root) => !activeSprings.has(document.querySelector(root)),
      root,
      { timeout: 5000 },
    );
    const after = await positions(root);
    for (const name of Object.keys(before))
      assert.ok(
        distance(before[name], after[name]) < 0.3,
        "failed to settle " + name,
      );
    console.log(
      root,
      source,
      "->",
      neighbor,
      Math.round(moved) + "px, returned to rest",
    );
  };
  await page.goto("http://127.0.0.1:47631");
  await page.waitForSelector(".mini g[data-n]");
  await page.click("#styleButton");
  await page.click('[data-page="motion"]');
  await page.fill("#floatAmount", "0");
  await page.click("#ok");
  await page.waitForSelector(".mini g[data-n]");
  await pull(".mini", "学习方法", "个人知识管理", 26, 6);
  await page
    .locator(".mini g[data-n]")
    .filter({ has: page.getByText("学习方法", { exact: true }) })
    .locator("circle")
    .click();
  assert.equal(await page.innerText(".sheet h1"), "学习方法");
  await page.click("#prev");
  await page.click("#global");
  await page.waitForSelector("#graph text");
  await pull("#graph", "永久笔记", "卡片笔记法", 88, 50, "写作素材");
  await page.click("#zoom button:nth-child(3)");
  await pull("#graph", "个人知识管理", "双向链接", -63, 32);
  await page.click("#mode button:nth-child(2)");
  await pull("#graph", "个人知识管理", "学习方法", 81, -32);
  const before = await positions("#graph");
  const box = await page.locator("#graph").boundingBox();
  await mouse.move(box.x + 75, box.y + 85);
  await mouse.down();
  await mouse.move(box.x + 103, box.y + 100, { steps: 4 });
  await mouse.up();
  const after = await positions("#graph");
  for (const [name, [x, y]] of Object.entries(before))
    assert.ok(distance(after[name], [x + 28, y + 15]) < 1);
  const target = after["学习方法"];
  await mouse.click(...target);
  assert.ok((await page.innerText("#crumb")).includes("学习方法"));
  assert.ok(await page.locator("#graph").isVisible());
}
