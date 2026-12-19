import { expect, test, type Page } from "@playwright/test";

const SURFACES = [
  { path: "/", label: "首页" },
  { path: "/diagnostic", label: "基础测评" },
  { path: "/learning", label: "我的学习" },
  { path: "/evidence", label: "学习记录" },
  { path: "/goals", label: "学习目标" },
  { path: "/inbox", label: "通知" },
  { path: "/settings", label: "设置" },
  { path: "/readiness", label: "目标与差距" },
  { path: "/experiments", label: "求职实践" },
  { path: "/market-research", label: "市场研究" },
] as const;

const VISUAL_SURFACES = new Set(["/", "/evidence", "/settings"]);
const ASYNC_VIEW_TIMEOUT_MS = 15_000;

function apiBaseUrl(): string {
  return (
    process.env.PLAYWRIGHT_BROWSER_API_BASE_URL ??
    "http://127.0.0.1:3000/api"
  );
}

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const metrics = await page.evaluate(() => {
    const clientWidth = document.documentElement.clientWidth;
    const offenders = Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .map((element) => {
        const bounds = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          className: element.className,
          left: Math.round(bounds.left),
          right: Math.round(bounds.right),
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth,
        };
      })
      .filter(
        (item) =>
          item.right > clientWidth + 1 ||
          item.left < -1 ||
          item.scrollWidth > item.clientWidth + 1,
      )
      .slice(0, 12);
    return {
      clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      offenders,
    };
  });
  expect(
    metrics.scrollWidth,
    `页面不应横向溢出：${JSON.stringify(metrics.offenders)}`,
  ).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

test("keeps every product surface readable across accepted browsers and viewports", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  const pageErrors: Array<string> = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  for (const surface of SURFACES) {
    await page.goto(surface.path);
    await page.waitForLoadState("networkidle");

    const main = page.locator("main#main-content");
    await expect(main, `${surface.label}应保留唯一主要内容区域`).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(main.locator("h1"), `${surface.label}应只有一个页面主标题`).toHaveCount(1);
    await expect(main.locator("h1")).toBeVisible();
    await expectNoHorizontalOverflow(page);

    const viewportWidth = page.viewportSize()?.width ?? 1280;
    if (viewportWidth <= 760) {
      await expect(page.getByRole("navigation", { name: "移动端主导航" })).toBeVisible();
      await expect(page.getByLabel("应用导航")).toBeHidden();
    } else {
      await expect(page.getByRole("navigation", { name: "主导航" })).toBeVisible();
      await expect(page.getByRole("navigation", { name: "移动端主导航" })).toBeHidden();
    }

    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await expect(main.locator("h1")).toBeVisible();
    await expectNoHorizontalOverflow(page);

    if (VISUAL_SURFACES.has(surface.path)) {
      const suffix = surface.path === "/" ? "today" : surface.path.slice(1);
      await page.screenshot({
        path: testInfo.outputPath(`m7f-${suffix}-${testInfo.project.name}.png`),
        fullPage: true,
      });
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "";
    });
  }

  expect(pageErrors, "跨页面读取不应产生未处理的浏览器异常").toEqual([]);
});

test("keeps visible controls named and the keyboard entry path deterministic", async (
  { page },
  testInfo,
) => {
  test.setTimeout(60_000);
  await page.goto("/settings#email");

  const skipLink = page.getByRole("link", { name: "跳到主要内容" });
  if (testInfo.project.name === "webkit") {
    await skipLink.focus();
  } else {
    await page.keyboard.press("Tab");
  }
  await expect(skipLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();

  const controls = page.locator(
    'a[href], button, input:not([type="hidden"]), select, textarea, [role="switch"]',
  );
  const count = await controls.count();
  for (let index = 0; index < count; index += 1) {
    const control = controls.nth(index);
    if (await control.isVisible()) {
      await expect(control, `可见控件 ${index + 1} 必须有可访问名称`).toHaveAccessibleName(/\S/);
    }
  }

  await page.getByRole("checkbox", { name: /开启邮件提醒/ }).check();
  const recipient = page.getByLabel("收件邮箱");
  await recipient.fill("not-an-email");
  await recipient.blur();
  await expect(recipient).toHaveAttribute("aria-invalid", "true");
  await expect(recipient).toHaveAccessibleDescription(/完整的邮箱地址/);
  expect(await recipient.evaluate((element) => (element as HTMLInputElement).validity.valid)).toBe(
    false,
  );
  await expect(page.getByLabel("SMTP 密码或应用专用密码")).toHaveAttribute(
    "aria-describedby",
    "smtp-password-hint",
  );
});

test("exposes honest loading, empty and error states", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "状态故障注入只需在基准浏览器执行一次");
  const api = apiBaseUrl();

  let releaseRequests: () => void = () => undefined;
  const requestGate = new Promise<void>((resolve) => {
    releaseRequests = resolve;
  });
  await page.route(`${api}/**`, async (route) => {
    await requestGate;
    await route.continue();
  });
  await page.goto("/");
  await expect(page.getByRole("status").filter({ hasText: "正在读取今日任务" })).toBeVisible();
  releaseRequests();
  await expect(page.locator(".study-card")).toBeVisible({
    timeout: ASYNC_VIEW_TIMEOUT_MS,
  });
  await page.unrouteAll({ behavior: "wait" });

  await page.route(`${api}/learning-run-latest?**`, (route) =>
    route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ detail: { code: "not_found", message: "没有学习执行" } }),
    }),
  );
  await page.route(`${api}/experiments`, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.goto("/evidence");
  await expect(page.getByRole("heading", { name: "暂无记录" })).toBeVisible();
  await page.unroute(`${api}/learning-run-latest?**`);
  await page.unroute(`${api}/experiments`);

  await page.route(`${api}/notifications`, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.goto("/inbox");
  await expect(page.getByRole("heading", { name: "暂无通知" })).toBeVisible();
  await page.unroute(`${api}/notifications`);

  await page.route(`${api}/**`, (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        detail: { code: "acceptance_injected", message: "7F 受控错误状态" },
      }),
    }),
  );
  for (const [path, title] of [
    ["/", "今日任务加载失败"],
    ["/evidence", "学习记录加载失败"],
    ["/settings#email", "设置加载失败"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("alert").filter({ hasText: title })).toBeVisible();
  }
});

test("preserves focus and status boundaries in forced-colors mode", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "强制色彩自动化在基准浏览器执行一次");
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/settings#email");

  expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
  const saveButton = page.getByRole("button", { name: "保存设置" });
  await expect(saveButton).toBeEnabled();
  await saveButton.focus();
  await expect(saveButton).toBeFocused();
  await expect(saveButton).toHaveCSS("outline-style", "solid");
  await expect(saveButton).toHaveCSS("outline-width", "3px");
  await expect(saveButton).toHaveCSS("border-top-width", "2px");

  await expect(page.locator(".study-shortcuts")).toHaveCount(0);
  await expect(page.locator("nav [aria-current=page]")).toHaveCount(0);
});

test("survives repeated cross-area use without losing navigation context", async ({ page }) => {
  test.setTimeout(60_000);
  const pageErrors: Array<string> = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  const journey = ["/", "/learning", "/evidence", "/inbox", "/goals", "/settings"];

  for (let round = 0; round < 3; round += 1) {
    for (const path of journey) {
      await page.goto(path);
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
          }),
      );
      await page.waitForLoadState("networkidle");
      await expect(page.locator("main#main-content h1")).toBeVisible();
      if (path === "/") {
        await expect(page.locator(".study-card")).toBeVisible({
          timeout: ASYNC_VIEW_TIMEOUT_MS,
        });
      }
      await expectNoHorizontalOverflow(page);
    }
  }

  expect(pageErrors, "重复跨区使用不应产生未处理异常").toEqual([]);
});

test("通知分类胶囊跟随指针，移开后回到已选分类", async ({ page }) => {
  await page.goto("/inbox");
  const group = page.getByRole("group", { name: "筛选通知" });
  const all = group.getByRole("button", { name: "全部" });
  const pending = group.getByRole("button", { name: "待处理" });
  const other = group.getByRole("button", { name: "其他通知" });
  const aligned = async (button: typeof all) => {
    const target = await button.boundingBox();
    const pill = await group.locator(".pill-marker").boundingBox();
    return !!target && !!pill && Math.abs(target.x - pill.x) < 1 &&
      Math.abs(target.y - pill.y) < 1 && Math.abs(target.width - pill.width) < 1;
  };
  await expect.poll(() => aligned(all)).toBe(true);
  await other.hover();
  await expect.poll(() => aligned(other)).toBe(true);
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await page.mouse.move(0, 0);
  await pending.hover();
  await expect.poll(() => aligned(pending)).toBe(true);
  await pending.click();
  await other.hover();
  await page.mouse.move(0, 0);
  await expect.poll(() => aligned(pending)).toBe(true);
  await expect(pending).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "邮件设置", exact: true }).first()).toHaveAttribute("href", "/settings#email");
});

test("通知图标有键盘说明，关闭复习安排后返回入口", async ({ page }) => {
  await page.goto("/settings");
  const bell = page.locator(".home-notifications a:visible");
  await expect(bell).toHaveAccessibleName(/^通知/);
  await page.keyboard.press("Tab");
  await bell.focus();
  await expect.poll(() => bell.evaluate(el => getComputedStyle(el, "::after").visibility)).toBe("visible");
  const icons = page.locator("a:visible svg,button:visible svg");
  await expect(icons.first()).toBeVisible();
  for (const icon of await icons.all()) {
    await expect(icon).toHaveCSS("stroke-width", "1.7px");
    expect(await icon.evaluate(el => {
      const box = el.closest("a,button")!.getBoundingClientRect();
      const canvas = el.getBoundingClientRect();
      return box.width >= 44 && box.height >= 44 && canvas.width === 24 && canvas.height === 24;
    })).toBe(true);
  }
  const trigger = page.locator(".review-trigger:visible");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "复习安排" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("取消测试邮件不发送，确认后只发送一次", async ({ page }) => {
  let sends = 0;
  await page.route("**/settings/notifications", route => route.fulfill({ json: {
    email_enabled: true, email_action_required: true, email_warning: true, email_delay_minutes: 10,
    smtp_security: "ssl", smtp_port: 465, smtp_host: "localhost", sender_email: "from@example.com",
    smtp_username: "example", recipient_email: "test@example.com", credential_reference: "fixture",
  } }));
  await page.route("**/settings/notifications/test-email", route => {
    sends++;
    return route.fulfill({ json: { email_status: "queued" } });
  });
  await page.goto("/settings#email");
  const trigger = page.getByRole("button", { name: "发测试邮件", exact: true });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "发送测试邮件？" });
  await expect(dialog).toContainText("test@example.com");
  await dialog.getByRole("heading").click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(4, 4);
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(sends).toBe(0);
  await trigger.click();
  await dialog.getByRole("button", { name: "取消" }).click();
  await expect(trigger).toBeFocused();
  expect(sends).toBe(0);
  await trigger.click();
  await dialog.getByRole("button", { name: "确认发送测试邮件" }).click();
  await expect(page.getByText(/测试邮件等待发送/)).toBeVisible();
  expect(sends).toBe(1);
});

test("学习记录分区切换时只显示选中的内容", async ({ page }) => {
  await page.route("**/api/learning-run-latest**", route => route.fulfill({ json: {
    skill_id: new URL(route.request().url()).searchParams.get("skill_id"),
    skill_version: new URL(route.request().url()).searchParams.get("skill_version"),
    id: "history-example", status: "ended", activities: [], reviews: [], dimensions: [],
  } }));
  await page.route("**/api/learning-runs/history-example/**", route => route.abort());
  await page.goto("/evidence");
  const bar = page.locator(".evidence-center > .section-group > .pill-bar");
  await expect(bar.getByRole("button")).toHaveText(["练习记录", "按能力查看", "他人评价", "求职记录", "导出"]);
  await expect(page.getByRole("heading", { name: "到期复习与订正" })).toHaveCount(0);
  const practice = bar.getByRole("button", { name: "练习记录" });
  await expect(practice).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("筛选练习结果")).toBeVisible();
  const reviews = bar.getByRole("button", { name: "他人评价" });
  const jobs = bar.getByRole("button", { name: "求职记录" });
  await reviews.click();
  await expect(reviews).toHaveAttribute("aria-pressed", "true");
  await jobs.click();
  await expect(reviews).toHaveAttribute("aria-pressed", "false");
  await expect(jobs).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".evidence-center > .section-group > .history-fold:visible")).toHaveCount(1);
  await jobs.click();
  await expect(jobs).toHaveAttribute("aria-pressed", "true");
  await practice.click();
  await expect(page.getByLabel("筛选练习结果")).toBeVisible();
});

test("设置分区支持直达、返回和保留未保存的邮箱", async ({ page }) => {
  await page.goto("/settings#email");
  const nav = page.getByRole("navigation", { name: "设置分区" });
  const email = nav.getByRole("button", { name: "邮件提醒" });
  await expect(email).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("checkbox", { name: /开启邮件提醒/ }).check();
  const recipient = page.getByLabel("收件邮箱");
  await recipient.fill("draft@example.com");
  await nav.getByRole("button", { name: "运行环境" }).click();
  await expect(page).toHaveURL(/#runtime$/);
  await expect(recipient).toBeHidden();
  await page.goBack();
  await expect(email).toHaveAttribute("aria-pressed", "true");
  await expect(recipient).toHaveValue("draft@example.com");
});

test("慢速计划和能力查询不阻塞继续学习与待办", async ({ page }) => {
  const reads: string[] = [];
  let release!: () => void;
  const delayed = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/**", async route => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    reads.push(path);
    if (path.endsWith("/learning-runs/active") || path.endsWith("/learning-run-latest")) {
      await route.fulfill({ json: {
        id: "paused-example", skill_id: url.searchParams.get("skill_id"),
        skill_version: url.searchParams.get("skill_version"), status: "paused",
        activities: [], reviews: [], dimensions: [], code_execution: "disabled",
        next_actions: [], evidence_limitations: [], updated_at: "2026-12-01T00:00:00Z",
      } });
    } else if (/learning-plan-options|diagnostic-sessions|planning-proposals|paused-example/.test(path)) {
      await delayed;
      await route.abort();
    } else await route.fallback();
  });
  try {
    await page.goto("/learning");
    await expect(page.getByRole("button", { name: "继续学习", exact: true })).toBeVisible();
    expect(reads.filter(path => path.endsWith("/learning-runs/active"))).toHaveLength(1);
    expect(reads.filter(path => path.endsWith("/learning-run-latest"))).toHaveLength(0);
    const task = page.getByRole("button", { name: "学习任务", exact: true });
    await expect(task).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "学习进度与自评" }).click();
    await expect(page.getByRole("button", { name: "继续学习", exact: true })).toBeHidden();
    await task.click();
    await page.getByRole("link", { name: "查看学习记录", exact: true }).click();
    await expect(page.getByRole("heading", { name: "练习记录" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "到期复习与订正" })).toHaveCount(0);
    await expect(page.getByText("正在读取练习结果…")).toBeVisible();
    expect(reads.filter(path => path.endsWith("/learning-run-latest"))).toHaveLength(1);
  } finally {
    release();
  }
});

test("设置详情加载期间先显示运行状态", async ({ page }) => {
  let release!: () => void;
  const delayed = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/deployment/status", async route => {
    await delayed;
    await route.fulfill({ json: { mode: "local" } });
  });
  await page.route("**/runner/availability", route => route.fulfill({ json: { available: false } }));
  try {
    await page.goto("/settings#runtime");
    await expect(page.getByRole("heading", { name: "暂时不能运行代码" })).toBeVisible();
  } finally {
    release();
  }
});
