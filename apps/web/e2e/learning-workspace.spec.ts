import { expect, test, type Page } from "@playwright/test";

const at = (page: Page, index: number) => page.getByRole("button", { name: new RegExp(`^下标 ${index}，`) });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const preview = "两个 7，该留下哪一个？";
const practiceKey = "/learning:local:algorithm@0.2.2:first-max:v1";
const scope = { skill_id: "algorithm", skill_version: "0.2.2" };

async function mockCourse(page: Page, state: "empty" | "paused" | "error" | "diagnosed" = "empty") {
  const writes: string[] = [];
  await page.route("**/api/**", route => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    if (request.method() !== "GET") {
      writes.push(pathname);
      return route.abort();
    }
    if (pathname.endsWith("/learning-runs/active")) {
      if (state === "error") return route.fulfill({ status: 503, json: {} });
      if (state === "paused") return route.fulfill({ json: {
        ...scope, id: "sample", status: "paused", activities: [], reviews: [], dimensions: [],
        code_execution: "disabled", next_actions: [], evidence_limitations: [], updated_at: "2026-12-01T00:00:00Z",
      } });
    }
    if (state === "diagnosed" && pathname.endsWith("/diagnostic-sessions/latest")) {
      return route.fulfill({ json: { ...scope, id: "test-session", status: "ended" } });
    }
    return route.fulfill(/latest|\/active/.test(pathname) ? { status: 404, json: {} } : { json: [] });
  });
  return writes;
}

test("反馈、提问、订正和再练仅影响本地示例", async ({ page }) => {
  const writes = await mockCourse(page);
  await page.goto("/learning");
  await expect(page.getByRole("heading", { name: preview })).toBeVisible();
  await at(page, 1).click();
  await expect(page.getByText(/下标 1 的 4 比 7 小/)).toBeVisible();
  await at(page, 2).click();
  await expect(page.getByText(/下标 2 之前/)).toBeVisible();
  await button(page, "相等时怎么办？").click();
  await expect(page.getByRole("region", { name: "相等时怎么办？" })).toContainText("相等时保留原位置");
  await button(page, "回到练习").click();
  await expect(at(page, 2)).toBeFocused();
  await page.reload();
  await expect(page.getByText(/已恢复本标签页进度/)).toBeVisible();
  await expect(at(page, 2)).toHaveAttribute("aria-pressed", "true");
  await at(page, 0).press("Enter");
  await expect(page.getByText(/订正成功/)).toBeVisible();
  await button(page, "下一组").click();
  await page.reload();
  await expect(page.getByText(/换成负数/)).toBeVisible();
  await at(page, 1).click();
  await button(page, "下一组").click();
  await at(page, 2).click();
  await expect(page.getByText("已借助提示完成三组练习")).toBeVisible();
  await button(page, "重新练习").click();
  await button(page, "看分步演示").click();
  await expect(page.getByRole("group", { name: "分步讲解" })).toBeVisible();
  await button(page, "回到练习").click();
  await expect(at(page, 0)).toBeFocused();
  await expect(page.getByText(/已用提示/)).toBeVisible();
  const storage = await page.evaluate(key => {
    const practiceKeys = (store: Storage) => Object.keys(store).filter(name => name.startsWith("/learning:"));
    return { tab: practiceKeys(sessionStorage), persistent: practiceKeys(localStorage), raw: sessionStorage.getItem(key) };
  }, practiceKey);
  expect(storage.tab).toEqual([practiceKey]);
  expect(storage.persistent).toEqual([]);
  expect(JSON.parse(storage.raw ?? "null")).toStrictEqual({
    scope: practiceKey, round: 0, choice: null, assisted: true, retried: false,
  });
  expect(writes).toEqual([]);
});

test("菜单保留真实入口和复习弹窗，缩放不溢出", async ({ page }) => {
  await mockCourse(page);
  await page.goto("/learning");
  await expect(at(page, 0)).toBeVisible();
  const menu = page.getByRole("button", { name: /学习菜单/ });
  const mobile = await menu.isVisible();
  if (mobile) await menu.click();
  else await button(page, "学习工具").click();
  const nav = page.getByRole("navigation", { name: "学习工具" });
  for (const [name, href] of [["学习情况查验", "/evidence"], ["收件箱", "/inbox"], ["设置", "/settings"]]) {
    await expect(nav.getByRole("link", { name })).toHaveAttribute("href", href);
  }
  const reviews = button(page, "复习安排");
  await reviews.click();
  const dialog = page.getByRole("dialog", { name: "复习安排" });
  await expect(dialog).toContainText("完成本轮练习后");
  await dialog.getByRole("button", { name: "关闭" }).click();
  await expect(dialog).toBeHidden();
  await expect(reviews).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(reviews).toBeFocused();
  await nav.getByRole("button", { name: /in English/ }).click();
  await expect(page.getByRole("heading", { name: "Which 7 should you keep?" })).toBeVisible();
  await page.getByRole("button", { name: /用中文/ }).click();
  await button(page, "课程与计划").click();
  await expect(page.getByRole("link", { name: "开始测评" })).toHaveAttribute("href", "/diagnostic");
  if (mobile) await menu.click();
  await button(page, "随堂练习").click();
  await button(page, "给我提示").click();
  await page.keyboard.press("Escape");
  await expect(at(page, 0)).toBeFocused();
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});

for (const failure of ["read", "write"]) {
test(`课程读取失败和练习存储不可用时仍可订正并查看重试 · ${failure}`, async ({ page }) => {
  await mockCourse(page, "error");
  await page.addInitScript(({ key, failure }) => {
    const { getItem, setItem } = Storage.prototype;
    if (failure === "read") {
      Storage.prototype.getItem = function (name) {
        if (this === sessionStorage && name === key) throw new DOMException("disabled", "SecurityError");
        return getItem.call(this, name);
      };
    } else {
      Storage.prototype.setItem = function (name, value) {
        if (this === sessionStorage && name === key) throw new DOMException("full", "QuotaExceededError");
        setItem.call(this, name, value);
      };
    }
  }, { key: practiceKey, failure });
  await page.goto("/learning");
  await at(page, 2).click();
  await at(page, 0).click();
  await expect(page.getByText(/订正成功/)).toBeVisible();
  await expect(page.getByText(/刷新后无法恢复/)).toBeVisible();
  await button(page, "查看原因与重试").click();
  await expect(button(page, "重试")).toBeVisible();
});
}

test("已结束测评、暂停的课程与过期复习链接优先于示例", async ({ page }) => {
  await mockCourse(page, "diagnosed");
  await page.goto("/learning");
  await expect(button(page, "生成学习计划")).toBeVisible();
  await mockCourse(page, "paused");
  await page.reload();
  await expect(button(page, "继续学习")).toBeVisible();
  await expect(button(page, "学习任务")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "查看学习记录" })).toBeVisible();
  await expect(page.locator(".home-notifications a:visible")).toBeVisible();
  await page.goto("/learning?run=sample&task=expired&review=1&skill=algorithm&version=0.2.2");
  await expect(page.getByText(/这项复习已完成或已失效/)).toBeVisible();
  await expect(at(page, 0)).toHaveCount(0);
});

test("等待计划时可主动练习，迟到的计划不打断作答", async ({ page }) => {
  await mockCourse(page);
  let release!: () => void;
  const delayed = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/learning-plan-options?**", async route => {
    await delayed;
    await route.fulfill({ json: [{ id: "plan", title: "模拟计划", saved_at: "2026-12-01T00:00:00Z" }] });
  });
  await page.goto("/learning");
  await expect(page.getByText("正在加载学习计划…")).toBeVisible();
  const menu = page.getByRole("button", { name: /学习菜单/ });
  if (await menu.isVisible()) await menu.click();
  await button(page, "随堂练习").click();
  await at(page, 2).click();
  release();
  await expect(page.getByText("选择学习计划")).toBeAttached();
  await expect(at(page, 2)).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /进入课程与计划/ }).click();
  await expect(button(page, "开始学习")).toBeDisabled();
  await expect(page.getByLabel(/我同意在隔离环境中运行练习代码/)).not.toBeChecked();
  await page.reload();
  await expect(page.getByRole("heading", { name: "选择学习计划" })).toBeVisible();
});
